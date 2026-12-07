/**
 * Shared hanja root grouping logic for build script and tests.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");

const CJK = /\p{Script=Han}/u;
const HANGUL_SYLLABLE = /[\uAC00-\uD7A3]/;
const LEVEL_MAP = { 초급: "beginner", 중급: "intermediate", 고급: "advanced" };
const BAD_ZH = new Set(["(无对应词汇)", "(no equivalent expression)"]);

export function isCjkChar(ch) {
  return CJK.test(ch);
}

export function hangulSyllables(ko) {
  if (!ko) return [];
  return [...String(ko)].filter((ch) => HANGUL_SYLLABLE.test(ch));
}

export function cjkChars(hanja) {
  if (!hanja) return [];
  return [...String(hanja)].filter((ch) => isCjkChar(ch));
}

/** Align hanja characters to hangul syllables when counts match. */
export function syllableAtHanjaIndex(ko, hanja, charIndexAmongCjk) {
  const syllables = hangulSyllables(ko.replace(/^-+/, ""));
  const chars = cjkChars(hanja);
  if (!chars.length || charIndexAmongCjk < 0 || charIndexAmongCjk >= chars.length) return "";
  if (syllables.length === chars.length) return syllables[charIndexAmongCjk] || "";
  if (syllables.length === 1 && chars.length > 1) return syllables[0];
  return "";
}

export function normalizeZh(zh) {
  if (!zh || BAD_ZH.has(zh)) return "";
  return String(zh).trim();
}

export function dictLevelToGrade(level) {
  return LEVEL_MAP[level] || null;
}

export function parseSiteHanjaWords(indexHtml) {
  const words = [];
  const re = /\{id:'([^']+)'[^}]*ko:'([^']*)'[^}]*zh:'([^']*)'[^}]*hanja:'([^']*)'/g;
  let m;
  while ((m = re.exec(indexHtml)) !== null) {
    const hanja = m[4].trim();
    if (!hanja || !cjkChars(hanja).length) continue;
    const zh = normalizeZh(m[3]);
    if (!zh) continue;
    words.push({
      id: m[1],
      ko: m[2],
      hanja,
      zh,
      en: "",
      grade: null,
      source: "site-sample",
    });
  }
  return words;
}

export function loadDictWords(shardDir) {
  const out = [];
  const files = readdirSync(shardDir).filter((f) => f.endsWith(".json"));
  for (const file of files) {
    const rows = JSON.parse(readFileSync(join(shardDir, file), "utf8"));
    for (const row of rows) {
      if (row.unit !== "단어" && row.unit !== "구") continue;
      if (!row.hanja || !cjkChars(row.hanja).length) continue;
      if (!row.ko || /^-/.test(row.ko)) continue;
      const zh = normalizeZh(row.zh);
      if (!zh) continue;
      out.push({
        id: row.id,
        ko: row.ko,
        hanja: row.hanja,
        zh,
        en: row.en || "",
        grade: dictLevelToGrade(row.level),
        source: "krdict",
        dictLevel: row.level || "",
        pos: row.pos || "",
      });
    }
  }
  return out;
}

export function loadGradedVocabWords(jsonPath, dictById) {
  const pack = JSON.parse(readFileSync(jsonPath, "utf8"));
  const words = [];
  for (const item of pack.items || []) {
    const id = item.id;
    const dict = dictById.get(id);
    const hanja = dict && dict.hanja ? dict.hanja : "";
    if (!hanja || !cjkChars(hanja).length) continue;
    const zh = normalizeZh(item.glossZh || (dict && dict.zh));
    if (!zh) continue;
    words.push({
      id,
      ko: item.headwordKo,
      hanja,
      zh,
      en: item.glossEn || "",
      grade: item.grade || null,
      source: "krdict-graded-300",
    });
  }
  return words;
}

export function mergeWordRecords(lists) {
  const byId = new Map();
  for (const list of lists) {
    for (const w of list) {
      const prev = byId.get(w.id);
      if (!prev) {
        byId.set(w.id, { ...w });
        continue;
      }
      if (!prev.grade && w.grade) prev.grade = w.grade;
      if (!prev.zh && w.zh) prev.zh = w.zh;
      if (!prev.hanja && w.hanja) prev.hanja = w.hanja;
    }
  }
  return [...byId.values()];
}

export function parseUnihanDefinitions(text) {
  const map = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const [codePoint, field, raw] = parts;
    if (field !== "kDefinition") continue;
    const ch = String.fromCodePoint(parseInt(codePoint.replace("U+", ""), 16));
    const defs = raw.split(";").map((s) => s.trim()).filter(Boolean);
    if (!map.has(ch)) map.set(ch, defs);
  }
  return map;
}

