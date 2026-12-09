/**
 * Daily practice goals and check-in streaks (local date keys, browser local timezone).
 * Persisted separately from main learning state — see daily-goal-client.js.
 */

export const DAILY_GOAL_STORAGE_KEY = "koreanSite_daily_goal_v1";

export const QUESTION_PRESETS = [5, 10, 20, 30];
export const MINUTE_PRESETS = [5, 10, 15, 30];

/** @typedef {'questions' | 'minutes'} GoalKind */

/**
 * @typedef {object} DailyGoalStore
 * @property {number} version
 * @property {{ kind: GoalKind, target: number }} goal
 * @property {Record<string, { questions: number, minutes: number, completed?: boolean }>} days
 * @property {number} longestStreak
 */

export function defaultDailyGoalStore() {
  return {
    version: 1,
    goal: { kind: "questions", target: 10 },
    days: {},
    longestStreak: 0,
  };
}

export function sanitizeGoal(raw) {
  const kind = raw && raw.kind === "minutes" ? "minutes" : "questions";
  let target = Math.floor(Number(raw && raw.target));
  if (!Number.isFinite(target) || target < 1) target = kind === "minutes" ? 10 : 10;
  if (target > 999) target = 999;
  return { kind, target };
}

export function normalizeDailyGoalStore(parsed) {
  const base = defaultDailyGoalStore();
  if (!parsed || typeof parsed !== "object") return base;
  const days = {};
  if (parsed.days && typeof parsed.days === "object") {
    for (const [key, row] of Object.entries(parsed.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !row || typeof row !== "object") continue;
      const questions = Math.max(0, Math.floor(Number(row.questions) || 0));
      const minutes = Math.max(0, Math.floor(Number(row.minutes) || 0));
      const completed = !!row.completed;
      days[key] = { questions, minutes, completed };
    }
  }
  let longestStreak = Math.max(0, Math.floor(Number(parsed.longestStreak) || 0));
  const store = {
    version: 1,
    goal: sanitizeGoal(parsed.goal),
    days,
    longestStreak,
  };
  const longest = computeLongestStreak(completedDayKeys(store));
  if (longest > longestStreak) longestStreak = longest;
  store.longestStreak = longestStreak;
  return store;
}

/**
 * @param {Date} [date]
 * @returns {string}
 */
export function localDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * @param {string} key YYYY-MM-DD (local calendar components)
 * @param {number} deltaDays
 */
export function shiftDateKey(key, deltaDays) {
  const parts = key.split("-").map((x) => parseInt(x, 10));
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  dt.setDate(dt.getDate() + deltaDays);
  return localDateKey(dt);
}

/**
 * @param {DailyGoalStore} store
 * @param {string} dayKey
 */
function dayRow(store, dayKey) {
  if (!store.days[dayKey]) {
    store.days[dayKey] = { questions: 0, minutes: 0, completed: false };
  }
  const row = store.days[dayKey];
  if (row.completed == null) row.completed = false;
  return row;
}

/**
 * @param {DailyGoalStore} store
 * @returns {string[]}
 */
export function completedDayKeys(store) {
  return Object.keys(store.days)
    .filter((k) => store.days[k] && store.days[k].completed)
    .sort();
}

/**
 * @param {DailyGoalStore} store
 * @param {string} [dayKey]
 */
export function progressForDay(store, dayKey = localDateKey()) {
  const row = store.days[dayKey] || { questions: 0, minutes: 0, completed: false };
  const goal = store.goal;
  const current = goal.kind === "minutes" ? row.minutes : row.questions;
  const target = goal.target;
  const ratio = target > 0 ? Math.min(1, current / target) : 0;
  return {
    dayKey,
    kind: goal.kind,
    current,
    target,
    ratio,
    completed: !!row.completed,
  };
}

/**
 * @param {DailyGoalStore} store
 * @param {string} dayKey
 */
export function isGoalMetForDay(store, dayKey) {
  const p = progressForDay(store, dayKey);
  return p.current >= p.target;
}

/**
 * @param {DailyGoalStore} store
 * @param {string} dayKey
 * @returns {boolean} newly completed today
 */
