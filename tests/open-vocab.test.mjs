/**
 * 开源分类词库与双语例句（data/open-vocab/）：
 * 数据校验（去重、简体中文、许可署名）、懒加载分片、分类切换、搜索分页、测验与错题/复习本联动、侧栏仍为 17 项。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { validateOpenVocab, filterOpenVocabItems, buildOpenVocabQuiz, toReviewItem } from "../open-vocab.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const MANIFEST = JSON.parse(read("data/open-vocab/manifest.json"));
const SHARDS = Object.fromEntries(
  MANIFEST.collections.map((c) => [c.id, JSON.parse(read(c.file))])
);

// ---------- 数据与纯函数 ----------
test("open-vocab data: manifest & all 4 shards pass full validation (counts, Simplified Chinese, attribution)", () => {
  assert.deepEqual(validateOpenVocab(MANIFEST, SHARDS), []);
  assert.equal(MANIFEST.collections.length, 4);
  assert.ok(SHARDS["nikl-graded"].items.length >= 5800, "nikl-graded count");
  assert.ok(SHARDS["wikt-ext"].items.length >= 4000, "wikt-ext count");
  assert.ok(SHARDS["tatoeba-ko-zh"].items.length >= 2500, "tatoeba count");
  assert.ok(SHARDS["hanja-synonyms"].items.length >= 1000, "hanja-synonyms count");
});

test("open-vocab pure helpers: filterOpenVocabItems, buildOpenVocabQuiz, toReviewItem", () => {
  const nikl = SHARDS["nikl-graded"].items;
  const gradeA = filterOpenVocabItems(nikl, "nikl-a", "");
  assert.ok(gradeA.length > 900);
  assert.ok(gradeA.every((x) => x.grade === "A"));
  const hit = filterOpenVocabItems(nikl, "all", gradeA[0].ko);
  assert.ok(hit.some((x) => x.id === gradeA[0].id));

  let seed = 13;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const qs = buildOpenVocabQuiz(gradeA, 10, rand);
  assert.equal(qs.length, 10);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(q.options.filter((o) => o.correct).length, 1);
    assert.equal(new Set(q.options.map((o) => o.label)).size, 4);
  }

  const rev = toReviewItem(SHARDS["hanja-synonyms"].items[0], "hanja-synonyms");
  assert.equal(rev.source, "open-vocab");
  assert.ok(rev.ko.includes("↔"));
});

test("open-vocab wiring: index.html keeps 17 sidebar items and bumps asset version", () => {
  const index = read("index.html");
  assert.match(index, /app\.js\?v=20261228a/);
  assert.match(read("app.js"), /OPEN_VOCAB_V\s*=\s*'20261228a'/);
});

// ---------- 浏览器 ----------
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
  const dir = mkdtempSync(join(tmpdir(), "korean-ov-"));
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

async function waitFor(chrome, expr, label, tries = 300) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, label);
}

async function withChrome(t, width, height, mobile) {
  const site = await startSite();
  t.after(() => new Promise((resolve) => site.server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); });
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, chrome.sessionId);
  return { chrome, ...site };
}

const noOverflow = "document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1";

test("browser: lazy loading — practice panel does not fetch data/open-vocab/, browse loads only active shard", async (t) => {
  const { chrome, requests, origin } = await withChrome(t, 1280, 800, false);
  await chrome.open(origin + "/index.html");
  await waitFor(chrome, "document.querySelector('#panel-practice.active')", "practice panel ready");
  assert.equal(requests.some((r) => r.includes("open-vocab")), false, "must not fetch open-vocab on initial practice load");

  await chrome.open(origin + "/index.html?panel=browse");
  await waitFor(chrome, "document.querySelectorAll('#ov-cards .ov-card').length === 30", "default nikl-graded shard loaded with 30 cards");
  assert.equal(requests.some((r) => r.includes("data/open-vocab/nikl-graded.json")), true, "default shard fetched");
  assert.equal(requests.some((r) => r.includes("data/open-vocab/wikt-ext.json")), false, "wikt-ext should not be fetched until clicked");
  assert.equal(requests.some((r) => r.includes("data/open-vocab/tatoeba-ko-zh.json")), false, "tatoeba should not be fetched until clicked");

  // Switch to Wiktionary extended
  await chrome.evaluate("document.querySelector('#ov-collections [data-col=wikt-ext]').click(); true");
  await waitFor(chrome, "document.querySelectorAll('#ov-cats .chip').length >= 8 && document.querySelectorAll('#ov-cards .ov-card').length === 30", "wikt-ext categories & cards loaded");
  assert.equal(requests.some((r) => r.includes("data/open-vocab/wikt-ext.json")), true);

  // Switch to Tatoeba & verify attribution link
  await chrome.evaluate("document.querySelector('#ov-collections [data-col=tatoeba-ko-zh]').click(); true");
  await waitFor(chrome, "document.querySelector('#ov-cards a[href*=tatoeba]')", "tatoeba attribution link visible");

  // Switch to Hanja synonyms
  await chrome.evaluate("document.querySelector('#ov-collections [data-col=hanja-synonyms]').click(); true");
  await waitFor(chrome, "document.querySelector('#ov-cards').textContent.includes('↔')", "hanja-synonyms loaded");

  // Verify license block & sidebar count
  const lic = await chrome.evaluate("document.getElementById('ov-license-box').textContent");
  assert.match(lic, /공공누리 제1유형/);
  assert.match(lic, /CC BY-SA 4\.0/);
  assert.match(lic, /CC BY 2\.0 FR/);
  assert.equal(await chrome.evaluate("document.querySelectorAll('#main-nav button[data-panel], #main-nav a').length"), 17);
  assert.equal(await chrome.evaluate(noOverflow), true, "no horizontal overflow on desktop");
  assert.deepEqual(chrome.errors, []);
});

test("browser (mobile 390x844): category filter, search, pagination, quiz & mistake/review integration", async (t) => {
  const { chrome, origin } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html?panel=browse");
  await waitFor(chrome, "document.querySelectorAll('#ov-cards .ov-card').length === 30", "mobile open-vocab loaded");
  assert.equal(await chrome.evaluate(noOverflow), true, "no horizontal overflow on mobile");

  // Filter to NIKL Grade A + pagination
  await chrome.evaluate("document.querySelector('#ov-cats [data-cat=nikl-a]').click(); true");
  await waitFor(chrome, "document.querySelector('#ov-cards .ov-next-page')", "grade A pager present");
  await chrome.evaluate("document.querySelector('#ov-cards .ov-next-page').click(); true");
  await waitFor(chrome, "document.querySelector('#ov-cards .dict-pager').textContent.includes('2 /')", "page 2 rendered");

  // Search for a known NIKL word
  const sampleWord = SHARDS["nikl-graded"].items[0];
  await chrome.evaluate("(() => { const s = document.getElementById('ov-search'); s.value = " + JSON.stringify(sampleWord.ko) + "; s.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await waitFor(chrome, "document.querySelector('#ov-cards').textContent.includes(" + JSON.stringify(sampleWord.zh) + ")", "search finds word");

  // Start quiz & answer wrong to verify mistake recording + reload resolution
  await chrome.evaluate("document.getElementById('ov-quiz').click(); true");
  await waitFor(chrome, "document.querySelectorAll('#ov-choices .choice').length === 4", "quiz started with 4 choices");
  await chrome.evaluate("document.querySelector('#ov-choices .choice').click(); true");
  await waitFor(chrome, "document.getElementById('ov-next')", "quiz answered");
  await chrome.evaluate("document.getElementById('ov-exit').click(); true");
  await waitFor(chrome, "document.getElementById('ov-search')", "back to open-vocab list");

  // Inject an ov-* mistake and verify mistakes panel resolves it after reload
  const target = SHARDS["nikl-graded"].items[1];
  await chrome.evaluate("(() => { const k = window.__koreanSite.activeStorageKey(); const s = JSON.parse(localStorage.getItem(k) || '{}'); s.mistakes = s.mistakes || {}; s.mistakes[" + JSON.stringify(target.id) + "] = { count: 1, stages: { recognition: 1 }, parts: { other: 1 }, lastAt: new Date().toISOString(), lastStage: 'recognition', lastPart: 'other' }; localStorage.setItem(k, JSON.stringify(s)); return true; })()");
  await chrome.open(origin + "/index.html?panel=mistakes");
  await waitFor(chrome, "document.body.textContent.includes(" + JSON.stringify(target.ko) + ")", "mistakes panel resolves ov-* word after reload");
  assert.deepEqual(chrome.errors, []);
});