function codePointToChar(cp) {
  const hex = String(cp || "").replace(/^U\+/i, "");
  if (!hex) return "";
  return String.fromCodePoint(parseInt(hex, 16));
}

function pushUnique(arr, ch) {
  if (ch && arr.indexOf(ch) < 0) arr.push(ch);
}

/** Parse Unihan kTraditionalVariant / kSimplifiedVariant lines. */
export function parseUnihanVariants(text) {
  const simpToTrad = {};
  const tradToSimp = {};
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const [, field, raw] = parts;
    if (field !== "kTraditionalVariant" && field !== "kSimplifiedVariant") continue;
    const left = codePointToChar(parts[0]);
    if (!left) continue;
    const targets = raw.split(/\s+/).map(codePointToChar).filter(Boolean);
    for (const right of targets) {
      if (field === "kTraditionalVariant") {
        if (!simpToTrad[left]) simpToTrad[left] = [];
        pushUnique(simpToTrad[left], right);
        if (!tradToSimp[right]) tradToSimp[right] = [];
        pushUnique(tradToSimp[right], left);
      } else {
        if (!tradToSimp[left]) tradToSimp[left] = [];
        pushUnique(tradToSimp[left], right);
        if (!simpToTrad[right]) simpToTrad[right] = [];
        pushUnique(simpToTrad[right], left);
      }
    }
  }
  return { simpToTrad, tradToSimp };
}

export function buildVariantPackForChars(rootChars, variantLinesText) {
  const parsed = parseUnihanVariants(variantLinesText);
  const keep = new Set(rootChars);
  for (const ch of rootChars) {
    (parsed.simpToTrad[ch] || []).forEach((t) => keep.add(t));
    (parsed.tradToSimp[ch] || []).forEach((s) => keep.add(s));
  }
  const simpToTrad = {};
  const tradToSimp = {};
  for (const ch of keep) {
    const trad = (parsed.simpToTrad[ch] || []).filter((t) => keep.has(t));
    const simp = (parsed.tradToSimp[ch] || []).filter((s) => keep.has(s));
    if (trad.length) simpToTrad[ch] = trad;
    if (simp.length) tradToSimp[ch] = simp;
  }
  return {
    schemaVersion: "1.0",
    attribution:
      "Unicode Character Database, Unihan kTraditionalVariant and kSimplifiedVariant (https://www.unicode.org/Public/UCD/latest/ucd/Unihan/)",
    simpToTrad,
    tradToSimp,
  };
}

export {
  browseRowMatches,
  browseRowSortKey,
  charEquivSet,
  charsEquivalent,
  compareBrowseSortKeys,
  filterAndSortBrowseRows,
  sortWordsForBrowseSearch,
  wordCharRankForRow,
  wordMatchesQuery,
} from "../hanja-roots-browse-search.mjs";

export function pickUnihanZh(defs) {
  if (!defs || !defs.length) return { zh: "", glossEn: "" };
  return { zh: "", glossEn: defs[0] };
}

export function dictZhForChar(char, words) {
  const hits = words.filter((w) => {
    const chars = cjkChars(w.hanja);
    return chars.length === 1 && chars[0] === char && hangulSyllables(w.ko).length <= 2;
  });
  hits.sort((a, b) => {
    const order = { beginner: 0, intermediate: 1, advanced: 2 };
    return (order[a.grade] ?? 9) - (order[b.grade] ?? 9) || a.ko.length - b.ko.length;
  });
  for (const h of hits) {
    const zh = normalizeZh(h.zh);
    if (zh) return zh.split(/[，,；;]/)[0].trim();
  }
  return "";
}

