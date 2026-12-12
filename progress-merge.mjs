/**
 * 进度 JSON 导入：默认「智能合并」，不丢本机已有记录；可选「完全覆盖」。
 * 只处理浏览器本地数据，不上传。
 */

function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
function arr(v) { return Array.isArray(v) ? v : []; }
function later(a, b) { return String(a || "") >= String(b || "") ? a : b; }

function mergeCountMap(a, b) {
  const out = { ...obj(a) };
  for (const [k, v] of Object.entries(obj(b))) out[k] = Math.max(Number(out[k]) || 0, Number(v) || 0);
  return out;
}

function mergeMistakeRow(a, b) {
  if (!a) return { ...b };
  if (!b) return { ...a };
  const newer = String(b.lastAt || "") > String(a.lastAt || "") ? b : a;
  return {
    ...a,
    ...newer,
    count: Math.max(Number(a.count) || 0, Number(b.count) || 0),
    stages: mergeCountMap(a.stages, b.stages),
    parts: mergeCountMap(a.parts, b.parts),
    lastAt: later(a.lastAt, b.lastAt),
  };
}

function unionById(a, b, keyOf) {
  const out = [];
  const index = new Map();
  for (const row of arr(a).concat(arr(b))) {
    if (!row || typeof row !== "object") continue;
    const key = keyOf(row);
    if (!key) { out.push(row); continue; }
    if (index.has(key)) continue;
    index.set(key, out.length);
    out.push(row);
  }
  return out;
}

/**
 * @returns {{ state: object, added: number, kept: number }}
 *  added = records that came only from the file; kept = records already on this device.
 */
export function mergeLearningState(current, incoming) {
  const cur = obj(current);
  const inc = obj(incoming);
  const out = { ...inc, ...cur };
  let added = 0;
  let kept = 0;

  const mistakes = { ...obj(cur.mistakes) };
  kept += Object.keys(mistakes).length;
  for (const [id, row] of Object.entries(obj(inc.mistakes))) {
    if (!mistakes[id]) added += 1;
    mistakes[id] = mergeMistakeRow(mistakes[id], row);
  }
  out.mistakes = mistakes;

  const queue = new Map();
  for (const row of arr(cur.reviewQueue)) if (row && row.id) { queue.set(row.id, row); kept += 1; }
  for (const row of arr(inc.reviewQueue)) {
    if (!row || !row.id) continue;
    const prev = queue.get(row.id);
    if (!prev) { queue.set(row.id, row); added += 1; }
    else if (String(row.due || "") < String(prev.due || "")) queue.set(row.id, { ...prev, due: row.due });
  }
  out.reviewQueue = [...queue.values()];

  const curPractice = obj(cur.practice);
  const incPractice = obj(inc.practice);
  const toSeenMap = (s) => Array.isArray(s) ? Object.fromEntries(s.map((id) => [id, true])) : obj(s);
  const seen = { ...toSeenMap(curPractice.seen) };
  kept += Object.keys(seen).length;
  for (const [id, v] of Object.entries(toSeenMap(incPractice.seen))) {
    if (!v) continue;
    if (!seen[id]) added += 1;
    seen[id] = seen[id] || v;
  }
  out.practice = { ...incPractice, ...curPractice, seen, lastScore: curPractice.lastScore != null ? curPractice.lastScore : (incPractice.lastScore ?? null) };

  const grammar = {};
  for (const gid of new Set([...Object.keys(obj(cur.grammarExamples)), ...Object.keys(obj(inc.grammarExamples))])) {
    const before = arr(obj(cur.grammarExamples)[gid]);
    const merged = unionById(before, obj(inc.grammarExamples)[gid], (r) => r.text);
    kept += before.length;
    added += merged.length - before.length;
    grammar[gid] = merged;
  }
  out.grammarExamples = grammar;

  for (const field of ["composedSentences", "translateFavorites", "aiFavorites"]) {
    const before = arr(cur[field]);
    const merged = unionById(before, inc[field], (r) => r.id || r.text || r.original || r.content);
    kept += before.length;
    added += merged.length - before.length;
    out[field] = merged;
  }

  out.itemRepeats = { ...obj(inc.itemRepeats), ...obj(cur.itemRepeats) };
  out.dictationIndex = Math.max(Number(cur.dictationIndex) || 0, Number(inc.dictationIndex) || 0);
  if (cur.auth) out.auth = cur.auth;
  return { state: out, added, kept };
}

/** korean_site_review_v1 stores: per item keep the higher step; same step → later lastSeen / due. */
export function mergeReviewStores(current, incoming) {
  const a = obj(obj(current).items);
  const b = obj(obj(incoming).items);
  const items = { ...a };
  let added = 0;
  for (const [key, row] of Object.entries(b)) {
    if (!row || typeof row !== "object") continue;
    const prev = items[key];
    if (!prev) { items[key] = row; added += 1; continue; }
    const ps = Number(prev.step) || 0;
    const rs = Number(row.step) || 0;
    if (rs > ps || (rs === ps && String(row.lastSeen || row.due || "") > String(prev.lastSeen || prev.due || ""))) items[key] = { ...prev, ...row };
  }
  return { store: { v: 1, items }, added, kept: Object.keys(a).length };
}

/** koreanSite_daily_goal_v1: union of days, per day the higher counts; goal setting stays local. */
export function mergeDailyGoalStores(current, incoming) {
  const a = obj(current);
  const b = obj(incoming);
  const days = { ...obj(a.days) };
  let added = 0;
  for (const [day, row] of Object.entries(obj(b.days))) {
    const prev = days[day];
    if (!prev) { days[day] = { ...row }; added += 1; continue; }
    days[day] = {
      questions: Math.max(Number(prev.questions) || 0, Number(row.questions) || 0),
      minutes: Math.max(Number(prev.minutes) || 0, Number(row.minutes) || 0),
      completed: !!(prev.completed || row.completed),
    };
  }
  return {
    store: {
      version: 1,
      goal: a.goal || b.goal || { kind: "questions", target: 10 },
      days,
      longestStreak: Math.max(Number(a.longestStreak) || 0, Number(b.longestStreak) || 0),
    },
    added,
  };
}

/** Grammar exercise answers { pointId: { exId: {ok, at} } }: keep a correct answer over a wrong one. */
export function mergeGrammarProgress(current, incoming) {
  const out = {};
  for (const pid of new Set([...Object.keys(obj(current)), ...Object.keys(obj(incoming))])) {
    const a = obj(obj(current)[pid]);
    const b = obj(obj(incoming)[pid]);
    const row = { ...b, ...a };
    for (const [ex, v] of Object.entries(b)) if (v && v.ok && !(a[ex] && a[ex].ok)) row[ex] = v;
    out[pid] = row;
  }
  return out;
}

export function mergePlacement(current, incoming) {
  if (!incoming || !incoming.level) return current || null;
  if (!current || !current.level) return incoming;
  return String(incoming.at || "") > String(current.at || "") ? incoming : current;
}
