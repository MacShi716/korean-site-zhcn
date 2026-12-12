/**
 * 1212 第四轮：造句听写模块（原创题库 + 即时纠错 + 无声降级）、移动端触控热区、懒加载与无障碍。
 * 纯函数单测 + 一次性 Chrome（CDP，无外部依赖）浏览器检查。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import {
  SENTENCE_STATUS, checkSentence, normalizeSentence, compactSentence, tokenize, diffTokens, explainWrongToken,
  buildSilentAssist, shuffleChunks, validateSentenceBank,
} from "../sentence-feedback.mjs";
import { koVoiceSupport, SENTENCE_BANK_URL, SENTENCE_LAB_KEY } from "../sentence-lab.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const BANK = JSON.parse(read("data/sentence-practice/sentences-30.json"));
const byId = (id) => BANK.items.find((x) => x.id === id);

// ---------- 题库 ----------
test("sentence bank: 30+ original items, three levels of 10, unique ids, chunks rebuild ko", () => {
  assert.ok(BANK.items.length >= 30);
  assert.deepEqual(validateSentenceBank(BANK), []);
  const per = {};
  for (const it of BANK.items) per[it.level] = (per[it.level] || 0) + 1;
  assert.ok(per.beginner >= 10 && per.topik1 >= 10 && per.topik2 >= 10, JSON.stringify(per));
  assert.equal(new Set(BANK.items.map((x) => x.id)).size, BANK.items.length);
  for (const it of BANK.items) {
    assert.match(it.ko, /[\uAC00-\uD7A3]/, it.id);
    assert.match(it.zh, /[\u4e00-\u9fff]/, it.id);
    assert.match(it.explanationZh, /[\u4e00-\u9fff]/, it.id);
    assert.equal(it.chunks.join(" "), normalizeSentence(it.ko), it.id);
    for (const v of it.accepted) assert.equal(checkSentence(v, it).ok, true, it.id + " accepts " + v);
  }
  assert.match(BANK.license, /原创/);
  assert.equal(SENTENCE_BANK_URL, "data/sentence-practice/sentences-30.json");
});

// ---------- 纠错引擎 ----------
test("feedback: exact match and punctuation / spacing tolerance", () => {
  const it = byId("sl-b01");
  assert.equal(checkSentence("저는 중국에서 온 유학생이에요.", it).status, SENTENCE_STATUS.CORRECT);
  assert.equal(checkSentence("  저는   중국에서 온 유학생이에요  ", it).status, SENTENCE_STATUS.CORRECT, "missing final period + extra spaces");
  assert.equal(checkSentence("저는 중국에서 온 유학생이에요!", it).status, SENTENCE_STATUS.CORRECT);
  const sp = checkSentence("저는중국에서 온 유학생이에요.", it);
  assert.equal(sp.status, SENTENCE_STATUS.FORMAT);
  assert.equal(sp.ok, true);
  assert.match(sp.hints[0], /空格/);
  const pc = checkSentence("저는, 중국에서 온 유학생이에요.", it);
  assert.equal(pc.status, SENTENCE_STATUS.FORMAT);
  assert.match(pc.hints[0], /标点/);
  assert.equal(checkSentence("", it).status, SENTENCE_STATUS.EMPTY);
  assert.equal(checkSentence("물 좀 주시겠어요?", byId("sl-b10")).status, SENTENCE_STATUS.CORRECT, "accepted variant");
  assert.equal(compactSentence("물 좀, 주세요."), "물좀주세요");
  assert.deepEqual(tokenize("물  좀 주세요."), ["물", "좀", "주세요"]);
});

test("feedback: missing word, extra word, wrong particle, wrong ending, word order", () => {
  const it = byId("sl-b05");
  const miss = checkSentence("주말에 영화를 봤어요.", it);
  assert.equal(miss.status, SENTENCE_STATUS.WRONG);
  assert.deepEqual(miss.missing, ["친구하고"]);
  assert.ok(miss.hints.some((h) => /漏掉了/.test(h)));
  assert.ok(miss.tokens.some((x) => x.type === "match" && x.text === "영화를"));
  const extra = checkSentence("주말에 친구하고 같이 영화를 봤어요.", it);
  assert.deepEqual(extra.extra, ["같이"]);
  const part = checkSentence("주말에 친구하고 영화가 봤어요.", it);
  assert.deepEqual(part.wrong, [{ got: "영화가", expected: "영화를" }]);
  assert.ok(part.hints.some((h) => /助词用错/.test(h) && /를/.test(h)));
  assert.ok(part.hints.some((h) => /语法要点/.test(h)));
  assert.equal(part.model, it.ko);
  assert.ok(part.explanationZh.length > 10);
  const end = checkSentence("비가 왔어서 우산을 샀어요.", byId("sl-t01"));
  assert.ok(end.hints.some((h) => /词尾|活用/.test(h)), end.hints.join("|"));
  const order = checkSentence("영화를 주말에 친구하고 봤어요.", it);
  assert.equal(order.orderOnly, true);
  assert.ok(order.hints[0].includes("顺序"));
  assert.match(explainWrongToken("중국", "중국에서"), /漏了助词/);
  assert.deepEqual(diffTokens(["a", "c"], ["a", "b", "c"]).map((x) => x.type), ["match", "missing", "match"]);
});

test("silent assist and stable chunk shuffle", () => {
  const it = byId("sl-t03");
  const a = buildSilentAssist(it);
  assert.equal(a.zh, it.zh);
  assert.equal(a.chunkCount, it.chunks.length);
  assert.equal(a.firstLetters.split(" ").length, it.chunks.length);
  assert.ok(a.firstLetters.startsWith("숙…"));
  const s1 = shuffleChunks(it.chunks, 7).map((x) => x.text);
  assert.deepEqual(s1, shuffleChunks(it.chunks, 7).map((x) => x.text));
  assert.notDeepEqual(s1, it.chunks);
  assert.deepEqual(s1.slice().sort(), it.chunks.slice().sort());
  assert.equal(koVoiceSupport({}), "none");
  const fake = (voices) => ({ SpeechSynthesisUtterance: function () {}, speechSynthesis: { getVoices: () => voices } });
  assert.equal(koVoiceSupport(fake([])), "unknown");
  assert.equal(koVoiceSupport(fake([{ lang: "en-US", name: "Alex" }])), "missing");
  assert.equal(koVoiceSupport(fake([{ lang: "ko-KR", name: "Yuna" }])), "ok");
});

test("wiring: nav entry in three languages, panel, lazy import, a11y markup", () => {
  const nav = read("site-nav.js");
  assert.match(nav, /id: 'sentence-lab'/);
  assert.match(nav, /nav_sentence_lab: '造句听写'/);
  assert.match(nav, /nav_sentence_lab: '문장·받아쓰기'/);
  assert.match(nav, /nav_sentence_lab: 'Sentence lab'/);
  const html = read("index.html");
  assert.match(html, /id="panel-sentence-lab" data-panel="sentence-lab"/);
  assert.doesNotMatch(html, /sentence-lab\.mjs|sentences-30\.json|sentence-lab\.css/, "nothing for the module on cold start");
  const app = read("app.js");
  assert.match(app, /import\(siteAsset\('sentence-lab\.mjs/);
  assert.match(app, /'sentence-lab': renderSentenceLab/);
  for (const page of ["index.html", "translate.html", "nebula.html"]) {
    const src = read(page);
    assert.match(src, /<body>\s*<a class="skip-link" href="#main-content">/, page);
    assert.match(src, /<main class="main[^"]*" id="main-content" tabindex="-1">/, page);
  }
  const css = read("theme.css");
  assert.match(css, /\.skip-link:focus/);
  assert.match(css, /:focus-visible/);
  assert.doesNotMatch(read("sentence-lab.mjs") + read("sentence-lab.css"), /https?:\/\//, "no external CDN");
  assert.match(app, /id="q-feedback" role="status" aria-live="polite"/);
  assert.match(app, /id="tile-result" role="status" aria-live="polite"/);
  assert.match(read("hangul-basics-core.mjs"), /id="hangul-ex-feedback" role="status" aria-live="polite"/);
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
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, requests, origin: "http://127.0.0.1:" + server.address().port }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-sentence-lab-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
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
    }
    if (msg.method === "Runtime.exceptionThrown") errors.push(String(msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(JSON.stringify(msg.params.args.map((a) => a.value || a.description)));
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
    for (let i = 0; i < 100; i += 1) {
      const ready = await evaluate("document.readyState");
      if (ready === "complete") break;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  return { browser, chrome, evaluate, open, send, sessionId, errors };
}

async function waitFor(chrome, expr, label, tries = 300) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, label);
}

async function withChrome(t, width = 1280, height = 800, mobile = false) {
  const site = await startSite();
  t.after(() => new Promise((resolve) => site.server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); });
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, chrome.sessionId);
  return { chrome, ...site };
}

test("browser: cold home does not request the sentence bank; skip link + nav entry exist", async (t) => {
  const { chrome, origin, requests } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html");
  await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav [data-panel=\"sentence-lab\"]')", "nav entry");
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(requests.some((p) => /sentences-30\.json|sentence-lab\.(mjs|css)|sentence-feedback/.test(p)), false, requests.join(","));
  const skip = await chrome.evaluate("(() => { const a = document.querySelector('body > a.skip-link:first-child'); const r = a.getBoundingClientRect(); return { text: a.textContent, href: a.getAttribute('href'), hidden: r.bottom <= 0 }; })()");
  assert.equal(skip.href, "#main-content");
  assert.equal(skip.hidden, true, "skip link stays out of view until focused");
  assert.match(skip.text, /跳到正文/);
  // keyboard focus brings it into view
  await chrome.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }, chrome.sessionId);
  await chrome.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }, chrome.sessionId);
  const focused = await chrome.evaluate("(() => { const a = document.activeElement; return { skip: a && a.classList.contains('skip-link'), top: a.getBoundingClientRect().top, fv: a.matches(':focus-visible') }; })()");
  assert.equal(focused.skip, true);
  assert.ok(focused.top >= 0, "visible on focus");
  assert.equal(focused.fv, true);
  // 390x844 touch targets: >= 44px hit area (box or ::after expansion)
  const hits = await chrome.evaluate("(() => { document.body.classList.add('nav-open'); const out = {}; const sels = { toggle: '#nav-toggle', auth: '#auth-top-btn', lang: '#ui-lang-seg button', sw: '.theme-switch', nav: '#main-nav button', opt: '#panel-practice .choice-opt' }; for (const [k, s] of Object.entries(sels)) { const el = document.querySelector(s); if (!el) { out[k] = null; continue; } const r = el.getBoundingClientRect(); const a = getComputedStyle(el, '::after'); const ah = a.content && a.content !== 'none' ? parseFloat(a.height) : 0; const aw = a.content && a.content !== 'none' ? parseFloat(a.width) : 0; out[k] = { h: Math.max(r.height, ah), w: Math.max(r.width, aw) }; } document.body.classList.remove('nav-open'); return out; })()");
  for (const [k, v] of Object.entries(hits)) {
    if (!v) continue;
    assert.ok(v.h >= 43.5 && v.w >= 43.5, k + " hit area " + JSON.stringify(v));
  }
  // probing 3px above the auth button still lands on it (expanded hit area)
  const probe = await chrome.evaluate("(() => { const el = document.getElementById('auth-top-btn'); const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top - 3); return !!hit && (hit === el || el.contains(hit)); })()");
  assert.equal(probe, true, "auth button hit area extends past its box");
  // the mobile drawer still opens and closes
  await chrome.evaluate("document.getElementById('nav-toggle').click(); true");
  assert.equal(await chrome.evaluate("document.body.classList.contains('nav-open') && document.getElementById('nav-toggle').getAttribute('aria-expanded')"), "true");
  await chrome.evaluate("document.getElementById('nav-backdrop').click(); true");
  assert.equal(await chrome.evaluate("document.body.classList.contains('nav-open')"), false);
  assert.deepEqual(chrome.errors, []);
});

test("browser: ?panel=sentence-lab tiles + free input + dictation + silent mode, records SRS and daily goal", async (t) => {
  const { chrome, origin, requests } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html?panel=sentence-lab");
  await waitFor(chrome, "document.querySelector('#panel-sentence-lab.active #sl-body')", "sentence lab rendered");
  assert.ok(requests.some((p) => p.endsWith(SENTENCE_BANK_URL)), "bank fetched on demand");
  assert.ok(await chrome.evaluate("!!document.getElementById('sentence-lab-css')"));
  const tabs = await chrome.evaluate("[...document.querySelectorAll('#panel-sentence-lab [role=tab]')].map(b => [b.textContent, b.getAttribute('aria-selected'), b.getAttribute('aria-controls')])");
  assert.ok(tabs.some((x) => x[0] === "韩语造句" && x[1] === "true" && x[2] === "sl-body"));
  assert.ok(tabs.some((x) => x[0] === "句子听写" && x[1] === "false"));
  assert.ok(tabs.some((x) => x[0] === "词块排句"));
  // 1) tiles: click chunks in the wrong order → instant feedback, live region
  const item = await chrome.evaluate("document.getElementById('sl-body').dataset.item");
  const it = byId(item);
  assert.ok(it, item);
  await chrome.evaluate("(() => { const pool = [...document.querySelectorAll('#sl-pool [data-sl-pick]')]; pool.reverse().forEach(b => b.click()); return true; })()");
  // pool buttons re-render after each click; pick the remaining ones until none left
  await chrome.evaluate("(() => { for (let i = 0; i < 12; i++) { const b = document.querySelector('#sl-pool [data-sl-pick]:not([disabled])'); if (!b) break; b.click(); } return true; })()");
  await chrome.evaluate("document.querySelector('[data-sl-unpick=\"0\"]').click(); true");
  const builtAfterUndo = await chrome.evaluate("document.querySelectorAll('#sl-built [data-sl-unpick]').length");
  assert.equal(builtAfterUndo, it.chunks.length - 1, "tap a picked tile to undo");
  await chrome.evaluate("document.querySelector('[data-sl-act=\"clear\"]').click(); true");
  assert.equal(await chrome.evaluate("document.querySelectorAll('#sl-built [data-sl-unpick]').length"), 0);
  // build the right order
  await chrome.evaluate("(() => { const want = " + JSON.stringify(it.chunks) + "; for (const w of want) { const b = [...document.querySelectorAll('#sl-pool [data-sl-pick]:not([disabled])')].find(x => x.textContent === w); b.click(); } document.getElementById('sl-submit').click(); return true; })()");
  await waitFor(chrome, "document.querySelector('#sl-feedback .sl-verdict')", "verdict");
  const fb = await chrome.evaluate("(() => { const f = document.getElementById('sl-feedback'); return { live: f.getAttribute('aria-live'), role: f.getAttribute('role'), status: f.querySelector('.sl-verdict').dataset.status, text: f.textContent }; })()");
  assert.equal(fb.live, "polite");
  assert.equal(fb.role, "status");
  assert.equal(fb.status, "correct");
  assert.ok(fb.text.includes(it.ko));
  // 2) free input with a particle mistake
  await chrome.evaluate("document.querySelector('[data-sl-act=\"next\"]').click(); true");
  await chrome.evaluate("document.getElementById('sl-tab-free').click(); true");
  await waitFor(chrome, "document.getElementById('sl-input')", "free input");
  const it2 = byId(await chrome.evaluate("document.getElementById('sl-body').dataset.item"));
  await chrome.evaluate("(() => { const i = document.getElementById('sl-input'); i.value = " + JSON.stringify(it2.chunks.slice(1).join(" ")) + "; i.dispatchEvent(new Event('input')); document.getElementById('sl-submit').click(); return true; })()");
  await waitFor(chrome, "document.querySelector('#sl-feedback .sl-verdict')", "verdict 2");
  const fb2 = await chrome.evaluate("(() => { const f = document.getElementById('sl-feedback'); return { status: f.querySelector('.sl-verdict').dataset.status, missing: [...f.querySelectorAll('[data-tok=missing]')].map(x => x.textContent), hints: f.querySelectorAll('.sl-hints li').length }; })()");
  assert.equal(fb2.status, "wrong");
  assert.deepEqual(fb2.missing, [it2.chunks[0]]);
  assert.ok(fb2.hints >= 1);
  // local SRS + daily goal
  const stored = await chrome.evaluate("(() => { const s = JSON.parse(localStorage.getItem('korean_site_review_v1') || '{}'); const rows = Object.values(s.items || {}).filter(r => r.panel === 'sentence-lab'); const dg = JSON.parse(localStorage.getItem('koreanSite_daily_goal_v1') || localStorage.getItem(Object.keys(localStorage).find(k => /daily/i.test(k)) || '') || '{}'); const days = dg.days || {}; const q = Object.values(days).reduce((n, d) => n + (d.questions || 0), 0); return { rows: rows.map(r => r.itemId + ':' + r.lastResult), q }; })()");
  assert.ok(stored.rows.some((r) => r.startsWith("sentence:" + it.id)), JSON.stringify(stored));
  assert.ok(stored.rows.some((r) => r === "sentence:" + it2.id + ":wrong"), JSON.stringify(stored));
  assert.ok(stored.q >= 2, "daily goal counted " + stored.q);
  // 3) dictation: no Korean voice in headless → silent fallback banner; user toggle too
  await chrome.evaluate("document.getElementById('sl-tab-dictation').click(); true");
  await waitFor(chrome, "document.querySelector('[data-sl-play=\"normal\"]') && document.querySelector('[data-sl-play=\"slow\"]')", "play buttons");
  await chrome.evaluate("document.getElementById('sl-silent').click(); true");
  await waitFor(chrome, "document.querySelector('.sl-silent-banner[data-reason=\"user\"]')", "silent banner (user)");
  const assist = await chrome.evaluate("(() => ({ zh: !!document.getElementById('sl-assist-zh'), text: document.querySelector('.sl-silent-banner').textContent }))()");
  assert.equal(assist.zh, true, "meaning + first letters shown in silent mode");
  assert.match(assist.text, /无声/);
  await chrome.evaluate("document.querySelector('[data-sl-act=\"show-chunks\"]').click(); true");
  await waitFor(chrome, "document.getElementById('sl-assist-chunks')", "chunk hint");
  const it3 = byId(await chrome.evaluate("document.getElementById('sl-body').dataset.item"));
  await chrome.evaluate("(() => { const i = document.getElementById('sl-input'); i.value = " + JSON.stringify(it3.ko.replace(/[.?!]$/, "")) + "; document.getElementById('sl-submit').click(); return true; })()");
  await waitFor(chrome, "document.querySelector('#sl-feedback .sl-verdict')", "verdict 3");
  assert.equal(await chrome.evaluate("document.querySelector('#sl-feedback .sl-verdict').dataset.status"), "correct");
  // turn silent mode off: headless Chrome has no Korean voice, so the automatic fallback banner remains
  await chrome.evaluate("document.getElementById('sl-silent').click(); true");
  await new Promise((r) => setTimeout(r, 1700));
  const voice = await chrome.evaluate("window.__sentenceLab.state.voice");
  const banner = await chrome.evaluate("(() => { const b = document.querySelector('.sl-silent-banner'); return b ? b.dataset.reason : null; })()");
  if (voice === "ok") assert.equal(banner, null, "Korean voice present: no fallback banner");
  else assert.equal(banner, voice, "no Korean voice (" + voice + "): automatic fallback banner");
  const prefs = JSON.parse(await chrome.evaluate("localStorage.getItem(" + JSON.stringify(SENTENCE_LAB_KEY) + ")"));
  assert.equal(prefs.mode, "dictation");
  // touch targets inside the module
  const small = await chrome.evaluate("[...document.querySelectorAll('#panel-sentence-lab button:not([hidden])')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(r => r.height < 43.5).length");
  assert.equal(small, 0, "all module buttons >= 44px tall");
  assert.deepEqual(chrome.errors, []);
});