export function refreshDayCompletion(store, dayKey) {
  const row = dayRow(store, dayKey);
  const met = isGoalMetForDay(store, dayKey);
  const was = !!row.completed;
  row.completed = met;
  if (met && !was) {
    const longest = computeLongestStreak(completedDayKeys(store));
    if (longest > store.longestStreak) store.longestStreak = longest;
    return true;
  }
  if (met) {
    const longest = computeLongestStreak(completedDayKeys(store));
    if (longest > store.longestStreak) store.longestStreak = longest;
  }
  return false;
}

/**
 * @param {DailyGoalStore} store
 * @param {{ now?: Date, dayKey?: string }} [opts]
 */
export function recordQuestionAnswered(store, opts = {}) {
  const dayKey = opts.dayKey || localDateKey(opts.now || new Date());
  const row = dayRow(store, dayKey);
  row.questions += 1;
  refreshDayCompletion(store, dayKey);
  return progressForDay(store, dayKey);
}

/**
 * @param {DailyGoalStore} store
 * @param {number} seconds
 * @param {{ now?: Date, dayKey?: string }} [opts]
 */
export function recordPracticeSeconds(store, seconds, opts = {}) {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0));
  if (!sec) return progressForDay(store, opts.dayKey || localDateKey(opts.now || new Date()));
  const dayKey = opts.dayKey || localDateKey(opts.now || new Date());
  const row = dayRow(store, dayKey);
  const addMin = Math.floor(sec / 60);
  if (addMin > 0) {
    row.minutes += addMin;
    refreshDayCompletion(store, dayKey);
  }
  return progressForDay(store, dayKey);
}

/**
 * @param {string[]} completedSorted
 */
export function computeLongestStreak(completedSorted) {
  if (!completedSorted.length) return 0;
  let best = 1;
  let run = 1;
  for (let i = 1; i < completedSorted.length; i++) {
    const prev = completedSorted[i - 1];
    const cur = completedSorted[i];
    if (shiftDateKey(prev, 1) === cur) run += 1;
    else run = 1;
    if (run > best) best = run;
  }
  return best;
}

/**
 * @param {DailyGoalStore} store
 * @param {string} [todayKey]
 */
export function computeCurrentStreak(store, todayKey = localDateKey()) {
  const completed = new Set(completedDayKeys(store));
  if (!completed.size) return 0;
  let anchor = todayKey;
  if (!completed.has(anchor)) {
    anchor = shiftDateKey(anchor, -1);
  }
  if (!completed.has(anchor)) return 0;
  let count = 0;
  let d = anchor;
  while (completed.has(d)) {
    count += 1;
    d = shiftDateKey(d, -1);
  }
  return count;
}

/**
 * @param {DailyGoalStore} store
 * @param {{ now?: Date, weeks?: number }} [opts]
 */
export function buildCheckInCalendar(store, opts = {}) {
  const now = opts.now || new Date();
  const weeks = Math.max(1, Math.min(12, Math.floor(Number(opts.weeks) || 5)));
  const todayKey = localDateKey(now);
  const parts = todayKey.split("-").map((x) => parseInt(x, 10));
  const todayDate = new Date(parts[0], parts[1] - 1, parts[2]);
  const endSunday = new Date(todayDate);
  endSunday.setDate(todayDate.getDate() + (6 - todayDate.getDay()));
  const start = new Date(endSunday);
  start.setDate(endSunday.getDate() - weeks * 7 + 1);
  const cells = [];
  for (let i = 0; i < weeks * 7; i++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    const key = localDateKey(dt);
    const row = store.days[key];
    cells.push({
      dateKey: key,
      completed: !!(row && row.completed),
      inMonth: dt.getMonth() === todayDate.getMonth(),
      isToday: key === todayKey,
    });
  }
  return { todayKey, weeks, cells };
}

export function setGoal(store, goal) {
  store.goal = sanitizeGoal(goal);
  const today = localDateKey();
  refreshDayCompletion(store, today);
  return store.goal;
}

export function clearCheckInData(store) {
  store.days = {};
  store.longestStreak = 0;
}