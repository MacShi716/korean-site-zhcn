import { tmT, tmTf } from "./topik-mock-i18n.mjs";
import {
  buildExamSession,
  loadTopikMockBank,
  gradeSession,
  readHistory,
  appendHistory,
} from "./topik-mock-engine.mjs";
import { TopikMockTimer, formatTimerDisplay } from "./topik-mock-timer.mjs";
import {
  findKoreanVoice,
  playListeningScript,
  resetListeningPlayCounts,
  getListeningPlaysUsed,
  LISTENING_PLAY_LIMIT,
} from "./topik-mock-listening.mjs";
import { countTopikCharacters, officialQuestionCounts } from "./topik-mock-scoring.mjs";

const OFFICIAL_URL = "https://www.topik.go.kr";

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

function siteSpeakDelegationHTML(ko) {
  const ks = globalThis.__koreanSite;
  if (ks?.glossSpeakBtnHTML && ko) return ks.glossSpeakBtnHTML(ko);
  return "";
}

let mountEl = null;
let phase = "setup";
/** @type {object | null} */
let activeSession = null;
let currentIndex = 0;
/** @type {Record<string, string>} */
let answers = {};
/** @type {Record<string, string>} */
let writingTexts = {};
/** @type {Record<string, string>} */
let writingSelf = {};
/** @type {Set<number>} */
const flagged = new Set();
/** @type {TopikMockTimer | null} */
let timer = null;
/** @type {SpeechSynthesisVoice | null} */
let koVoice = null;
let koVoiceChecked = false;
let koVoiceOk = false;
/** @type {object | null} */
let lastResult = null;
let autoSubmitMsg = "";

let setupExam = "topik1";
let setupKind = "full";
let setupSection = "all";

/** Listening: show only the question, never the dialogue script (it must be heard, max plays). */
export function listeningQuestionKo(item) {
  if (item.questionKo) return item.questionKo;
  const stem = String(item.stemKo || "").replace(/：/g, ": ");
  const script = String(item.listenScript || "").trim();
  if (script && stem.startsWith(script)) return stem.slice(script.length).trim();
  if (!script) return stem;
  const m = stem.match(/[^.?!。]+[?？]\s*$/);
  return m ? m[0].trim() : "";
}

function explanationForItem(item) {
  const lang = globalThis.__koreanSite?.state?.uiLang || "zh";
  if (lang === "en" && item.explanationEn) return item.explanationEn;
  if (lang === "ko" && item.explanationKo) return item.explanationKo;
  return item.explanationZh || item.explanationEn || "";
}

function destroyTimer() {
  if (timer) {
    timer.stop();
    timer = null;
  }
}

function render() {
  if (!mountEl) return;
  if (phase === "setup") renderSetup();
  else if (phase === "exam") renderExam();
  else if (phase === "review") renderReview();
}

function footerHTML() {
  return `<p class="topik-mock-footer-note">${esc(tmT("copyrightFooter"))} `
    + `<a href="${OFFICIAL_URL}" target="_blank" rel="noopener noreferrer">${esc(tmT("officialTopikLink"))}</a> · `
    + `<a href="${OFFICIAL_URL}" target="_blank" rel="noopener noreferrer">${esc(OFFICIAL_URL)}</a></p>`;
}

function renderSetup() {
  const hist = readHistory().slice(0, 5);
  const target = officialQuestionCounts(setupExam, setupKind, setupSection, "pbt");
  mountEl.innerHTML = `
    <div class="topik-mock-wrap">
      <div class="card">
        <h2>${esc(tmT("topikMockTitle"))}</h2>
        <p class="muted">${esc(tmT("topikMockSubtitle"))}</p>
        <p class="muted">${esc(tmT("deliveryPbt"))}</p>
      </div>
      <div class="card topik-mock-setup-grid">
        <h3>${esc(tmT("pickExam"))}</h3>
        <div class="seg-row" data-role="exam-pick">
          <button type="button" class="btn ${setupExam === "topik1" ? "" : "secondary"}" data-exam="topik1">${esc(tmT("topik1"))}</button>
          <button type="button" class="btn ${setupExam === "topik2" ? "" : "secondary"}" data-exam="topik2">${esc(tmT("topik2"))}</button>
        </div>
        <h3>${esc(tmT("pickMode"))}</h3>
        <div class="seg-row" data-role="kind-pick">
          <button type="button" class="btn ${setupKind === "full" ? "" : "secondary"}" data-kind="full">${esc(tmT("modeFull"))}</button>
          <button type="button" class="btn ${setupKind === "short" ? "" : "secondary"}" data-kind="short">${esc(tmT("modeShort"))}</button>
        </div>
        <h3>${esc(tmT("questionNav"))}</h3>
        <div class="seg-row" data-role="section-pick">
          ${sectionButtons()}
        </div>
        <p class="muted">${esc(tmTf("officialCounts", {
          L: target.listening, R: target.reading, W: target.writing, M: target.minutes,
        }))}</p>
        <button type="button" class="btn block" id="topik-mock-start">${esc(tmT("startExam"))}</button>
      </div>
      ${hist.length ? `<div class="card"><h3>${esc(tmT("historyTitle"))}</h3>${hist.map((h) =>
        `<div class="muted">${esc(h.when)} · ${esc(h.exam)} · ${esc(tmTf("totalScore", { score: h.total }))} · ${esc(tmTf("estimatedLevel", { level: h.levelLabel }))}</div>`).join("")}</div>` : ""}
      ${footerHTML()}
    </div>`;
  bindSetup();
}

