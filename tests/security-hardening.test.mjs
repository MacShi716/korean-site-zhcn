import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { checkRate, clientIp, resetRateLimits } = require('../api/lib/rate-limit.js');
const translate = require('../api/translate.js');
const chat = require('../api/chat.js');

function mockRes() {
  return {
    statusCode: 0, body: null, headers: {},
    setHeader(name, value) { this.headers[String(name).toLowerCase()] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; },
  };
}

test('rate limit: per route + IP fixed window, unknown IP is not limited', () => {
  resetRateLimits();
  const req = { headers: { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' } };
  assert.equal(clientIp(req), '203.0.113.9');
  assert.equal(clientIp({ headers: { 'X-Real-IP': '198.51.100.2', 'x-forwarded-for': '1.1.1.1' } }), '198.51.100.2');
  const t0 = 1_000_000;
  for (let i = 0; i < 3; i += 1) assert.equal(checkRate(req, 'r', 3, 60_000, t0).limited, false);
  const hit = checkRate(req, 'r', 3, 60_000, t0 + 1000);
  assert.equal(hit.limited, true);
  assert.equal(hit.retryAfter, 59);
  assert.equal(checkRate(req, 'other', 3, 60_000, t0).limited, false, 'routes are separate');
  assert.equal(checkRate(req, 'r', 3, 60_000, t0 + 60_001).limited, false, 'window resets');
  for (let i = 0; i < 10; i += 1) assert.equal(checkRate({ headers: {} }, 'r', 1, 60_000, t0).limited, false);
  resetRateLimits();
});

test('translate api returns 429 with Retry-After after the per-IP limit, before any upstream call', async (t) => {
  resetRateLimits();
  t.after(resetRateLimits);
  const realFetch = globalThis.fetch;
  let upstream = 0;
  globalThis.fetch = async () => { upstream += 1; throw new Error('no network in test'); };
  t.after(() => { globalThis.fetch = realFetch; });
  const headers = { 'x-real-ip': '192.0.2.77' };
  for (let i = 0; i < translate.RATE_LIMIT; i += 1) {
    const res = mockRes();
    await translate({ method: 'POST', headers, body: { text: '', from: 'zh', to: 'ko' } }, res);
    assert.equal(res.statusCode, 400);
  }
  const res = mockRes();
  await translate({ method: 'POST', headers, body: { text: '你好', from: 'zh', to: 'ko' } }, res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.code, 'rate_limited');
  assert.ok(Number(res.headers['retry-after']) >= 1);
  assert.equal(res.headers['x-ratelimit-limit'], String(translate.RATE_LIMIT));
  assert.equal(res.headers['x-ratelimit-remaining'], '0');
  assert.equal(upstream, 0);
});

test('chat api returns 429 after the per-IP limit without touching auth or the model', async (t) => {
  resetRateLimits();
  t.after(resetRateLimits);
  const headers = { 'x-real-ip': '192.0.2.78' };
  const body = { messages: [{ role: 'user', content: '안녕' }] };
  for (let i = 0; i < chat.RATE_LIMIT; i += 1) {
    const res = mockRes();
    await chat({ method: 'POST', headers, body }, res);
    assert.equal(res.statusCode, 401);
  }
  const res = mockRes();
  await chat({ method: 'POST', headers, body }, res);
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.code, 'rate_limited');
});

test('vercel.json sends security headers site-wide and stricter ones on auth pages', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const bySource = Object.fromEntries(config.headers.map((h) => [h.source, Object.fromEntries(h.headers.map((x) => [x.key, x.value]))]));
  assert.equal(bySource['/(.*)']['X-Content-Type-Options'], 'nosniff');
  assert.equal(bySource['/(.*)']['X-Frame-Options'], 'SAMEORIGIN');
  assert.match(bySource['/(.*)']['Permissions-Policy'], /microphone=\(self\)/, 'speech practice keeps the mic');
  assert.match(bySource['/(.*)']['Permissions-Policy'], /camera=\(\)/);
  assert.equal(bySource['/auth/(.*)']['Referrer-Policy'], 'no-referrer');
  assert.equal(bySource['/auth/(.*)']['Content-Security-Policy'], "frame-ancestors 'none'");
  assert.equal(config.git, undefined, 'git deployments must not be disabled in vercel.json');
});
