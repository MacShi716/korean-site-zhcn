/**
 * 「今日学习」三步任务 + 10 题原创水平自测（只存本机）。
 * 题目全部为本站原创，没有使用 TOPIK 真题或其他网站的题。
 */

export const PLACEMENT_STORAGE_KEY = "koreanSite_placement_v1";
export const TODAY_STORAGE_KEY = "koreanSite_today_v1";
export const PLACEMENT_LEVELS = ["hangul", "topik1", "topik2"];

export const PLACEMENT_LABELS_ZH = {
  hangul: "零基础：先学字母和读音",
  topik1: "初级：TOPIK I（1–2 级）",
  topik2: "中高级：TOPIK II（3–6 级）",
};

/** section: hangul ×2, vocab ×3, topik1 ×3, topik2 ×2 */
export const PLACEMENT_QUESTIONS = [
  { id: "pl01", section: "hangul", promptZh: "「ㅁ」这个字母发什么音？", options: ["m", "n", "b", "r"], answer: 0 },
  { id: "pl02", section: "hangul", promptZh: "哪个字读作「na」？", options: ["다", "나", "라", "마"], answer: 1 },
  { id: "pl03", section: "vocab", promptZh: "「물」是什么意思？", options: ["火", "饭", "水", "门"], answer: 2 },
  { id: "pl04", section: "vocab", promptZh: "「谢谢」用韩语怎么说？", options: ["안녕하세요", "미안해요", "괜찮아요", "감사합니다"], answer: 3 },
  { id: "pl05", section: "vocab", promptZh: "「학교」是什么意思？", options: ["学校", "医院", "超市", "车站"], answer: 0 },
  { id: "pl06", section: "topik1", promptZh: "저___ 중국 사람이에요. 空里填什么？", options: ["을", "는", "에", "와"], answer: 1 },
  { id: "pl07", section: "topik1", promptZh: "어제 친구를 ___. 选出正确的过去式。", options: ["만나요", "만날 거예요", "만났어요", "만나세요"], answer: 2 },
  { id: "pl08", section: "topik1", promptZh: "배가 고파___ 밥을 먹었어요. 空里填什么？", options: ["지만", "고", "면", "서"], answer: 3 },
  { id: "pl09", section: "topik2", promptZh: "길이 막히는 ___ 지하철을 탔어요. 最自然的是？", options: ["바람에", "탓으로서", "덕분이라도", "대신에도"], answer: 0 },
  { id: "pl10", section: "topik2", promptZh: "「시험을 앞두고 있다」的意思最接近？", options: ["考试刚结束", "考试马上就要到了", "考试被取消了", "考试没考好"], answer: 1 },
];

export function scorePlacement(answers) {
  const picks = Array.isArray(answers) ? answers : [];
  const bySection = { hangul: { c: 0, t: 0 }, vocab: { c: 0, t: 0 }, topik1: { c: 0, t: 0 }, topik2: { c: 0, t: 0 } };
  let correct = 0;
  PLACEMENT_QUESTIONS.forEach((q, i) => {
    const sec = bySection[q.section];
    sec.t += 1;
    if (picks[i] === q.answer) {
      sec.c += 1;
      correct += 1;
    }
  });
  let level = "topik1";
  if (correct <= 3 || bySection.hangul.c < 2) level = "hangul";
  else if (correct >= 8 && bySection.topik2.c >= 1) level = "topik2";
  return { correct, total: PLACEMENT_QUESTIONS.length, bySection, level, labelZh: PLACEMENT_LABELS_ZH[level] };
}

/** Practice grade for the recommended level (KRDICT word bands). */
export function gradeForLevel(level) {
  return level === "topik2" ? "intermediate" : "beginner";
}

export function grammarBandForLevel(level) {
  return level === "topik2" ? "II" : "I";
}

function safeGet(storage, key) {
  try { return storage && storage.getItem(key); } catch { return null; }
}
function safeSet(storage, key, value) {
  try { storage && storage.setItem(key, value); } catch { /* private mode */ }
}

export function loadPlacement(storage) {
  try {
    const row = JSON.parse(safeGet(storage, PLACEMENT_STORAGE_KEY) || "null");
    return row && PLACEMENT_LEVELS.includes(row.level) ? row : null;
  } catch {
    return null;
  }
}

