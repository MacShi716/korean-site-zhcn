/**
 * 1212 第五轮：「高频日常情景对话」模块——原创题库校验、懒加载、桌面/移动端交互、SRS 写入与无障碍。
 * 纯函数单测 + 一次性 Chrome（CDP，无外部依赖）浏览器检查。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { validateDialogueBank, sceneDoneCount, koVoiceSupport, DIALOGUE_BANK_URL, DIALOGUE_PROGRESS_KEY, DIALOGUE_SCENE_IDS } from "../dialogues-panel.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const BANK = JSON.parse(read(DIALOGUE_BANK_URL));
const allLines = BANK.scenes.flatMap((s) => s.lines);
const allQuiz = BANK.scenes.flatMap((s) => s.quiz);

// ---------- 题库 ----------
test("dialogue bank: 6 original scenes, >= 48 lines, >= 18 quiz, unique ids, valid answers, no empty fields", () => {
  assert.deepEqual(validateDialogueBank(BANK), []);
  assert.deepEqual(BANK.scenes.map((s) => s.id), DIALOGUE_SCENE_IDS);
  assert.deepEqual(DIALOGUE_SCENE_IDS, ["cafe", "campus", "restaurant", "taxi", "hospital", "convenience"]);
  assert.ok(allLines.length >= 48, "lines " + allLines.length);
  assert.ok(allQuiz.length >= 18, "quiz " + allQuiz.length);
  const ids = [...BANK.scenes.map((s) => s.id), ...allLines.map((l) => l.id), ...allQuiz.map((q) => q.id)];
  assert.equal(new Set(ids).size, ids.length);
  for (const s of BANK.scenes) {
    assert.ok(s.lines.length >= 8 && s.lines.length <= 10, s.id);
    assert.ok(s.quiz.length >= 3, s.id);
    assert.match(s.level, /^TOPIK (I|II)$/);
    assert.ok(s.lines.some((l) => l.side === "left") && s.lines.some((l) => l.side === "right"), s.id + " both sides");
    for (const q of s.quiz) {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id);
      assert.equal(q.options.length, 4, q.id);
      assert.match(q.explanationZh, /[\u4e00-\u9fff]/, q.id);
      for (const o of q.options) assert.match(o, /[\uAC00-\uD7A3]/, q.id);
    }
  }
  // 正确答案位置不全集中在同一个选项
  assert.ok(new Set(allQuiz.map((q) => q.answer)).size >= 3);
  assert.match(BANK.license, /100% 原创/);
  assert.ok(allLines.filter((l) => l.pronunciationNote).length >= 20);
  // 校验器能抓出问题
  const bad = structuredClone(BANK);
  bad.scenes[0].quiz[0].answer = 4;
  bad.scenes[1].lines[0].zh = " ";
  bad.scenes[2].lines[1].id = bad.scenes[2].lines[0].id;
  bad.license = "";
  const errs = validateDialogueBank(bad);
  assert.ok(errs.some((e) => /bad answer index/.test(e)));
  assert.ok(errs.some((e) => /empty zh/.test(e)));
  assert.ok(errs.some((e) => /duplicate id/.test(e)));
  assert.ok(errs.some((e) => /原创/.test(e)));
  assert.equal(sceneDoneCount(BANK.scenes[0], { "cafe-q1": { ok: true }, "taxi-q1": { ok: false } }), 1);
  assert.equal(koVoiceSupport({}), "none");
});

test("dialogues wiring: nav entry in three languages, panel, strict lazy import, no external CDN", () => {
  const nav = read("site-nav.js");
  assert.match(nav, /id: 'dialogues', icon: '[^']+', key: 'nav_dialogues'/);
  assert.match(nav, /nav_dialogues: '情景对话'/);
  assert.match(nav, /nav_dialogues: '상황 회화'/);
  assert.match(nav, /nav_dialogues: 'Dialogues'/);
  assert.match(read("i18n-en.js"), /nav_dialogues: "Dialogues"/);
  assert.match(read("i18n-ko.js"), /nav_dialogues: "상황 회화"/);
  const html = read("index.html");
  assert.match(html, /id="panel-dialogues" data-panel="dialogues"/);
  assert.doesNotMatch(html, /dialogues-panel\.(mjs|css)|campus-life-dialogues\.json/);
  const app = read("app.js");
  assert.match(app, /import\(siteAsset\('dialogues-panel\.mjs/);
  assert.match(app, /dialogues: renderDialogues/);
  assert.match(app, /stored\.panel === 'dialogues'/);
  assert.doesNotMatch(app, /campus-life-dialogues\.json/, "bank is only fetched by the module");
  const mod = read("dialogues-panel.mjs") + read("dialogues-panel.css");
  assert.doesNotMatch(mod, /https?:\/\//, "no external CDN");
  assert.match(read("dialogues-panel.mjs"), /role="status" aria-live="polite"/);
  assert.match(read("dialogues-panel.css"), /min-height: 44px/);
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
  const dir = mkdtempSync(join(tmpdir(), "korean-dialogues-"));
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


async function settle(chrome) { await new Promise((r) => setTimeout(r, 1700)); }
const noOverflow = "document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1";

test("browser: cold home never requests the dialogue module or bank", async (t) => {
  const { chrome, origin, requests } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html");
  await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav [data-panel=\"dialogues\"]')", "nav entry");
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(requests.some((p) => /campus-life-dialogues|dialogues-panel/.test(p)), false, requests.join(","));
  assert.match(await chrome.evaluate("document.querySelector('#main-nav [data-panel=\"dialogues\"]').textContent"), /情景对话/);
  assert.deepEqual(chrome.errors, []);
});

for (const [label, w, hgt, mobile] of [["desktop 1280x800", 1280, 800, false], ["mobile 390x844", 390, 844, true]]) {
  test("browser " + label + ": ?panel=dialogues scenes, toggles, grammar, quiz, SRS, no overflow", async (t) => {
    const { chrome, origin, requests } = await withChrome(t, w, hgt, mobile);
    await chrome.open(origin + "/index.html?panel=dialogues");
    await waitFor(chrome, "document.querySelector('#panel-dialogues.active #dlg-body .dlg-line')", "dialogues rendered");
    assert.ok(requests.some((p) => p.endsWith(DIALOGUE_BANK_URL)), "bank fetched on demand");
    assert.ok(await chrome.evaluate("!!document.getElementById('dialogues-panel-css')"));
    const tabs = await chrome.evaluate("[...document.querySelectorAll('#panel-dialogues [role=tab]')].map(b => [b.dataset.dlgScene, b.getAttribute('aria-selected'), b.querySelector('.dlg-done').textContent])");
    assert.equal(tabs.length, 6);
    assert.deepEqual(tabs.map((x) => x[0]), DIALOGUE_SCENE_IDS);
    assert.equal(tabs.filter((x) => x[1] === "true").length, 1);
    assert.match(tabs[0][2], /0\/3/);
    // bubbles: Korean + Chinese, left and right
    const lines = await chrome.evaluate("(() => ({ n: document.querySelectorAll('.dlg-line').length, ko: document.querySelectorAll('.dlg-line .dlg-ko[lang=ko]').length, zh: document.querySelectorAll('.dlg-line .dlg-zh').length, left: document.querySelectorAll('.dlg-left').length, right: document.querySelectorAll('.dlg-right').length }))()");
    assert.equal(lines.n, BANK.scenes[0].lines.length);
    assert.equal(lines.ko, lines.n); assert.equal(lines.zh, lines.n);
    assert.ok(lines.left > 0 && lines.right > 0);
    // switch scene
    await chrome.evaluate("document.getElementById('dlg-tab-hospital').click(); true");
    await waitFor(chrome, "document.getElementById('dlg-body').dataset.scene === 'hospital'", "scene switched");
    assert.equal(await chrome.evaluate("document.getElementById('dlg-tab-hospital').getAttribute('aria-selected')"), "true");
    assert.equal(await chrome.evaluate("document.querySelector('.dlg-line .dlg-ko').textContent"), BANK.scenes[4].lines[0].ko);
    // hide / show Chinese, hide Korean + peek
    await chrome.evaluate("document.getElementById('dlg-toggle-zh').click(); true");
    assert.equal(await chrome.evaluate("document.querySelectorAll('.dlg-line .dlg-zh').length"), 0);
    assert.equal(await chrome.evaluate("document.getElementById('dlg-toggle-zh').getAttribute('aria-pressed')"), "false");
    await chrome.evaluate("document.querySelector('[data-dlg-peek$=\":zh\"]').click(); true");
    assert.equal(await chrome.evaluate("document.querySelectorAll('.dlg-line .dlg-zh').length"), 1, "peek one line");
    await chrome.evaluate("document.getElementById('dlg-toggle-zh').click(); true");
    assert.equal(await chrome.evaluate("document.querySelectorAll('.dlg-line .dlg-zh').length"), BANK.scenes[4].lines.length);
    await chrome.evaluate("document.getElementById('dlg-toggle-ko').click(); true");
    assert.equal(await chrome.evaluate("document.querySelectorAll('.dlg-line .dlg-ko').length"), 0);
    await chrome.evaluate("document.getElementById('dlg-toggle-ko').click(); true");
    // grammar breakdown
    const gp = await chrome.evaluate("(() => { const b = document.querySelector('[data-dlg-gp]'); const id = b.getAttribute('aria-controls'); const before = document.getElementById(id).hidden; b.click(); const b2 = document.querySelector('[data-dlg-gp]'); return { before, after: document.getElementById(id).hidden, exp: b2.getAttribute('aria-expanded'), items: document.querySelectorAll('#' + id + ' .dlg-gp-item').length }; })()");
    assert.equal(gp.before, true); assert.equal(gp.after, false); assert.equal(gp.exp, "true"); assert.ok(gp.items >= 1);
    // play buttons + silent fallback (headless has no Korean voice)
    await chrome.evaluate("document.querySelector('[data-dlg-play=\"0\"][data-rate=\"slow\"]').click(); true");
    await chrome.evaluate("document.getElementById('dlg-play-all').click(); true");
    await settle(chrome);
    const voice = await chrome.evaluate("window.__dialogues.state.voice");
    if (voice !== "ok") assert.equal(await chrome.evaluate("document.querySelector('.dlg-silent-banner').dataset.reason"), voice);
    await chrome.evaluate("document.getElementById('dlg-silent').click(); true");
    await waitFor(chrome, "document.querySelector('.dlg-silent-banner[data-reason=\"user\"]')", "silent banner (user)");
    await chrome.evaluate("(document.getElementById('dlg-play-all') || document.getElementById('dlg-stop')).click(); true");
    assert.ok(await chrome.evaluate("!!document.getElementById('dlg-play-all')"), "silent mode does not get stuck playing");
    await chrome.evaluate("document.getElementById('dlg-silent').click(); true");
    // quiz: wrong answer then the next question right
    const q1 = BANK.scenes[4].quiz[0];
    const wrong = (q1.answer + 1) % 4;
    await chrome.evaluate("document.querySelector('[data-dlg-opt=\"" + wrong + "\"]').click(); true");
    await waitFor(chrome, "document.querySelector('#dlg-feedback .dlg-verdict')", "verdict");
    const fb = await chrome.evaluate("(() => { const f = document.getElementById('dlg-feedback'); return { live: f.getAttribute('aria-live'), role: f.getAttribute('role'), ok: f.querySelector('.dlg-verdict').dataset.ok, text: f.textContent, disabled: [...document.querySelectorAll('[data-dlg-opt]')].every(b => b.disabled), correct: document.querySelector('.dlg-opt.is-correct').dataset.dlgOpt }; })()");
    assert.equal(fb.live, "polite"); assert.equal(fb.role, "status"); assert.equal(fb.ok, "0");
    assert.ok(fb.text.includes(q1.options[q1.answer]) && fb.text.includes(q1.explanationZh.slice(0, 12)));
    assert.equal(fb.disabled, true); assert.equal(fb.correct, String(q1.answer));
    await chrome.evaluate("document.getElementById('dlg-next').click(); true");
    const q2 = BANK.scenes[4].quiz[1];
    await waitFor(chrome, "document.querySelector('.dlg-quiz').dataset.quiz === '" + q2.id + "'", "next quiz");
    await chrome.evaluate("document.querySelector('[data-dlg-opt=\"" + q2.answer + "\"]').click(); true");
    await waitFor(chrome, "document.querySelector('#dlg-feedback .dlg-verdict[data-ok=\"1\"]')", "correct verdict");
    assert.match(await chrome.evaluate("document.getElementById('dlg-tab-hospital').textContent"), /2\/3/);
    // SRS queue + daily goal + local progress
    const stored = await chrome.evaluate("(() => { const s = JSON.parse(localStorage.getItem('korean_site_review_v1') || '{}'); const rows = Object.values(s.items || {}).filter(r => r.panel === 'dialogues'); const dg = JSON.parse(localStorage.getItem('koreanSite_daily_goal_v1') || localStorage.getItem(Object.keys(localStorage).find(k => /daily/i.test(k)) || '') || '{}'); const days = dg.days || {}; const q = Object.values(days).reduce((n, d) => n + (d.questions || 0), 0); return { rows: rows.map(r => r.itemId + ':' + r.lastResult), q }; })()");
    assert.ok(stored.rows.includes("dialogue:" + q1.id + ":wrong"), JSON.stringify(stored));
    assert.ok(stored.rows.some((r) => r.startsWith("dialogue:" + q2.id)), JSON.stringify(stored));
    assert.ok(stored.q >= 2, "daily goal counted " + stored.q);
    const prog = JSON.parse(await chrome.evaluate("localStorage.getItem(" + JSON.stringify(DIALOGUE_PROGRESS_KEY) + ")"));
    assert.equal(prog.scene, "hospital");
    assert.ok(prog.answered[q1.id] && prog.answered[q2.id]);
    // layout: no horizontal overflow, touch targets >= 44px
    assert.equal(await chrome.evaluate(noOverflow), true, "no horizontal overflow");
    const small = await chrome.evaluate("[...document.querySelectorAll('#panel-dialogues button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(r => r.height < 43.5).length");
    assert.equal(small, 0, "all module buttons >= 44px tall");
    // reload keeps progress
    await chrome.open(origin + "/index.html?panel=dialogues");
    await waitFor(chrome, "document.querySelector('#dlg-body[data-scene=\"hospital\"]')", "progress restored");
    assert.match(await chrome.evaluate("document.getElementById('dlg-tab-hospital').textContent"), /2\/3/);
    assert.deepEqual(chrome.errors, []);
  });
}

test("browser: play-all walks every line with a Korean voice and stop cancels; review jumps back to the quiz", async (t) => {
  const { chrome, origin } = await withChrome(t, 390, 844, true);
  await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: "(() => { const spoken = []; window.__spoken = spoken; const fake = { speaking: false, getVoices: () => [{ lang: 'ko-KR', name: 'Fake Korean' }], cancel() { this._u = null; }, speak(u) { spoken.push(u.text + '@' + u.rate); this._u = u; setTimeout(() => { if (this._u === u && u.onend) u.onend(); }, 20); }, addEventListener() {} }; Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => fake }); window.SpeechSynthesisUtterance = function (text) { this.text = text; }; })();" }, chrome.sessionId);
  await chrome.open(origin + "/index.html?panel=dialogues");
  await waitFor(chrome, "document.querySelector('#dlg-body .dlg-line')", "rendered");
  assert.equal(await chrome.evaluate("window.__dialogues.state.voice"), "ok");
  assert.equal(await chrome.evaluate("!!document.querySelector('.dlg-silent-banner')"), false);
  await chrome.evaluate("document.querySelector('[data-dlg-play=\"1\"][data-rate=\"slow\"]').click(); true");
  assert.equal(await chrome.evaluate("window.__spoken[0]"), BANK.scenes[0].lines[1].ko + "@0.75");
  await chrome.evaluate("window.__spoken.length = 0; document.getElementById('dlg-play-all').click(); true");
  assert.equal(await chrome.evaluate("document.querySelector('.dlg-line.is-speaking').dataset.line"), BANK.scenes[0].lines[0].id);
  assert.ok(await chrome.evaluate("!!document.getElementById('dlg-stop')"));
  await waitFor(chrome, "window.__spoken.length >= " + BANK.scenes[0].lines.length + " && document.getElementById('dlg-play-all')", "played every line");
  assert.deepEqual(await chrome.evaluate("window.__spoken.slice()"), BANK.scenes[0].lines.map((l) => l.ko + "@1"));
  assert.equal(await chrome.evaluate("document.querySelectorAll('.dlg-line.is-speaking').length"), 0);
  // stop mid-way
  await chrome.evaluate("window.__spoken.length = 0; document.getElementById('dlg-play-all').click(); document.getElementById('dlg-stop').click(); true");
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(await chrome.evaluate("window.__spoken.length"), 1);
  // review hub → back to the dialogue quiz
  const q = BANK.scenes[3].quiz[2];
  await chrome.evaluate("window.__dialogues.focusItem('dialogue:" + q.id + "'); true");
  await chrome.evaluate("document.querySelector('[data-dlg-opt=\"" + ((q.answer + 1) % 4) + "\"]').click(); true");
  // 新错题明天才到期；把它改成今天到期，模拟第二天打开复习页
  await chrome.evaluate("(() => { const s = JSON.parse(localStorage.getItem('korean_site_review_v1')); for (const r of Object.values(s.items)) if (r.panel === 'dialogues') r.due = '2000-01-01'; localStorage.setItem('korean_site_review_v1', JSON.stringify(s)); return true; })()");
  await chrome.evaluate("window.__koreanSite.showPanel('review'); true");
  await waitFor(chrome, "document.getElementById('review-start')", "review start");
  await chrome.evaluate("document.getElementById('review-start').click(); true");
  await waitFor(chrome, "document.getElementById('review-dialogue-go')", "dialogue review card");
  await chrome.evaluate("document.getElementById('review-dialogue-go').click(); true");
  await waitFor(chrome, "document.querySelector('#panel-dialogues.active .dlg-quiz[data-quiz=\"" + q.id + "\"]')", "jumped back to quiz");
  assert.deepEqual(chrome.errors, []);
});
