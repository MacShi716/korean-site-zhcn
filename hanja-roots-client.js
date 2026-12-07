/**
 * Browser helpers for hanja root browse + practice.
 * Practice: data/hanja-roots/hanja-roots-practice.json
 * Browse: index + browse-shards/*.json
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

  function preparePracticeCache(pack) {
    if (!pack || pack._practiceCacheReady) return pack;
    const list = practiceRoots(pack.roots, pack.words);
    pack._practiceRoots = list;
    pack._practiceRootByChar = {};
    list.forEach((r) => { pack._practiceRootByChar[r.char] = r; });
    pack._practiceRootChars = list.map((r) => r.char);
    pack._practiceDistractorWords = [];
    list.forEach((r) => {
      r.wordIds.forEach((id) => {
        const w = pack.words[id];
        if (w) pack._practiceDistractorWords.push({ rootChar: r.char, word: w });
      });
    });
    pack._practiceCacheReady = true;
    return pack;
  }

  function cachedPracticeRoots(pack) {
    return preparePracticeCache(pack)._practiceRoots;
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

  function buildSessionTokens(pack) {
    preparePracticeCache(pack);
    const tokens = [];
    pack._practiceRoots.forEach((root) => {
      root.wordIds.forEach((wordId) => tokens.push(root.char + "|" + wordId));
    });
    return tokens;
  }

  function buildPickRootQuestion(pack, token) {
    preparePracticeCache(pack);
    const parsed = parseHanjaToken(token);
    const word = pack.words[parsed.wordId];
    const distractors = stablePick(pack._practiceRootChars, "hr:" + token, 3, (c) => c === parsed.char);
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
    preparePracticeCache(pack);
    const parsed = parseHanjaToken(token);
    const root = pack._practiceRootByChar[parsed.char];
    const word = pack.words[parsed.wordId];
    const pool = pack._practiceDistractorWords
      .filter((row) => row.rootChar !== parsed.char)
      .map((row) => row.word);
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
    return null;
  }

  function findMistake(mistakeId) {
    if (typeof mistakeId !== "string" || mistakeId.indexOf("hanjaroot:") !== 0) return null;
    if (mistakeId.indexOf("hanjaroot:root:") === 0) return { mode: "hanja-pick-root", token: mistakeId.slice("hanjaroot:root:".length) };
    if (mistakeId.indexOf("hanjaroot:word:") === 0) return { mode: "hanja-pick-word", token: mistakeId.slice("hanjaroot:word:".length) };
    return null;
  }

  function shouldApplyHanjaPaint(paintId, latestPaintId) {
    return paintId === latestPaintId;
  }

  function shardFetchPlan(slice, cache) {
    const shardIds = [];
    (slice || []).forEach((row) => {
      if (row && row.shard && shardIds.indexOf(row.shard) < 0) shardIds.push(row.shard);
    });
    const uncachedIds = shardIds.filter((id) => !(cache && cache[id]));
    return { shardIds: shardIds, uncachedIds: uncachedIds, allCached: uncachedIds.length === 0 };
  }

  function shardsByIdFromResults(shardIds, results, cache) {
    const map = {};
    (shardIds || []).forEach((id, i) => {
      const row = results && results[i];
      if (row && row.roots && row.words) map[id] = row;
      else if (cache && cache[id]) map[id] = cache[id];
    });
    return map;
  }

  function failedShardsForSlice(slice, shardsById) {
    const failed = [];
    (slice || []).forEach((row) => {
      if (!row || !row.shard) return;
      const shard = shardsById && shardsById[row.shard];
      if (!shard || !Array.isArray(shard.roots) || !shard.words) {
        if (failed.indexOf(row.shard) < 0) failed.push(row.shard);
        return;
      }
      const root = shard.roots.find((r) => r.char === row.char);
      if (!root) {
        if (failed.indexOf(row.shard) < 0) failed.push(row.shard);
        return;
      }
      if ((root.wordIds || []).length > 0 && resolveRootWords(root, shard.words).length === 0) {
        if (failed.indexOf(row.shard) < 0) failed.push(row.shard);
      }
    });
    return failed;
  }

  function rootDetailFromShards(indexRow, shardsById) {
    const shard = shardsById && shardsById[indexRow.shard];
    if (!shard) return { root: indexRow, words: [], ok: false };
    const root = shard.roots.find((r) => r.char === indexRow.char);
    if (!root) return { root: indexRow, words: [], ok: false };
    const words = resolveRootWords(root, shard.words);
    return { root: root, words: words, ok: words.length > 0 || root.wordIds.length === 0 };
  }

  global.__hanjaRoots = {
    practiceRoots,
    preparePracticeCache,
    cachedPracticeRoots,
    resolveRootWords,
    buildSessionTokens,
    buildPickRootQuestion,
    buildPickWordQuestion,
    reviewItemFromMistake,
    findMistake,
    parseHanjaToken,
    cjkChars,
    shouldApplyHanjaPaint,
    shardFetchPlan,
    shardsByIdFromResults,
    failedShardsForSlice,
    rootDetailFromShards,
  };

  try {
    global.dispatchEvent(new Event("hanja-roots-ready"));
  } catch {
    /* non-browser */
  }
})(typeof window !== "undefined" ? window : globalThis);