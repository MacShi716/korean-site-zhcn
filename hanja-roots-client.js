/**
 * Browser helpers for hanja root browse + practice (pairs with data/hanja-roots/hanja-roots.json).
 */
(function (global) {
  const HANGUL = /[\uAC00-\uD7A3]/;
  const CJK = /\p{Script=Han}/u;

  function cjkChars(hanja) {
    if (!hanja) return [];
    return [...String(hanja)].filter((ch) => CJK.test(ch));
  }

  function hashHex(seed) {
    let h = 2166136261;
    const s = String(seed);
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  function stablePick(list, seed, count, skipFn) {
    return list
      .filter((x) => !skipFn(x))
      .map((x, i) => ({ x, score: hashHex(seed + ":" + i + ":" + JSON.stringify(x)) }))
      .sort((a, b) => a.score.localeCompare(b.score))
      .slice(0, count)
      .map((r) => r.x);
  }

  function wordsMapValues(words) {
    return Object.keys(words || {}).map((k) => words[k]);
  }

  function filterPracticeWords(words) {
    return wordsMapValues(words).filter((w) => w.grade === "beginner" || w.grade === "intermediate" || w.source === "site-sample");
  }

  function practiceRoots(roots, words) {
    const pool = new Set(filterPracticeWords(words).map((w) => w.id));
    return (roots || [])
      .map((root) => {
        const wordIds = (root.wordIds || []).filter((id) => pool.has(id));
        return { char: root.char, readingKo: root.readingKo, zh: root.zh, zhSource: root.zhSource, unihanGlossEn: root.unihanGlossEn, wordIds: wordIds };
      })
      .filter((root) => root.wordIds.length >= 2);
  }

  function resolveRootWords(root, words) {
    return (root.wordIds || []).map((id) => words[id]).filter(Boolean).sort((a, b) => a.ko.localeCompare(b.ko, "ko"));
  }

  function parseHanjaToken(token) {
    const text = String(token || "");
    const cut = text.indexOf("|");
    if (cut < 0) return { char: "", wordId: text };
    return { char: text.slice(0, cut), wordId: text.slice(cut + 1) };
  }

  function buildSessionTokens(pack, mode) {
    const roots = practiceRoots(pack.roots, pack.words);
    const tokens = [];
    roots.forEach((root) => {
      root.wordIds.forEach((wordId) => tokens.push(root.char + "|" + wordId));
    });
    return tokens;
  }

  function buildPickRootQuestion(pack, token) {
    const parsed = parseHanjaToken(token);
    const word = pack.words[parsed.wordId];
    const roots = practiceRoots(pack.roots, pack.words);
    const rootChars = roots.map((r) => r.char);
    const distractors = stablePick(rootChars, "hr:" + token, 3, (c) => c === parsed.char);
    return {
      mode: "hanja-pick-root",
      token: token,
      word: word,
      answerChar: parsed.char,
      options: [parsed.char].concat(distractors).sort((a, b) => a.localeCompare(b, "zh-Hans")),
      mistakeId: "hanjaroot:root:" + token,
    };
  }

  function buildPickWordQuestion(pack, token) {
    const parsed = parseHanjaToken(token);
    const root = practiceRoots(pack.roots, pack.words).find((r) => r.char === parsed.char);
    const word = pack.words[parsed.wordId];
    const pool = [];
    practiceRoots(pack.roots, pack.words).forEach((r) => {
      if (r.char === parsed.char) return;
      r.wordIds.forEach((id) => pool.push(pack.words[id]));
    });
    const distractors = stablePick(pool, "hw:" + token, 3, (w) => !w || w.id === parsed.wordId);
    const options = [word].concat(distractors.filter(Boolean)).sort((a, b) => a.ko.localeCompare(b.ko, "ko"));
    return {
      mode: "hanja-pick-word",
      token: token,
      root: root,
      word: word,
      answerWordId: parsed.wordId,
      options: options,
      mistakeId: "hanjaroot:word:" + token,
    };
  }

  function reviewItemFromMistake(pack, mistakeId) {
    if (typeof mistakeId !== "string" || mistakeId.indexOf("hanjaroot:") !== 0) return null;
    const rest = mistakeId.slice("hanjaroot:".length);
    if (rest.indexOf("root:") === 0) {
      const q = buildPickRootQuestion(pack, rest.slice(5));
      if (!q.word) return null;
      return {
        id: mistakeId,
        ko: q.word.ko,
        zh: q.word.zh,
        hanja: q.word.hanja,
        register: "daily",
        topic: "hanja",
        category: "expression",
        difficulty: 0,
        source: "hanja-root",
        sample: true,
      };
    }
    if (rest.indexOf("word:") === 0) {
      const q = buildPickWordQuestion(pack, rest.slice(5));
      if (!q.root || !q.word) return null;
      return {
        id: mistakeId,
        ko: q.root.char + (q.root.readingKo ? " " + q.root.readingKo : ""),
        zh: q.root.zh || "",
        hanja: q.root.char,
        register: "daily",
        topic: "hanja",
        category: "expression",
        difficulty: 0,
        source: "hanja-root",
        sample: true,
      };
    }
    return null;
  }

  function findMistake(mistakeId) {
  if (typeof mistakeId !== "string" || mistakeId.indexOf("hanjaroot:") !== 0) return null;
    if (mistakeId.indexOf("hanjaroot:root:") === 0) return { mode: "hanja-pick-root", token: mistakeId.slice("hanjaroot:root:".length) };
    if (mistakeId.indexOf("hanjaroot:word:") === 0) return { mode: "hanja-pick-word", token: mistakeId.slice("hanjaroot:word:".length) };
    return null;
  }

  global.__hanjaRoots = {
    practiceRoots,
    resolveRootWords,
    buildSessionTokens,
    buildPickRootQuestion,
    buildPickWordQuestion,
    reviewItemFromMistake,
    findMistake,
    parseHanjaToken,
    cjkChars,
  };
})(typeof window !== "undefined" ? window : globalThis);