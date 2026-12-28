/**
 * 韩语界面（给韩国老师看的 ?lang=ko 直达链接）：
 * - I18N.zh 的每个键在 i18n-ko.js 里都有且非空
 * - ?lang=ko / ?lang=ko&panel=browse 首屏直接是韩语（html lang=ko，不先闪中文）
 * - 主要面板在韩语界面没有未标注的中文界面文字
 * - 侧栏仍为 17 项
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import vm from "node:vm";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

function zhKeys() {
  const app = read("app.js");
  const s = app.indexOf("const I18N = {");
  const e = app.indexOf("\n};", s);
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(app.slice(s, e + 3) + ";globalThis.__zh = I18N.zh;", ctx);
  return ctx.__zh;
}
function pack(file, globalName) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(read(file), ctx);
  return ctx.window[globalName];
}

test("ko i18n: every I18N.zh key exists and is non-empty in i18n-ko.js", () => {
  const zh = zhKeys();
  const ko = pack("i18n-ko.js", "__I18N_KO");
  const en = pack("i18n-en.js", "__I18N_EN");
  const keys = Object.keys(zh);
  assert.ok(keys.length > 600, "zh dictionary loaded");
  assert.deepEqual(keys.filter((k) => ko[k] == null || String(ko[k]).trim() === ""), [], "missing ko keys");
  assert.deepEqual(keys.filter((k) => en[k] == null || String(en[k]).trim() === ""), [], "missing en keys");
  for (const k of ["todayLevel", "todayUntested", "todayStepReviewN", "todayStepReviewNone", "todayStepGrammar", "todayStepReading", "todayStepHangul", "todayDoneSteps", "todayStreak", "todayGoal", "todayRetest", "todayExpand", "todayCollapse", "placementHint", "placementNeedAll", "placementResult", "placementClose", "importModeMerge", "importModeOverwrite", "importOverwriteConfirm"]) {
    assert.ok(ko[k] && String(ko[k]).trim(), "ko key " + k);
  }
});

test("ko i18n: ?lang= support is wired in the head pre-boot and app.js, assets bumped", () => {
  const index = read("index.html");
  assert.match(index, /URLSearchParams\(location\.search\)\.get\("lang"\)/);
  assert.ok(index.includes("?v=20261229c") && index.includes("i18n-ko.js"), "ko pack version");
  assert.match(index, /app\.js\?v=20261229c/);
  assert.ok(index.indexOf("URLSearchParams(location.search)") < index.indexOf("</head>"), "pre-boot runs in head before first paint");
  assert.match(read("app.js"), /function readUrlUiLang\(\)/);
});

const ROOT = new URL("..", import.meta.url);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png" };

function startSite() {
  const requests = [];
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    requests.push(path);
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404); res.end("missing"); }
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, requests, origin: "http://127.0.0.1:" + server.address().port })));
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-ko-i18n-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 20000);
    const onData = (chunk) => { buf += chunk.toString(); const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); resolve(m[1]); } };
    chrome.stderr.on("data", onData); chrome.stdout.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => browser.addEventListener("open", resolve, { once: true }));
  let seq = 0;
  const pending = new Map();
  const errors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result); }
    if (msg.method === "Runtime.exceptionThrown") errors.push(String(msg.params.exceptionDetails.text) + " " + JSON.stringify(msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(JSON.stringify(msg.params.args.map((a) => a.value || a.description)));
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); browser.send(JSON.stringify({ id, method, params, sessionId })); });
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
    for (let i = 0; i < 100; i += 1) { if ((await evaluate("document.readyState")) === "complete") break; await new Promise((r) => setTimeout(r, 50)); }
  }
  return { browser, chrome, evaluate, open, send, sessionId, errors };
}


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 可见的汉字：排除标了 lang="zh-CN" 的中文学习内容，以及汉字（한자）写法本身。
const SCAN = `(function(){
  const HAN = /[\\u4e00-\\u9fff]/;
  const out = [];
  const vis = (el) => el && !el.closest('[hidden]') && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue.trim();
    if (!t || !HAN.test(t)) continue;
    const el = n.parentElement;
    if (!el || /^(script|style|noscript)$/i.test(el.tagName) || !vis(el)) continue;
    const lg = (el.closest('[lang]') || {}).lang || '';
    if (lg === 'zh-CN') continue;
    if (el.closest('.gloss-hanja, .badge.hanja, .hanja')) continue;
    if (/[가-힣]/.test(t) && !/[^가-힣 ()（）\u4e00-\u9fff-]/.test(t)) continue;
    if (!/[가-힣]/.test(t) && !/[^\s()（）\[\]·,，、\u4e00-\u9fff-]/.test(t)) continue;
    out.push(t.slice(0, 80));
  }
  for (const el of document.querySelectorAll('[aria-label],[title],[placeholder]')) {
    if (!vis(el)) continue;
    for (const a of ['aria-label', 'title', 'placeholder']) { const v = el.getAttribute(a); if (v && HAN.test(v)) out.push('@' + a + ':' + v.slice(0, 80)); }
  }
  if (HAN.test(document.title)) out.push('title:' + document.title);
  return [...new Set(out)];
})()`;

const STATE = "({ uiLang: window.__koreanSite.getState().uiLang, lang: document.documentElement.lang, nav: document.querySelectorAll('#main-nav [data-panel]').length, koPack: !!window.__I18N_KO })";

test("ko i18n: ?lang=ko boots straight into Korean and key panels have no stray Chinese UI text", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); site.server.close(); });
  await chrome.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, chrome.sessionId);
  await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__earlyLang = [];window.__bodyLang = '';new MutationObserver(function(){ if (!window.__bodyLang && document.body) window.__bodyLang = document.documentElement.lang; }).observe(document, { childList: true, subtree: true });document.addEventListener('readystatechange', function(){ window.__earlyLang.push(document.readyState + ':' + document.documentElement.lang); });" }, chrome.sessionId);

  for (const q of ["?lang=ko", "?lang=ko&panel=browse", "?lang=KO&panel=about"]) {
    await chrome.open(site.origin + "/index.html" + q);
    await sleep(1500);
    const st = await chrome.evaluate(STATE);
    assert.equal(st.uiLang, "ko", q + " uiLang");
    assert.equal(st.lang, "ko", q + " html lang");
    assert.equal(st.nav, 17, q + " sidebar 17");
    assert.equal(st.koPack, true, q + " i18n-ko loaded");
    const early = await chrome.evaluate("({ body: window.__bodyLang, states: window.__earlyLang })");
    assert.equal(early.body, "ko", q + " html lang is ko before body is parsed: " + JSON.stringify(early));
    assert.ok(early.states.length && early.states.every((x) => String(x).endsWith("ko")), q + " no Chinese flash, early=" + JSON.stringify(early));
  }

  for (const p of ["about", "features", "site-status", "daily", "browse", "survival-cards", "3d", "settings", "practice", "review-hub"]) {
    await chrome.open(site.origin + "/index.html?lang=ko&panel=" + p);
    await sleep(p === "3d" || p === "browse" ? 3500 : 2000);
    await chrome.evaluate("document.querySelectorAll('details').forEach(d => d.open = true); true");
    const st = await chrome.evaluate(STATE);
    assert.equal(st.uiLang, "ko", p + " uiLang");
    assert.equal(st.nav, 17, p + " sidebar");
    const stray = await chrome.evaluate(SCAN);
    assert.deepEqual(stray, [], p + " stray Chinese UI: " + JSON.stringify(stray));
  }

  await chrome.open(site.origin + "/index.html?lang=ko&panel=browse");
  await sleep(3000);
  for (const col of ["packs", "nikl-graded", "wikt-ext", "tatoeba-ko-zh", "hanja-synonyms"]) {
    await chrome.evaluate("document.querySelector('#browse-cat-nav [data-bnav=" + col + "]').click(); true");
    await sleep(1800);
    await chrome.evaluate("document.querySelectorAll('details').forEach(d => d.open = true); true");
    const stray = await chrome.evaluate(SCAN);
    assert.deepEqual(stray, [], "browse " + col + " stray Chinese UI: " + JSON.stringify(stray));
  }
  const packTitles = await chrome.evaluate("[...document.querySelectorAll('#ov-collections .chip')].map(b => b.textContent).join('|')");
  assert.match(packTitles, /국립국어원/);

  await chrome.open(site.origin + "/index.html?lang=ko&panel=about");
  await sleep(1200);
  await chrome.evaluate("document.querySelector('#ui-lang-seg button[data-lang=zh]').click(); true");
  await sleep(800);
  let st = await chrome.evaluate(STATE);
  assert.equal(st.uiLang, "zh");
  assert.equal(st.lang, "zh-CN");
  assert.match(await chrome.evaluate("location.search"), /lang=zh/);
  await chrome.evaluate("document.querySelector('#ui-lang-seg button[data-lang=en]').click(); true");
  await sleep(1200);
  st = await chrome.evaluate(STATE);
  assert.equal(st.uiLang, "en");
  assert.equal(st.lang, "en");

  await chrome.open(site.origin + "/index.html?lang=zh");
  await sleep(1000);
  st = await chrome.evaluate(STATE);
  assert.equal(st.uiLang, "zh");

  assert.deepEqual(chrome.errors, [], "console errors");
});
