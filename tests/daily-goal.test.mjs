import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCheckInCalendar,
  computeCurrentStreak,
  computeLongestStreak,
  defaultDailyGoalStore,
  localDateKey,
  normalizeDailyGoalStore,
  progressForDay,
  recordPracticeSeconds,
  recordQuestionAnswered,
  setGoal,
  shiftDateKey,
} from "../daily-goal-store.mjs";

test("localDateKey follows local calendar (midnight boundary)", () => {
  const late = new Date(2026, 5, 15, 23, 59, 59);
  const early = new Date(2026, 5, 16, 0, 0, 1);
  assert.equal(localDateKey(late), "2026-06-15");
  assert.equal(localDateKey(early), "2026-06-16");
});

test("current streak breaks after a missed day", () => {
  const store = defaultDailyGoalStore();
  setGoal(store, { kind: "questions", target: 1 });
  const today = new Date(2026, 2, 10, 12, 0, 0);
  const todayKey = localDateKey(today);
  const d1 = shiftDateKey(todayKey, -1);
  const d2 = shiftDateKey(todayKey, -2);
  const d4 = shiftDateKey(todayKey, -4);
  recordQuestionAnswered(store, { dayKey: d4 });
  recordQuestionAnswered(store, { dayKey: d2 });
  recordQuestionAnswered(store, { dayKey: d1 });
  assert.equal(computeCurrentStreak(store, todayKey), 2);
  recordQuestionAnswered(store, { dayKey: todayKey });
  assert.equal(computeCurrentStreak(store, todayKey), 3);
});

test("longest streak spans across months", () => {
  const keys = ["2026-01-30", "2026-01-31", "2026-02-01", "2026-02-02"];
  assert.equal(computeLongestStreak(keys), 4);
  const store = defaultDailyGoalStore();
  setGoal(store, { kind: "questions", target: 1 });
  for (const k of keys) recordQuestionAnswered(store, { dayKey: k });
  assert.equal(store.longestStreak, 4);
});

test("question goal completes when target reached", () => {
  const store = defaultDailyGoalStore();
  setGoal(store, { kind: "questions", target: 3 });
  const day = "2026-04-01";
  recordQuestionAnswered(store, { dayKey: day });
  recordQuestionAnswered(store, { dayKey: day });
  let p = progressForDay(store, day);
  assert.equal(p.completed, false);
  assert.equal(p.current, 2);
  recordQuestionAnswered(store, { dayKey: day });
  p = progressForDay(store, day);
  assert.equal(p.completed, true);
  assert.equal(p.current, 3);
});

test("minute goal completes from practice seconds", () => {
  const store = defaultDailyGoalStore();
  setGoal(store, { kind: "minutes", target: 5 });
  const day = "2026-05-10";
  recordPracticeSeconds(store, 4 * 60, { dayKey: day });
  assert.equal(progressForDay(store, day).completed, false);
  recordPracticeSeconds(store, 60, { dayKey: day });
  assert.equal(progressForDay(store, day).completed, true);
  assert.equal(progressForDay(store, day).current, 5);
});

test("calendar includes today flag across weeks", () => {
  const store = defaultDailyGoalStore();
  const now = new Date(2026, 6, 7, 15, 0, 0);
  const cal = buildCheckInCalendar(store, { now, weeks: 3 });
  assert.equal(cal.todayKey, "2026-07-07");
  const todayCells = cal.cells.filter((c) => c.isToday);
  assert.equal(todayCells.length, 1);
  assert.equal(todayCells[0].dateKey, "2026-07-07");
});

test("normalizeDailyGoalStore repairs invalid goals", () => {
  const store = normalizeDailyGoalStore({ goal: { kind: "minutes", target: 0 }, days: { "bad": {}, "2026-01-01": { questions: 1, minutes: 2, completed: true } } });
  assert.equal(store.goal.target, 10);
  assert.equal(store.days["2026-01-01"].completed, true);
  assert.equal(store.days.bad, undefined);
});