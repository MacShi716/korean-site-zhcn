import assert from "node:assert/strict";
import test from "node:test";
import {
  REVIEW_INTERVALS_DAYS,
  REVIEW_STORAGE_KEY,
  addDays,
  countDue,
  createReviewApi,
  emptyStore,
  itemKey,
  listDue,
  loadStore,
  recordCorrectInStore,
  recordMistakeInStore,
  saveStore,
  toDateString,
} from "../mistake-review.mjs";

function memoryStorage() {
  const map = new Map();
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
  };
}

test("interval schedule advances on correct and resets on mistake", () => {
  const t0 = new Date("2026-12-01T08:00:00Z");
  let now = t0;
  const store = emptyStore();
  const entry = {
    panel: "hanja-roots",
    itemId: "hanjaroot:root:x|y",
    prompt: { mode: "hanja-pick-root", token: "x|y" },
    answer: "x",
  };
  const row = recordMistakeInStore(store, entry, now);
  assert.equal(row.step, 0);
  assert.equal(row.due, addDays("2026-12-01", REVIEW_INTERVALS_DAYS[0]));

  now = new Date("2026-12-02T08:00:00Z");
  assert.equal(countDue(store, now), 1);
  const step1 = recordCorrectInStore(store, entry, now);
  assert.equal(step1.step, 1);
  assert.equal(step1.due, addDays("2026-12-02", REVIEW_INTERVALS_DAYS[1]));

  now = new Date("2026-12-05T08:00:00Z");
  const step2 = recordCorrectInStore(store, entry, now);
  assert.equal(step2.step, 2);
  assert.equal(step2.due, addDays("2026-12-05", REVIEW_INTERVALS_DAYS[2]));

  now = new Date("2026-12-12T08:00:00Z");
  const step3 = recordCorrectInStore(store, entry, now);
  assert.equal(step3.step, 3);
  assert.equal(step3.due, addDays("2026-12-12", REVIEW_INTERVALS_DAYS[3]));

  now = new Date("2026-12-26T08:00:00Z");
  // 6-step ladder (1/3/7/14/30/60): step 4 is 30 days; no item is dropped any more.
  const step4 = recordCorrectInStore(store, entry, now);
  assert.equal(step4.step, 4);
  assert.equal(step4.due, addDays("2026-12-26", 30));
  assert.equal(Object.keys(store.items).length, 1);

  recordMistakeInStore(store, entry, now);
  recordCorrectInStore(store, entry, now);
  const wrongReset = recordMistakeInStore(store, entry, new Date("2026-12-27T08:00:00Z"));
  assert.equal(wrongReset.step, 0);
  assert.equal(wrongReset.due, addDays("2026-12-27", 1));
});

test("storage round-trip uses korean_site_review_v1 key", () => {
  const backing = memoryStorage();
  let clock = new Date("2026-06-10T12:00:00Z");
  const api = createReviewApi(backing, () => clock);
  assert.equal(api.STORAGE_KEY, REVIEW_STORAGE_KEY);
  api.recordMistake({
    panel: "practice",
    itemId: "choice:c1",
    prompt: { kind: "choice", id: "c1" },
    answer: "a1",
  });
  clock = new Date("2026-06-11T12:00:00Z");
  assert.equal(api.countDue(), 1);
  const due = api.listDue();
  assert.equal(due.length, 1);
  assert.equal(due[0].panel, "practice");

  const raw = backing.getItem(REVIEW_STORAGE_KEY);
  assert.ok(raw);
  const parsed = loadStore(() => raw);
  assert.equal(countDue(parsed, clock), 1);
  assert.equal(listDue(parsed, clock)[0].itemId, "choice:c1");

  api.recordCorrect({ panel: "practice", itemId: "choice:c1" });
  clock = new Date("2026-06-12T12:00:00Z");
  assert.equal(api.countDue(), 0);
});

test("invalid entries are ignored", () => {
  const store = emptyStore();
  assert.equal(recordMistakeInStore(store, { panel: "", itemId: "x" }, new Date()), null);
  assert.equal(Object.keys(store.items).length, 0);
  saveStore((s) => s, store);
  assert.equal(toDateString(new Date("2020-01-15T00:00:00Z")), "2020-01-15");
  assert.equal(itemKey("a", "b"), "a\0b");
});