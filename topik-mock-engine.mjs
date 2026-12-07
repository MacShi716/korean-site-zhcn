import {
  EXAM_SPECS,
  gradeMcQuestions,
  officialQuestionCounts,
  sectionScoreFromMc,
  totalScorePbt,
  estimateLevel,
  countTopikCharacters,
  writingRubric53,
  writingRubric54,
} from "./topik-mock-scoring.mjs";

const HISTORY_KEY = "koreanSite_topikMockHistory_v1";

/** @typedef {import('./topik-mock-scoring.mjs').TopikExam} TopikExam */

let bankCache = null;

export async function loadTopikMockBank() {
  if (bankCache) return bankCache;
  const manifest = await fetch("data/topik-mock/manifest.json").then((r) => {
    if (!r.ok) throw new Error("manifest");
    return r.json();
  });
  const files = manifest.files || {};
  const entries = await Promise.all(
    Object.entries(files).map(async ([key, path]) => {
      const data = await fetch(path).then((r) => {
        if (!r.ok) throw new Error(path);
        return r.json();
      });
      return [key, data];
    }),
  );
  const parts = Object.fromEntries(entries);
  bankCache = { manifest, ...parts };
  return bankCache;
}

function shuffleStable(list, seed) {
  return list
    .map((item, i) => ({ item, h: hash(`${seed}:${i}:${item.id}`) }))
    .sort((a, b) => a.h.localeCompare(b.h))
    .map((x) => x.item);
}

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

/**
 * @param {TopikExam} exam
 * @param {'full'|'short'} mockKind
 * @param {'all'|'listening'|'reading'|'writing'} sectionFocus
 * @param {object} bank
 */
export function buildExamSession(exam, mockKind, sectionFocus, bank, seed = Date.now()) {
  const target = officialQuestionCounts(exam, mockKind, sectionFocus, "pbt");
  const spec = EXAM_SPECS[exam].pbt;

  const listenPool = bank[`${exam}-listening`]?.questions || [];
  const readPool = bank[`${exam}-reading`]?.questions || [];
  const writingPack = bank["topik2-writing"] || {};

  const wantL = target.listening;
  const wantR2 = target.reading;
  const wantW = target.writing;

  const listening = shuffleStable(listenPool, `${seed}:L`).slice(0, wantL);
  const reading = shuffleStable(readPool, `${seed}:R`).slice(0, wantR2);
  const writing = [];
  if (wantW > 0 && exam === "topik2") {
    const w51 = writingPack.q51?.[0];
    const w52 = writingPack.q52?.[0];
    const w53 = writingPack.q53?.[0];
    const w54 = writingPack.q54?.[0];
    if (w51) writing.push({ ...w51, writingType: "q51" });
    if (w52) writing.push({ ...w52, writingType: "q52" });
    if (w53) writing.push({ ...w53, writingType: "q53" });
    if (w54) writing.push({ ...w54, writingType: "q54" });
  }

  const shortened =
    (wantL > 0 && listening.length < wantL)
    || (wantR2 > 0 && reading.length < wantR2)
    || (wantW > 0 && writing.length < wantW);

  const flat = [];
  listening.forEach((q) => flat.push({ ...q, section: "listening" }));
  reading.forEach((q) => flat.push({ ...q, section: "reading" }));
  writing.forEach((q) => flat.push({ ...q, section: "writing" }));

  return {
    id: `tm-${seed}`,
    exam,
    delivery: "pbt",
    mockKind,
    sectionFocus,
    shortened,
    officialTarget: target,
    minutes: target.minutes,
  /** flat item list */
    items: flat,
    sections: {
      listening: { questions: listening, wanted: wantL },
      reading: { questions: reading, wanted: wantR2 },
      writing: { questions: writing, wanted: wantW },
    },
    maxTotal: spec.maxTotal,
  };
}

export function gradeSession(session, answers, writingTexts, writingSelfScores) {
  const bySection = { listening: [], reading: [], writing: [] };
  session.items.forEach((item, index) => {
    bySection[item.section].push({ item, index });
  });

  const mcAnswers = {};
  [...bySection.listening, ...bySection.reading].forEach(({ item, index }) => {
    mcAnswers[index] = answers[String(index)] ?? answers[index];
  });

  const listeningQs = bySection.listening.map((x) => x.item);
  const readingQs = bySection.reading.map((x) => x.item);
  const lGrade = gradeMcQuestions(listeningQs, Object.fromEntries(
    bySection.listening.map(({ index }, i) => [i, mcAnswers[index]]),
  ));
  const rGrade = gradeMcQuestions(readingQs, Object.fromEntries(
    bySection.reading.map(({ index }, i) => [i, mcAnswers[index]]),
  ));

  const listeningScore = sectionScoreFromMc(lGrade.correct, listeningQs.length);
  const readingScore = sectionScoreFromMc(rGrade.correct, readingQs.length);

  let writingScore = 0;
  const writingDetail = bySection.writing.map(({ item, index }) => {
    const text = writingTexts[String(index)] ?? writingTexts[index] ?? "";
    const self = Number(writingSelfScores?.[String(index)] ?? writingSelfScores?.[index]) || 0;
    const maxPts = item.writingType === "q51" || item.writingType === "q52"
      ? 10
      : item.writingType === "q53"
        ? 30
        : 50;
    const chars = countTopikCharacters(text);
    const rubric = item.writingType === "q53"
      ? writingRubric53()
      : item.writingType === "q54"
        ? writingRubric54()
        : null;
    const applied = Math.min(maxPts, Math.max(0, self));
    writingScore += applied;
    return { index, item, text, chars, selfScore: applied, maxPts, rubric };
  });
  if (writingDetail.length) {
    writingScore = Math.round(writingScore * 10) / 10;
  }

  const sectionScores = {
    listening: listeningScore,
    reading: readingScore,
    writing: session.exam === "topik2" ? writingScore : 0,
  };
  const total = totalScorePbt(session.exam, sectionScores, "pbt");
  const level = estimateLevel(session.exam, total, "pbt");

  const reviewMc = [
    ...lGrade.details.map((d, i) => ({
      ...d,
      index: bySection.listening[i]?.index ?? i,
      item: bySection.listening[i]?.item ?? listeningQs[i],
    })),
    ...rGrade.details.map((d, i) => ({
      ...d,
      index: bySection.reading[i]?.index ?? i,
      item: bySection.reading[i]?.item ?? readingQs[i],
    })),
  ];

  return {
    sectionScores,
    total,
    level,
    listeningGrade: lGrade,
    readingGrade: rGrade,
    reviewMc,
    writingDetail,
  };
}

export function readHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function appendHistory(entry) {
  const list = readHistory();
  list.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
}