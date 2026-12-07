/** Browse search ranking (browser-safe, no Node imports). */
const CJK = /\p{Script=Han}/u;

function cjkChars(hanja) {
  if (!hanja) return [];
  return [...String(hanja)].filter((ch) => CJK.test(ch));
}

export function charEquivSet(ch, variantPack) {
  const set = new Set([ch]);
  if (!variantPack) return set;
  (variantPack.simpToTrad[ch] || []).forEach((t) => set.add(t));
  (variantPack.tradToSimp[ch] || []).forEach((s) => set.add(s));
  return set;
}

export function charsEquivalent(a, b, variantPack) {
  if (!a || !b) return false;
  if (a === b) return true;
  return charEquivSet(a, variantPack).has(b) || charEquivSet(b, variantPack).has(a);
}

function isHangulSyllables(text) {
  return /^[\uAC00-\uD7A3]+$/.test(text);
}

function hangulSyllableCount(text) {
  if (!text) return 0;
  return [...String(text)].filter((ch) => /[\uAC00-\uD7A3]/.test(ch)).length;
}

function isBrowseWordQuery(q) {
  const trimmed = q.trim();
  if (trimmed.length < 2) return false;
  if (isHangulSyllables(trimmed)) return true;
  const cjk = cjkChars(trimmed);
  return cjk.length >= 2 && cjk.join("") === trimmed;
}

function indexOfRootInHanjaWord(rootChar, hanjaWord, variantPack) {
  const chars = cjkChars(hanjaWord);
  for (let i = 0; i < chars.length; i += 1) {
    if (charsEquivalent(chars[i], rootChar, variantPack)) return i;
  }
  return -1;
}

function hanjaFormsEquivalent(a, b, variantPack) {
  const ac = cjkChars(a);
  const bc = cjkChars(b);
  if (!ac.length || ac.length !== bc.length) return false;
  for (let i = 0; i < ac.length; i += 1) {
    if (!charsEquivalent(ac[i], bc[i], variantPack)) return false;
  }
  return true;
}

export function wordCharRankForRow(row, query, variantPack) {
  if (!isBrowseWordQuery(query)) return null;
  const q = query.trim();
  const qLower = q.toLowerCase();
  const tokens = (row.searchKey || "").split(" ");
  for (let i = 0; i < tokens.length; i += 1) {
    if (!isHangulSyllables(q) && hanjaFormsEquivalent(tokens[i], q, variantPack)) {
      const idx = indexOfRootInHanjaWord(row.char, tokens[i], variantPack);
      if (idx >= 0) return idx;
    }
    const hanjaTok = tokens[i + 1];
    const looksHanja = hanjaTok && cjkChars(hanjaTok).join("") === hanjaTok;
    if (tokens[i] === qLower && looksHanja) {
      const need = isHangulSyllables(q) ? hangulSyllableCount(q) : cjkChars(q).length;
      if (cjkChars(hanjaTok).length === need) {
        const idx = indexOfRootInHanjaWord(row.char, hanjaTok, variantPack);
        if (idx >= 0) return idx;
      }
    }
    if ((tokens[i] === qLower || tokens[i] === q) && i >= 2) {
      const maybeHanja = tokens[i - 1];
      const maybeKo = tokens[i - 2];
      if (maybeHanja && cjkChars(maybeHanja).join("") === maybeHanja && maybeKo && maybeKo !== row.char) {
        const idx = indexOfRootInHanjaWord(row.char, maybeHanja, variantPack);
        if (idx >= 0) return idx;
      }
    }
  }
  return null;
}

export function browseRowMatches(row, query, variantPack) {
  const q = query.trim();
  if (!q) return true;
  const qLower = q.toLowerCase();
  if (row.searchKey && row.searchKey.indexOf(qLower) >= 0) return true;
  if (row.readingKo && row.readingKo === q) return true;
  const qCjk = cjkChars(q);
  if (qCjk.length === 1 && charsEquivalent(qCjk[0], row.char, variantPack)) return true;
  return false;
}

export function browseRowSortKey(row, query, variantPack) {
  const q = query.trim();
  if (!q) return [9, 0, row.readingKo || row.char];
  const qLower = q.toLowerCase();
  const qCjk = cjkChars(q);

  if (q === row.char || (qCjk.length === 1 && charsEquivalent(qCjk[0], row.char, variantPack))) {
    return [0, 0, ""];
  }
  if (row.readingKo && q === row.readingKo) return [1, -Number(row.wordCount || 0), ""];
  const wordRank = wordCharRankForRow(row, q, variantPack);
  if (wordRank !== null) return [2, wordRank, ""];

  if (row.zh && (row.zh.indexOf(q) >= 0 || row.zh.toLowerCase().indexOf(qLower) >= 0)) return [3, 0, ""];

  if (row.searchKey && row.searchKey.indexOf(qLower) >= 0) return [4, 0, ""];
  return [5, 0, ""];
}

export function compareBrowseSortKeys(a, b) {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  const ta = String(a[2] || "");
  const tb = String(b[2] || "");
  return ta.localeCompare(tb, "ko");
}

export function filterAndSortBrowseRows(rows, query, variantPack) {
  const q = (query || "").trim();
  if (!q) return rows || [];
  const matched = (rows || []).filter((row) => browseRowMatches(row, q, variantPack));
  return matched
    .map((row, idx) => ({ row, key: browseRowSortKey(row, q, variantPack), idx }))
    .sort((a, b) => {
      const c = compareBrowseSortKeys(a.key, b.key);
      if (c !== 0) return c;
      return a.idx - b.idx;
    })
    .map((x) => x.row);
}

export function wordMatchesQuery(word, query, variantPack) {
  if (!word || !query) return false;
  const q = query.trim();
  const qLower = q.toLowerCase();
  if (word.ko && (word.ko === q || word.ko.toLowerCase() === qLower)) return true;
  if (word.hanja && (word.hanja === q || hanjaFormsEquivalent(word.hanja, q, variantPack))) return true;
  if (word.zh && (word.zh === q || word.zh.toLowerCase() === qLower)) return true;
  return false;
}

export function sortWordsForBrowseSearch(words, query, variantPack) {
  const q = (query || "").trim();
  if (!q) return words || [];
  const list = [...(words || [])];
  list.sort((a, b) => {
    const am = wordMatchesQuery(a, q, variantPack) ? 0 : 1;
    const bm = wordMatchesQuery(b, q, variantPack) ? 0 : 1;
    if (am !== bm) return am - bm;
    return a.ko.localeCompare(b.ko, "ko");
  });
  return list;
}