export function buildHanjaRoots(words, unihanDefs) {
  const rootWords = new Map();
  for (const w of words) {
    const chars = cjkChars(w.hanja);
    chars.forEach((ch, idx) => {
      if (!rootWords.has(ch)) rootWords.set(ch, []);
      const readingKo = syllableAtHanjaIndex(w.ko, w.hanja, idx);
      rootWords.get(ch).push({ word: w, readingKo, hanjaIndex: idx });
    });
  }

  const roots = [];
  for (const [char, members] of rootWords.entries()) {
    const byWord = new Map();
    for (const m of members) {
      if (!byWord.has(m.word.id)) byWord.set(m.word.id, m);
    }
    const unique = [...byWord.values()];
    if (unique.length < 2) continue;

    const readingCounts = new Map();
    for (const m of unique) {
      if (!m.readingKo) continue;
      readingCounts.set(m.readingKo, (readingCounts.get(m.readingKo) || 0) + 1);
    }
    let readingKo = "";
    let best = 0;
    for (const [r, n] of readingCounts.entries()) {
      if (n > best) {
        best = n;
        readingKo = r;
      }
    }
    if (!readingKo) {
      const single = unique.find((m) => m.word.ko === char || cjkChars(m.word.hanja).join("") === char);
      if (single) readingKo = hangulSyllables(single.word.ko)[0] || "";
    }

    const uni = pickUnihanZh(unihanDefs.get(char));
    const dictZh = dictZhForChar(char, words);
    roots.push({
      char,
      readingKo,
      zh: dictZh,
      zhGlossEn: uni.glossEn,
      zhSource: dictZh ? "krdict (CC BY-SA 2.0 KR)" : null,
      unihanGlossEn: uni.glossEn || null,
      wordIds: unique
        .map((m) => m.word.id)
        .sort(),
    });
  }

  roots.sort((a, b) => {
    if (a.readingKo && b.readingKo) {
      const c = a.readingKo.localeCompare(b.readingKo, "ko");
      if (c !== 0) return c;
    }
    return a.char.localeCompare(b.char, "zh-Hans");
  });

  return roots;
}

export function wordsToMap(words) {
  const map = {};
  for (const w of words) map[w.id] = w;
  return map;
}

export function resolveRootWords(root, wordMap) {
  return (root.wordIds || [])
    .map((id) => wordMap[id])
    .filter(Boolean)
    .sort((a, b) => a.ko.localeCompare(b.ko, "ko"));
}

export function filterPracticeWords(words) {
  return words.filter((w) => w.grade === "beginner" || w.grade === "intermediate" || w.source === "site-sample");
}

export function practiceRoots(roots, wordMap) {
  const pool = new Set(filterPracticeWords(Object.values(wordMap)).map((w) => w.id));
  return roots
    .map((root) => {
      const wordIds = (root.wordIds || []).filter((id) => pool.has(id));
      return { ...root, wordIds };
    })
    .filter((root) => root.wordIds.length >= 2);
}

export function stablePick(list, seed, count, skipFn) {
  const ranked = list
    .filter((x) => !skipFn(x))
    .map((x, i) => ({ x, score: createHash("sha256").update(seed + String(i) + JSON.stringify(x)).digest("hex") }))
    .sort((a, b) => a.score.localeCompare(b.score));
  return ranked.slice(0, count).map((r) => r.x);
}

export function buildPracticeTokens(roots, wordMap, mode) {
  const list = practiceRoots(roots, wordMap);
  const tokens = [];
  if (mode === "hanja-pick-root") {
    for (const root of list) {
      for (const wordId of root.wordIds) {
        tokens.push(`${root.char}|${wordId}`);
      }
    }
    return tokens;
  }
  for (const root of list) {
    for (const wordId of root.wordIds) {
      tokens.push(`${root.char}|${wordId}`);
    }
  }
  return tokens;
}

function slimWord(w) {
  if (!w) return null;
  return {
    id: w.id,
    ko: w.ko,
    hanja: w.hanja,
    zh: w.zh,
    grade: w.grade || null,
    source: w.source || null,
  };
}

