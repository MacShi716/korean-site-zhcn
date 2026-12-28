/**
 * 「情景对话」面板（?panel=dialogues）。由 app.js 在打开面板时用 import() 按需加载；
 * 题库 data/dialogues/campus-life-dialogues.json 也只在这里 fetch，首页冷启动不会请求。
 * 学习记录只存本机 localStorage（键 korean_site_dialogues_v1）；朗读用设备自带的 Web Speech。
 */
export const DIALOGUE_BANK_URL = "data/dialogues/campus-life-dialogues.json";
export const DIALOGUE_PROGRESS_KEY = "korean_site_dialogues_v1";
export const DIALOGUE_SCENE_IDS = ["cafe", "campus", "restaurant", "taxi", "hospital", "convenience"];
const RATES = { normal: 1.0, slow: 0.75 };

const L = {
  zh: { title: "情景对话", intro: "留学生活高频场景：逐句韩中对照、语法拆解、朗读跟读，再用情景应答题检验。",
    scenes: "场景", done: "已练 {n}/{total}", showZh: "显示中文", showKo: "显示韩文", silent: "我现在不方便开声音（无声模式）",
    playAll: "▶ 整段连播", stop: "■ 停止播放", play: "朗读 1.0x", slow: "慢速跟读 0.75x", grammar: "语法与词汇拆解", pron: "读音",
    tip: "当地小贴士", quizTitle: "情景应答实战", quizProgress: "第 {n} / {total} 题", context: "情景", say: "对方说", pick: "选出最自然得体的回答：",
    correct: "答对了！", wrong: "不太对，正确答案是：", next: "下一题", restart: "再练一遍", allDone: "本场景选答题全部练完，可以切换到下一个场景。",
    silentOn: "无声模式已开启：不会播放声音，可以看韩中对照和读音提示跟读。",
    noVoice: "这台设备没有可用的韩语朗读语音，已自动切到无声模式：看韩中对照和读音提示跟读。",
    hidden: "（已隐藏，点按显示）", saved: "已记入复习队列和今日打卡", loading: "情景对话加载中…", loadFail: "情景对话加载失败，请检查网络后刷新重试。", level: "难度", lines: "对话" },
  ko: { title: "상황 회화", intro: "유학 생활에서 자주 쓰는 상황: 한중 대조, 문법 풀이, 따라 읽기, 상황 응답 문제.",
    scenes: "상황", done: "{n}/{total} 완료", showZh: "중국어 보기", showKo: "한국어 보기", silent: "지금 소리를 켤 수 없어요 (무음 모드)",
    playAll: "▶ 전체 듣기", stop: "■ 멈추기", play: "읽기 1.0x", slow: "천천히 0.75x", grammar: "문법·어휘 풀이", pron: "발음",
    tip: "현지 팁", quizTitle: "상황 응답 연습", quizProgress: "{n} / {total}번", context: "상황", say: "상대방", pick: "가장 자연스러운 대답을 고르세요:",
    correct: "정답이에요!", wrong: "아쉬워요. 정답은:", next: "다음 문제", restart: "다시 풀기", allDone: "이 상황의 문제를 모두 풀었어요. 다음 상황으로 넘어가 보세요.",
    silentOn: "무음 모드: 소리 없이 한중 대조와 발음 힌트를 보며 따라 읽으세요.",
    noVoice: "이 기기에는 한국어 음성이 없어 무음 모드로 바꿨습니다. 한중 대조와 발음 힌트를 보세요.",
    hidden: "(숨김 · 눌러서 보기)", saved: "복습 목록과 오늘 기록에 저장했어요", loading: "불러오는 중…", loadFail: "불러오지 못했습니다. 새로고침해 주세요.", level: "난이도", lines: "대화" },
  en: { title: "Dialogues", intro: "High-frequency study-abroad situations: line-by-line Korean/Chinese, grammar notes, shadowing and situational quizzes.",
    scenes: "Scenes", done: "{n}/{total} done", showZh: "Show Chinese", showKo: "Show Korean", silent: "I can't play sound right now (silent mode)",
    playAll: "▶ Play all", stop: "■ Stop", play: "Read 1.0x", slow: "Slow 0.75x", grammar: "Grammar & vocabulary", pron: "Pronunciation",
    tip: "Local tip", quizTitle: "Situational replies", quizProgress: "Question {n} / {total}", context: "Situation", say: "They say", pick: "Pick the most natural reply:",
    correct: "Correct!", wrong: "Not quite. The answer is:", next: "Next", restart: "Practice again", allDone: "All questions in this scene are done. Try the next scene.",
    silentOn: "Silent mode: no audio. Shadow using the Korean/Chinese text and pronunciation hints.",
    noVoice: "No Korean voice is available on this device, so silent mode is on: use the text and pronunciation hints.",
    hidden: "(hidden · tap to show)", saved: "Saved to review queue and today's goal", loading: "Loading…", loadFail: "Could not load the dialogues. Please refresh.", level: "Level", lines: "Dialogue" },
};