function sectionButtons() {
  const opts = setupExam === "topik1"
    ? [
      ["all", tmT("sectionAll")],
      ["listening", tmT("sectionListening")],
      ["reading", tmT("sectionReading")],
    ]
    : [
      ["all", tmT("sectionAll")],
      ["listening", tmT("sectionListening")],
      ["reading", tmT("sectionReading")],
      ["writing", tmT("sectionWriting")],
    ];
  return opts.map(([id, label]) =>
    `<button type="button" class="btn ${setupSection === id ? "" : "secondary"}" data-section="${id}">${esc(label)}</button>`,
  ).join("");
}

function bindSetup() {
  mountEl.querySelectorAll("[data-exam]").forEach((btn) => {
    btn.onclick = () => {
      setupExam = btn.getAttribute("data-exam");
      if (setupExam === "topik1" && setupSection === "writing") setupSection = "all";
      renderSetup();
    };
  });
  mountEl.querySelectorAll("[data-kind]").forEach((btn) => {
    btn.onclick = () => { setupKind = btn.getAttribute("data-kind"); renderSetup(); };
  });
  mountEl.querySelectorAll("[data-section]").forEach((btn) => {
    btn.onclick = () => { setupSection = btn.getAttribute("data-section"); renderSetup(); };
  });
  const start = mountEl.querySelector("#topik-mock-start");
  if (start) start.onclick = () => startExamFlow();
}

async function startExamFlow() {
  mountEl.innerHTML = `<div class="card"><p class="muted">${esc(tmT("loadingBank"))}</p></div>`;
  try {
    const bank = await loadTopikMockBank();
    resetListeningPlayCounts();
    koVoiceChecked = false;
    activeSession = buildExamSession(setupExam, setupKind, setupSection, bank);
    answers = {};
    writingTexts = {};
    writingSelf = {};
    flagged.clear();
    currentIndex = 0;
    lastResult = null;
    autoSubmitMsg = "";
    phase = "exam";
    const sec = activeSession.minutes * 60;
    destroyTimer();
    timer = new TopikMockTimer(sec, {
      onTick: (left) => {
        const el = mountEl?.querySelector("[data-timer-display]");
        if (el) {
          el.textContent = formatTimerDisplay(left);
          el.classList.toggle("warn", left <= 60);
        }
      },
      onExpire: () => submitExam(true),
    });
    timer.start();
    globalThis.__koreanSite?.installKoSpeakDelegation?.();
    renderExam();
  } catch (e) {
    console.error(e);
    mountEl.innerHTML = `<div class="card"><p class="muted">${esc(tmT("loadError"))}</p></div>${footerHTML()}`;
  }
}