export function savePlacement(storage, result, now = new Date()) {
  const row = { level: result.level, correct: result.correct, total: result.total, at: now.toISOString() };
  safeSet(storage, PLACEMENT_STORAGE_KEY, JSON.stringify(row));
  return row;
}

export function loadTodayMarks(storage, dayKey) {
  try {
    const row = JSON.parse(safeGet(storage, TODAY_STORAGE_KEY) || "null");
    if (row && row.day === dayKey && row.done && typeof row.done === "object") return row;
  } catch { /* fallthrough */ }
  return { day: dayKey, done: {} };
}

export function markTodayStep(storage, dayKey, stepId) {
  const row = loadTodayMarks(storage, dayKey);
  row.done[stepId] = true;
  safeSet(storage, TODAY_STORAGE_KEY, JSON.stringify(row));
  return row;
}

function grammarPointDone(point, progress) {
  const rows = progress && progress[point.id];
  const exs = Array.isArray(point.exercises) ? point.exercises : [];
  if (!rows || !exs.length) return false;
  return exs.every((ex) => rows[ex.id] && rows[ex.id].ok);
}

/**
 * Build today's three steps from what is already on the device.
 * @param {object} input
 *  dueCount, level (placement level or null), vocabItems [{id, grade, headwordKo}], seenIds (Set|array),
 *  grammarPoints [{id, pattern, topikBand, exercises}], grammarProgress, readingItems [{id}], readingDoneIds,
 *  marks {done}, goal {current,target,ratio}, streak
 */
export function buildTodayPlan(input = {}) {
  const level = PLACEMENT_LEVELS.includes(input.level) ? input.level : "topik1";
  const tested = PLACEMENT_LEVELS.includes(input.level);
  const marks = (input.marks && input.marks.done) || {};
  const seen = new Set(input.seenIds || []);
  const dueCount = Math.max(0, Math.floor(Number(input.dueCount) || 0));
  const grade = gradeForLevel(level);
  const vocab = (input.vocabItems || []).filter((it) => it && it.grade === grade);
  const fresh = vocab.filter((it) => !seen.has(it.id) && !seen.has("choice:" + it.id));
  const newWords = (fresh.length ? fresh : vocab).slice(0, 5).map((it) => it.headwordKo || it.ko || it.id);

  const steps = [];
  steps.push({ id: "review", count: dueCount, done: !!marks.review || dueCount === 0, action: { type: "review" } });
  steps.push({ id: "words", grade, words: newWords, count: fresh.length, done: !!marks.words, action: { type: "words", grade } });

  let third;
  if (level === "hangul") {
    third = { id: "hangul", done: !!marks.hangul, action: { type: "hangul", tab: "rules" }, title: "字母与读音规则" };
  } else {
    const band = grammarBandForLevel(level);
    const points = (input.grammarPoints || []).filter((p) => p && p.topikBand === band);
    const next = points.find((p) => !grammarPointDone(p, input.grammarProgress));
    if (next) {
      third = { id: "grammar", done: !!marks.grammar, pointId: next.id, title: next.pattern, action: { type: "grammar", pointId: next.id } };
    } else {
      const doneIds = new Set(input.readingDoneIds || []);
      const reading = (input.readingItems || []).find((r) => r && !doneIds.has(r.id));
      third = { id: "reading", done: !!marks.reading, readingId: reading ? reading.id : null, title: "阅读一篇", action: { type: "reading" } };
    }
  }
  steps.push(third);
  const doneCount = steps.filter((s) => s.done).length;
  const goal = input.goal && typeof input.goal === "object" ? input.goal : { current: 0, target: 0, ratio: 0 };
  return {
    level,
    tested,
    levelLabelZh: PLACEMENT_LABELS_ZH[level],
    steps,
    doneCount,
    stepRatio: doneCount / steps.length,
    goal: { current: goal.current || 0, target: goal.target || 0, ratio: Math.max(0, Math.min(1, Number(goal.ratio) || 0)) },
    streak: Math.max(0, Math.floor(Number(input.streak) || 0)),
  };
}
