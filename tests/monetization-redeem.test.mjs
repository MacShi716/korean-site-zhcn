import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, mkdtempSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import {
  CODE_REGEX,
  buildInsertSql,
  generateBatch,
  generateCode,
  hashCode,
} from '../scripts/generate-codes.mjs';

const require = createRequire(import.meta.url);
const redeemHandler = require('../api/redeem.js');
const membershipHandler = require('../api/membership.js');
const chatHandler = require('../api/chat.js');
const { resetRateLimits } = require('../api/lib/rate-limit.js');

const ROOT = new URL('..', import.meta.url);
const AUTH_USER = { id: '22222222-2222-4222-8222-222222222222', email: 'buyer@example.com' };
const SESSION_KEY = 'korean-site-auth-session';

function makeRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    ended: false,
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; this.ended = true; return this; },
    end(payload) { if (payload !== undefined) this.body = payload; this.ended = true; return this; },
  };
  return res;
}

function makeReq({ method = 'POST', body = {}, headers = {} } = {}) {
  return { method, body, headers };
}

function jsonResponse(status, payload) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return payload; },
  };
}

function installFetch(routes) {
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const href = String(url);
    calls.push({ url: href, options, headers: options.headers || {} });
    for (const route of routes) {
      if (route.match(href, options)) return route.reply(href, options);
    }
    throw new Error('Unexpected fetch: ' + href);
  };
  return calls;
}

function clearEnv() {
  for (const key of [
    'SUPABASE_URL', 'AI_SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEY', 'AI_API_KEY', 'AI_BASE_URL',
    'AI_CHAT_MODEL', 'AI_DAILY_GLOBAL_CAP',
  ]) {
    delete process.env[key];
  }
  resetRateLimits();
}

test('generate-codes CLI library: format, uniqueness, SHA-256 hash, and SQL safety', () => {
  const batch = generateBatch({ plan: 'starter', quota: 50, count: 25, note: "pilot'1" });
  assert.equal(batch.length, 25);
  const codes = new Set(batch.map((b) => b.code));
  const hashes = new Set(batch.map((b) => b.codeHash));
  assert.equal(codes.size, 25);
  assert.equal(hashes.size, 25);
  for (const item of batch) {
    assert.match(item.code, CODE_REGEX);
    assert.equal(item.codeHash, hashCode(item.code));
    assert.equal(item.codeHash, hashCode(item.code.toLowerCase()));
    assert.equal(item.codeHash.length, 64);
  }
  const sql = buildInsertSql(batch);
  assert.match(sql, /insert into public\.membership_codes/i);
  assert.match(sql, /pilot''1/);
  for (const item of batch) {
    assert.equal(sql.includes(item.code), false, 'SQL must never contain plaintext code');
    assert.equal(sql.includes(item.codeHash), true, 'SQL must contain code_hash');
  }
});

test('SQL security assertions: RLS enabled, default deny, code_hash PK, FOR UPDATE lock', () => {
  const sql = readFileSync(new URL('../api/sql/redemption-codes.sql', import.meta.url), 'utf8');
  assert.match(sql, /create table if not exists public\.membership_codes/i);
  assert.match(sql, /code_hash text primary key/i);
  assert.match(sql, /alter table public\.membership_codes enable row level security/i);
  assert.match(sql, /revoke all on table public\.membership_codes from public, anon, authenticated/i);
  assert.match(sql, /grant all on table public\.membership_codes to service_role/i);
  assert.match(sql, /security definer/i);
  assert.match(sql, /for update/i);
  assert.match(sql, /revoke all on function public\.redeem_membership_code\(uuid, text\) from public, anon, authenticated/i);
});