function renderExam() {
  if (!activeSession) return;
  const items = activeSession.items;
  const item = items[currentIndex];
  const nav = items.map((_, i) => {
    const ans = answers[String(i)] != null || writingTexts[String(i)];
    const fl = flagged.has(i);
    return `<button type="button" data-goto="${i}" class="${i === currentIndex ? "active" : ""}${fl ? " flagged" : ""}${ans ? " answered" : ""}">${i + 1}</button>`;
  }).join("");

  let body = "";
  if (item.section === "writing") {
    body = renderWritingItem(item, currentIndex);
  } else if (item.section === "listening") {
    body = renderListeningItem(item, currentIndex);
  } else {
    body = renderReadingItem(item, currentIndex);
  }

  mountEl.innerHTML = `
    <div class="topik-mock-wrap">
      <div class="topik-mock-toolbar">
        <div><span class="muted">${esc(tmT("timerLabel"))}:</span> <span class="topik-mock-timer" data-timer-display>${formatTimerDisplay(timer?.leftSec ?? 0)}</span></div>
        <div class="muted">${esc(tmTf("examProgress", { n: currentIndex + 1, total: items.length }))}</div>
        <button type="button" class="btn secondary" id="topik-mock-exit" data-exit="1">${esc(tmT("exitExam"))}</button>
        <button type="button" class="btn secondary" id="topik-mock-submit">${esc(tmT("submitExam"))}</button>
      </div>
      ${activeSession.shortened ? `<p class="topik-mock-shortened">${esc(tmT("shortenedLabel"))}</p>` : ""}
      ${autoSubmitMsg ? `<p class="muted">${esc(autoSubmitMsg)}</p>` : ""}
      <div class="card">
        ${body}
        <div class="row" style="margin-top:12px">
          <button type="button" class="btn secondary" data-nav="prev">←</button>
          <button type="button" class="btn secondary" data-flag>${esc(flagged.has(currentIndex) ? tmT("unflagQuestion") : tmT("flagQuestion"))}</button>
          <button type="button" class="btn secondary" data-nav="next">→</button>
        </div>
      </div>
      <div class="card">
        <h3>${esc(tmT("questionNav"))}</h3>
        <div class="topik-mock-nav">${nav}</div>
      </div>
      ${footerHTML()}
    </div>`;
  bindExam();
}

function renderListeningItem(item, index) {
  const picked = answers[String(index)] ?? "";
  const plays = getListeningPlaysUsed(String(index));
  const left = LISTENING_PLAY_LIMIT - plays;
  let voiceNote = "";
  if (koVoiceChecked && !koVoiceOk) {
    voiceNote = `<p class="muted">${esc(tmT("listenNoVoice"))}</p>`;
  }
  const choices = item.choices.map((c, ci) =>
    `<label class="${picked === String(ci) ? "selected" : ""}"><input type="radio" name="mc" value="${ci}" ${picked === String(ci) ? "checked" : ""}/><span>${esc(c)}</span></label>`,
  ).join("");
  return `
    <h3>${esc(tmT("sectionListening"))}</h3>
    ${voiceNote}
    <p class="topik-mock-stem">${esc(listeningQuestionKo(item))}</p>
    <button type="button" class="btn secondary" data-listen-play ${left <= 0 ? "disabled" : ""}>${esc(tmT("listenPlay"))}</button>
    <span class="muted">${esc(tmTf("listenPlaysLeft", { n: Math.max(0, left) }))}</span>
    <div class="topik-mock-choices">${choices}</div>`;
}

function renderReadingItem(item, index) {
  const picked = answers[String(index)] ?? "";
  const passage = item.passageKo
    ? `<div class="topik-mock-passage">${esc(item.passageKo)}${siteSpeakDelegationHTML(item.passageKo)}</div>`
    : "";
  const choices = item.choices.map((c, ci) =>
    `<label class="${picked === String(ci) ? "selected" : ""}"><input type="radio" name="mc" value="${ci}" ${picked === String(ci) ? "checked" : ""}/><span>${esc(c)}</span></label>`,
  ).join("");
  return `
    <h3>${esc(tmT("sectionReading"))}</h3>
    ${passage}
    <p class="topik-mock-stem">${esc(item.stemKo || "")}</p>
    <div class="topik-mock-choices">${choices}</div>`;
}

function renderWritingItem(item, index) {
  const text = writingTexts[String(index)] ?? "";
  const chars = countTopikCharacters(text);
  const min = item.charMin || 0;
  const max = item.charMax || 9999;
  let rubric = "";
  if (item.writingType === "q53" || item.writingType === "q54") {
    const r = item.writingType === "q53"
      ? { c: 7, s: 7, l: 16 }
      : { c: 12, s: 12, l: 26 };
    rubric = `<p class="muted">${esc(tmTf("writingRubric", r))}</p>`;
  }
  const self = writingSelf[String(index)] ?? "";
  return `
    <h3>${esc(tmT("sectionWriting"))} · ${esc(item.writingType || "")}</h3>
    <p class="muted">${esc(tmT("fillBlank"))}</p>
    <p class="topik-mock-stem">${esc(item.promptKo || "")}</p>
    ${item.contextKo ? `<div class="topik-mock-passage">${esc(item.contextKo)}</div>` : ""}
  ${item.writingType === "q53" || item.writingType === "q54" ? `<p><strong>${esc(tmT("essayPrompt"))}</strong></p>` : ""}
    ${rubric}
    <textarea class="field" data-writing rows="8">${esc(text)}</textarea>
    <p class="muted">${esc(tmTf("writingChars", { n: chars, min, max }))}</p>
    <label class="field"><span class="muted">${esc(tmT("selfScore"))}</span>
      <input type="number" min="0" max="${item.writingType === "q54" ? 50 : item.writingType === "q53" ? 30 : 10}" data-self-score value="${esc(self)}"/></label>`;
}

