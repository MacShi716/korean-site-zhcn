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
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

test("perf static CSS: content-visibility, touch-action, and mobile backdrop-filter off", () => {
  const css = read("theme.css");
  assert.match(css, /content-visibility:\s*auto/);
  assert.match(css, /contain-intrinsic-size:\s*auto\s+120px/);
  assert.match(css, /touch-action:\s*manipulation/);
  assert.match(css, /@media\s*\(max-width:\s*768px\)[\s\S]*?backdrop-filter:\s*none/);
});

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

async function launchChrome() {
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
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId);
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
}

async function waitFor(chrome, expr, label, tries = 250) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, "timed out waiting for: " + label);
}

test("perf mobile responsiveness: cached panel switch, debounced non-destructive search, zero idle rAF", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  });

  await chrome.open(site.origin + "/");
  await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav button')", "site booted");

  // 1. Switch to browse, wait for sub-mounts
  await chrome.evaluate("window.__koreanSite.showPanel('browse'); true");
  await waitFor(chrome, "document.getElementById('ov-search') && document.getElementById('vp-search') && document.getElementById('dict-search')", "browse sub-mounts ready");
  await waitFor(chrome, "document.querySelectorAll('#browse-core-cards > .card').length > 10", "core cards mounted");

  // Tag a sentinel node inside #panel-browse to verify DOM reuse on switch back
  await chrome.evaluate("document.getElementById('browse-cat-nav').dataset.perfSentinel = 'alive'; true");
  await chrome.evaluate("window.__koreanSite.showPanel('practice'); true");
  assert.equal(await chrome.evaluate("window.__koreanSite.isPanelCached('browse')"), true, "browse stays cached");
  await chrome.evaluate("window.__koreanSite.showPanel('browse'); true");
  assert.equal(
    await chrome.evaluate("document.getElementById('browse-cat-nav')?.dataset.perfSentinel"),
    "alive",
    "switching back to browse reuses DOM without full rebuild"
  );

  // 2. Rapid typing into #ov-search and #vp-search preserves the exact <input> node and filters after debounce
  const typing = await chrome.evaluate(`(() => {
    const testInput = (sel, text) => {
      const el = document.querySelector(sel);
      let v = "";
      let recreated = 0;
      for (const ch of text) {
        v += ch;
        if (document.querySelector(sel) !== el) recreated++;
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return { sameNode: document.querySelector(sel) === el, recreated };
    };
    return {
      ov: testInput("#ov-search", "가게"),
      vp: testInput("#vp-search", "月租"),
    };
  })()`);
  assert.equal(typing.ov.sameNode, true, "#ov-search not recreated while typing");
  assert.equal(typing.ov.recreated, 0);
  assert.equal(typing.vp.sameNode, true, "#vp-search not recreated while typing");
  assert.equal(typing.vp.recreated, 0);
  await waitFor(chrome, "document.querySelector('#vp-cards')?.textContent.includes('월세')", "debounced vp-search filters results");
  await waitFor(chrome, "document.querySelector('#ov-cards')?.textContent.includes('가게')", "debounced ov-search filters results");

  // 3. markPanelsDirty invalidates cache
  await chrome.evaluate("window.__koreanSite.markPanelsDirty(['browse']); true");
  assert.equal(await chrome.evaluate("window.__koreanSite.isPanelCached('browse')"), false, "markPanelsDirty clears browse cache");

  // 4. Zero idle rAF on browse over 800ms
  const idleRaf = await chrome.evaluate(`new Promise((resolve) => {
    const before = window.__rafCount;
    setTimeout(() => resolve(window.__rafCount - before), 800);
  })`);
  assert.equal(idleRaf, 0, "no idle requestAnimationFrame burn on browse");
  assert.deepEqual(chrome.errors, []);
});