/** 题库校验：返回错误列表（空数组 = 通过）。 */
export function validateDialogueBank(bank) {
  const errs = [];
  if (!bank || !Array.isArray(bank.scenes)) return ["no scenes"];
  if (!/原创/.test(String(bank.license || ""))) errs.push("license must declare 100% 原创");
  const ids = new Set();
  const uniq = (id, where) => { if (!id || typeof id !== "string") errs.push(where + ": missing id"); else if (ids.has(id)) errs.push("duplicate id " + id); else ids.add(id); };
  const filled = (v) => typeof v === "string" && v.trim().length > 0;
  for (const s of bank.scenes) {
    uniq(s.id, "scene");
    for (const k of ["titleZh", "titleKo", "level", "summaryZh", "tipZh"]) if (!filled(s[k])) errs.push(s.id + ": empty " + k);
    if (!Array.isArray(s.lines) || s.lines.length < 8 || s.lines.length > 10) errs.push(s.id + ": needs 8-10 lines");
    for (const ln of s.lines || []) {
      uniq(ln.id, s.id + " line");
      for (const k of ["speaker", "ko", "zh"]) if (!filled(ln[k])) errs.push(ln.id + ": empty " + k);
      if (ln.side !== "left" && ln.side !== "right") errs.push(ln.id + ": bad side");
      if (!/[\uAC00-\uD7A3]/.test(ln.ko || "")) errs.push(ln.id + ": ko has no Hangul");
      if (!/[\u4e00-\u9fff]/.test(ln.zh || "")) errs.push(ln.id + ": zh has no Chinese");
      if ("pronunciationNote" in ln && !filled(ln.pronunciationNote)) errs.push(ln.id + ": empty pronunciationNote");
      const gp = ln.grammarPoints;
      if (!Array.isArray(gp) || gp.length < 1 || gp.length > 2) errs.push(ln.id + ": needs 1-2 grammarPoints");
      for (const p of gp || []) for (const k of ["expr", "meaningZh", "noteZh"]) if (!filled(p && p[k])) errs.push(ln.id + ": grammar empty " + k);
    }
    if (!Array.isArray(s.quiz) || s.quiz.length < 3) errs.push(s.id + ": needs >= 3 quiz");
    for (const q of s.quiz || []) {
      uniq(q.id, s.id + " quiz");
      for (const k of ["promptSpeaker", "promptKo", "promptZh", "contextZh", "explanationZh"]) if (!filled(q[k])) errs.push(q.id + ": empty " + k);
      if (!Array.isArray(q.options) || q.options.length !== 4 || !q.options.every(filled)) errs.push(q.id + ": needs 4 options");
      else if (new Set(q.options).size !== 4) errs.push(q.id + ": duplicate options");
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) errs.push(q.id + ": bad answer index");
    }
  }
  return errs;
}

