import {
  DAILY_GOAL_STORAGE_KEY,
  MINUTE_PRESETS,
  QUESTION_PRESETS,
  buildCheckInCalendar,
  clearCheckInData,
  computeCurrentStreak,
  defaultDailyGoalStore,
  localDateKey,
  normalizeDailyGoalStore,
  progressForDay,
  recordPracticeSeconds,
  recordQuestionAnswered,
  refreshDayCompletion,
  setGoal,
} from "./daily-goal-store.mjs";

const MAX_IDLE_GAP_MS = 2 * 60 * 1000;
const TICK_MS = 30 * 1000;

let store = defaultDailyGoalStore();
let lastActivityAt = 0;
let tickTimer = null;

function t(key) {
  const api = window.__koreanSite;
  if (api && typeof api.t === "function") return api.t(key);
  return key;
}

function tf(key, vars) {
  const api = window.__koreanSite;
  if (api && typeof api.tf === "function") return api.tf(key, vars);
  return key;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadStore() {
  try {
    const raw = localStorage.getItem(DAILY_GOAL_STORAGE_KEY);
    store = normalizeDailyGoalStore(raw ? JSON.parse(raw) : null);
  } catch {
    store = defaultDailyGoalStore();
  }
}

function saveStore() {
  try {
    localStorage.setItem(DAILY_GOAL_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.warn("daily goal save failed", e);
  }
}

function applyPracticeAnswer(detail) {
  const at = detail && detail.at ? detail.at : Date.now();
  const now = at;
  if (lastActivityAt > 0) {
    const gap = Math.min(now - lastActivityAt, MAX_IDLE_GAP_MS);
    if (gap >= 60000) {
      recordPracticeSeconds(store, Math.floor(gap / 1000), { now: new Date(now) });
    }
  }
  lastActivityAt = now;
  const dayKey = localDateKey(new Date(now));
  const before = (store.days && store.days[dayKey]) || null;
  const firstToday = !before || !(before.questions > 0);
  const doneBefore = !!(before && before.completed);
  recordQuestionAnswered(store, { now: new Date(now) });
  saveStore();
  const after = (store.days && store.days[dayKey]) || null;
  const fx = window.koreanSiteFeedback;
  if (fx && typeof fx.checkin === "function") {
    const kind = !doneBefore && after && after.completed ? "goal" : firstToday ? "checkin" : "";
    if (kind) setTimeout(() => { try { fx.checkin(kind); } catch { /* ignore */ } }, 450);
  }
  refreshAllMounts();
}

function tickActiveTime() {
  if (typeof document !== "undefined" && document.hidden) return;
  const api = window.__koreanSite;
  if (!api || typeof api.isPracticeActiveForDailyGoal !== "function") return;
  if (!api.isPracticeActiveForDailyGoal()) return;
  const now = Date.now();
  if (!lastActivityAt) {
    lastActivityAt = now;
    return;
  }
  const gap = Math.min(now - lastActivityAt, TICK_MS + 5000);
  lastActivityAt = now;
  if (gap >= 30000) {
    recordPracticeSeconds(store, Math.floor(gap / 1000), { now: new Date(now) });
    refreshDayCompletion(store, localDateKey(new Date(now)));
    saveStore();
    refreshAllMounts();
  }
}

function startTick() {
  if (tickTimer != null) return;
  tickTimer = setInterval(tickActiveTime, TICK_MS);
}

function progressLabel(p) {
  if (p.kind === "minutes") {
    return tf("dailyGoalProgressMinutes", { current: p.current, target: p.target });
  }
  return tf("dailyGoalProgressQuestions", { current: p.current, target: p.target });
}

function calendarWeekdayHeads() {
  const keys = [
    "dailyGoalSun",
    "dailyGoalMon",
    "dailyGoalTue",
    "dailyGoalWed",
    "dailyGoalThu",
    "dailyGoalFri",
    "dailyGoalSat",
  ];
  return keys.map((k) => esc(t(k))).join("");
}

function calendarHTML() {
  const cal = buildCheckInCalendar(store, { weeks: 5 });
  const head = calendarWeekdayHeads();
  const cells = cal.cells
    .map((c) => {
      const dayNum = c.dateKey.slice(8);
      const cls =
        "daily-goal-cal-cell" +
        (c.completed ? " done" : "") +
        (c.isToday ? " today" : "");
      const title = c.dateKey + (c.completed ? " ✓" : "");
      return `<div class="${cls}" title="${esc(title)}">${esc(dayNum)}</div>`;
    })
    .join("");
  return (
    `<div class="daily-goal-cal"><div class="daily-goal-cal-head">${head}</div>` +
    `<div class="daily-goal-cal-grid">${cells}</div></div>`
  );
}

function streakHTML() {
  const cur = computeCurrentStreak(store);
  const longest = store.longestStreak || 0;
  return (
    `<div class="goal-streak-row">` +
    `<span>${esc(t("dailyGoalStreakCurrent"))}: <strong>${cur}</strong></span>` +
    `<span>${esc(t("dailyGoalStreakLongest"))}: <strong>${longest}</strong></span>` +
    `</div>`
  );
}

function progressBarHTML(p) {
  const pct = Math.round(p.ratio * 100);
  return (
    `<div class="session-progress daily-goal-progress" id="daily-goal-progress" style="margin-top:8px">` +
    `<span>${esc(p.completed ? t("dailyGoalDone") : progressLabel(p))} · ${pct}%</span>` +
    `<div class="session-progress-track" role="progressbar" aria-label="${esc(progressLabel(p))} · ${pct}%" aria-valuemin="0" aria-valuemax="${p.target}" aria-valuenow="${p.current}">` +
    `<div class="session-progress-fill" style="width:${pct}%"></div></div></div>`
  );
}

function goalEditorHTML() {
  const g = store.goal;
  const presets = g.kind === "minutes" ? MINUTE_PRESETS : QUESTION_PRESETS;
  const presetBtns = presets
    .map((n) => {
      const on = g.target === n;
      return `<button type="button" class="chip soft${on ? " active" : ""}" data-goal-preset="${n}">${n}</button>`;
    })
    .join("");
  return (
    `<div class="field daily-goal-kind"><label>${esc(t("dailyGoalKind"))}</label>` +
    `<div class="seg" id="daily-goal-kind-seg">` +
    `<button type="button" data-kind="questions" class="${g.kind === "questions" ? "active" : ""}">${esc(t("dailyGoalKindQuestions"))}</button>` +
    `<button type="button" data-kind="minutes" class="${g.kind === "minutes" ? "active" : ""}">${esc(t("dailyGoalKindMinutes"))}</button>` +
    `</div></div>` +
    `<div class="field"><label>${esc(t("dailyGoalTarget"))}</label>` +
    `<div class="daily-goal-presets">${presetBtns}</div>` +
    `<div class="daily-goal-custom"><label>${esc(t("dailyGoalCustom"))}</label>` +
    `<input type="number" id="daily-goal-custom" min="1" max="999" value="${g.target}">` +
    `<button type="button" class="btn secondary" id="daily-goal-save">${esc(t("dailyGoalSave"))}</button></div></div>`
  );
}

function bindGoalEditor(root) {
  if (!root) return;
  const kindSeg = root.querySelector("#daily-goal-kind-seg");
  if (kindSeg) {
    kindSeg.querySelectorAll("button[data-kind]").forEach((btn) => {
      btn.onclick = () => {
        setGoal(store, { kind: btn.getAttribute("data-kind"), target: store.goal.target });
        saveStore();
        refreshAllMounts();
      };
    });
  }
  root.querySelectorAll("[data-goal-preset]").forEach((btn) => {
    btn.onclick = () => {
      const n = parseInt(btn.getAttribute("data-goal-preset"), 10);
      setGoal(store, { kind: store.goal.kind, target: n });
      saveStore();
      refreshAllMounts();
    };
  });
  const saveBtn = root.querySelector("#daily-goal-save");
  const customInp = root.querySelector("#daily-goal-custom");
  if (saveBtn && customInp) {
    saveBtn.onclick = () => {
      const n = parseInt(customInp.value, 10);
      setGoal(store, { kind: store.goal.kind, target: n });
      saveStore();
      refreshAllMounts();
    };
  }
}

function compactProgressText(p) {
  if (p.kind === "minutes") {
    return tf("dailyGoalInlineMinutes", { current: p.current, target: p.target });
  }
  return tf("dailyGoalInlineQuestions", { current: p.current, target: p.target });
}

function paintInlineProgress() {
  const el = document.getElementById("daily-goal-inline");
  if (!el) return;
  const api = window.__koreanSite;
  const active =
    api &&
    typeof api.isPracticeActiveForDailyGoal === "function" &&
    api.isPracticeActiveForDailyGoal();
  if (!active) {
    el.innerHTML = "";
    el.hidden = true;
    return;
  }
  const p = progressForDay(store);
  el.hidden = false;
  el.textContent = p.completed ? t("dailyGoalDone") : compactProgressText(p);
  el.setAttribute("aria-label", progressLabel(p));
}

function paintHomeBanner() {
  const el = document.getElementById("daily-goal-home");
  if (!el) return;
  const p = progressForDay(store);
  el.innerHTML =
    `<div class="card daily-goal-card" id="daily-goal-home-card">` +
    `<h3>${esc(t("dailyGoalTitle"))}</h3>` +
    `<p class="muted">${esc(t("dailyGoalHomeHint"))}</p>` +
  progressBarHTML(p) +
  streakHTML() +
    `</div>`;
}

function paintDailyPanel() {
  const el = document.getElementById("daily-goal-settings");
  if (!el) return;
  const p = progressForDay(store);
  el.innerHTML =
    `<div class="card daily-goal-card">` +
    `<h3>${esc(t("dailyGoalTitle"))}</h3>` +
    `<p class="muted">${esc(t("dailyGoalDailyHint"))}</p>` +
    goalEditorHTML() +
    progressBarHTML(p) +
    streakHTML() +
    calendarHTML() +
    `</div>`;
  bindGoalEditor(el);
}

function paintSettingsCard() {
  const el = document.getElementById("daily-goal-settings-clear");
  if (!el) return;
  el.innerHTML =
    `<div class="card daily-goal-card">` +
    `<h3>${esc(t("dailyGoalTitle"))}</h3>` +
    goalEditorHTML() +
    `<button type="button" class="btn secondary block" id="daily-goal-clear" style="margin-top:12px">${esc(t("dailyGoalClear"))}</button>` +
    `</div>`;
  bindGoalEditor(el);
  const clearBtn = el.querySelector("#daily-goal-clear");
  if (clearBtn) {
    clearBtn.onclick = () => {
      if (!window.confirm(t("dailyGoalClearConfirm"))) return;
      if (!window.confirm(t("dailyGoalClearConfirm2"))) return;
      clearCheckInData(store);
      saveStore();
      refreshAllMounts();
    };
  }
}

function refreshAllMounts() {
  paintInlineProgress();
  if (document.getElementById("daily-goal-home")) paintHomeBanner();
  if (document.getElementById("daily-goal-settings")) paintDailyPanel();
  if (document.getElementById("daily-goal-settings-clear")) paintSettingsCard();
}

function onPanelRender() {
  refreshAllMounts();
}

function init() {
  loadStore();
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") tickActiveTime();
  });
  startTick();
  window.__koreanSiteDailyGoal = {
    getStore: () => store,
    setStore: (next) => {
      store = normalizeDailyGoalStore(next);
      saveStore();
      refreshAllMounts();
    },
    reload: loadStore,
    onPanelRender,
    refresh: refreshAllMounts,
    recordAnswer: applyPracticeAnswer,
  };
  const pending = window.__koreanSitePendingPracticeAnswers || [];
  window.__koreanSitePendingPracticeAnswers = [];
  for (const detail of pending) applyPracticeAnswer(detail);
  onPanelRender();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}