export function buildPracticePack(roots, wordMap, meta) {
  const practRoots = practiceRoots(roots, wordMap);
  const words = {};
  for (const root of practRoots) {
    for (const id of root.wordIds) {
      const slim = slimWord(wordMap[id]);
      if (slim) words[id] = slim;
    }
  }
  return {
    schemaVersion: "1.0",
    kind: "practice",
    id: meta.id + "-practice",
    generatedAt: meta.generatedAt,
    licenseId: "CC-BY-SA-2.0-KR",
    attributionFile: "ATTRIBUTION.json",
    counts: {
      roots: practRoots.length,
      words: Object.keys(words).length,
    },
    roots: practRoots,
    words,
  };
}

export function buildBrowseBundles(roots, wordMap, shardSize = 80) {
  const indexRoots = [];
  const shardPayloads = [];
  for (let offset = 0; offset < roots.length; offset += shardSize) {
    const chunk = roots.slice(offset, offset + shardSize);
    const shardId = String(shardPayloads.length).padStart(3, "0");
    const words = {};
    const shardRoots = [];
    for (const root of chunk) {
      const searchParts = [root.char, root.readingKo, root.zh];
      for (const id of root.wordIds) {
        const slim = slimWord(wordMap[id]);
        if (slim) {
          words[id] = slim;
          searchParts.push(slim.ko, slim.hanja, slim.zh);
        }
      }
      indexRoots.push({
        char: root.char,
        readingKo: root.readingKo,
        zh: root.zh,
        zhSource: root.zhSource,
        unihanGlossEn: root.unihanGlossEn,
        wordCount: root.wordIds.length,
        shard: shardId,
        searchKey: searchParts.filter(Boolean).join(" ").toLowerCase(),
      });
      shardRoots.push({
        char: root.char,
        readingKo: root.readingKo,
        zh: root.zh,
        zhSource: root.zhSource,
        unihanGlossEn: root.unihanGlossEn,
        wordIds: root.wordIds,
      });
    }
    shardPayloads.push({ id: shardId, roots: shardRoots, words });
  }
  return {
    indexPack: {
      schemaVersion: "1.0",
      kind: "browse-index",
      shardSize,
      shardCount: shardPayloads.length,
      roots: indexRoots,
    },
    shards: shardPayloads,
  };
}

export function buildHanjaManifest({ meta, counts, files }) {
  return {
    schemaVersion: "1.0",
    id: meta.id,
    generatedAt: meta.generatedAt,
    licenseId: "CC-BY-SA-2.0-KR",
    attributionFile: "ATTRIBUTION.json",
    counts,
    files,
  };
}

/** @deprecated legacy monolith helper for tests comparing full rebuild */
export function buildHanjaPack({ words, roots, meta }) {
  const wordMap = wordsToMap(words);
  return {
    schemaVersion: "1.0",
    id: meta.id,
    generatedAt: meta.generatedAt,
    licenseId: "CC-BY-SA-2.0-KR",
    attributionFile: "ATTRIBUTION.json",
    sources: meta.sources,
    counts: {
      words: words.length,
      roots: roots.length,
      rootsWithZh: roots.filter((r) => r.zh).length,
      rootsWithUnihanEn: roots.filter((r) => r.unihanGlossEn).length,
      practiceRoots: practiceRoots(roots, wordMap).length,
    },
    words: wordMap,
    roots,
  };
}

export function defaultPaths() {
  return {
    repo: REPO,
    shards: join(REPO, "dict", "shards"),
    graded: join(REPO, "data", "krdict-graded-300", "graded-vocab-300.json"),
    indexHtml: join(REPO, "index.html"),
    unihan: join(REPO, "data", "hanja-roots", "unihan-kDefinition.txt"),
    outDir: join(REPO, "data", "hanja-roots"),
  };
}

export function collectAllWords(paths = defaultPaths()) {
  const dictWords = loadDictWords(paths.shards);
  const dictById = new Map(dictWords.map((w) => [w.id, w]));
  const graded = loadGradedVocabWords(paths.graded, dictById);
  const site = parseSiteHanjaWords(readFileSync(paths.indexHtml, "utf8"));
  return mergeWordRecords([dictWords, graded, site]);
}