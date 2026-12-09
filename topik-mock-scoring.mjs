/**
 * TOPIK PBT score conversion and level estimation (NIIED rules, reference 2025-09-24).
 * IBT and future exam revisions: optional metadata on sessions; not converted here.
 */

/** @typedef {'topik1' | 'topik2'} TopikExam */
/** @typedef {'pbt' | 'ibt'} ExamDelivery */
/** @typedef {'listening' | 'reading' | 'writing'} TopikSection */

export const EXAM_SPECS = {
  topik1: {
    pbt: {
      listeningCount: 30,
      readingCount: 40,
      writingCount: 0,
      minutes: 100,
      maxTotal: 200,
      sectionMax: 100,
      levelCutoffs: [
        { level: 2, minTotal: 140 },
        { level: 1, minTotal: 80 },
      ],
    },
  },
  topik2: {
    pbt: {
      listeningCount: 50,
      readingCount: 50,
      writingCount: 4,
      minutes: 180,
      maxTotal: 300,
      sectionMax: 100,
      levelCutoffs: [
        { level: 6, minTotal: 230 },
        { level: 5, minTotal: 190 },
        { level: 4, minTotal: 150 },
        { level: 3, minTotal: 120 },
      ],
      writingPoints: { q51: 10, q52: 10, q53: 30, q54: 50 },
    },
  },
};

/**
 * @param {number} correct
 * @param {number} total
 * @param {number} [sectionMax=100]
 */
export function sectionScoreFromMc(correct, total, sectionMax = 100) {
  if (total <= 0) return 0;
  const raw = (correct / total) * sectionMax;
  return Math.round(raw * 10) / 10;
}

/**
 * @param {TopikExam} exam
 * @param {number} totalScore
 * @param {ExamDelivery} [delivery='pbt']
 */
export function estimateLevel(exam, totalScore, delivery = "pbt") {
  const spec = EXAM_SPECS[exam]?.[delivery];
  if (!spec) return null;
  for (const row of spec.levelCutoffs) {
    if (totalScore >= row.minTotal) return row.level;
  }
  return 0;
}

/**
 * @param {TopikExam} exam
 * @param {{ listening: number, reading: number, writing?: number }} sectionScores
 * @param {ExamDelivery} [delivery='pbt']
 */
export function totalScorePbt(exam, sectionScores, delivery = "pbt") {
  const spec = EXAM_SPECS[exam]?.[delivery];
  if (!spec) return 0;
  const w = Number(sectionScores.writing) || 0;
  const sum = (Number(sectionScores.listening) || 0)
    + (Number(sectionScores.reading) || 0)
    + (exam === "topik2" ? w : 0);
  return Math.round(sum * 10) / 10;
}

/**
 * @param {object} q
 */
export function assertMcQuestionShape(q) {
  if (!q || typeof q !== "object") throw new Error("question missing");
  if (q.exampleSource !== "site") throw new Error(`question ${q.id}: exampleSource must be site`);
  if (!Array.isArray(q.choices) || q.choices.length !== 4) {
    throw new Error(`question ${q.id}: need 4 choices`);
  }
  const uniq = new Set(q.choices.map(String));
  if (uniq.size !== 4) throw new Error(`question ${q.id}: choices must be distinct`);
  const ci = q.correctIndex;
  if (!Number.isInteger(ci) || ci < 0 || ci > 3) {
    throw new Error(`question ${q.id}: correctIndex must be 0-3`);
  }
}

/**
 * @param {object[]} questions
 * @param {Record<string, number | string>} answers index -> choice index
 */
export function gradeMcQuestions(questions, answers) {
  let correct = 0;
  const details = questions.map((q, index) => {
    const picked = answers[String(index)] ?? answers[index];
    const pickedNum = picked === "" || picked == null ? -1 : Number(picked);
    const ok = pickedNum === q.correctIndex;
    if (ok) correct += 1;
    return {
      index,
      id: q.id,
      ok,
      pickedIndex: pickedNum,
      correctIndex: q.correctIndex,
    };
  });
  return { correct, total: questions.length, details };
}

/** Hangul / CJK / Latin counts as one TOPIK-style character each (incl. spaces). */
export function countTopikCharacters(text) {
  return [...String(text || "")].length;
}

export function writingRubric53() {
  return { content: 7, structure: 7, language: 16, total: 30 };
}

export function writingRubric54() {
  return { content: 12, structure: 12, language: 26, total: 50 };
}

/**
 * @param {TopikExam} exam
 * @param {'full' | 'short'} mockKind
 * @param {TopikSection | 'all'} sectionFocus
 * @param {ExamDelivery} [delivery='pbt']
 */
export function officialQuestionCounts(exam, mockKind, sectionFocus, delivery = "pbt") {
  const spec = EXAM_SPECS[exam][delivery];
  if (mockKind === "short") {
    if (sectionFocus === "listening") return { listening: 10, reading: 0, writing: 0, minutes: 15 };
    if (sectionFocus === "reading") return { listening: 0, reading: 10, writing: 0, minutes: 15 };
    if (sectionFocus === "writing") return { listening: 0, reading: 0, writing: 4, minutes: 50 };
    return { listening: 5, reading: 5, writing: 0, minutes: 15 };
  }
  if (sectionFocus === "listening") {
    return {
      listening: spec.listeningCount,
      reading: 0,
      writing: 0,
      minutes: exam === "topik1" ? 40 : 60,
    };
  }
  if (sectionFocus === "reading") {
    return {
      listening: 0,
      reading: spec.readingCount,
      writing: 0,
      minutes: exam === "topik1" ? 60 : 70,
    };
  }
  if (sectionFocus === "writing") {
    return { listening: 0, reading: 0, writing: spec.writingCount || 4, minutes: 50 };
  }
  return {
    listening: spec.listeningCount,
    reading: spec.readingCount,
    writing: spec.writingCount || 0,
    minutes: spec.minutes,
  };
}