function readProgress(storage) {
  try { const v = JSON.parse(storage.getItem(DIALOGUE_PROGRESS_KEY) || "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
function writeProgress(storage, p) {
  try { storage.setItem(DIALOGUE_PROGRESS_KEY, JSON.stringify(p)); } catch { /* private mode */ }
}
/** 某场景已练完（答过）的选答题数。 */
export function sceneDoneCount(scene, answered) {
  const a = answered || {};
  return (scene.quiz || []).filter((q) => a[q.id]).length;
}

let bankPromise = null;
export function loadDialogueBank(fetchImpl = fetch, base = "") {
  if (!bankPromise) {
    bankPromise = fetchImpl(base + DIALOGUE_BANK_URL + "?v=20261212c").then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).catch((e) => { bankPromise = null; throw e; });
  }
  return bankPromise;
}

/** 设备是否有韩语语音：none / missing / ok / unknown（列表还没就绪）。 */
export function koVoiceSupport(win) {
  const ss = win && win.speechSynthesis;
  if (!ss || typeof win.SpeechSynthesisUtterance !== "function") return "none";
  const voices = (ss.getVoices && ss.getVoices()) || [];
  if (!voices.length) return "unknown";
  return voices.some((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) ? "ok" : "missing";
}

export function mountDialogues(el, deps = {}) {
  const win = deps.window || window;
  const storage = deps.storage || win.localStorage;
  const esc = deps.esc || ((s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const lang = () => { const l = deps.uiLang ? deps.uiLang() : "zh"; return L[l] ? l : "zh"; };
  const tx = (k, vars) => { let s = (L[lang()] || L.zh)[k] || L.zh[k] || k; for (const v of Object.keys(vars || {})) s = s.split("{" + v + "}").join(String(vars[v])); return s; };
  const SPEAKER_KO = { "留学生": "유학생", "教授": "교수님", "韩国同学": "한국 친구", "司机": "기사님", "路人": "행인", "药师": "약사", "医生": "의사", "宿舍管理员": "기숙사 사감", "前台": "접수처", "店员": "점원", "组员": "조원" };
  const SPEAKER_EN = { "留学生": "International student", "教授": "Professor", "韩国同学": "Korean classmate", "司机": "Driver", "路人": "Passerby", "药师": "Pharmacist", "医生": "Doctor", "宿舍管理员": "Dorm manager", "前台": "Reception", "店员": "Staff", "组员": "Team member" };
  const speakerName = (x) => (lang() === "ko" ? (SPEAKER_KO[x] || x) : lang() === "en" ? (SPEAKER_EN[x] || x) : x);
  const colon = () => (lang() === "zh" ? "：" : ": ");
  const zhAttr = () => (lang() === "zh" ? "" : ' lang="zh-CN"');
  const zhTag = (kind) => (lang() === "ko" ? '<span class="muted dlg-zh-label">' + (kind === "note" ? "중국어 설명: " : "중국어: ") + "</span>" : lang() === "en" ? '<span class="muted dlg-zh-label">' + (kind === "note" ? "Chinese note: " : "Chinese: ") + "</span>" : "");
  const zhSpan = (x, kind) => zhTag(kind) + "<span" + zhAttr() + ">" + esc(x) + "</span>";
  const prog = Object.assign({ scene: "cafe", showZh: true, showKo: true, silent: false, answered: {}, quizIdx: {} }, readProgress(storage));
  if (!prog.answered || typeof prog.answered !== "object") prog.answered = {};
  if (!prog.quizIdx || typeof prog.quizIdx !== "object") prog.quizIdx = {};
  const st = { bank: null, open: new Set(), peek: new Set(), pick: null, recorded: false, playing: -1, voice: koVoiceSupport(win), timer: null, seq: 0 };
  const save = () => writeProgress(storage, prog);

  const scene = () => (st.bank && (st.bank.scenes.find((s) => s.id === prog.scene) || st.bank.scenes[0])) || null;
  const quizIdx = (s) => Math.min(Math.max(0, prog.quizIdx[s.id] || 0), s.quiz.length - 1);
  const silentActive = () => prog.silent || st.voice === "none" || st.voice === "missing";

  function koVoice() {
    const ss = win.speechSynthesis;
    const voices = (ss && ss.getVoices && ss.getVoices()) || [];
    return voices.find((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) || null;
  }
  /** 朗读一句；返回 false 表示走了无声降级（不报错）。onDone 在结束、出错或超时后调用一次。 */
  function speak(text, rate, onDone) {
    let finished = false;
    const done = () => { if (finished) return; finished = true; if (st.timer) { clearTimeout(st.timer); st.timer = null; } if (onDone) onDone(); };
    if (prog.silent) { paint(); return false; }
    const ss = win.speechSynthesis;
    if (!ss || typeof win.SpeechSynthesisUtterance !== "function") { st.voice = "none"; paint(); return false; }
    const voices = ss.getVoices() || [];
    const ko = koVoice();
    if (voices.length && !ko) { st.voice = "missing"; paint(); return false; }
    try {
      const u = new win.SpeechSynthesisUtterance(text);
      u.lang = "ko-KR"; if (ko) u.voice = ko; u.rate = rate; u.pitch = 1;
      u.onend = done; u.onerror = done;
      ss.speak(u);
      // 有的浏览器不触发 onend：按句长兜底，连播不会卡死
      if (onDone) st.timer = setTimeout(done, Math.max(2500, (text.length * 260) / rate));
      return true;
    } catch { done(); return false; }
  }
  function stopAll(repaint = true) {
    st.seq += 1;
    if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    try { if (win.speechSynthesis) win.speechSynthesis.cancel(); } catch { /* ignore */ }
    st.playing = -1;
    if (repaint) paint();
  }
  function playFrom(i) {
    const s = scene();
    if (!s) return;
    if (i >= s.lines.length) { st.playing = -1; paint(); return; }
    const my = st.seq;
    st.playing = i; paint();
    const ok = speak(s.lines[i].ko, RATES.normal, () => { if (my === st.seq) playFrom(i + 1); });
    if (!ok) { st.playing = -1; paint(); }
  }

  function sceneTabs() {
    return '<div class="chip-row dlg-scenes" role="tablist" aria-label="' + esc(tx("scenes")) + '">' + st.bank.scenes.map((s) => {
      const on = s.id === prog.scene;
      const n = sceneDoneCount(s, prog.answered);
      const title = lang() === "ko" ? s.titleKo : s.titleZh;
      return '<button type="button" role="tab" class="chip dlg-scene-tab' + (on ? " active" : "") + '" id="dlg-tab-' + s.id + '" data-dlg-scene="' + s.id + '" aria-selected="' + (on ? "true" : "false") + '" aria-controls="dlg-body" tabindex="' + (on ? "0" : "-1") + '">'
        + esc(title) + ' <span class="dlg-done" data-done="' + n + '">' + esc(tx("done", { n, total: s.quiz.length })) + "</span></button>";
    }).join("") + "</div>";
  }

  function lineHTML(ln, i) {
    const showKo = prog.showKo || st.peek.has(ln.id + ":ko");
    const showZh = prog.showZh || st.peek.has(ln.id + ":zh");
    const open = st.open.has(ln.id);
    const speaking = st.playing === i;
    let h = '<li class="dlg-line dlg-' + ln.side + (speaking ? " is-speaking" : "") + '" data-line="' + esc(ln.id) + '"' + (speaking ? ' aria-current="true"' : "") + ">"
      + '<div class="dlg-bubble"><p class="dlg-speaker">' + esc(speakerName(ln.speaker)) + "</p>";
    h += showKo ? '<p class="dlg-ko" lang="ko">' + esc(ln.ko) + "</p>" : '<button type="button" class="dlg-peek" data-dlg-peek="' + esc(ln.id) + ':ko">' + esc(tx("showKo")) + " " + esc(tx("hidden")) + "</button>";
    h += showZh ? '<p class="dlg-zh">' + zhSpan(ln.zh) + "</p>" : '<button type="button" class="dlg-peek" data-dlg-peek="' + esc(ln.id) + ':zh">' + esc(tx("showZh")) + " " + esc(tx("hidden")) + "</button>";
    if (ln.pronunciationNote && showKo) h += '<p class="dlg-pron muted"><strong>' + esc(tx("pron")) + colon() + '</strong><span lang="ko">' + esc(ln.pronunciationNote) + "</span></p>";
    h += '<div class="dlg-actions">'
      + '<button type="button" class="btn secondary dlg-btn" data-dlg-play="' + i + '" data-rate="normal" aria-label="' + esc(tx("play") + " " + ln.ko) + '">🔊 ' + esc(tx("play")) + "</button>"
      + '<button type="button" class="btn secondary dlg-btn" data-dlg-play="' + i + '" data-rate="slow" aria-label="' + esc(tx("slow") + " " + ln.ko) + '">🐢 ' + esc(tx("slow")) + "</button>"
      + '<button type="button" class="btn ghost dlg-btn" data-dlg-gp="' + esc(ln.id) + '" aria-expanded="' + (open ? "true" : "false") + '" aria-controls="dlg-gp-' + esc(ln.id) + '">' + (open ? "▾ " : "▸ ") + esc(tx("grammar")) + "</button></div>";
    h += '<div class="dlg-gp" id="dlg-gp-' + esc(ln.id) + '"' + (open ? "" : " hidden") + ">" + ln.grammarPoints.map((p) =>
      '<div class="dlg-gp-item"><p><strong lang="ko">' + esc(p.expr) + "</strong> · " + zhSpan(p.meaningZh) + '</p><p class="muted">' + zhSpan(p.noteZh, "note") + "</p></div>" ).join("") + "</div>";
    return h + "</div></li>";
  }

  function quizHTML(s) {
    const i = quizIdx(s);
    const q = s.quiz[i];
    const picked = st.pick;
    let h = '<section class="card dlg-quiz" aria-labelledby="dlg-quiz-title" data-quiz="' + esc(q.id) + '"><h3 id="dlg-quiz-title">🎯 ' + esc(tx("quizTitle")) + "</h3>"
      + '<p class="muted dlg-quiz-progress">' + esc(tx("quizProgress", { n: i + 1, total: s.quiz.length })) + " · " + esc(tx("done", { n: sceneDoneCount(s, prog.answered), total: s.quiz.length })) + "</p>"
      + '<p class="dlg-context"><strong>' + esc(tx("context")) + colon() + "</strong>" + zhSpan(q.contextZh) + "</p>"
      + '<div class="dlg-prompt"><p><strong>' + esc(speakerName(q.promptSpeaker)) + colon() + "</strong><span lang=\"ko\">" + esc(q.promptKo) + "</span></p>"
      + (prog.showZh ? '<p class="muted">' + zhSpan(q.promptZh) + "</p>" : "")
      + '<button type="button" class="btn secondary dlg-btn" data-dlg-say="prompt">🔊 ' + esc(tx("play")) + "</button></div>"
      + '<p class="dlg-pick-hint">' + esc(tx("pick")) + "</p>"
      + '<div class="dlg-options" role="group" aria-label="' + esc(tx("pick")) + '">' + q.options.map((o, k) => {
        let cls = "btn secondary dlg-opt";
        if (picked != null) { if (k === q.answer) cls += " is-correct"; else if (k === picked) cls += " is-wrong"; }
        return '<button type="button" class="' + cls + '" data-dlg-opt="' + k + '" lang="ko"' + (picked != null ? ' disabled aria-pressed="' + (k === picked ? "true" : "false") + '"' : "") + ">" + esc(String.fromCharCode(9312 + k) + " " + o) + "</button>";
      }).join("") + "</div>";
    h += '<div id="dlg-feedback" class="dlg-feedback" role="status" aria-live="polite">';
    if (picked != null) {
      const ok = picked === q.answer;
      h += '<p class="' + (ok ? "result-ok" : "result-bad") + ' dlg-verdict" data-ok="' + (ok ? "1" : "0") + '">' + esc(ok ? tx("correct") : tx("wrong")) + (ok ? "" : ' <span lang="ko">' + esc(q.options[q.answer]) + "</span>") + "</p>"
        + '<p class="dlg-expl">' + zhSpan(q.explanationZh, "note") + "</p>";
      if (st.recorded) h += '<p class="muted dlg-saved">' + esc(tx("saved")) + "</p>";
      if (sceneDoneCount(s, prog.answered) >= s.quiz.length && i === s.quiz.length - 1) h += '<p class="muted dlg-all-done">' + esc(tx("allDone")) + "</p>";
    }
    h += "</div>";
    if (picked != null) h += '<div class="row"><button type="button" class="btn" data-dlg-act="next" id="dlg-next">' + esc(i === s.quiz.length - 1 ? tx("restart") : tx("next")) + " →</button></div>";
    return h + "</section>";
  }

  function paint() {
    if (!st.bank) return;
    const s = scene();
    const active = document.activeElement;
    let focusSel = "";
    if (active && el.contains(active)) {
      if (active.id) focusSel = "#" + CSS.escape(active.id);
      else if (active.getAttribute("data-dlg-gp")) focusSel = '[data-dlg-gp="' + active.getAttribute("data-dlg-gp") + '"]';
      else if (active.getAttribute("data-dlg-play")) focusSel = '[data-dlg-play="' + active.getAttribute("data-dlg-play") + '"][data-rate="' + active.getAttribute("data-rate") + '"]';
    }
    let h = '<div class="card dlg-card"><h2>💬 ' + esc(tx("title")) + '</h2><p class="muted">' + esc(tx("intro")) + "</p>" + sceneTabs()
      + '<div class="row dlg-toggles">'
      + '<button type="button" class="btn secondary dlg-btn" id="dlg-toggle-zh" aria-pressed="' + (prog.showZh ? "true" : "false") + '">' + esc(tx("showZh")) + "</button>"
      + '<button type="button" class="btn secondary dlg-btn" id="dlg-toggle-ko" aria-pressed="' + (prog.showKo ? "true" : "false") + '">' + esc(tx("showKo")) + "</button>"
      + (st.playing >= 0
        ? '<button type="button" class="btn dlg-btn" id="dlg-stop">' + esc(tx("stop")) + "</button>"
        : '<button type="button" class="btn dlg-btn" id="dlg-play-all">' + esc(tx("playAll")) + "</button>")
      + "</div>"
      + '<label class="dlg-silent-toggle"><input type="checkbox" id="dlg-silent"' + (prog.silent ? " checked" : "") + "> " + esc(tx("silent")) + "</label>"
      + (silentActive() ? '<div class="dlg-silent-banner" role="note" data-reason="' + (prog.silent ? "user" : st.voice) + '">' + esc(prog.silent ? tx("silentOn") : tx("noVoice")) + "</div>" : "")
      + "</div>";
    h += '<div class="dlg-body" id="dlg-body" role="tabpanel" aria-labelledby="dlg-tab-' + s.id + '" data-scene="' + s.id + '">'
      + '<div class="card dlg-scene-head"><h3>' + (lang() === "zh" ? esc(s.titleZh) + ' <span lang="ko" class="muted">' + esc(s.titleKo) + '</span>' : esc(lang() === "ko" ? s.titleKo : s.titleZh)) + '</h3><p class="muted">' + esc(tx("level")) + colon() + esc(s.level) + " · " + zhSpan(s.summaryZh) + "</p>"
      + '<p class="dlg-tip"><strong>💡 ' + esc(tx("tip")) + colon() + "</strong>" + zhSpan(s.tipZh, "note") + "</p></div>"
      + '<ol class="dlg-lines" aria-label="' + esc(tx("lines")) + '">' + s.lines.map(lineHTML).join("") + "</ol>"
      + quizHTML(s) + "</div>";
    el.innerHTML = h;
    bind(s);
    if (focusSel) {
      const again = el.querySelector(focusSel);
      if (again && again.focus) try { again.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  function choose(s, k) {
    const q = s.quiz[quizIdx(s)];
    if (st.pick != null) return;
    st.pick = k;
    const ok = k === q.answer;
    prog.answered[q.id] = { ok, at: Date.now() };
    save();
    if (!st.recorded) {
      st.recorded = true;
      if (typeof deps.onAnswer === "function") {
        try { deps.onAnswer({ fxDone: true, panel: "dialogues", itemId: "dialogue:" + q.id, ok, prompt: { kind: "dialogue", scene: s.id, id: q.id, q: q.promptKo }, answer: q.options[q.answer] }); } catch (e) { console.warn(e); }
      }
    }
    paint();
    const fb = el.querySelector("#dlg-feedback");
    const fx = (win || globalThis).koreanSiteFeedback;
    if (fx && typeof fx.answer === "function") {
      try { fx.answer(ok, { target: () => Array.from(el.querySelectorAll(".is-correct, .is-wrong, .dlg-verdict")) }); } catch { /* ignore */ }
    }
    if (fb && fb.scrollIntoView) { try { fb.scrollIntoView({ block: "nearest" }); } catch { /* ignore */ } }
  }

  function bind(s) {
    el.querySelectorAll("[data-dlg-scene]").forEach((b) => {
      b.onclick = () => {
        stopAll(false);
        prog.scene = b.getAttribute("data-dlg-scene"); save();
        st.open.clear(); st.peek.clear(); st.pick = null; st.recorded = false;
        paint();
        const again = el.querySelector("#dlg-tab-" + prog.scene); if (again) again.focus();
      };
      b.onkeydown = (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        const sib = Array.from(b.parentNode.querySelectorAll("[role=tab]"));
        const k = sib.indexOf(b) + (ev.key === "ArrowRight" ? 1 : -1);
        const nx = sib[(k + sib.length) % sib.length]; if (nx) { ev.preventDefault(); nx.click(); }
      };
    });
    const tz = el.querySelector("#dlg-toggle-zh"); if (tz) tz.onclick = () => { prog.showZh = !prog.showZh; st.peek.clear(); save(); paint(); };
    const tk = el.querySelector("#dlg-toggle-ko"); if (tk) tk.onclick = () => { prog.showKo = !prog.showKo; st.peek.clear(); save(); paint(); };
    const sil = el.querySelector("#dlg-silent"); if (sil) sil.onchange = () => { prog.silent = !!sil.checked; save(); if (prog.silent) stopAll(false); paint(); };
    const pa = el.querySelector("#dlg-play-all"); if (pa) pa.onclick = () => { stopAll(false); playFrom(0); };
    const sp = el.querySelector("#dlg-stop"); if (sp) sp.onclick = () => stopAll();
    el.querySelectorAll("[data-dlg-play]").forEach((b) => {
      b.onclick = () => { stopAll(false); const ln = s.lines[Number(b.getAttribute("data-dlg-play"))]; if (ln) speak(ln.ko, b.getAttribute("data-rate") === "slow" ? RATES.slow : RATES.normal); paint(); };
    });
    el.querySelectorAll("[data-dlg-gp]").forEach((b) => {
      b.onclick = () => { const id = b.getAttribute("data-dlg-gp"); if (st.open.has(id)) st.open.delete(id); else st.open.add(id); paint(); };
    });
    el.querySelectorAll("[data-dlg-peek]").forEach((b) => { b.onclick = () => { st.peek.add(b.getAttribute("data-dlg-peek")); paint(); }; });
    const say = el.querySelector("[data-dlg-say]"); if (say) say.onclick = () => { stopAll(false); speak(s.quiz[quizIdx(s)].promptKo, RATES.normal); paint(); };
    el.querySelectorAll("[data-dlg-opt]").forEach((b) => { b.onclick = () => choose(s, Number(b.getAttribute("data-dlg-opt"))); });
    const nx = el.querySelector("#dlg-next");
    if (nx) nx.onclick = () => {
      prog.quizIdx[s.id] = (quizIdx(s) + 1) % s.quiz.length; save();
      st.pick = null; st.recorded = false; paint();
      const first = el.querySelector("[data-dlg-opt]"); if (first) try { first.focus({ preventScroll: true }); } catch { /* ignore */ }
    };
  }

  /** 复习队列跳过来时定位到某一题（itemId 形如 dialogue:cafe-q1）。 */
  function focusItem(itemId) {
    if (!st.bank || !itemId) return false;
    const id = String(itemId).replace(/^dialogue:/, "");
    for (const s of st.bank.scenes) {
      const k = s.quiz.findIndex((q) => q.id === id);
      if (k >= 0) {
        prog.scene = s.id; prog.quizIdx[s.id] = k; save();
        st.pick = null; st.recorded = false; paint();
        const box = el.querySelector(".dlg-quiz"); if (box && box.scrollIntoView) try { box.scrollIntoView({ block: "start" }); } catch { /* ignore */ }
        return true;
      }
    }
    return false;
  }

  if (win.speechSynthesis && st.voice === "unknown") {
    const recheck = () => { const v = koVoiceSupport(win); if (v !== st.voice && v !== "unknown") { st.voice = v; paint(); } };
    try { win.speechSynthesis.addEventListener("voiceschanged", recheck); } catch { /* old browsers */ }
    setTimeout(() => { if (st.voice === "unknown") { const v = koVoiceSupport(win); st.voice = v === "unknown" ? "missing" : v; paint(); } }, 1500);
  }

  el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">' + esc(tx("loading")) + "</p></div>";
  const ready = loadDialogueBank(deps.fetch || win.fetch.bind(win), deps.base || "").then((bank) => {
    st.bank = bank;
    if (!bank.scenes.some((s) => s.id === prog.scene)) prog.scene = bank.scenes[0].id;
    paint();
    if (deps.focusItemId) focusItem(deps.focusItemId);
    return true;
  }).catch((e) => {
    console.warn("dialogue bank", e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">' + esc(tx("loadFail")) + "</p></div>";
    return false;
  });
  return { ready, repaint: paint, focusItem, stop: stopAll, playAll: () => { stopAll(false); playFrom(0); }, state: st, progress: prog };
}
