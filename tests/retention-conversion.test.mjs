/**
 * User retention (7-day check-in streak, quick continue, due badge, 6 milestones)
 * and paid AI conversion (contextual Ask AI, Free vs Member compare, demo tabs,
 * strict frontend + backend member lock, zh/ko i18n & responsive layout).
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const SESSION_KEY = "korean-site-auth-session";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function startSite() {
  const state = {
    chatCalls: 0,
    membership: { ok: true, isMember: false, quotaRemaining: 0 },
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let p = decodeURIComponent(url.pathname);
    if (p === "/") p = "/index.html";
    if (p === "/api/membership") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(state.membership));
      return;
    }
    if (p === "/api/chat") {
      state.chatCalls += 1;
      res.writeHead(403, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "membership required", code: "membership_required" }));
      return;
    }
    try {
      const body = readFileSync(join(ROOT.pathname, p));
      res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}`, state }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "ret-conv-"));
  const chrome = spawn("google-chrome", [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 15000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      consoleErrors.push(msg.params?.exceptionDetails?.text || "exception");
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
      const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
      if (!/favicon|404|status of 404/i.test(text)) consoleErrors.push(text);
    }
  };
  const send = (method, params = {}, sessionId = null) => new Promise((resolve, reject) => {
    const reqId = ++id;
    pending.set(reqId, { resolve, reject });
    const payload = sessionId ? { id: reqId, method, params, sessionId } : { id: reqId, method, params };
    ws.send(JSON.stringify(payload));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);

  const page = {
    consoleErrors,
    async evaluate(expression) {
      const res = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
      return res.result.value;
    },
    async setSize(width, height, mobile) {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, sessionId);
    },
    async open(url) {
      await send("Page.navigate", { url }, sessionId);
      const deadline = Date.now() + 12000;
      while (Date.now() < deadline) {
        try {
          const ok = await this.evaluate("document.readyState === 'complete' && !!(window.__koreanSite && document.querySelector('#main-nav'))");
          if (ok) return;
        } catch {}
        await new Promise((r) => setTimeout(r, 40));
      }
      throw new Error("page did not boot: " + url);
    },
    async close() {
      try { ws.close(); } catch {}
      try { chrome.kill(); } catch {}
      try { rmSync(dir, { recursive: true, force: true }); } catch {}
    },
  };
  return page;
}

async function waitFor(page, expr, timeout = 8000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try { if (await page.evaluate(`!!(${expr})`)) return true; } catch {}
    await new Promise((r) => setTimeout(r, 40));
  }
  return false;
}

test("retention loop + paid AI conversion + strict member gate + zh/ko responsive QA", async (t) => {
  const site = await startSite();
  const page = await launchChrome();
  t.after(async () => {
    await page.close();
    await new Promise((r) => site.server.close(r));
  });

  await page.setSize(1280, 800, false);
  await page.open(`${site.origin}/index.html`);

  await t.test("7-day check-in strip, streak & milestone persistence across reload", async () => {
    const ok = await waitFor(page, "document.querySelector('#retention-checkin-strip') && document.querySelector('#retention-milestones')");
    assert.equal(ok, true, "retention widgets did not mount");

    // Trigger practice answer + 3D visit + perfect quiz
    await page.evaluate(`(() => {
      const api = window.__koreanSite;
      api.emitPracticeAnswer({ source: 'session', mode: 'choice', ok: true });
      api.recordRetentionEvent('seoul_3d');
      api.recordRetentionEvent('quiz_perfect');
      api.renderTodayLearning();
    })()`);

    const beforeReload = await page.evaluate(`({
      daysCount: document.querySelectorAll('#retention-checkin-strip .ret-day').length,
      checkedToday: document.querySelector('#retention-checkin-strip .ret-day.today.checked') !== null,
      msTotal: document.querySelectorAll('#retention-milestones .ret-ms-chip').length,
      msUnlocked: document.querySelectorAll('#retention-milestones .ret-ms-chip.unlocked').length,
      streakText: document.getElementById('retention-streak-summary')?.innerText || '',
      storedDays: JSON.parse(localStorage.getItem(window.__koreanSite.CHECKIN_DAYS_KEY) || '[]').length,
      sidebarItems: document.querySelectorAll('#main-nav button[data-panel], #main-nav a').length,
    })`);
    assert.equal(beforeReload.daysCount, 7);
    assert.equal(beforeReload.checkedToday, true);
    assert.equal(beforeReload.msTotal, 6);
    assert.ok(beforeReload.msUnlocked >= 3, "expected at least 3 milestones unlocked, got " + beforeReload.msUnlocked);
    assert.ok(beforeReload.storedDays >= 1);
    assert.equal(beforeReload.sidebarItems, 17);

    // Reload and confirm persistence
    await page.open(`${site.origin}/index.html`);
    await waitFor(page, "document.querySelector('#retention-checkin-strip')");
    const afterReload = await page.evaluate(`({
      checkedToday: document.querySelector('#retention-checkin-strip .ret-day.today.checked') !== null,
      msUnlocked: document.querySelectorAll('#retention-milestones .ret-ms-chip.unlocked').length,
    })`);
    assert.equal(afterReload.checkedToday, true);
    assert.ok(afterReload.msUnlocked >= 3);
  });

  await t.test("Continue where you left off shortcut renders and navigates cleanly", async () => {
    await page.evaluate(`(() => {
      const api = window.__koreanSite;
      api.markResume({ panel: 'grammar' });
      api.renderTodayLearning();
    })()`);
    const btnReady = await waitFor(page, "document.querySelector('#retention-continue-btn')");
    assert.equal(btnReady, true, "continue button missing");
    await page.evaluate("document.getElementById('retention-continue-btn').click()");
    const onGrammar = await waitFor(page, "document.querySelector('#panel-grammar.active')");
    assert.equal(onGrammar, true, "continue button did not navigate to grammar");
  });

  await t.test("Contextual Ask AI Tutor button from browse pre-fills AI panel prompt", async () => {
    await page.evaluate("window.__koreanSite.showPanel('browse')");
    const askReady = await waitFor(page, "document.querySelector('#panel-browse.active [data-ask-ai]')");
    assert.equal(askReady, true, "Ask AI button missing on browse cards");
    const expectedPrompt = await page.evaluate(`(() => {
      const btn = document.querySelector('#panel-browse [data-ask-ai]');
      const q = btn.getAttribute('data-ask-ai');
      btn.click();
      return q;
    })()`);
    assert.ok(expectedPrompt && expectedPrompt.length > 5);
    const aiReady = await waitFor(page, "document.querySelector('#panel-ai.active') && document.getElementById('ai-input')");
    assert.equal(aiReady, true, "did not navigate to AI panel");
    const inputVal = await page.evaluate("document.getElementById('ai-input').value");
    assert.equal(inputVal, expectedPrompt, "AI input was not pre-filled with contextual question");
  });

  await t.test("AI panel shows Free vs Member compare, interactive demo tabs, and strict member lock", async () => {
    const showcase = await page.evaluate(`({
      hasCompare: !!document.getElementById('ai-compare-card'),
      compareCols: document.querySelectorAll('#ai-compare-card .ai-compare-col').length,
      hasDemo: !!document.getElementById('ai-demo-showcase'),
      demoTabs: document.querySelectorAll('#ai-demo-showcase [data-ai-demo-tab]').length,
      demo0: document.getElementById('ai-demo-input')?.innerText || '',
      lockVisible: !document.getElementById('ai-member-lock-banner')?.hidden,
      lockText: document.getElementById('ai-member-lock-text')?.innerText || '',
    })`);
    assert.equal(showcase.hasCompare, true);
    assert.equal(showcase.compareCols, 2);
    assert.equal(showcase.hasDemo, true);
    assert.equal(showcase.demoTabs, 3);
    assert.equal(showcase.lockVisible, true);
    assert.match(showcase.lockText, /会员/);

    // Switch demo tab 0 -> 1
    await page.evaluate("document.querySelector('[data-ai-demo-tab=\"1\"]').click()");
    const demo1 = await page.evaluate("document.getElementById('ai-demo-input')?.innerText || ''");
    assert.notEqual(demo1, showcase.demo0, "demo tab switch did not update sample");

    // Unauthenticated send: blocked, 0 /api/chat calls
    site.state.chatCalls = 0;
    await page.evaluate(`(() => {
      document.getElementById('ai-input').value = '안녕하세요';
      document.getElementById('ai-send').click();
    })()`);
    const loginBlocked = await waitFor(page, "document.querySelector('#panel-ai .ai-msg.system[data-code=\"login_required\"]')");
    assert.equal(loginBlocked, true);
    assert.equal(site.state.chatCalls, 0);

    // Authenticated NON-member: /api/membership returns isMember:false -> strictly locked on frontend, 0 /api/chat calls
    site.state.membership = { ok: true, isMember: false, quotaRemaining: 0 };
    await page.evaluate(`(() => {
      localStorage.setItem(${JSON.stringify(SESSION_KEY)}, JSON.stringify({
        access_token: 'non-member-token',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: { id: '33333333-3333-4333-8333-333333333333' }
      }));
      window.__aiMemberState = null;
      window.__koreanSite.state.aiChat.messages = [];
      window.__koreanSite.showPanel('ai', { force: true });
    })()`);
    const loadedNonMember = await waitFor(page, "window.__aiMemberState && window.__aiMemberState.loaded === true");
    assert.equal(loadedNonMember, true);
    site.state.chatCalls = 0;
    await page.evaluate(`(() => {
      document.getElementById('ai-input').value = '테스트 질문';
      document.getElementById('ai-send').click();
    })()`);
    const memberBlocked = await waitFor(page, "document.querySelector('#panel-ai .ai-msg.system[data-code=\"membership_required\"]')");
    assert.equal(memberBlocked, true, "non-member send was not strictly blocked");
    assert.equal(site.state.chatCalls, 0, "non-member send must not call /api/chat");
  });

  await t.test("zh & ko localization parity, 0 stray Chinese in ?lang=ko, 0 horizontal overflow on desktop & mobile", async () => {
    await page.evaluate("localStorage.clear()");
    for (const vp of [{ w: 1280, h: 800, m: false }, { w: 390, h: 844, m: true }]) {
      await page.setSize(vp.w, vp.h, vp.m);
      await page.open(`${site.origin}/index.html?lang=ko&panel=ai`);
      await waitFor(page, "document.querySelector('#panel-ai.active #ai-compare-card')");
      const koCheck = await page.evaluate(`({
        lang: document.documentElement.lang,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        sidebar: document.querySelectorAll('#main-nav button[data-panel], #main-nav a').length,
        aiText: document.getElementById('panel-ai')?.innerText || '',
      })`);
      assert.equal(koCheck.lang, "ko");
      assert.equal(koCheck.overflow, false, `overflow on ko ?panel=ai at ${vp.w}x${vp.h}`);
      assert.equal(koCheck.sidebar, 17);
      assert.equal(/[\u4e00-\u9fff]/.test(koCheck.aiText), false, `stray Chinese in ko ?panel=ai: ${koCheck.aiText.match(/[\u4e00-\u9fff]+/g)}`);

      await page.open(`${site.origin}/index.html?lang=ko`);
      await waitFor(page, "document.querySelector('#retention-checkin-strip')");
      const homeKo = await page.evaluate(`({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        retText: document.getElementById('retention-hub')?.innerText || '',
      })`);
      assert.equal(homeKo.overflow, false, `overflow on ko home at ${vp.w}x${vp.h}`);
      assert.equal(/[\u4e00-\u9fff]/.test(homeKo.retText), false, `stray Chinese in ko retention hub: ${homeKo.retText}`);
    }
    assert.deepEqual(page.consoleErrors, [], "unexpected console errors: " + page.consoleErrors.join("; "));
  });
});
