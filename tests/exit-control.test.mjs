/**
 * 全站退出：每个页面都有显眼「退出」，Esc 可离开弹窗 / 学习模式 / 子页面。
 * 顶层关不掉标签时显示已退出，学习记录和登录状态都保留。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const PAGES = [
  "index.html",
  "translate.html",
  "nebula.html",
  "404.html",
  "auth/preview.html",
  "auth/forgot.html",
  "auth/recovery.html",
];

test("every site page wires a visible Exit button, stylesheet, script, and Esc hint", () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /id="site-exit-btn"/, page);
    assert.match(html, /exit-control\.css/, page);
    assert.match(html, /exit-control\.js/, page);
    assert.match(html, />退出</, page);
  }
  const js = read("exit-control.js");
  assert.match(js, /Escape/);
  assert.match(js, /site-exited/);
  assert.match(js, /reenterSite/);
  assert.doesNotMatch(js, /localStorage\.clear|signOut|logout|退出登录/);
  assert.match(read("survival-cards.mjs"), /close: "退出"/);
  assert.match(read("scene3d/seoul-ui.mjs"), /data-exit="1"/);
  assert.match(read("topik-mock-client.mjs"), /id="topik-mock-exit"/);
  assert.match(read("app.js"), /placementClose: "退出"/);
});

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: "http://127.0.0.1:" + server.address().port }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-exit-"));
  const chrome = spawn("google-chrome", [
    "--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0",
    "--user-data-dir=" + dir, "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 20000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => { browser.addEventListener("open", resolve, { once: true }); });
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
    } else if (msg.method === "Runtime.exceptionThrown") {
      errors.push(msg.params.exceptionDetails && (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    browser.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Runtime.enable", {}, sessionId);
  await send("Page.enable", {}, sessionId);
  async function evaluate(expression) {
    const out = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (out.exceptionDetails) throw new Error(out.exceptionDetails.exception?.description || out.exceptionDetails.text);
    return out.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    const start = Date.now();
    while (Date.now() - start < 12000) {
      const ready = await evaluate("document.readyState");
      if (ready === "complete") break;
      await new Promise((r) => setTimeout(r, 40));
    }
  }
  async function setSize(width, height, mobile) {
    await send("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile,
    }, sessionId);
  }
  async function pressEscape() {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }, sessionId);
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }, sessionId);
  }
  return {
    errors, evaluate, open, setSize, pressEscape,
    close() { try { browser.close(); } catch { /* noop */ } chrome.kill("SIGTERM"); },
  };
}

async function waitFor(chrome, expr, label, ms = 8000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (await chrome.evaluate(expr)) return true;
    await new Promise((r) => setTimeout(r, 40));
  }
  throw new Error("timeout: " + label);
}