function bindExam() {
  if (!koVoiceChecked) {
    koVoiceChecked = true;
    findKoreanVoice().then((r) => {
      koVoiceOk = !!r.ok;
      koVoice = r.voice || null;
      if (!r.ok) renderExam();
    });
  }

  mountEl.querySelectorAll('input[name="mc"]').forEach((inp) => {
    inp.onchange = () => {
      answers[String(currentIndex)] = inp.value;
      renderExam();
    };
  });
  const ta = mountEl.querySelector("[data-writing]");
  if (ta) {
    ta.oninput = () => {
      writingTexts[String(currentIndex)] = ta.value;
      const item = activeSession.items[currentIndex];
      const min = item.charMin || 0;
      const max = item.charMax || 9999;
      const hint = ta.closest(".card")?.querySelector(".muted");
      if (hint) {
        hint.textContent = tmTf("writingChars", {
          n: countTopikCharacters(ta.value),
          min,
          max,
        });
      }
    };
  }
  const selfInp = mountEl.querySelector("[data-self-score]");
  if (selfInp) {
    selfInp.onchange = () => { writingSelf[String(currentIndex)] = selfInp.value; };
  }
  const play = mountEl.querySelector("[data-listen-play]");
  if (play) {
    play.onclick = async () => {
      const item = activeSession.items[currentIndex];
      const script = item.listenScript || [item.stemKo, ...(item.choices || [])].join(" ");
      const res = playListeningScript(String(currentIndex), script, koVoice || undefined);
      if (!res.ok && res.reason === "limit") alert(tmT("listenLimit"));
      renderExam();
    };
  }
  mountEl.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.onclick = () => { currentIndex = Number(btn.getAttribute("data-goto")); renderExam(); };
  });
  mountEl.querySelector("[data-nav=prev]")?.addEventListener("click", () => {
    currentIndex = Math.max(0, currentIndex - 1);
    renderExam();
  });
  mountEl.querySelector("[data-nav=next]")?.addEventListener("click", () => {
    currentIndex = Math.min(activeSession.items.length - 1, currentIndex + 1);
    renderExam();
  });
  mountEl.querySelector("[data-flag]")?.addEventListener("click", () => {
    if (flagged.has(currentIndex)) flagged.delete(currentIndex);
    else flagged.add(currentIndex);
    renderExam();
  });
  mountEl.querySelector("#topik-mock-exit")?.addEventListener("click", () => {
    exitTopikExam();
  });
  mountEl.querySelector("#topik-mock-submit")?.addEventListener("click", () => {
    if (confirm(tmT("confirmSubmit"))) submitExam(false);
  });
}

function submitExam(fromTimer) {
  if (!activeSession) return;
  destroyTimer();
  if (fromTimer) autoSubmitMsg = tmT("autoSubmitted");
  lastResult = gradeSession(activeSession, answers, writingTexts, writingSelf);
  const levelLabel = lastResult.level
    ? `${lastResult.level}${globalThis.__koreanSite?.state?.uiLang === "ko" ? "급" : ""}`
    : tmT("levelNone");
  appendHistory({
    when: new Date().toISOString().slice(0, 16).replace("T", " "),
    exam: activeSession.exam,
    total: lastResult.total,
    level: lastResult.level,
    levelLabel,
    shortened: activeSession.shortened,
  });
  feedMistakeReview(lastResult);
  phase = "review";
  renderReview();
  try { globalThis.koreanSiteFeedback?.checkin?.("done"); } catch { /* ignore */ }
}

/** Wrong answered MC items go to the site's local mistake review; correct ones advance it. */
function feedMistakeReview(result) {
  const ks = globalThis.__koreanSite;
  if (!ks || typeof ks.recordPanelAnswer !== "function" || !result || !Array.isArray(result.reviewMc)) return;
  result.reviewMc.forEach((r) => {
    if (!r || !r.item || r.pickedIndex < 0) return;
    const item = r.item;
    const listening = item.section === "listening";
    const q = listening
      ? listeningQuestionKo(item)
      : [item.passageKo, item.stemKo].filter(Boolean).join("\n");
    const prompt = { kind: "mcq", q, options: (item.choices || []).slice(), answerIndex: r.correctIndex };
    if (listening && item.listenScript) prompt.speakKo = item.listenScript;
    try {
      ks.recordPanelAnswer({
        panel: "topik-mock",
        itemId: item.id,
        ok: !!r.ok,
        prompt,
        answer: item.choices ? item.choices[r.pickedIndex] : null,
      });
    } catch (err) { /* never block results */ }
  });
}

