/**
 * Hangul syllable composition via Unicode arithmetic (U+AC00 block).
 * Jamo display uses standard compatibility jamo characters.
 */

export const CHO_COUNT = 19;
export const JUNG_COUNT = 21;
export const JONG_COUNT = 28;

/** Initial consonants (초성) */
export const CHO_JAMO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

/** Medial vowels (중성) */
export const JUNG_JAMO = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";

/** Final consonants (종성); index 0 = none */
export const JONG_JAMO = [
  "",
  "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ",
  "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

const HANGUL_BASE = 0xac00;

/**
 * @param {number} cho 0–18
 * @param {number} jung 0–20
 * @param {number} [jong=0] 0–27
 * @returns {string} one composed syllable character
 */
export function composeSyllable(cho, jung, jong = 0) {
  if (cho < 0 || cho >= CHO_COUNT || jung < 0 || jung >= JUNG_COUNT || jong < 0 || jong >= JONG_COUNT) {
    throw new RangeError("invalid jamo index");
  }
  return String.fromCharCode(HANGUL_BASE + cho * 588 + jung * 28 + jong);
}

/**
 * @param {string} ch single Hangul syllable
 * @returns {{ cho: number, jung: number, jong: number } | null}
 */
export function decomposeSyllableChar(ch) {
  const code = String(ch || "").codePointAt(0);
  if (code == null || code < HANGUL_BASE || code > 0xd7a3) return null;
  const s = code - HANGUL_BASE;
  return {
    cho: Math.floor(s / 588),
    jung: Math.floor((s % 588) / 28),
    jong: s % 28,
  };
}

/**
 * @param {'cho'|'jung'|'jong'} kind
 * @param {number} index
 * @returns {string}
 */
export function jamoChar(kind, index) {
  if (kind === "cho") return CHO_JAMO.charAt(index);
  if (kind === "jung") return JUNG_JAMO.charAt(index);
  if (kind === "jong") return index === 0 ? "" : JONG_JAMO[index];
  throw new Error("bad jamo kind");
}

/** @returns {boolean} */
export function verifyAllCompositions() {
  for (let cho = 0; cho < CHO_COUNT; cho += 1) {
    for (let jung = 0; jung < JUNG_COUNT; jung += 1) {
      for (let jong = 0; jong < JONG_COUNT; jong += 1) {
        const ch = composeSyllable(cho, jung, jong);
        const d = decomposeSyllableChar(ch);
        if (!d || d.cho !== cho || d.jung !== jung || d.jong !== jong) return false;
      }
    }
  }
  return true;
}

/**
 * @param {unknown} data
 * @returns {data is { lessons: Array<{ cho: number, jung: number, jong?: number }> }}
 */
export function validateSyllableLessons(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.lessons)) return false;
  for (const row of data.lessons) {
    if (!row || typeof row !== "object") return false;
    if (typeof row.cho !== "number" || typeof row.jung !== "number") return false;
    const jong = row.jong == null ? 0 : row.jong;
    if (typeof jong !== "number") return false;
    try {
      composeSyllable(row.cho, row.jung, jong);
    } catch {
      return false;
    }
  }
  return true;
}