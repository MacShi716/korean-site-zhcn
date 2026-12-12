/**
 * 1212 竞品对比改进：今日学习 + 水平自测、SRS 全量 6 档、读音与音变规则、星云掌握度地图、进度智能合并。
 * Unit tests run on pure modules; the browser checks use a throwaway Chrome profile.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import {
  REVIEW_INTERVALS_DAYS, REVIEW_STORAGE_KEY, addDays, countDue, createReviewApi, emptyStore, itemKey, loadStore,
  masteryForStep, masteryMap, markDueNowInStore, recordCorrectInStore, recordMistakeInStore, recordSeenInStore, summarizeMastery,
} from "../mistake-review.mjs";
import {
  PLACEMENT_QUESTIONS, buildTodayPlan, gradeForLevel, loadPlacement, savePlacement, scorePlacement, markTodayStep, loadTodayMarks,
} from "../today-learning.mjs";
import { PRON_RULES, PRON_QUIZ, validatePronData, createPronunciationSection } from "../pronunciation-rules.mjs";
import { mergeLearningState, mergeReviewStores, mergeDailyGoalStores, mergeGrammarProgress, mergePlacement } from "../progress-merge.mjs";
import { assembleNebula } from "../nebula/assemble.js";

function memoryStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)) };
}
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

// ---------- 1. 今日学习 + 水平自测 ----------
test("placement: 10 original questions with the agreed section mix", () => {
  assert.equal(PLACEMENT_QUESTIONS.length, 10);
  const mix = {};
  for (const q of PLACEMENT_QUESTIONS) {
    mix[q.section] = (mix[q.section] || 0) + 1;
    assert.ok(q.options.length >= 3 && new Set(q.options).size === q.options.length, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id);
    assert.match(q.promptZh, /[\u4e00-\u9fff]/, q.id);
  }
  assert.deepEqual(mix, { hangul: 2, vocab: 3, topik1: 3, topik2: 2 });
  assert.equal(new Set(PLACEMENT_QUESTIONS.map((q) => q.answer)).size > 2, true, "answers are not all in one slot");
});

test("placement scoring recommends hangul / topik1 / topik2", () => {
  const all = PLACEMENT_QUESTIONS.map((q) => q.answer);
  const r10 = scorePlacement(all);
  assert.equal(r10.correct, 10);
  assert.equal(r10.level, "topik2");
  assert.equal(gradeForLevel("topik2"), "intermediate");
  assert.equal(scorePlacement([]).level, "hangul");
  const wrong = (q) => (q.answer + 1) % q.options.length;
  // letters right, little else → still hangul when <= 3
  const low = PLACEMENT_QUESTIONS.map((q, i) => (i < 3 ? q.answer : wrong(q)));
  assert.equal(scorePlacement(low).level, "hangul");
  // basics right, TOPIK II wrong → topik1
  const mid = PLACEMENT_QUESTIONS.map((q) => (q.section === "topik2" ? wrong(q) : q.answer));
  const rm = scorePlacement(mid);
  assert.equal(rm.correct, 8);
  assert.equal(rm.level, "topik1");
  // missing a letter question → hangul even with a high score
  const noLetters = PLACEMENT_QUESTIONS.map((q, i) => (i === 0 ? wrong(q) : q.answer));
  assert.equal(scorePlacement(noLetters).level, "hangul");
  const st = memoryStorage();
  savePlacement(st, r10, new Date("2026-12-12T00:00:00Z"));
  assert.equal(loadPlacement(st).level, "topik2");
});

test("today plan builds review / words / grammar steps from local data", () => {
  const vocab = [
    { id: "a", grade: "beginner", headwordKo: "가격" },
    { id: "b", grade: "beginner", headwordKo: "가방" },
    { id: "c", grade: "intermediate", headwordKo: "가능" },
  ];
  const points = [
    { id: "g1", pattern: "은/는", topikBand: "I", exercises: [{ id: "e1" }] },
    { id: "g2", pattern: "-아/어서", topikBand: "I", exercises: [{ id: "e1" }] },
    { id: "g9", pattern: "-는 바람에", topikBand: "II", exercises: [{ id: "e1" }] },
  ];
  const plan = buildTodayPlan({
    dueCount: 3, level: null, vocabItems: vocab, seenIds: ["choice:a"], grammarPoints: points,
    grammarProgress: { g1: { e1: { ok: true } } }, goal: { current: 4, target: 10, ratio: 0.4 }, streak: 5,
  });
  assert.equal(plan.tested, false);
  assert.deepEqual(plan.steps.map((s) => s.id), ["review", "words", "grammar"]);
  assert.equal(plan.steps[0].count, 3);
  assert.equal(plan.steps[0].done, false);
  assert.deepEqual(plan.steps[1].words, ["가방"]);
  assert.equal(plan.steps[2].pointId, "g2");
  assert.equal(plan.streak, 5);
  assert.equal(plan.goal.ratio, 0.4);
  const p2 = buildTodayPlan({ dueCount: 0, level: "topik2", vocabItems: vocab, grammarPoints: points });
  assert.equal(p2.steps[1].grade, "intermediate");
  assert.equal(p2.steps[2].pointId, "g9");
  assert.equal(p2.steps[0].done, true);
  const p3 = buildTodayPlan({ level: "hangul" });
  assert.equal(p3.steps[2].id, "hangul");
  const st = memoryStorage();
  markTodayStep(st, "2026-12-12", "words");
  assert.equal(loadTodayMarks(st, "2026-12-12").done.words, true);
  assert.deepEqual(loadTodayMarks(st, "2026-12-13").done, {});
});

// ---------- 2. SRS ----------
test("SRS: correct new words join the queue; 6-step ladder; wrong resets; top step loops", () => {
  assert.deepEqual(REVIEW_INTERVALS_DAYS, [1, 3, 7, 14, 30, 60]);
  const store = emptyStore();
  const e = { panel: "practice", itemId: "choice:w1", prompt: { kind: "choice", id: "w1" }, answer: "o1" };
  let day = "2026-12-01";
  const row = recordSeenInStore(store, e, new Date(day + "T08:00:00Z"));
  assert.equal(row.step, 0);
  assert.equal(row.due, addDays(day, 1));
  // same day again: not due → no jump
  assert.equal(recordSeenInStore(store, e, new Date(day + "T09:00:00Z")).step, 0);
  for (let s = 1; s <= 5; s += 1) {
    day = store.items[itemKey("practice", "choice:w1")].due;
    const r = recordSeenInStore(store, e, new Date(day + "T08:00:00Z"));
    assert.equal(r.step, s);
    assert.equal(r.due, addDays(day, REVIEW_INTERVALS_DAYS[s]));
  }
  day = store.items[itemKey("practice", "choice:w1")].due;
  const top = recordCorrectInStore(store, e, new Date(day + "T08:00:00Z"));
  assert.equal(top.step, 5);
  assert.equal(top.due, addDays(day, 60));
  assert.equal(Object.keys(store.items).length, 1, "never retired");
  const wrong = recordMistakeInStore(store, e, new Date("2027-12-01T08:00:00Z"));
  assert.equal(wrong.step, 0);
  assert.equal(wrong.due, "2027-12-02");
  assert.equal(wrong.lapses, 1);
  assert.deepEqual(wrong.prompt, e.prompt);
});

test("SRS: mastery levels, summary, mark-due-now", () => {
  assert.equal(masteryForStep(0), "learning");
  assert.equal(masteryForStep(1), "learning");
  assert.equal(masteryForStep(2), "familiar");
  assert.equal(masteryForStep(3), "familiar");
  assert.equal(masteryForStep(4), "mastered");
  assert.equal(masteryForStep(5), "mastered");
  const store = emptyStore();
  recordSeenInStore(store, { panel: "practice", itemId: "x" }, new Date("2026-12-01T00:00:00Z"));
  store.items[itemKey("practice", "x")].step = 4;
  recordSeenInStore(store, { panel: "practice", itemId: "y" }, new Date("2026-12-01T00:00:00Z"));
  const map = masteryMap(store);
  assert.equal(map.x, "mastered");
  assert.equal(map.y, "learning");
  assert.equal(summarizeMastery(store).total, 2);
  assert.equal(markDueNowInStore(store, "x", new Date("2026-12-02T00:00:00Z")), 1);
  assert.equal(countDue(store, new Date("2026-12-02T00:00:00Z")), 2);
});

test("SRS: old korean_site_review_v1 rows (4-step era) still load and advance", () => {
  const legacy = JSON.stringify({ v: 1, items: { ["practice\u0000choice:old"]: { panel: "practice", itemId: "choice:old", prompt: { kind: "choice", id: "old" }, answer: "o2", step: 3, due: "2026-12-01", retired: false } } });
  const st = memoryStorage();
  st.setItem(REVIEW_STORAGE_KEY, legacy);
  const api = createReviewApi(st, () => new Date("2026-12-05T08:00:00Z"));
  assert.equal(api.countDue(), 1);
  const r = api.recordCorrect({ panel: "practice", itemId: "choice:old" });
  assert.equal(r.step, 4, "was retired before; now moves to the 30-day step");
  assert.equal(r.due, addDays("2026-12-05", 30));
  assert.equal(api.mastery("choice:old"), "mastered");
  const saved = JSON.parse(st.getItem(REVIEW_STORAGE_KEY));
  assert.equal(saved.v, 1);
  assert.equal(loadStore(() => st.getItem(REVIEW_STORAGE_KEY)).items["practice\u0000choice:old"].step, 4);
  api.recordSeen({ panel: "practice", itemId: "choice:new", prompt: { kind: "choice", id: "new" }, answer: "o1" });
  assert.equal(Object.keys(api._readStore().items).length, 2);
});

test("app wiring: correct answers in practice feed recordSeen", () => {
  const app = read("app.js");
  assert.match(app, /function practiceAnswer\(ok, itemId/);
  assert.ok((app.match(/practiceAnswer\(/g) || []).length >= 13);
  assert.match(app, /api\.recordSeen\(\{ panel: ev\.panel/);
  assert.equal(/if \(!\w+(\.ok)? && first\) recordMistake\(/.test(app), false, "no mistake-only hooks left");
});

// ---------- 3. 读音与音变规则 ----------
test("pronunciation rules: 6 rules complete, >= 15 valid original quiz items", () => {
  assert.deepEqual(PRON_RULES.map((r) => r.id), ["liaison", "nasal", "tense", "aspirate", "final", "confusable"]);
  assert.deepEqual(validatePronData(), []);
  assert.ok(PRON_QUIZ.length >= 15);
  const final = PRON_RULES.find((r) => r.id === "final");
  assert.deepEqual(final.groups.map((g) => g.sound), ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"]);
  const conf = PRON_RULES.find((r) => r.id === "confusable");
  assert.deepEqual(conf.pairs.map((p) => p.label), ["ㅓ / ㅗ", "ㄱ / ㅋ / ㄲ", "ㄷ / ㅌ / ㄸ", "ㅂ / ㅍ / ㅃ"]);
  const ex = Object.fromEntries(PRON_RULES.flatMap((r) => r.examples).map((e) => [e.word, e.sound]));
  assert.equal(ex["한국어"], "한구거");
  assert.equal(ex["국물"], "궁물");
  assert.equal(ex["학교"], "학꾜");
  assert.equal(ex["좋다"], "조타");
  for (const rule of PRON_RULES) assert.ok(PRON_QUIZ.some((q) => q.rule === rule.id), rule.id + " has quiz items");
  const answerSlots = new Set(PRON_QUIZ.map((q) => q.answer));
  assert.ok(answerSlots.size >= 3);
});

test("pronunciation section renders and reports answers for review", () => {
  const events = [];
  const deps = { esc: (s) => String(s), speakKo: () => {}, glossSpeakBtnHTML: () => "", onAnswer: (ev) => events.push(ev) };
  const sec = createPronunciationSection(deps);
  const html = sec.html();
  assert.match(html, /읽기|读音与音变规则/);
  for (const r of PRON_RULES) assert.ok(html.includes('data-rule="' + r.id + '"'), r.id);
  assert.match(html, /id="pron-quiz"/);
  assert.match(read("hangul-basics-core.mjs"), /data-hangul-tab="rules"/);
});

// ---------- 4. 进度智能合并 ----------
test("progress merge keeps old records and adds new ones", () => {
  const current = {
    uiLang: "ko",
    mistakes: { a: { count: 2, stages: { recognition: 2 }, parts: {}, lastAt: "2026-12-10T00:00:00Z" } },
    reviewQueue: [{ id: "a", due: "2026-12-20" }],
    practice: { seen: { a: true }, lastScore: 7 },
    grammarExamples: { g1: [{ text: "저는 학생이에요", at: 1 }] },
    composedSentences: [{ id: "c1", text: "x" }],
    translateFavorites: [{ id: "t1", original: "안녕" }],
    aiFavorites: [],
    dictationIndex: 3,
    auth: { signedIn: true },
  };
  const incoming = {
    uiLang: "zh",
    mistakes: { a: { count: 5, stages: { spelling: 1 }, parts: {}, lastAt: "2026-12-01T00:00:00Z" }, b: { count: 1 } },
    reviewQueue: [{ id: "a", due: "2026-12-15" }, { id: "b", due: "2026-12-16" }],
    practice: { seen: { b: true } },
    grammarExamples: { g1: [{ text: "저는 학생이에요" }, { text: "오늘은 좋아요" }] },
    composedSentences: [{ id: "c1", text: "x" }, { id: "c2", text: "y" }],
    translateFavorites: [{ id: "t2", original: "감사" }],
    aiFavorites: [{ id: "ai1", content: "hi" }],
    dictationIndex: 9,
    auth: { signedIn: false },
  };
  const { state, added, kept } = mergeLearningState(current, incoming);
  assert.equal(state.uiLang, "ko", "local settings stay");
  assert.deepEqual(Object.keys(state.mistakes).sort(), ["a", "b"]);
  assert.equal(state.mistakes.a.count, 5);
  assert.equal(state.mistakes.a.stages.recognition, 2);
  assert.equal(state.mistakes.a.stages.spelling, 1);
  assert.equal(state.mistakes.a.lastAt, "2026-12-10T00:00:00Z");
  assert.equal(state.reviewQueue.length, 2);
  assert.equal(state.reviewQueue.find((r) => r.id === "a").due, "2026-12-15");
  assert.deepEqual(Object.keys(state.practice.seen).sort(), ["a", "b"]);
  assert.equal(state.practice.lastScore, 7);
  assert.equal(state.grammarExamples.g1.length, 2);
  assert.equal(state.composedSentences.length, 2);
  assert.equal(state.translateFavorites.length, 2);
  assert.equal(state.aiFavorites.length, 1);
  assert.equal(state.dictationIndex, 9);
  assert.equal(state.auth.signedIn, true);
  assert.ok(added >= 7);
  assert.ok(kept >= 6);
});

test("merge of review store, daily goal, grammar drills and placement", () => {
  const r = mergeReviewStores(
    { v: 1, items: { k1: { itemId: "a", step: 3, due: "2026-12-20" }, k2: { itemId: "b", step: 1 } } },
    { v: 1, items: { k1: { itemId: "a", step: 1, due: "2026-12-13" }, k2: { itemId: "b", step: 4 }, k3: { itemId: "c", step: 0 } } },
  );
  assert.equal(r.store.items.k1.step, 3, "higher local progress kept");
  assert.equal(r.store.items.k2.step, 4, "higher imported progress taken");
  assert.ok(r.store.items.k3);
  assert.equal(r.added, 1);
  const g = mergeDailyGoalStores(
    { goal: { kind: "minutes", target: 15 }, days: { "2026-12-10": { questions: 3, minutes: 9, completed: false } }, longestStreak: 2 },
    { goal: { kind: "questions", target: 10 }, days: { "2026-12-10": { questions: 12, minutes: 1, completed: true }, "2026-12-09": { questions: 10, minutes: 0, completed: true } }, longestStreak: 4 },
  );
  assert.equal(g.store.goal.kind, "minutes");
  assert.deepEqual(g.store.days["2026-12-10"], { questions: 12, minutes: 9, completed: true });
  assert.ok(g.store.days["2026-12-09"]);
  assert.equal(g.store.longestStreak, 4);
  const gp = mergeGrammarProgress({ p: { e1: { ok: false }, e2: { ok: true } } }, { p: { e1: { ok: true } }, q: { e1: { ok: true } } });
  assert.equal(gp.p.e1.ok, true);
  assert.equal(gp.p.e2.ok, true);
  assert.ok(gp.q);
  assert.equal(mergePlacement({ level: "hangul", at: "2026-12-01" }, { level: "topik1", at: "2026-12-05" }).level, "topik1");
  assert.equal(mergePlacement({ level: "hangul", at: "2026-12-09" }, { level: "topik1", at: "2026-12-05" }).level, "hangul");
  const settings = read("panels/settings-panel.js");
  assert.match(settings, /id="s-import-mode"/);
  assert.match(settings, /value="merge" selected/);
  assert.match(read("app.js"), /extras: collectProgressExtras\(\)/);
});

test("nebula assemble includes SRS rows even without a main learning record", () => {
  const review = { v: 1, items: { k: { panel: "practice", itemId: "choice:k1", step: 4 } } };
  const m = assembleNebula(null, { catalog: [], review });
  assert.equal(m.empty, false);
  assert.equal(m.total, 1);
  assert.equal(m.groups[0].items[0].sources[0], "srs");
  assert.equal(assembleNebula(null, { catalog: [] }).empty, true);
});

// ---------- browser ----------
const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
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
  const dir = mkdtempSync(join(tmpdir(), "korean-upgrade-1212-"));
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


async function waitFor(chrome, expr, label, tries = 300) {
  const ok = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function tick() {
      let v = false;
      try { v = !!(${expr}); } catch (e) { v = false; }
      if (v) return resolve(true);
      if (++n > ${tries}) return resolve(false);
      setTimeout(tick, 30);
    })();
  })`);
  assert.equal(ok, true, label);
}

async function withChrome(t) {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); });
  await chrome.send("Runtime.evaluate", { expression: "1" }, chrome.sessionId);
  return { chrome, origin };
}

test("browser: home shows 今日学习, placement test scores and saves a level", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await chrome.open(`${origin}/index.html`);
  await waitFor(chrome, "window.__koreanSite && window.__todayLearning && document.querySelector('#today-learning .today-title')", "today card");
  const head = await chrome.evaluate("document.querySelector('#today-learning').textContent");
  assert.match(head, /今日学习/);
  await chrome.evaluate("document.getElementById('today-toggle').click(); true");
  await waitFor(chrome, "document.querySelectorAll('#today-learning .today-step').length === 3", "three steps");
  await chrome.evaluate("document.getElementById('today-placement').click(); true");
  await waitFor(chrome, "document.querySelectorAll('#placement-modal .placement-q').length === 10", "10 questions");
  const answers = PLACEMENT_QUESTIONS.map((q) => q.answer);
  await chrome.evaluate(`(function(){ const a = ${JSON.stringify(answers)}; a.forEach((o, q) => document.querySelector('[data-pq="'+q+'"][data-po="'+o+'"]').click()); document.getElementById('placement-submit').click(); return true; })()`);
  await waitFor(chrome, "document.getElementById('placement-level')", "result");
  assert.equal(await chrome.evaluate("document.getElementById('placement-level').dataset.level"), "topik2");
  assert.equal(await chrome.evaluate("JSON.parse(localStorage.getItem('koreanSite_placement_v1')).level"), "topik2");
  await chrome.evaluate("document.getElementById('placement-go').click(); true");
  await waitFor(chrome, "!document.getElementById('placement-modal')", "modal closed");
  await waitFor(chrome, "/中高级/.test(document.getElementById('today-learning').textContent) || document.getElementById('today-learning').classList.contains('collapsed')", "level shown");
});

test("browser: ?placement=1 deep link and hangul rules tab", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await chrome.open(`${origin}/index.html?panel=practice&placement=1`);
  await waitFor(chrome, "document.querySelectorAll('#placement-modal .placement-q').length === 10", "deep link opens placement");
  await chrome.open(`${origin}/index.html?panel=hangul-basics&tab=rules`);
  await waitFor(chrome, "document.querySelectorAll('#panel-hangul-basics .pron-rule').length === 6 && document.getElementById('pron-quiz')", "rules tab");
  await chrome.evaluate("document.querySelector('#pron-quiz .pron-opt').click(); true");
  await waitFor(chrome, "document.getElementById('pron-feedback')", "feedback");
  const stored = await chrome.evaluate("Object.values(JSON.parse(localStorage.getItem('korean_site_review_v1') || '{\"items\":{}}').items).some((r) => String(r.itemId).startsWith('pron:'))");
  assert.equal(stored, true, "answered rule question enters SRS (right or wrong)");
});

test("browser: nebula empty state then mastery colours and review button", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await chrome.open(`${origin}/nebula.html`);
  await waitFor(chrome, "document.getElementById('nebula-empty-card')", "empty card");
  assert.equal(await chrome.evaluate("document.getElementById('nebula-go-today').getAttribute('href')"), "index.html?panel=practice&today=1");
  assert.equal(await chrome.evaluate("document.getElementById('nebula-go-placement').getAttribute('href')"), "index.html?panel=practice&placement=1");
  const store = { v: 1, items: {
    ["practice\u0000choice:k62450-s1"]: { panel: "practice", itemId: "choice:k62450-s1", prompt: { kind: "choice", id: "k62450-s1" }, answer: "x", step: 5, due: "2099-01-01" },
    ["practice\u0000choice:zz"]: { panel: "practice", itemId: "choice:zz", step: 0, due: "2099-01-01" },
  } };
  await chrome.evaluate(`localStorage.setItem('korean_site_review_v1', ${JSON.stringify(JSON.stringify(store))}); true`);
  await chrome.open(`${origin}/nebula.html`);
  await waitFor(chrome, "document.querySelectorAll('[data-star]').length === 2", "two stars");
  assert.equal(await chrome.evaluate("!!document.querySelector('#nebula-legend [data-mastery=mastered]')"), true);
  assert.equal(await chrome.evaluate("document.querySelector('[data-star=\"choice:k62450-s1\"]').dataset.mastery"), "mastered");
  await chrome.evaluate("document.querySelector('[data-star=\"choice:k62450-s1\"]').click(); true");
  await waitFor(chrome, "document.getElementById('nebula-review-this')", "review button");
  assert.equal(await chrome.evaluate("!!document.getElementById('nebula-listen')"), true);
  await chrome.evaluate("document.getElementById('nebula-review-this').addEventListener('click', (e) => e.preventDefault()); document.getElementById('nebula-review-this').click(); true");
  const due = await chrome.evaluate("JSON.parse(localStorage.getItem('korean_site_review_v1')).items['practice\\u0000choice:k62450-s1'].due");
  assert.notEqual(due, "2099-01-01", "go-review makes the word due now");
});
