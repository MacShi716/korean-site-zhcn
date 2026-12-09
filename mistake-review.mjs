/**
 * Spaced-repetition mistake review store (local only).
 * Intervals: 1 → 3 → 7 → 14 days; wrong resets to 1 day; final success retires the item.
 */

export const REVIEW_STORAGE_KEY = "korean_site_review_v1";
export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14];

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
  const step = 0;
  const due = addDays(today, REVIEW_INTERVALS_DAYS[step]);
  const row = {
    panel: norm.panel,
    itemId: norm.itemId,
    prompt: norm.prompt,
    answer: norm.answer,
    step,
    due,
    retired: false,
  };
  store.items[key] = row;
  return row;
}

/**
 * @returns {{ retired: true } | ReviewItem | null}
 */
export function recordCorrectInStore(store, { panel, itemId }, nowDate) {
  const key = itemKey(panel, itemId);
  const item = store.items[key];
  if (!item || item.retired) return null;
  const today = toDateString(nowDate);
  const nextStep = Number(item.step) + 1;
  if (nextStep >= REVIEW_INTERVALS_DAYS.length) {
    delete store.items[key];
    return { retired: true };
  }
  item.step = nextStep;
  item.due = addDays(today, REVIEW_INTERVALS_DAYS[nextStep]);
  return item;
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
    countDue() {
      return countDue(read(), clock());
    },
    listDue() {
      return listDue(read(), clock());
    },
    _readStore: read,
  };
}