function renderReview() {
  if (!activeSession || !lastResult) return;
  const levelLabel = lastResult.level
    ? String(lastResult.level)
  : tmT("levelNone");

  const wrongBlocks = lastResult.reviewMc
    .filter((r) => !r.ok)
    .map((r) => {
      const exp = explanationForItem(r.item);
      const picked = r.pickedIndex >= 0 ? r.item.choices[r.pickedIndex] : "—";
      const correct = r.item.choices[r.correctIndex];
      return `<div class="wrong"><div><strong>#${r.index + 1}</strong> ${esc(r.item.stemKo || "")}</div>
        <div class="muted">${esc(tmT("yourAnswer"))}: ${esc(picked)}</div>
        <div>${esc(tmT("correctAnswer"))}: ${esc(correct)}</div>
        <div>${esc(tmT("explanation"))}: ${esc(exp)}</div></div>`;
    }).join("");

  const writingBlocks = lastResult.writingDetail.map((w) =>
    `<div class="card"><p><strong>${esc(w.item.writingType)}</strong></p>
      <p class="muted">${esc(tmTf("writingChars", { n: w.chars, min: w.item.charMin || 0, max: w.item.charMax || "—" }))}</p>
      <pre style="white-space:pre-wrap">${esc(w.text)}</pre>
      <p class="muted">${esc(tmT("selfScore"))}: ${w.selfScore} / ${w.maxPts}</p></div>`,
  ).join("");

  mountEl.innerHTML = `
    <div class="topik-mock-wrap topik-mock-results">
      <div class="card">
        <h2>${esc(tmT("resultsTitle"))}</h2>
        <p class="badge">${esc(tmT("refScoreOnly"))}</p>
        ${activeSession.shortened ? `<p class="topik-mock-shortened">${esc(tmT("shortenedLabel"))}</p>` : ""}
        <p>${esc(tmTf("sectionScore", { name: tmT("sectionListening"), score: lastResult.sectionScores.listening }))}</p>
        <p>${esc(tmTf("sectionScore", { name: tmT("sectionReading"), score: lastResult.sectionScores.reading }))}</p>
        ${activeSession.exam === "topik2" ? `<p>${esc(tmTf("sectionScore", { name: tmT("sectionWriting"), score: lastResult.sectionScores.writing }))}</p>` : ""}
        <p><strong>${esc(tmTf("totalScore", { score: lastResult.total }))}</strong></p>
        <p>${esc(tmTf("estimatedLevel", { level: levelLabel }))}</p>
        <button type="button" class="btn block" id="topik-mock-back">${esc(tmT("backToSetup"))}</button>
        <button type="button" class="btn secondary block" id="topik-mock-exit" data-exit="1">${esc(tmT("exitExam"))}</button>
      </div>
      ${wrongBlocks ? `<div class="card"><h3>${esc(tmT("reviewWrong"))}</h3>${wrongBlocks}</div>` : ""}
      ${writingBlocks}
      ${footerHTML()}
    </div>`;
  mountEl.querySelector("#topik-mock-back")?.addEventListener("click", () => {
    phase = "setup";
    activeSession = null;
    destroyTimer();
    render();
  });
  mountEl.querySelector("#topik-mock-exit")?.addEventListener("click", () => {
    exitTopikExam();
  });
}

export function exitTopikExam() {
  if (!mountEl || (phase !== "exam" && phase !== "review")) return false;
  destroyTimer();
  activeSession = null;
  lastResult = null;
  answers = {};
  writingTexts = {};
  writingSelf = {};
  flagged.clear();
  autoSubmitMsg = "";
  phase = "setup";
  render();
  return true;
}

export function topikMockPhase() {
  return phase;
}

export function mountTopikMock(el) {
  mountEl = el;
  phase = "setup";
  render();
}

export function unmountTopikMock() {
  destroyTimer();
  mountEl = null;
}

/** @internal test hooks */
export const _test = {
  submitExam,
  getTimer: () => timer,
  setPhase: (p) => { phase = p; },
  getPhase: () => phase,
  setActiveSession: (s) => { activeSession = s; },
  setAnswers: (a) => { answers = a; },
  getLastResult: () => lastResult,
};