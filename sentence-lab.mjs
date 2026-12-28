/**
 * 「造句听写」面板（?panel=sentence-lab）。由 app.js 在打开面板时用 import() 按需加载；
 * 题库 data/sentence-practice/sentences-30.json 也只在这里 fetch，首页冷启动不会请求。
 * 学习记录只存本机 localStorage（键 korean_site_sentence_lab_v1）。
 */
import { checkSentence, buildSilentAssist, shuffleChunks, SENTENCE_STATUS } from "./sentence-feedback.mjs";

export const SENTENCE_BANK_URL = "data/sentence-practice/sentences-30.json";
export const SENTENCE_LAB_KEY = "korean_site_sentence_lab_v1";
const RATES = { normal: 1.0, slow: 0.75 };

const L = {
  zh: { title: "造句听写", intro: "看中文排出韩语句子，或者听句子写下来。答完马上告诉你哪里对、哪里错。",
    compose: "韩语造句", dictation: "句子听写", tiles: "词块排句", free: "自由输入",
    level: "难度", progress: "第 {n} / {total} 题", submit: "提交", clear: "清空", next: "下一题", prev: "上一题",
    pickHint: "按顺序点词块拼句子，点上面已选的词块可以撤回。", placeholder: "在这里输入韩语句子", dictPlaceholder: "听完把句子写下来",
    playNormal: "▶ 正常速度 (1.0x)", playSlow: "🐢 慢速 (0.75x)", silent: "我现在不方便开声音（无声模式）",
    silentOn: "无声模式已开启：不用听也能做——下面给出中文释义和首字提示，需要时还能看词块。",
    noVoice: "这台设备没有可用的韩语朗读语音，已自动切到无声辅助：看中文释义和首字提示作答。",
    showChunks: "显示词块提示", showZh: "显示中文释义 + 首字提示", meaning: "中文意思", firstLetters: "首字提示",
    chunks: "词块", model: "范句", grammar: "语法要点", why: "解析", listenModel: "🔊 听范句",
    correct: "完全正确！", format: "基本正确：仅标点或空格有差异。", wrong: "有错待改，看看下面的标注再试一次。", empty: "还没作答。",
    legend: "绿色=正确　红色删除线=多出/写错　虚线框=漏掉", loading: "题库加载中…", loadFail: "题库加载失败，请检查网络后刷新重试。", saved: "已记入复习队列和今日打卡" },
  ko: { title: "문장 만들기·받아쓰기", intro: "중국어 뜻을 보고 한국어 문장을 만들거나, 문장을 듣고 받아쓰세요. 바로 맞고 틀린 곳을 알려 줍니다.",
    compose: "문장 만들기", dictation: "받아쓰기", tiles: "어절 배열", free: "직접 입력",
    level: "난이도", progress: "{n} / {total}번", submit: "제출", clear: "지우기", next: "다음 문제", prev: "이전 문제",
    pickHint: "어절을 순서대로 누르세요. 위에서 고른 어절을 누르면 취소됩니다.", placeholder: "한국어 문장을 입력하세요", dictPlaceholder: "들은 문장을 쓰세요",
    playNormal: "▶ 보통 속도 (1.0x)", playSlow: "🐢 느리게 (0.75x)", silent: "지금 소리를 켤 수 없어요 (무음 모드)",
    silentOn: "무음 모드: 소리 없이도 풀 수 있도록 중국어 뜻과 첫 글자 힌트를 보여 줍니다.",
    noVoice: "이 기기에는 한국어 음성이 없어 무음 도움으로 바꿨습니다. 뜻과 첫 글자 힌트를 보고 쓰세요.",
    showChunks: "어절 힌트 보기", showZh: "뜻 + 첫 글자 힌트 보기", meaning: "중국어 뜻", firstLetters: "첫 글자",
    chunks: "어절", model: "모범 문장", grammar: "문법 포인트", why: "해설", listenModel: "🔊 모범 문장 듣기",
    correct: "완벽해요!", format: "거의 맞아요: 문장 부호나 띄어쓰기만 달라요.", wrong: "고칠 곳이 있어요. 아래 표시를 보고 다시 해 보세요.", empty: "아직 답을 쓰지 않았어요.",
    legend: "초록=맞음　빨간 취소선=추가/틀림　점선=빠짐", loading: "문제를 불러오는 중…", loadFail: "문제를 불러오지 못했습니다. 새로고침해 주세요.", saved: "복습 목록과 오늘 기록에 저장했어요" },
  en: { title: "Sentence lab", intro: "Build the Korean sentence from the Chinese meaning, or listen and write it down. You get instant feedback.",
    compose: "Build sentences", dictation: "Dictation", tiles: "Word tiles", free: "Free typing",
    level: "Level", progress: "Question {n} / {total}", submit: "Submit", clear: "Clear", next: "Next", prev: "Previous",
    pickHint: "Tap the tiles in order. Tap a picked tile to put it back.", placeholder: "Type the Korean sentence", dictPlaceholder: "Write what you hear",
    playNormal: "▶ Normal (1.0x)", playSlow: "🐢 Slow (0.75x)", silent: "I can't play sound right now (silent mode)",
    silentOn: "Silent mode: you can finish without audio using the meaning and first-letter hints below.",
    noVoice: "No Korean voice is available on this device, so silent help is on: use the meaning and first-letter hints.",
    showChunks: "Show word tiles", showZh: "Show meaning + first letters", meaning: "Meaning (Chinese)", firstLetters: "First letters",
    chunks: "Tiles", model: "Model sentence", grammar: "Grammar point", why: "Explanation", listenModel: "🔊 Hear model",
    correct: "Perfect!", format: "Almost: only punctuation or spacing differs.", wrong: "Some parts need fixing. Check the marks below and try again.", empty: "No answer yet.",
    legend: "green = correct · red strike = extra/wrong · dashed = missing", loading: "Loading…", loadFail: "Could not load the sentences. Please refresh.", saved: "Saved to review queue and today's goal" },
};

