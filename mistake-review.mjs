/**
 * Spaced-repetition mistake review store (local only).
 * Intervals: 1 → 3 → 7 → 14 → 30 → 60 days; wrong resets to 1 day; correct at the top step keeps a 60-day loop
 * (items are never dropped). Every practised item — right or wrong — can enter the queue via recordSeen.
 * Storage stays { v: 1, items } under korean_site_review_v1, so older saved rows keep working.
 */

export const REVIEW_STORAGE_KEY = "korean_site_review_v1";
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30, 60];
export const LEGACY_INTERVALS_DAYS = [1, 3, 7, 14];
export const MASTERY_LEVELS = ["new", "learning", "familiar", "mastered"];

/** step 0–1 learning, 2–3 familiar, 4–5 mastered; no row = new. */
export function masteryForStep(step) {
  const s = Math.max(0, Math.floor(Number(step) || 0));
  if (s >= 4) return "mastered";
  if (s >= 2) return "familiar";
  return "learning";
}

export function masteryOf(item) {
  if (!item || typeof item !== "object") return "new";
  return masteryForStep(item.step);
}

export function itemKey(panel, itemId) {
  return String(panel ?? "") + "\0" + String(itemId ?? "");
}

export function toDateString(date) {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().slice(0, 10);
}

export function addDays(dateStr, days) {
  const d = new Date(String(dateStr).slice(0, 10) + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + Number(days) || 0);
  return d.toISOString().slice(0, 10);
}

export function emptyStore() {
  return { v: 1, items: {} };
}

export function loadStore(readRaw) {
  try {
    const raw = readRaw();
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.items || typeof parsed.items !== "object") {
      return emptyStore();
    }
    return { v: 1, items: { ...parsed.items } };
  } catch {
    return emptyStore();
  }
}

export function saveStore(writeRaw, store) {
  writeRaw(JSON.stringify({ v: store.v ?? 1, items: store.items ?? {} }));
}

function normalizeEntry(entry) {
  const panel = String(entry?.panel ?? "").trim();
  const itemId = String(entry?.itemId ?? "").trim();
  if (!panel || !itemId) return null;
  return {
    panel,
    itemId,
    prompt: entry.prompt ?? null,
    answer: entry.answer ?? null,
  };
}

export function recordMistakeInStore(store, entry, nowDate) {
  const norm = normalizeEntry(entry);
  if (!norm) return null;
  const today = toDateString(nowDate);
  const key = itemKey(norm.panel, norm.itemId);
  const prev = store.items[key];
  const step = 0;
  const due = addDays(today, REVIEW_INTERVALS_DAYS[step]);
  const row = {
    panel: norm.panel,
    itemId: norm.itemId,
    prompt: norm.prompt != null ? norm.prompt : (prev && prev.prompt != null ? prev.prompt : null),
    answer: norm.answer != null ? norm.answer : (prev && prev.answer != null ? prev.answer : null),
    step,
    due,
    retired: false,
    reps: (prev && Number(prev.reps)) || 0,
    lapses: ((prev && Number(prev.lapses)) || 0) + 1,
    lastSeen: today,
    lastResult: "wrong",
  };
  store.items[key] = row;
  return row;
}

/**
 * Correct answer on a queued item: move up one step. At the top step it stays on the 60-day loop.
 * @returns {ReviewItem | null}
 */
export function recordCorrectInStore(store, { panel, itemId }, nowDate) {
  const key = itemKey(panel, itemId);
  const item = store.items[key];
  if (!item) return null;
  const today = toDateString(nowDate);
  const top = REVIEW_INTERVALS_DAYS.length - 1;
  const nextStep = Math.min(top, Math.max(0, Math.floor(Number(item.step) || 0)) + 1);
  item.step = nextStep;
  item.due = addDays(today, REVIEW_INTERVALS_DAYS[nextStep]);
  item.retired = false;
  item.reps = (Number(item.reps) || 0) + 1;
  item.lastSeen = today;
  item.lastResult = "ok";
  return item;
}

/**
 * Any practised item (right answer included) joins the queue.
 * New item → step 0 (due tomorrow). Due item → one step up. Not yet due → only lastSeen moves,
 * so repeating a word many times in one sitting does not jump it to 60 days.
 */
