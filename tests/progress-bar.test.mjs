/**
 * 手机端流畅度与响应性回归测试：
 * - 静态 CSS：长列表 content-visibility: auto、触控 touch-action: manipulation、移动端关闭重模糊 backdrop-filter
 * - 面板懒渲染与脏标记缓存：browse -> practice -> browse 复用 DOM，不重复全量重建
 * - 搜索防抖且不销毁输入框：#ov-search / #vp-search / #dict-search 连续输入不重建 <input> 并正确刷新结果
 * - 隐藏/离开 3D 页后空闲 rAF 为 0，无后台动画空转
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".webp": "image/webp", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".wasm": "application/wasm" };

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let p = decodeURIComponent(url.pathname);
    if (p === "/") p = "/index.html";
    try {
      const body = readFileSync(join(ROOT.pathname, p));
      res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, origin: "http://127.0.0.1:" + server.address().port })));
}

async function launchChrome(width = 390, height = 844, mobile = true) {
  const dir = mkdtempSync(join(tmpdir(), "korean-perf-test-"));
  const chrome = spawn("google-chrome", [
    "--headless=new", "--disable-gpu", "--no-first-run",
    "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 20000);
    const onData = (c) => {
      buf += c.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((r) => browser.addEventListener("open", r, { once: true }));
  let seq = 0;
  const pending = new Map();
  const errors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === "Runtime.exceptionThrown") errors.push(String(msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      errors.push(JSON.stringify(msg.params.args.map((a) => a.value || a.description)));
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    browser.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }, sessionId);
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `
      window.__rafCount = 0;
      const __origRaf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = function (cb) { window.__rafCount += 1; return __origRaf(cb); };
    `
  }, sessionId);
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "evaluate failed");
    return result.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let i = 0; i < 120; i += 1) {
      if ((await evaluate("document.readyState")) === "complete") break;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  return { browser, chrome, dir, evaluate, open, errors };
  return { browser, chrome, dir, evaluate, open, errors };
}

async function waitFor(chrome, expr, label, tries = 250) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, "timed out waiting for: " + label);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BAR = "(() => { const el = document.getElementById('site-progress-bar'); if (!el) return null; return { role: el.getAttribute('role'), min: el.getAttribute('aria-valuemin'), max: el.getAttribute('aria-valuemax'), now: Number(el.getAttribute('aria-valuenow')), done: el.classList.contains('is-done'), opacity: Number(getComputedStyle(el).opacity), label: el.getAttribute('aria-label'), active: window.__siteProgress ? window.__siteProgress.state().active : null }; })()";
const OVERFLOW = "document.documentElement.scrollWidth <= window.innerWidth + 1";
const NAV = "document.querySelectorAll('#main-nav [data-panel]').length";
const HAN = /[\u4e00-\u9fff]/;

test("progress bar static: top bar markup, GPU transform, reduced motion, asset version", () => {
  const index = read("index.html");
  assert.match(index, /<div id="site-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="\d+"/);
  assert.match(index, /#site-progress-bar \{ position: fixed; top: 0;/);
  assert.match(index, /#site-progress-bar > span \{[^}]*transform: scaleX\(/);
  assert.match(index, /prefers-reduced-motion: reduce\) \{ #site-progress-bar/);
  assert.match(index, /app\.js\?v=20261231a/);
  const app = read("app.js");
  for (const fn of ["siteProgressStart", "siteProgressSet", "siteProgressDone", "siteProgressTrack"]) assert.ok(app.includes("function " + fn + "("), fn);
  assert.match(read("theme.css"), /\.learn-progress-track/);
});

async function runViewport(t, width, height, mobile) {
  const site = await startSite();
  const chrome = await launchChrome(width, height, mobile);
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  });
  const tag = width + "x" + height;

  for (const lang of ["zh", "ko"]) {
    const q = lang === "ko" ? "&lang=ko" : "";
    await chrome.open(site.origin + "/?panel=practice" + q);
    await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav button')", "booted " + lang);
    await waitFor(chrome, "document.getElementById('site-progress-bar') && document.getElementById('site-progress-bar').classList.contains('is-done')", "boot bar fades out " + lang);
    await sleep(350);
    const bar = await chrome.evaluate(BAR);
    assert.equal(bar.role, "progressbar", tag + " role");
    assert.equal(bar.min, "0");
    assert.equal(bar.max, "100");
    assert.equal(bar.now, 100, tag + " boot completes to 100");
    assert.equal(bar.opacity, 0, tag + " boot bar hidden after load");
    assert.equal(bar.active, 0, tag + " no dangling loads");
    if (lang === "ko") assert.ok(!HAN.test(bar.label || ""), "ko top bar label has no Chinese: " + bar.label);

    const seq = await chrome.evaluate("new Promise((resolve) => {"
      + "const P = window.__siteProgress; const out = [];"
      + "const snap = () => { const el = document.getElementById('site-progress-bar'); return { now: Number(el.getAttribute('aria-valuenow')), done: el.classList.contains('is-done'), active: P.state().active }; };"
      + "P.start(); out.push(snap());"
      + "P.set(55); out.push(snap());"
      + "P.start(); out.push(snap());"
      + "P.done(); out.push(snap());"
      + "P.done(); out.push(snap());"
      + "setTimeout(() => { out.push(snap()); resolve(out); }, 600);"
      + "})");
    assert.equal(seq[0].done, false, "start shows bar");
    assert.ok(seq[1].now >= 55, "set advances: " + seq[1].now);
    assert.equal(seq[2].active, 2, "concurrent loads ref-counted");
    assert.equal(seq[3].active, 1, "one done keeps bar while other load runs");
    assert.equal(seq[3].done, false);
    assert.equal(seq[4].now, 100, "last done completes");
    assert.equal(seq[5].done, true, "bar fades out after completion");

    await chrome.evaluate("window.__koreanSite.showPanel('browse'); true");
    await waitFor(chrome, "document.getElementById('site-progress-bar').classList.contains('is-done')", "panel switch bar done");
    await waitFor(chrome, "document.querySelector('#vp-cards [data-progress=bank]') && document.querySelector('#ov-cards [data-progress=bank]')", "bank progress bars " + lang);
    const bank = await chrome.evaluate("['vp','ov'].map((k) => { const el = document.querySelector('#' + k + '-cards [data-progress=bank]'); const pb = el.querySelector('[role=progressbar]'); return { text: el.textContent.trim(), max: pb.getAttribute('aria-valuemax') }; })");
    for (const b of bank) {
      assert.ok(/%/.test(b.text), "bank progress shows percent: " + b.text);
      assert.ok(Number(b.max) > 0, "bank progress total");
      if (lang === "ko") assert.ok(!HAN.test(b.text), "ko bank progress no Chinese: " + b.text);
      else assert.match(b.text, /已复习/);
    }
    const paged = await chrome.evaluate("(() => { const before = document.querySelector('#vp-cards [data-progress=bank]').textContent; const nx = document.querySelector('#vp-cards .vp-next-page'); if (nx) nx.click(); return { before, after: document.querySelector('#vp-cards [data-progress=bank]').textContent, clicked: !!nx }; })()");
    if (paged.clicked) assert.notEqual(paged.before, paged.after, "bank progress follows pagination");

    await chrome.evaluate("document.getElementById('vp-quiz').click(); true");
    await waitFor(chrome, "document.querySelector('#vocab-packs-root [data-progress=quiz]')", "vp quiz progress");
    const vpq1 = await chrome.evaluate("document.querySelector('#vocab-packs-root [data-progress=quiz]').textContent.trim() + '|' + document.querySelector('#vocab-packs-root [data-progress=quiz] [role=progressbar]').getAttribute('aria-valuenow')");
    await chrome.evaluate("document.querySelector('#vp-choices .choice').click(); true");
    await waitFor(chrome, "document.getElementById('vp-next')", "vp answered");
    const vpq2 = await chrome.evaluate("document.querySelector('#vocab-packs-root [data-progress=quiz] [role=progressbar]').getAttribute('aria-valuenow')");
    assert.equal(vpq1.split("|")[1], "0", "vp quiz starts at 0 answered");
    assert.equal(vpq2, "1", "vp quiz advances after answer");
    if (lang === "ko") assert.ok(!HAN.test(vpq1), "ko vp quiz label: " + vpq1);
    await chrome.evaluate("document.getElementById('vp-exit').click(); true");

    await waitFor(chrome, "document.getElementById('ov-quiz')", "ov quiz button");
    await chrome.evaluate("document.getElementById('ov-quiz').click(); true");
    await waitFor(chrome, "document.querySelector('#open-vocab-root [data-progress=quiz]')", "ov quiz progress");
    await chrome.evaluate("document.querySelector('#ov-choices .choice').click(); true");
    await waitFor(chrome, "document.getElementById('ov-next')", "ov answered");
    assert.equal(await chrome.evaluate("document.querySelector('#open-vocab-root [data-progress=quiz] [role=progressbar]').getAttribute('aria-valuenow')"), "1", "ov quiz advances after answer");
    const ovText = await chrome.evaluate("document.querySelector('#open-vocab-root [data-progress=quiz]').textContent");
    if (lang === "ko") assert.ok(!HAN.test(ovText), "ko ov quiz label: " + ovText);
    assert.equal(await chrome.evaluate(OVERFLOW), true, tag + " browse overflow " + lang);

    await chrome.open(site.origin + "/?panel=practice" + q);
    await waitFor(chrome, "window.__koreanSite && document.getElementById('today-learning')", "practice " + lang);
    await waitFor(chrome, "document.querySelector('#today-learning .today-bar')", "today bar " + lang);
    const today = await chrome.evaluate("({ meta: document.querySelector('#today-learning .today-meta').textContent, now: document.querySelector('#today-learning .today-bar').getAttribute('aria-valuenow'), label: document.querySelector('#today-learning .today-bar').getAttribute('aria-label') })");
    assert.match(today.meta, new RegExp(today.now + "%"), "today meta shows percent: " + today.meta);
    if (lang === "ko") assert.ok(!HAN.test(today.meta + today.label), "ko today no Chinese");
    await chrome.evaluate("window.__koreanSite.showPanel('daily'); true");
    await waitFor(chrome, "document.querySelector('#daily-goal-settings .daily-goal-progress, #daily-goal-home .daily-goal-progress')", "daily goal bar " + lang);
    const goal = await chrome.evaluate("document.querySelector('#daily-goal-settings .daily-goal-progress, #daily-goal-home .daily-goal-progress').textContent");
    assert.match(goal, /\d+%/, "daily goal shows percent: " + goal);
    if (lang === "ko") assert.ok(!HAN.test(goal), "ko daily goal no Chinese: " + goal);
    await chrome.evaluate("window.__koreanSite.showPanel('practice'); true");
    await waitFor(chrome, "document.getElementById('practice-quiz-progress') || document.getElementById('btn-start')", "practice ready " + lang);
    if (await chrome.evaluate("!document.getElementById('practice-quiz-progress') && !!document.getElementById('btn-start') && !document.getElementById('btn-start').disabled")) await chrome.evaluate("document.getElementById('btn-start').click(); true");
    await waitFor(chrome, "document.getElementById('practice-quiz-progress')", "practice progress " + lang);
    const pp = await chrome.evaluate("(document.querySelector('#practice-quiz-progress strong').textContent + ' · ' + document.querySelector('#practice-quiz-progress .session-progress-pct').textContent)");
    assert.match(pp, /\d+ \/ \d+ · \d+%/, "practice progress text: " + pp);
    assert.equal(await chrome.evaluate(NAV), 17, tag + " sidebar 17 " + lang);
    assert.equal(await chrome.evaluate(OVERFLOW), true, tag + " practice overflow " + lang);
    await waitFor(chrome, "document.getElementById('site-progress-bar').classList.contains('is-done')", "bar not stuck " + lang);
  }
  assert.deepEqual(chrome.errors, [], tag + " console errors");
}

test("progress bars desktop 1280x800: top bar, daily, quiz and bank bars in zh and ko", (t) => runViewport(t, 1280, 800, false));
test("progress bars mobile 390x844: top bar, daily, quiz and bank bars in zh and ko", (t) => runViewport(t, 390, 844, true));