test('POST /api/redeem: fails closed on missing auth, bad format, missing service role, and maps RPC statuses', async (t) => {
  clearEnv();
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; clearEnv(); });

  // CORS allows macshi716.github.io and GET, POST, OPTIONS
  const optRes = makeRes();
  await redeemHandler(makeReq({ method: 'OPTIONS', headers: { origin: 'https://macshi716.github.io' } }), optRes);
  assert.equal(optRes.statusCode, 204);
  assert.equal(optRes.headers['access-control-allow-origin'], 'https://macshi716.github.io');
  assert.match(optRes.headers['access-control-allow-methods'], /GET/);
  assert.match(optRes.headers['access-control-allow-methods'], /POST/);

  // 401 without token
  const noAuthRes = makeRes();
  await redeemHandler(makeReq({ body: { code: generateCode() } }), noAuthRes);
  assert.equal(noAuthRes.statusCode, 401);
  assert.equal(noAuthRes.body.code, 'login_required');

  // 400 on bad code format
  installFetch([
    { match: (u) => u.endsWith('/auth/v1/user'), reply: () => jsonResponse(200, AUTH_USER) },
  ]);
  const badFmtRes = makeRes();
  await redeemHandler(makeReq({
    headers: { authorization: 'Bearer valid-token' },
    body: { code: 'NOT-A-VALID-CODE' },
  }), badFmtRes);
  assert.equal(badFmtRes.statusCode, 400);
  assert.equal(badFmtRes.body.code, 'invalid_code');

  // 503 without SUPABASE_SERVICE_ROLE_KEY
  const sampleCode = generateCode();
  const unconfRes = makeRes();
  await redeemHandler(makeReq({
    headers: { authorization: 'Bearer valid-token' },
    body: { code: sampleCode },
  }), unconfRes);
  assert.equal(unconfRes.statusCode, 503);
  assert.equal(unconfRes.body.code, 'membership_unconfigured');

  // 200 happy path + 404 + 409 + 410
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'unit-service-role';
  let rpcReply = { status: 'ok', plan_id: 'starter', quota_added: 50, quota_remaining: 50 };
  const calls = installFetch([
    { match: (u) => u.endsWith('/auth/v1/user'), reply: () => jsonResponse(200, AUTH_USER) },
    { match: (u) => u.endsWith('/rpc/redeem_membership_code'), reply: () => jsonResponse(200, rpcReply) },
  ]);

  const okRes = makeRes();
  await redeemHandler(makeReq({
    headers: { authorization: 'Bearer valid-token' },
    body: { code: sampleCode.toLowerCase() },
  }), okRes);
  assert.equal(okRes.statusCode, 200);
  assert.deepEqual(okRes.body, { ok: true, planId: 'starter', quotaAdded: 50, quotaRemaining: 50 });
  const rpcCall = calls.find((c) => c.url.endsWith('/rpc/redeem_membership_code'));
  assert.deepEqual(JSON.parse(rpcCall.options.body), {
    p_user_id: AUTH_USER.id,
    p_code_hash: hashCode(sampleCode),
  });

  rpcReply = { status: 'not_found' };
  const notFoundRes = makeRes();
  await redeemHandler(makeReq({ headers: { authorization: 'Bearer valid-token' }, body: { code: sampleCode } }), notFoundRes);
  assert.equal(notFoundRes.statusCode, 404);
  assert.equal(notFoundRes.body.code, 'code_not_found');

  rpcReply = { status: 'already_used' };
  const usedRes = makeRes();
  await redeemHandler(makeReq({ headers: { authorization: 'Bearer valid-token' }, body: { code: sampleCode } }), usedRes);
  assert.equal(usedRes.statusCode, 409);
  assert.equal(usedRes.body.code, 'code_already_used');

  rpcReply = { status: 'expired' };
  const expRes = makeRes();
  await redeemHandler(makeReq({ headers: { authorization: 'Bearer valid-token' }, body: { code: sampleCode } }), expRes);
  assert.equal(expRes.statusCode, 410);
  assert.equal(expRes.body.code, 'code_expired');

  // Rate limit kicks in after USER_RATE_LIMIT (6) attempts
  const limitedRes = makeRes();
  await redeemHandler(makeReq({ headers: { authorization: 'Bearer valid-token' }, body: { code: sampleCode } }), limitedRes);
  assert.equal(limitedRes.statusCode, 429);
  assert.equal(limitedRes.body.code, 'rate_limited');
});

