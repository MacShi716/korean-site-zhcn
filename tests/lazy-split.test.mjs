/**
 * 首页拆分：主脚本外置、韩语文案和设置/AI 面板按需加载，行为不变。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, rmSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
};

const requested = [];
function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    requested.push(url.pathname);
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const q = path.indexOf("?");
    if (q >= 0) path = path.slice(0, q);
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
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-split-"));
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
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => { browser.addEventListener("open", resolve, { once: true }); });
  let seq = 0;
  const pending = new Map();
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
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
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "evaluate failed");
    return result.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let i = 0; i < 80; i += 1) {
      const ready = await evaluate("document.readyState");
      if (ready === "complete") break;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  return { browser, chrome, dir, evaluate, open, sessionId, send };
}

const DRAFT_KEY = "koreanSite_zhcn_draft_v01";
const setLang = (lang) => `window.__errs = []; addEventListener("error", (e) => window.__errs.push(String(e.message || e.type) + " " + (e.filename || (e.target && e.target.src) || "")), true); addEventListener("unhandledrejection", (e) => window.__errs.push("rej " + String(e.reason && e.reason.stack || e.reason))); try { localStorage.clear(); localStorage.setItem(${JSON.stringify(DRAFT_KEY)}, ${JSON.stringify(JSON.stringify({ version: 1 }))}.replace('{', '{"uiLang":"' + ${JSON.stringify(lang)} + '",')); } catch (e) {}`;

async function boot(chrome, origin, source, path = "/") {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source }, chrome.sessionId);
  requested.length = 0;
  await chrome.open(`${origin}${path}`);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
  return chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (window.__koreanSite) return resolve(true);
      if (++n > 400) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
}
const waitFor = (chrome, expr) => chrome.evaluate(`new Promise((resolve) => {
  let n = 0;
  (function wait() {
    let v; try { v = (${expr}); } catch (e) { v = false; }
    if (v) return resolve(v);
    if (++n > 400) return resolve(false);
    setTimeout(wait, 25);
  })();
})`);

test("index.html is small and the main script lives in app.js", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(Buffer.byteLength(html) < 60000, `index.html is ${Buffer.byteLength(html)} bytes`);
  assert.match(html, /<script src="app\.js\?v=\d{8}[a-z]"><\/script>/);
  assert.equal(/const I18N = \{/.test(html), false);
});

test("lazy split keeps behaviour", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* best effort */ }
  });

  await t.test("Chinese UI: the Korean strings are not downloaded; header is Chinese", async () => {
    assert.equal(await boot(chrome, site.origin, setLang("zh")), true);
    assert.equal(await chrome.evaluate("window.__koreanSite.t('brandName')"), "与你同行");
    assert.equal(requested.some((p) => /\/i18n-(en|ko)\.js$/.test(p)), false, requested.join(" "));
    assert.ok(requested.some((p) => p.endsWith("/app.js")));
  });

  await t.test("saved Korean UI: strings load before the first render (no Chinese/English flash)", async () => {
    await boot(chrome, site.origin, setLang("ko"));
    assert.ok(requested.some((p) => p.endsWith("/i18n-ko.js")));
    assert.equal(await chrome.evaluate("window.__koreanSite.t('brandName')"), "당신과 동행");
    assert.match(await chrome.evaluate("document.body.textContent"), /당신과 동행/);
  });

  await t.test("saved English UI: English strings load before the first render", async () => {
    await boot(chrome, site.origin, setLang("en"));
    assert.ok(requested.some((p) => p.endsWith("/i18n-en.js")));
    assert.equal(requested.some((p) => p.endsWith("/i18n-ko.js")), false);
    assert.equal(await chrome.evaluate("window.__koreanSite.t('brandName')"), "Together With You");
  });

  await t.test("Chinese UI still falls back to English for the few keys zh lacks", async () => {
    await boot(chrome, site.origin, setLang("zh"));
    assert.equal(await chrome.evaluate("window.__koreanSite.t('gprompt_choice')"), await chrome.evaluate("I18N_EN_FALLBACK.gprompt_choice"));
    assert.equal(await chrome.evaluate("window.__koreanSite.t('no_such_key_x')"), "no_such_key_x");
  });

  await t.test("switching to English at runtime fetches the strings and re-renders", async () => {
    await boot(chrome, site.origin, setLang("zh"));
    await chrome.evaluate("document.querySelector('#ui-lang-seg button[data-lang=\"en\"]').click()");
    assert.equal(await waitFor(chrome, "window.__koreanSite.t('brandName') === 'Together With You' && document.body.textContent.includes('Together With You')"), true);
  });

  await t.test("switching to 한국어 at runtime fetches the strings and re-renders", async () => {
    await boot(chrome, site.origin, setLang("zh"));
    await chrome.evaluate("document.querySelector('#ui-lang-seg button[data-lang=\"ko\"]').click()");
    const ok = await waitFor(chrome, "window.__koreanSite.t('brandName') === '당신과 동행' && document.body.textContent.includes('당신과 동행')");
    assert.equal(ok, true);
    assert.equal(await chrome.evaluate("window.__koreanSite.getState().uiLang"), "ko");
  });

  await t.test("settings and AI panels load on first open (deep link and menu)", async () => {
    await boot(chrome, site.origin, setLang("zh"), "/?panel=settings");
    const diag = () => chrome.evaluate("JSON.stringify({ errs: window.__errs, panel: document.querySelector('.panel.active') && document.querySelector('.panel.active').id, html: (document.querySelector('#panel-settings') || {}).innerHTML ? document.querySelector('#panel-settings').innerHTML.slice(0, 200) : '', real: Object.keys(window.__lazyPanelReal || {}) })");
    assert.equal(await waitFor(chrome, "!!document.querySelector('#panel-settings #s-account')"), true, await diag());
    await chrome.evaluate("window.__koreanSite.showPanel('ai')");
    assert.equal(await waitFor(chrome, "!!document.querySelector('#panel-ai #ai-guide, #panel-ai #ai-gate-box')"), true);
    await chrome.evaluate("window.__koreanSite.showPanel('settings')");
    assert.equal(await chrome.evaluate("!!document.querySelector('#panel-settings #s-account')"), true, "second open is synchronous");
  });

  await t.test("panels are prefetched after load, so the first open is usually instant", async () => {
    await boot(chrome, site.origin, setLang("zh"));
    assert.equal(await waitFor(chrome, "!!(window.__lazyPanelReal.renderAI && window.__lazyPanelReal.renderSettings)"), true);
  });
});