test("browser: Exit is visible on desktop and phone, and layered Esc/click leave modes without wiping data", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.setSize(1280, 800, false);
  await chrome.open(site.origin + "/index.html");
  await waitFor(chrome, "document.getElementById('site-exit-btn') && window.__koreanSite && document.getElementById('question-stem')", "home ready");
  const desktop = await chrome.evaluate(`(() => {
    const b = document.getElementById('site-exit-btn');
    const r = b.getBoundingClientRect();
    return { text: b.textContent, visible: r.width > 40 && r.height > 24 && r.top >= 0 && r.bottom <= innerHeight, overflow: document.documentElement.scrollWidth <= innerWidth };
  })()`);
  assert.equal(desktop.text, "退出");
  assert.equal(desktop.visible, true, JSON.stringify(desktop));
  assert.equal(desktop.overflow, true);

  await chrome.setSize(390, 844, true);
  await chrome.open(site.origin + "/index.html");
  await waitFor(chrome, "document.getElementById('site-exit-btn') && window.__koreanSite && window.__koreanSite.session && document.getElementById('question-stem')", "mobile home");
  const mobile = await chrome.evaluate(`(() => {
    const b = document.getElementById('site-exit-btn');
    const r = b.getBoundingClientRect();
    const a = getComputedStyle(b, '::after');
    const ah = a.content && a.content !== 'none' ? parseFloat(a.height) : 0;
    return { text: b.textContent, h: Math.max(r.height, ah), w: r.width, overflow: document.documentElement.scrollWidth <= innerWidth, inView: r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 };
  })()`);
  assert.equal(mobile.text, "退出");
  assert.ok(mobile.h >= 33 && mobile.w >= 44, JSON.stringify(mobile));
  assert.equal(mobile.overflow, true);
  assert.equal(mobile.inView, true);

  await chrome.evaluate(`localStorage.setItem('koreanSite_exit_probe_v1', 'keep-me'); true`);
  const sessionBefore = await chrome.evaluate("!!(window.__koreanSite && window.__koreanSite.session)");
  assert.equal(sessionBefore, true);
  await chrome.evaluate("document.getElementById('site-exit-btn').click(); true");
  await waitFor(chrome, "/本轮已退出/.test(document.querySelector('#panel-practice').innerText)", "practice round exited");
  assert.equal(await chrome.evaluate("window.__koreanSite.session"), null);
  assert.equal(await chrome.evaluate("localStorage.getItem('koreanSite_exit_probe_v1')"), "keep-me");
  assert.match(await chrome.evaluate("document.getElementById('site-exit-live').textContent"), /已退出当前学习/);

  await chrome.evaluate("window.__koreanSite.showPanel('grammar'); true");
  await waitFor(chrome, "document.querySelector('#panel-grammar.active')", "grammar panel");
  await chrome.pressEscape();
  await waitFor(chrome, "document.querySelector('#panel-practice.active')", "Esc returns to practice");

  await waitFor(chrome, "window.__todayLearning", "today learning ready");
  await chrome.evaluate("window.__koreanSite.openPlacement(); true");
  await waitFor(chrome, "document.getElementById('placement-modal') && document.getElementById('placement-close')", "placement open");
  assert.equal(await chrome.evaluate("document.getElementById('placement-close').textContent"), "退出");
  await chrome.pressEscape();
  await waitFor(chrome, "!document.getElementById('placement-modal')", "Esc closes placement");

  await chrome.evaluate("document.getElementById('site-exit-btn').click(); true");
  await waitFor(chrome, "document.getElementById('site-exited') && !document.getElementById('site-exited').hidden", "top-level exited state");
  assert.match(await chrome.evaluate("document.getElementById('site-exited').innerText"), /已退出/);
  assert.equal(await chrome.evaluate("localStorage.getItem('koreanSite_exit_probe_v1')"), "keep-me");
  await chrome.evaluate("document.getElementById('site-reenter-btn').click(); true");
  await waitFor(chrome, "!document.getElementById('site-exited') || document.getElementById('site-exited').hidden", "reenter");
  assert.equal(await chrome.evaluate("document.body.classList.contains('site-exited-lock')"), false);

  for (const path of ["/translate.html", "/nebula.html", "/auth/preview.html", "/404.html"]) {
    await chrome.open(site.origin + path);
    await waitFor(chrome, "document.getElementById('site-exit-btn')", path + " exit");
    const info = await chrome.evaluate(`(() => {
      const b = document.getElementById('site-exit-btn');
      const r = b.getBoundingClientRect();
      return { text: b.textContent, visible: r.width > 36 && r.height > 24 && getComputedStyle(b).visibility !== 'hidden' };
    })()`);
    assert.equal(info.text, "退出", path);
    assert.equal(info.visible, true, path + " " + JSON.stringify(info));
  }

  await chrome.open(site.origin + "/translate.html");
  await waitFor(chrome, "document.getElementById('site-exit-btn')", "translate ready");
  await chrome.evaluate("document.getElementById('site-exit-btn').click(); true");
  await waitFor(chrome, "/index\\.html/.test(location.pathname)", "translate exit goes home");

  await chrome.open(site.origin + "/index.html?panel=survival-cards");
  await waitFor(chrome, "document.querySelector('#panel-survival-cards [data-sc-show]')", "survival cards");
  await chrome.evaluate("document.querySelector('#panel-survival-cards [data-sc-show]').click(); true");
  await waitFor(chrome, "document.getElementById('sc-overlay')", "survival overlay");
  assert.match(await chrome.evaluate("document.getElementById('sc-ov-close').textContent"), /退出/);
  await chrome.evaluate("document.getElementById('site-exit-btn').click(); true");
  await waitFor(chrome, "!document.getElementById('sc-overlay')", "header exit closes overlay");
  assert.equal(await chrome.evaluate("!!document.querySelector('#panel-survival-cards.active')"), true);

  assert.deepEqual(chrome.errors, []);
});