test('GET /api/membership: fails closed on missing auth/config and returns status when configured', async (t) => {
  clearEnv();
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; clearEnv(); });

  const noAuth = makeRes();
  await membershipHandler(makeReq({ method: 'GET' }), noAuth);
  assert.equal(noAuth.statusCode, 401);
  assert.equal(noAuth.body.code, 'login_required');

  installFetch([
    { match: (u) => u.endsWith('/auth/v1/user'), reply: () => jsonResponse(200, AUTH_USER) },
  ]);
  const unconf = makeRes();
  await membershipHandler(makeReq({ method: 'GET', headers: { authorization: 'Bearer tok' } }), unconf);
  assert.equal(unconf.statusCode, 503);
  assert.equal(unconf.body.code, 'membership_unconfigured');

  process.env.SUPABASE_SERVICE_ROLE_KEY = 'unit-service-role';
  installFetch([
    { match: (u) => u.endsWith('/auth/v1/user'), reply: () => jsonResponse(200, AUTH_USER) },
    { match: (u) => u.includes('/rest/v1/ai_memberships'), reply: () => jsonResponse(200, [{ is_member: true, ai_quota_remaining: 42 }]) },
  ]);
  const ok = makeRes();
  await membershipHandler(makeReq({ method: 'GET', headers: { authorization: 'Bearer tok' } }), ok);
  assert.equal(ok.statusCode, 200);
  assert.deepEqual(ok.body, { isMember: true, quotaRemaining: 42 });
});

test('POST /api/chat anti-overspend safeguards: max_tokens <= 500 and AI_DAILY_GLOBAL_CAP', async (t) => {
  clearEnv();
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; clearEnv(); });

  process.env.SUPABASE_SERVICE_ROLE_KEY = 'unit-service-role';
  process.env.AI_API_KEY = 'unit-ai-key';
  process.env.AI_DAILY_GLOBAL_CAP = '1';

  let consumeCount = 0;
  const calls = installFetch([
    { match: (u) => u.endsWith('/auth/v1/user'), reply: () => jsonResponse(200, AUTH_USER) },
    { match: (u) => u.includes('/rest/v1/ai_memberships'), reply: () => jsonResponse(200, [{ is_member: true, ai_quota_remaining: 10 }]) },
    { match: (u) => u.endsWith('/rpc/consume_ai_quota'), reply: () => { consumeCount += 1; return jsonResponse(200, 9); } },
    { match: (u) => u.endsWith('/chat/completions'), reply: () => jsonResponse(200, { choices: [{ message: { content: '안녕하세요!' } }] }) },
  ]);

  const first = makeRes();
  await chatHandler(makeReq({
    method: 'POST',
    headers: { authorization: 'Bearer tok' },
    body: { messages: [{ role: 'user', content: '안녕' }] },
  }), first);
  assert.equal(first.statusCode, 200);
  const llmBody = JSON.parse(calls.find((c) => c.url.endsWith('/chat/completions')).options.body);
  assert.ok(llmBody.max_tokens <= 500, 'max_tokens must be capped at 500');

  const second = makeRes();
  await chatHandler(makeReq({
    method: 'POST',
    headers: { authorization: 'Bearer tok' },
    body: { messages: [{ role: 'user', content: '또 안녕' }] },
  }), second);
  assert.equal(second.statusCode, 429);
  assert.equal(second.body.code, 'daily_cap_reached');
  assert.equal(consumeCount, 1, 'daily cap must not consume user quota');
});

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function startSite() {
  const state = { redeemCalls: 0 };
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/api/membership') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ isMember: false, quotaRemaining: 0 }));
      return;
    }
    if (url.pathname === '/api/redeem' && req.method === 'POST') {
      let raw = '';
      req.on('data', (c) => { raw += c; });
      req.on('end', () => {
        state.redeemCalls += 1;
        const body = JSON.parse(raw || '{}');
        if (body.code === 'DH-TEST-2026-PASS') {
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ ok: true, planId: 'starter', quotaAdded: 50, quotaRemaining: 50 }));
          return;
        }
        res.writeHead(404, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'not found', code: 'code_not_found' }));
      });
      return;
    }
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
    try {
      const data = readFileSync(join(ROOT.pathname, rel));
      res.writeHead(200, { 'content-type': TYPES[extname(rel)] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('missing');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, origin: 'http://127.0.0.1:' + server.address().port, state }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), 'korean-monetize-'));
  const chrome = spawn('google-chrome', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--user-data-dir=' + dir, 'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  let buf = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('chrome did not expose DevTools')), 15000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    chrome.stderr.on('data', onData);
    chrome.stdout.on('data', onData);
    chrome.on('exit', () => reject(new Error('chrome exited')));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, 'http').replace(/\/devtools\/browser.*$/, '/json/version'))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { browser.onopen = resolve; browser.onerror = reject; });
  let seq = 0;
  const pending = new Map();
  const consoleErrors = [];
  browser.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params?.exceptionDetails?.text || 'exception');
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
      consoleErrors.push(JSON.stringify(msg.params.args));
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    browser.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const setSize = (width, height, mobile) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }, sessionId);
  const open = async (url) => {
    await send('Page.navigate', { url }, sessionId);
    for (let i = 0; i < 100; i += 1) {
      try {
        const ok = await evaluate('document.readyState === "complete" && !!window.__koreanSite && !!document.querySelector("#main-nav")');
        if (ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 40));
    }
  };
  return { evaluate, setSize, open, consoleErrors, async close() { browser.close(); chrome.kill(); } };
}

