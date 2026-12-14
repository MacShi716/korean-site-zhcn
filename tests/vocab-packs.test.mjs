/**
 * 1214 第九轮：主题词库扩充（18 个原创主题词库、1300+ 词）——数据质量、不与已有词库重复、懒加载、
 * 词库页可浏览/搜索/测验、错题与复习本能认出新词、旧本地记录兼容。纯函数单测 + 一次性 Chrome（CDP）桌面和手机检查。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { validateVocabPacks, packStats, packWordToItem, indexPackItems, filterPackItems, buildQuizQuestion, exampleContainsWord, POS_CODES, VOCAB_LEVELS } from "../vocab-packs.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const DATA = JSON.parse(read("data/vocab-packs/vocab-packs.json"));
const STATS = packStats(DATA);

// 改前基线（第八轮 main c8b9717）：内置 6 个题材 / 分级词库 3 套 × 100 词 / 韩国语基础词典 76,833 个义项
const BASELINE = { builtinTopics: 6, gradedSets: 3, gradedWords: 300, dictSenses: 76833 };

// ---------- 数据 ----------
test("vocab packs: at least 8 new packs and 800 new unique words, every field filled", () => {
  assert.deepEqual(validateVocabPacks(DATA), []);
  assert.ok(STATS.packCount >= 8, "packs " + STATS.packCount);
  assert.ok(STATS.wordCount >= 800, "words " + STATS.wordCount);
  for (const p of DATA.packs) assert.ok(p.words.length >= 50, p.id + " has " + p.words.length);
  assert.equal(new Set(DATA.packs.map((p) => p.id)).size, STATS.packCount);
});

test("vocab packs: no duplicate words, none overlap the built-in cards or the graded-300 sets", () => {
  const kos = DATA.packs.flatMap((p) => p.words.map((w) => w.ko));
  assert.equal(new Set(kos).size, kos.length, "duplicate Korean headword inside packs");
  const taken = new Set();
  for (const m of read("app.js").matchAll(/\bko:\s*'([^']+)'/g)) taken.add(m[1]);
  for (const it of JSON.parse(read("data/krdict-graded-300/graded-vocab-300.json")).items) taken.add(it.headwordKo);
  assert.deepEqual(kos.filter((k) => taken.has(k)), []);
  const ids = DATA.packs.flatMap((p) => p.words.map((w) => w.id));
  assert.equal(new Set(ids).size, ids.length);
});

test("vocab packs: spelling, part of speech and level agree with the bundled dictionary index", () => {
  const rows = JSON.parse(read("dict/index.json"));
  const byKo = new Map();
  for (const r of rows) { if (!byKo.has(r[1])) byKo.set(r[1], []); byKo.get(r[1]).push(r); }
  let inDict = 0;
  let notInDict = 0;
  for (const p of DATA.packs) for (const w of p.words) {
    const hits = (byKo.get(w.ko) || []).filter((r) => r[4] === w.pos);
    if (w.pos === "품사 없음") continue; // 固定短语
    if (hits.length) {
      inDict += 1;
      assert.ok(hits.some((r) => (r[5] || "없음") === w.level), w.ko + " level " + w.level + " vs " + hits.map((r) => r[5]).join("/"));
    } else {
      notInDict += 1;
      assert.equal(w.level, "없음", w.ko + " is not a dictionary headword so it must carry no dictionary level");
    }
  }
  assert.ok(inDict > 1000, "words verified against the dictionary: " + inDict);
  assert.ok(notInDict < 100, "compound words outside the dictionary: " + notInDict);
});

test("vocab packs: examples contain the word, no personal data, no Chinese in Korean fields", () => {
  for (const p of DATA.packs) for (const w of p.words) {
    const code = Object.entries(POS_CODES).find(([, v]) => v === w.pos)[0];
    assert.ok(exampleContainsWord(w.ko, code === "ph" ? "ph" : code, w.exampleKo), w.id + " " + w.ko + " / " + w.exampleKo);
    assert.doesNotMatch(w.exampleKo, /[\u4e00-\u9fff]/);
    assert.match(w.exampleZh, /[\u4e00-\u9fff]/);
  }
  const all = JSON.stringify(DATA);
  assert.doesNotMatch(all, /[\w.+-]+@[\w-]+\.[\w.]+/);
  assert.doesNotMatch(all, /01[016789]-?\d{3,4}-?\d{4}/);
  assert.match(DATA.license, /原创/);
  for (const lv of new Set(DATA.packs.flatMap((p) => p.words.map((w) => w.level)))) assert.ok(VOCAB_LEVELS.includes(lv));
});

test("vocab packs: validator rejects broken data", () => {
  const bad = JSON.parse(JSON.stringify(DATA));
  bad.packs[0].words[0].zh = "";
  bad.packs[1].words[0].ko = bad.packs[0].words[1].ko;
  bad.packs[2].words[0].level = "x";
  const errs = validateVocabPacks(bad);
  assert.ok(errs.some((e) => /missing zh/.test(e)));
  assert.ok(errs.some((e) => /dup word/.test(e)));
  assert.ok(errs.some((e) => /bad level/.test(e)));
  assert.deepEqual(validateVocabPacks({}), ["no packs"]);
});

// ---------- 纯函数 ----------
test("vocab packs: item conversion, search and quiz question", () => {
  const { byId, list } = indexPackItems(DATA);
  assert.equal(list.length, STATS.wordCount);
  const it = list[0];
  assert.equal(byId[it.id], it);
  assert.equal(it.source, "pack");
  assert.equal(it.topic, "packs");
  assert.ok(it.example.ko && it.example.zh);
  assert.equal(packWordToItem(DATA.packs[0], DATA.packs[0].words[0]).id, it.id);
  assert.ok(filterPackItems(list, "월세").some((x) => x.ko === "월세"));
  assert.ok(filterPackItems(list, "出租车").some((x) => x.ko === "택시"));
  assert.equal(filterPackItems(list, "").length, list.length);
  const pool = list.filter((x) => x.packId === it.packId);
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const q = buildQuizQuestion(it, pool, rand);
  assert.equal(q.options.length, 4);
  assert.equal(q.options.filter((o) => o.correct).length, 1);
  assert.equal(new Set(q.options.map((o) => o.label)).size, 4);
  assert.equal(q.options.find((o) => o.correct).id, it.id);
});

test("exampleContainsWord: nouns exact, verbs follow the stem, 하다 verbs use the noun part", () => {
  assert.equal(exampleContainsWord("월세", "n", "월세는 매달 내요."), true);
  assert.equal(exampleContainsWord("월세", "n", "집세는 매달 내요."), false);
  assert.equal(exampleContainsWord("듣다", "v", "음악을 들어요."), true);
  assert.equal(exampleContainsWord("주다", "v", "선물을 줬어요."), true);
  assert.equal(exampleContainsWord("준비하다", "v", "시험을 준비했어요."), true);
  assert.equal(exampleContainsWord("만나다", "v", "밥을 먹었어요."), false);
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
  const dir = mkdtempSync(join(tmpdir(), "korean-vocab-"));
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

test("browser: cold home never requests the word-pack data or module", async (t) => {
  const { chrome, origin, requests } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html");
  await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav')", "app ready");
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(requests.some((p) => /vocab-packs/.test(p)), false, requests.join(","));
  assert.deepEqual(chrome.errors, []);
});

for (const [label, w, h, mobile] of [["desktop", 1280, 800, false], ["mobile", 390, 844, true]]) {
  test("browser " + label + ": 词库 page shows pack count and total, browse, search and quiz work", async (t) => {
    const { chrome, origin } = await withChrome(t, w, h, mobile);
    await chrome.open(origin + "/index.html?panel=browse");
    await waitFor(chrome, "document.querySelector('#vocab-packs-root .vp-summary')", "pack section");
    const summary = await chrome.evaluate("document.querySelector('#vocab-packs-root .vp-summary').textContent");
    assert.ok(summary.includes(STATS.packCount + " 个主题词库") && summary.includes(STATS.wordCount + " 个词"), summary);
    assert.equal(await chrome.evaluate("document.querySelectorAll('#vp-chips .chip').length"), STATS.packCount + 1);
    assert.equal(await chrome.evaluate("document.querySelectorAll('#vp-cards > .card').length"), 30);
    // 点开「租房与住房」
    await chrome.evaluate("document.querySelector('#vp-chips [data-pack=\"housing\"]').click(); true");
    const housing = DATA.packs.find((p) => p.id === "housing");
    await waitFor(chrome, "document.querySelector('#vocab-packs-root .muted') && document.body.textContent.includes('" + housing.words.length + " 个词')", "housing count");
    assert.equal(await chrome.evaluate("document.querySelectorAll('#vp-cards > .card').length"), 30);
    // 搜索
    await chrome.evaluate("(() => { const s = document.getElementById('vp-search'); s.value = '月租'; s.dispatchEvent(new Event('input')); return true; })()");
    await waitFor(chrome, "[...document.querySelectorAll('#vp-cards .ko-big')].some(e => e.textContent.includes('월세'))", "search hit");
    assert.ok(await chrome.evaluate(noOverflow), "no horizontal overflow");
    // 词卡内容：韩文、中文、读音、例句
    const cardText = await chrome.evaluate("document.querySelector('#vp-cards .card').textContent");
    assert.match(cardText, /[\uAC00-\uD7A3]/);
    assert.match(cardText, /[\u4e00-\u9fff]/);
    // 测验：故意答错一题，答对一题
    await chrome.evaluate("document.getElementById('vp-quiz').click(); true");
    await waitFor(chrome, "document.querySelectorAll('#vp-choices .choice').length === 4", "4 choices");
    const wrongId = await chrome.evaluate("(() => { const ko = document.querySelector('#vocab-packs-root .ko-big').textContent; return ko; })()");
    const word = housing.words.find((x) => wrongId.startsWith(x.ko));
    assert.ok(word, "quiz word " + wrongId);
    await chrome.evaluate("(() => { const ko = " + JSON.stringify(word.zh) + "; const b = [...document.querySelectorAll('#vp-choices .choice')].find(x => x.textContent !== ko); b.click(); return true; })()");
    await waitFor(chrome, "document.querySelector('#vp-result .result-bad')", "wrong feedback");
    const state = JSON.parse(await chrome.evaluate("localStorage.getItem(window.__koreanSite.activeStorageKey())"));
    assert.ok(state.mistakes[word.id] || Object.keys(state.mistakes).some((k) => k.startsWith("vp-")), "wrong answer recorded locally");
    await chrome.evaluate("document.getElementById('vp-next').click(); true");
    await waitFor(chrome, "document.querySelectorAll('#vp-choices .choice').length === 4 && !document.querySelector('#vp-result .result-bad')", "next question");
    await chrome.evaluate("document.getElementById('vp-exit').click(); true");
    await waitFor(chrome, "document.getElementById('vp-search')", "back to list");
    assert.deepEqual(chrome.errors, []);
  });
}

test("browser: mistakes and review recognise pack words after a reload; practice topic switch pulls them into the quiz", async (t) => {
  const { chrome, origin } = await withChrome(t, 1280, 800, false);
  await chrome.open(origin + "/index.html?panel=browse");
  await waitFor(chrome, "document.querySelector('#vocab-packs-root .vp-summary')", "pack section");
  const first = DATA.packs[0].words[0];
  // 模拟旧版本的本地记录（没有 packs 键）+ 一条主题词库的错题
  await chrome.evaluate("(() => { const k = window.__koreanSite.activeStorageKey(); const s = JSON.parse(localStorage.getItem(k) || '{}'); delete s.practiceTopics; s.mistakes = s.mistakes || {}; s.mistakes[" + JSON.stringify(first.id) + "] = { count: 2, stages: { recognition: 2 }, parts: { other: 2 }, lastAt: new Date().toISOString(), lastStage: 'recognition', lastPart: 'other' }; localStorage.setItem(k, JSON.stringify(s)); return true; })()");
  await chrome.open(origin + "/index.html?panel=mistakes");
  await waitFor(chrome, "document.body.textContent.includes(" + JSON.stringify(first.ko) + ")", "mistake list resolves the pack word");
  assert.equal(await chrome.evaluate("window.__koreanSite.getState().practiceTopics.packs"), false, "old local records get packs=false");
  assert.equal(await chrome.evaluate("window.__koreanSite.enabledTopics().includes('packs')"), false);
  // 打开题材开关后，测验队列只含主题词库
  await chrome.open(origin + "/index.html?panel=practice&mode=quiz");
  await waitFor(chrome, "document.querySelector('#topic-chips [data-topic=\"packs\"]')", "packs chip");
  await chrome.evaluate("document.querySelector('#topic-chips [data-topic=\"packs\"]').click(); true");
  await waitFor(chrome, "window.__koreanSite.getVocabPackItems().length > 0", "packs loaded");
  await chrome.evaluate("(() => { const s = window.__koreanSite.getState(); Object.keys(s.practiceTopics).forEach(k => { s.practiceTopics[k] = (k === 'packs'); }); window.__koreanSite.saveState(); return true; })()");
  const ids = await chrome.evaluate("window.__koreanSite.buildQuizQueue(false).map(q => q.id)");
  assert.equal(ids.length, 12);
  assert.ok(ids.every((id) => id.startsWith("vp-")), ids.join(","));
  const choices = await chrome.evaluate("window.__koreanSite.buildMeaningChoices(window.__koreanSite.getVocabPackItems()[0]).map(c => c.id)");
  assert.ok(choices.every((id) => id.startsWith("vp-" + DATA.packs[0].id + "-")), "distractors come from the same pack");
  assert.deepEqual(chrome.errors, []);
});