export function recordSeenInStore(store, entry, nowDate) {
  const norm = normalizeEntry(entry);
  if (!norm) return null;
  const today = toDateString(nowDate);
  const key = itemKey(norm.panel, norm.itemId);
  const item = store.items[key];
  if (!item) {
    const row = {
      panel: norm.panel,
      itemId: norm.itemId,
      prompt: norm.prompt,
      answer: norm.answer,
      step: 0,
      due: addDays(today, REVIEW_INTERVALS_DAYS[0]),
      retired: false,
      reps: 1,
      lapses: 0,
      lastSeen: today,
      lastResult: "ok",
    };
    store.items[key] = row;
    return row;
  }
  if (item.prompt == null && norm.prompt != null) item.prompt = norm.prompt;
  if (item.answer == null && norm.answer != null) item.answer = norm.answer;
  if (item.retired || String(item.due) <= today) return recordCorrectInStore(store, norm, nowDate);
  item.lastSeen = today;
  return item;
}

/** Make every row for this item due today (used by 学习星云 「去复习这个词」). Returns how many rows changed. */
export function markDueNowInStore(store, itemId, nowDate) {
  const today = toDateString(nowDate);
  let n = 0;
  for (const it of Object.values(store.items)) {
    if (it && String(it.itemId) === String(itemId)) {
      it.due = today;
      it.retired = false;
      n += 1;
    }
  }
  return n;
}

/** itemId → best mastery across panels (rows for the same word in several drills). */
export function masteryMap(store) {
  const order = { new: 0, learning: 1, familiar: 2, mastered: 3 };
  const out = {};
  for (const it of Object.values(store.items || {})) {
    if (!it || !it.itemId) continue;
    const lv = masteryOf(it);
    if (!out[it.itemId] || order[lv] > order[out[it.itemId]]) out[it.itemId] = lv;
  }
  return out;
}

export function summarizeMastery(store) {
  const counts = { new: 0, learning: 0, familiar: 0, mastered: 0, total: 0 };
  for (const it of Object.values(store.items || {})) {
    if (!it || !it.itemId) continue;
    counts[masteryOf(it)] += 1;
    counts.total += 1;
  }
  return counts;
}

export function countDue(store, nowDate) {
  const today = toDateString(nowDate);
  return Object.values(store.items).filter((it) => it && !it.retired && String(it.due) <= today).length;
}

export function listDue(store, nowDate) {
  const today = toDateString(nowDate);
  return Object.entries(store.items)
    .filter(([, it]) => it && !it.retired && String(it.due) <= today)
    .map(([key, it]) => ({ key, ...it }))
    .sort((a, b) => String(a.due).localeCompare(String(b.due)) || String(a.itemId).localeCompare(String(b.itemId)));
}

export function createReviewApi(storage, clock = () => new Date()) {
  const getItem = (key) => {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  };
  const setItem = (key, value) => {
    try {
      storage.setItem(key, value);
    } catch {
      /* quota / private mode */
    }
  };

  const read = () => loadStore(() => getItem(REVIEW_STORAGE_KEY));
  const write = (store) => saveStore((raw) => setItem(REVIEW_STORAGE_KEY, raw), store);

  return {
    STORAGE_KEY: REVIEW_STORAGE_KEY,
    INTERVALS_DAYS: REVIEW_INTERVALS_DAYS,
    recordMistake(entry) {
      const store = read();
      const row = recordMistakeInStore(store, entry, clock());
      write(store);
      return row;
    },
    recordCorrect({ panel, itemId }) {
      const store = read();
      const row = recordCorrectInStore(store, { panel, itemId }, clock());
      write(store);
      return row;
    },
    recordSeen(entry) {
      const store = read();
      const row = recordSeenInStore(store, entry, clock());
      write(store);
      return row;
    },
    markDueNow(itemId) {
      const store = read();
      const n = markDueNowInStore(store, itemId, clock());
      if (n) write(store);
      return n;
    },
    mastery(itemId) {
      return masteryMap(read())[String(itemId)] || "new";
    },
    masteryMap() {
      return masteryMap(read());
    },
    summary() {
      return summarizeMastery(read());
    },
    countDue() {
      return countDue(read(), clock());
    },
    listDue() {
      return listDue(read(), clock());
    },
    _readStore: read,
  };
}