test('browser UI: membership plans & redeem form render in zh & ko, sidebar=17, 0 console errors, no overflow', async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(async () => {
    await chrome.close();
    await new Promise((r) => site.server.close(r));
  });

  // Desktop 1280x800 in zh
  await chrome.setSize(1280, 800, false);
  await chrome.open(site.origin + '/index.html?panel=ai');
  for (let i = 0; i < 80; i += 1) {
    if (await chrome.evaluate('!!document.querySelector("#ai-redeem-form")')) break;
    await new Promise((r) => setTimeout(r, 40));
  }
  const zhDesktop = await chrome.evaluate(`({
    navCount: document.querySelectorAll('#main-nav button[data-panel], #main-nav a').length,
    plans: document.querySelectorAll('#ai-plans-list .ai-plan-item').length,
    hasInput: !!document.getElementById('ai-redeem-input'),
    hasBtn: !!document.getElementById('ai-redeem-btn'),
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    cardText: document.getElementById('ai-membership-card')?.innerText || ''
  })`);
  assert.equal(zhDesktop.navCount, 17, 'sidebar must stay 17 items');
  assert.equal(zhDesktop.plans, 3);
  assert.equal(zhDesktop.hasInput, true);
  assert.equal(zhDesktop.hasBtn, true);
  assert.equal(zhDesktop.overflow, false, 'desktop must not overflow horizontally');
  assert.match(zhDesktop.cardText, /会员与 AI 额度/);
  assert.match(zhDesktop.cardText, /兑换激活码/);

  // Test mocked redemption with signed-in session
  await chrome.evaluate(`(() => {
    localStorage.setItem(${JSON.stringify(SESSION_KEY)}, JSON.stringify({
      access_token: 'mock-token',
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: '22222222-2222-4222-8222-222222222222' }
    }));
    window.__koreanSite.showPanel('ai');
  })()`);
  for (let i = 0; i < 60; i += 1) {
    if (await chrome.evaluate('!!document.querySelector("#ai-member-status-text")')) break;
    await new Promise((r) => setTimeout(r, 40));
  }
  await chrome.evaluate(`(() => {
    const inp = document.getElementById('ai-redeem-input');
    inp.value = 'dh-test-2026-pass';
    inp.dispatchEvent(new Event('input'));
    document.getElementById('ai-redeem-btn').click();
  })()`);
  for (let i = 0; i < 60; i += 1) {
    if (await chrome.evaluate('(document.getElementById("ai-redeem-msg")?.textContent || "").includes("50")')) break;
    await new Promise((r) => setTimeout(r, 40));
  }
  const redeemedMsg = await chrome.evaluate('document.getElementById("ai-redeem-msg")?.textContent || ""');
  assert.match(redeemedMsg, /兑换成功/);
  assert.match(redeemedMsg, /50/);

  // Mobile 390x844 in ko (0 stray Chinese in membership card!)
  await chrome.setSize(390, 844, true);
  await chrome.open(site.origin + '/index.html?lang=ko&panel=ai');
  for (let i = 0; i < 80; i += 1) {
    if (await chrome.evaluate('!!document.querySelector("#ai-redeem-form")')) break;
    await new Promise((r) => setTimeout(r, 40));
  }
  const koMobile = await chrome.evaluate(`({
    navCount: document.querySelectorAll('#main-nav button[data-panel], #main-nav a').length,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    cardText: document.getElementById('ai-membership-card')?.innerText || ''
  })`);
  assert.equal(koMobile.navCount, 17);
  assert.equal(koMobile.overflow, false, 'mobile must not overflow horizontally');
  assert.match(koMobile.cardText, /멤버십 및 AI 할당량/);
  assert.equal(/[\u4e00-\u9fff]/.test(koMobile.cardText), false, 'ko membership card must have 0 stray Chinese');
  assert.equal(chrome.consoleErrors.length, 0, 'console errors: ' + chrome.consoleErrors.join('; '));
});