function readPrefs(storage) {
  try { const v = JSON.parse(storage.getItem(SENTENCE_LAB_KEY) || "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
function writePrefs(storage, prefs) {
  try { storage.setItem(SENTENCE_LAB_KEY, JSON.stringify(prefs)); } catch { /* private mode */ }
}

let bankPromise = null;
export function loadSentenceBank(fetchImpl = fetch, base = "") {
  if (!bankPromise) {
    bankPromise = fetchImpl(base + SENTENCE_BANK_URL + "?v=20261212b").then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).catch((e) => { bankPromise = null; throw e; });
  }
  return bankPromise;
}

/** 设备是否有韩语语音：none（无 Web Speech）/ missing（有语音列表但没有韩语）/ ok / unknown（列表还没就绪）。 */
export function koVoiceSupport(win) {
  const ss = win && win.speechSynthesis;
  if (!ss || typeof win.SpeechSynthesisUtterance !== "function") return "none";
  const voices = (ss.getVoices && ss.getVoices()) || [];
  if (!voices.length) return "unknown";
  return voices.some((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) ? "ok" : "missing";
}

export function mountSentenceLab(el, deps = {}) {
  const win = deps.window || window;
  const storage = deps.storage || win.localStorage;
  const esc = deps.esc || ((s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const lang = () => { const l = deps.uiLang ? deps.uiLang() : "zh"; return L[l] ? l : "zh"; };
  const TOPIC_TR = {
    ko: { "邀约": "약속·초대", "健康": "건강", "学业": "학업", "天气": "날씨", "后悔": "후회", "比较": "비교", "周末": "주말", "日常": "일상", "感想": "감상", "请求": "부탁", "购物": "쇼핑", "评价": "평가", "观点": "의견", "规则": "규칙", "生活": "생활", "家人": "가족", "留学": "유학", "交通": "교통", "职场": "직장", "环境": "환경", "位置": "위치", "问路": "길 묻기", "计划": "계획", "饮食": "음식", "自我介绍": "자기소개", "约定": "약속" },
    en: { "邀约": "Invitations", "健康": "Health", "学业": "Study", "天气": "Weather", "后悔": "Regret", "比较": "Comparison", "周末": "Weekend", "日常": "Daily life", "感想": "Impressions", "请求": "Requests", "购物": "Shopping", "评价": "Evaluation", "观点": "Opinions", "规则": "Rules", "生活": "Life", "家人": "Family", "留学": "Studying abroad", "交通": "Transport", "职场": "Work", "环境": "Environment", "位置": "Location", "问路": "Directions", "计划": "Plans", "饮食": "Food", "自我介绍": "Self-introduction", "约定": "Appointments" },
  };
  const topicName = (x) => ((TOPIC_TR[lang()] && TOPIC_TR[lang()][x]) || x);
  const colon = () => (lang() === "zh" ? "：" : ": ");
  const zhSpan = (x, kind) => (lang() === "zh" ? esc(x) : '<span class="muted sl-zh-label">' + (lang() === "ko" ? (kind === "note" ? "중국어 설명: " : "중국어: ") : (kind === "note" ? "Chinese note: " : "Chinese: ")) + '</span><span lang="zh-CN">' + esc(x) + "</span>");
  const tx = (k, vars) => { let s = (L[lang()] || L.zh)[k] || L.zh[k] || k; for (const v of Object.keys(vars || {})) s = s.split("{" + v + "}").join(String(vars[v])); return s; };
  const prefs = Object.assign({ mode: "compose", input: "tiles", level: "beginner", silent: false, idx: {} }, readPrefs(storage));
  const st = { bank: null, picked: [], order: [], result: null, recorded: false, showChunks: false, showZh: false, voice: koVoiceSupport(win), typed: "" };
  const save = () => writePrefs(storage, prefs);

  function items() { return st.bank ? st.bank.items.filter((x) => x.level === prefs.level) : []; }
  function cur() { const list = items(); if (!list.length) return null; const i = Math.min(Math.max(0, prefs.idx[prefs.level] || 0), list.length - 1); return list[i]; }
  function resetQuestion() {
    const it = cur();
    st.picked = []; st.result = null; st.recorded = false; st.showChunks = false; st.showZh = false; st.typed = "";
    st.order = it ? shuffleChunks(it.chunks, (prefs.idx[prefs.level] || 0) * 7 + it.id.length * 13 + 5) : [];
  }
  function silentActive() { return prefs.silent || st.voice === "none" || st.voice === "missing"; }

  function speak(text, rate) {
    const ss = win.speechSynthesis;
    if (!ss || typeof win.SpeechSynthesisUtterance !== "function") { st.voice = "none"; paint(); return false; }
    const voices = ss.getVoices() || [];
    const ko = voices.find((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) || null;
    if (voices.length && !ko) { st.voice = "missing"; paint(); return false; }
    try {
      ss.cancel();
      const u = new win.SpeechSynthesisUtterance(text);
      u.lang = "ko-KR"; if (ko) u.voice = ko; u.rate = rate; u.pitch = 1;
      ss.speak(u);
      return true;
    } catch { return false; }
  }

  function tabs(name, options, active, panelId) {
    return '<div class="chip-row sl-tabs" role="tablist" aria-label="' + esc(name) + '">' + options.map((o) =>
      '<button type="button" role="tab" class="chip sl-tab' + (o.id === active ? " active" : "") + '" id="sl-tab-' + o.id + '" data-sl-tab="' + o.group + '" data-value="' + o.id + '" aria-selected="' + (o.id === active ? "true" : "false") + '" aria-controls="' + panelId + '" tabindex="' + (o.id === active ? "0" : "-1") + '">' + esc(o.label) + "</button>").join("") + "</div>";
  }

  function feedbackHTML(it) {
    const r = st.result;
    if (!r) return "";
    const cls = r.status === SENTENCE_STATUS.CORRECT ? "result-ok" : r.status === SENTENCE_STATUS.FORMAT ? "result-ok sl-format" : "result-bad";
    let h = '<p class="' + cls + ' sl-verdict" data-status="' + r.status + '">' + esc(tx(r.status)) + "</p>";
    if (r.tokens.length && r.status !== SENTENCE_STATUS.CORRECT) {
      h += '<p class="sl-diff" aria-label="diff">' + r.tokens.map((x) => {
        if (x.type === "wrong") return '<span class="sl-tok sl-tok-wrong" data-tok="wrong"><del>' + esc(x.text) + "</del> → <ins>" + esc(x.expected) + "</ins></span>";
        return '<span class="sl-tok sl-tok-' + x.type + '" data-tok="' + x.type + '">' + (x.type === "extra" ? "<del>" + esc(x.text) + "</del>" : esc(x.text)) + "</span>";
      }).join(" ") + "</p>";
      if (r.status === SENTENCE_STATUS.WRONG) h += '<p class="muted sl-legend">' + esc(tx("legend")) + "</p>";
    }
    if (r.hints.length) h += '<ul class="sl-hints">' + r.hints.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
    if (r.status !== SENTENCE_STATUS.EMPTY) {
      h += '<div class="sl-model"><p><strong>' + esc(tx("model")) + colon() + "</strong><span lang=\"ko\">" + esc(it.ko) + '</span> <button type="button" class="btn ghost sl-speak" data-sl-play="model" aria-label="' + esc(tx("listenModel")) + '">' + esc(tx("listenModel")) + "</button></p>"
        + "<p><strong>" + esc(tx("grammar")) + colon() + "</strong>" + esc(it.grammarTag) + "</p><p><strong>" + esc(tx("why")) + colon() + "</strong>" + zhSpan(it.explanationZh, "note") + "</p></div>";
      if (st.recorded) h += '<p class="muted sl-saved">' + esc(tx("saved")) + "</p>";
    }
    return h;
  }

  function assistHTML(it) {
    const a = buildSilentAssist(it);
    let h = "";
    if (silentActive()) {
      h += '<div class="sl-silent-banner" role="note" data-reason="' + (prefs.silent ? "user" : st.voice) + '">' + esc(prefs.silent ? tx("silentOn") : tx("noVoice")) + "</div>";
    }
    const showZh = st.showZh || silentActive();
    h += '<div class="row sl-assist-btns">'
      + '<button type="button" class="btn secondary" data-sl-act="show-zh" aria-pressed="' + (showZh ? "true" : "false") + '">' + esc(tx("showZh")) + "</button>"
      + '<button type="button" class="btn secondary" data-sl-act="show-chunks" aria-pressed="' + (st.showChunks ? "true" : "false") + '">' + esc(tx("showChunks")) + "</button></div>";
    if (showZh) h += '<p class="sl-assist" id="sl-assist-zh"><strong>' + esc(tx("meaning")) + colon() + "</strong>" + zhSpan(a.zh) + "　<strong>" + esc(tx("firstLetters")) + colon() + '</strong><span lang="ko">' + esc(a.firstLetters) + "</span></p>";
    if (st.showChunks) h += '<p class="sl-assist" id="sl-assist-chunks"><strong>' + esc(tx("chunks")) + colon() + "</strong>" + st.order.map((c) => '<span class="sl-chip-hint" lang="ko">' + esc(c.text) + "</span>").join(" ") + "</p>";
    return h;
  }

  function paint() {
    if (!st.bank) return;
    const it = cur();
    const list = items();
    const i = Math.min(prefs.idx[prefs.level] || 0, list.length - 1);
    const levelOpts = st.bank.levels.map((lv) => ({ id: lv.id, group: "level", label: lv[lang()] || lv.zh }));
    let h = '<div class="card sl-card"><h2>✍️ ' + esc(tx("title")) + '</h2><p class="muted">' + esc(tx("intro")) + "</p>"
      + tabs(tx("compose") + " / " + tx("dictation"), [{ id: "compose", group: "mode", label: tx("compose") }, { id: "dictation", group: "mode", label: tx("dictation") }], prefs.mode, "sl-body")
      + tabs(tx("level"), levelOpts, prefs.level, "sl-body")
      + '<label class="sl-silent-toggle"><input type="checkbox" id="sl-silent"' + (prefs.silent ? " checked" : "") + "> " + esc(tx("silent")) + "</label></div>";
    h += '<div class="card sl-body" id="sl-body" role="tabpanel" aria-labelledby="sl-tab-' + prefs.mode + '" data-mode="' + prefs.mode + '" data-item="' + esc(it.id) + '">'
      + '<p class="muted sl-progress">' + esc(tx("progress", { n: i + 1, total: list.length })) + " · " + esc(topicName(it.topic)) + "</p>";
    if (prefs.mode === "compose") {
      h += '<p class="sl-prompt">' + zhSpan(it.zh) + "</p>"
        + tabs(tx("tiles") + " / " + tx("free"), [{ id: "tiles", group: "input", label: tx("tiles") }, { id: "free", group: "input", label: tx("free") }], prefs.input, "sl-answer");
      h += '<div id="sl-answer">';
      if (prefs.input === "tiles") {
        const used = new Set(st.picked);
        h += '<p class="muted">' + esc(tx("pickHint")) + "</p>"
          + '<div class="sl-built" id="sl-built" aria-label="' + esc(tx("chunks")) + '">' + (st.picked.length ? st.picked.map((oi, k) => '<button type="button" class="tile sl-picked" data-sl-unpick="' + k + '" lang="ko">' + esc(st.order[oi].text) + "</button>").join("") : '<span class="muted">…</span>') + "</div>"
          + '<div class="sl-pool" id="sl-pool">' + st.order.map((c, oi) => '<button type="button" class="tile sl-chunk" data-sl-pick="' + oi + '" lang="ko"' + (used.has(oi) ? " disabled hidden" : "") + ">" + esc(c.text) + "</button>").join("") + "</div>"
          + '<div class="row"><button type="button" class="btn secondary" data-sl-act="clear">' + esc(tx("clear")) + '</button><button type="button" class="btn" data-sl-act="submit" id="sl-submit">' + esc(tx("submit")) + "</button></div>";
      } else {
        h += '<label class="sr-only" for="sl-input">' + esc(tx("placeholder")) + '</label><input type="text" id="sl-input" class="sl-input" lang="ko" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(tx("placeholder")) + '" value="' + esc(st.typed) + '">'
          + '<div class="row"><button type="button" class="btn" data-sl-act="submit" id="sl-submit">' + esc(tx("submit")) + "</button></div>";
      }
      h += "</div>";
    } else {
      h += '<div class="row sl-play">'
        + '<button type="button" class="btn sl-speak" data-sl-play="normal">' + esc(tx("playNormal")) + "</button>"
        + '<button type="button" class="btn secondary sl-speak" data-sl-play="slow">' + esc(tx("playSlow")) + "</button></div>"
        + assistHTML(it)
        + '<label class="sr-only" for="sl-input">' + esc(tx("dictPlaceholder")) + '</label><input type="text" id="sl-input" class="sl-input" lang="ko" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(tx("dictPlaceholder")) + '" value="' + esc(st.typed) + '">'
        + '<div class="row"><button type="button" class="btn" data-sl-act="submit" id="sl-submit">' + esc(tx("submit")) + "</button></div>";
    }
    h += '<div id="sl-feedback" class="sl-feedback" role="status" aria-live="polite">' + feedbackHTML(it) + "</div>"
      + '<div class="row sl-nav-row"><button type="button" class="btn ghost" data-sl-act="prev"' + (i <= 0 ? " disabled" : "") + ">← " + esc(tx("prev")) + '</button><button type="button" class="btn secondary" data-sl-act="next" id="sl-next">' + esc(tx("next")) + " →</button></div></div>";
    el.innerHTML = h;
    bind(it);
  }

  function submit(it) {
    let answer = "";
    if (prefs.mode === "compose" && prefs.input === "tiles") answer = st.picked.map((oi) => st.order[oi].text).join(" ");
    else { const inp = el.querySelector("#sl-input"); answer = inp ? inp.value : st.typed; st.typed = answer; }
    st.result = checkSentence(answer, it);
    const graded = st.result.status !== SENTENCE_STATUS.EMPTY;
    const firstTry = graded && !st.recorded;
    if (graded && !st.recorded) {
      st.recorded = true;
      if (typeof deps.onAnswer === "function") {
        try { deps.onAnswer({ fxDone: true, panel: "sentence-lab", itemId: "sentence:" + it.id, ok: st.result.ok, prompt: { kind: "sentence", mode: prefs.mode, id: it.id }, answer: it.ko }); } catch (e) { console.warn(e); }
      }
    }
    paint();
    const fb = el.querySelector("#sl-feedback");
    const fx = (win || globalThis).koreanSiteFeedback;
    if (graded && fx && typeof fx.answer === "function") {
      try { fx.answer(!!st.result.ok, { combo: firstTry, target: () => el.querySelector("#sl-feedback .result-ok, #sl-feedback .result-bad") || el.querySelector("#sl-feedback") }); } catch { /* ignore */ }
    }
    if (fb && fb.scrollIntoView) { try { fb.scrollIntoView({ block: "nearest" }); } catch { /* ignore */ } }
  }

  function bind(it) {
    el.querySelectorAll("[data-sl-tab]").forEach((b) => {
      b.onclick = () => {
        const g = b.getAttribute("data-sl-tab"), v = b.getAttribute("data-value");
        if (g === "mode") prefs.mode = v; else if (g === "level") prefs.level = v; else prefs.input = v;
        save(); resetQuestion(); paint();
        const again = el.querySelector("#sl-tab-" + v); if (again) again.focus();
      };
      b.onkeydown = (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        const sib = Array.from(b.parentNode.querySelectorAll("[role=tab]"));
        const k = sib.indexOf(b) + (ev.key === "ArrowRight" ? 1 : -1);
        const nx = sib[(k + sib.length) % sib.length]; if (nx) { ev.preventDefault(); nx.click(); }
      };
    });
    const sil = el.querySelector("#sl-silent");
    if (sil) sil.onchange = () => { prefs.silent = !!sil.checked; save(); paint(); };
    el.querySelectorAll("[data-sl-pick]").forEach((b) => { b.onclick = () => { st.picked.push(Number(b.getAttribute("data-sl-pick"))); st.result = null; paint(); }; });
    el.querySelectorAll("[data-sl-unpick]").forEach((b) => { b.onclick = () => { st.picked.splice(Number(b.getAttribute("data-sl-unpick")), 1); st.result = null; paint(); }; });
    el.querySelectorAll("[data-sl-play]").forEach((b) => {
      b.onclick = () => { const which = b.getAttribute("data-sl-play"); speak(it.ko, which === "slow" ? RATES.slow : RATES.normal); };
    });
    const inp = el.querySelector("#sl-input");
    if (inp) {
      inp.oninput = () => { st.typed = inp.value; };
      inp.onkeydown = (ev) => { if (ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); submit(it); } };
    }
    el.querySelectorAll("[data-sl-act]").forEach((b) => {
      b.onclick = () => {
        const act = b.getAttribute("data-sl-act");
        if (act === "submit") return submit(it);
        if (act === "clear") { st.picked = []; st.result = null; return paint(); }
        if (act === "show-chunks") { st.showChunks = !st.showChunks; return paint(); }
        if (act === "show-zh") { st.showZh = !st.showZh; return paint(); }
        const n = items().length;
        const curIdx = prefs.idx[prefs.level] || 0;
        prefs.idx[prefs.level] = act === "next" ? (curIdx + 1) % n : Math.max(0, curIdx - 1);
        save(); resetQuestion(); paint();
      };
    });
  }

  /** 从复习队列跳过来时定位到某一题（itemId 形如 sentence:sl-b01）。 */
  function focusItem(itemId) {
    if (!st.bank || !itemId) return false;
    const id = String(itemId).replace(/^sentence:/, "");
    const hit = st.bank.items.find((x) => x.id === id);
    if (!hit) return false;
    prefs.level = hit.level;
    prefs.idx[hit.level] = st.bank.items.filter((x) => x.level === hit.level).indexOf(hit);
    save(); resetQuestion(); paint();
    return true;
  }

  if (win.speechSynthesis && st.voice === "unknown") {
    const recheck = () => { const v = koVoiceSupport(win); if (v !== st.voice && v !== "unknown") { st.voice = v; paint(); } };
    try { win.speechSynthesis.addEventListener("voiceschanged", recheck); } catch { /* old browsers */ }
    // 有的浏览器永远不触发 voiceschanged：1.5 秒后仍为空列表就按「没有韩语语音」降级
    setTimeout(() => { if (st.voice === "unknown") { const v = koVoiceSupport(win); st.voice = v === "unknown" ? "missing" : v; paint(); } }, 1500);
  }

  el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">' + esc(tx("loading")) + "</p></div>";
  const ready = loadSentenceBank(deps.fetch || win.fetch.bind(win), deps.base || "").then((bank) => {
    st.bank = bank;
    if (!st.bank.levels.some((lv) => lv.id === prefs.level)) prefs.level = "beginner";
    resetQuestion();
    paint();
    if (deps.focusItemId) focusItem(deps.focusItemId);
    return true;
  }).catch((e) => {
    console.warn("sentence bank", e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">' + esc(tx("loadFail")) + "</p></div>";
    return false;
  });
  return { ready, repaint: paint, focusItem, state: st, prefs };
}
