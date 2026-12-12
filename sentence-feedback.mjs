/**
 * 造句 / 听写即时纠错引擎（纯函数，无 DOM，便于单测）。
 * 状态：correct（完全正确）/ format（仅标点或空格差异）/ wrong（有错待改）/ empty（未作答）。
 */
export const SENTENCE_STATUS = Object.freeze({ CORRECT: "correct", FORMAT: "format", WRONG: "wrong", EMPTY: "empty" });

const PUNCT_RE = /[.,?!;:。，、？！；：…~·"'“”‘’()（）\[\]]/g;
const TRAIL_PUNCT_RE = /[\s.?!。？！…~]+$/;
// 常见助词，从长到短，便于判断「助词用错」
const PARTICLES = ["에서는", "에게서", "한테서", "으로는", "에서", "에게", "한테", "께서", "으로", "부터", "까지", "보다", "처럼", "하고", "이랑", "랑", "와", "과", "은", "는", "이", "가", "을", "를", "에", "도", "만", "로", "의"];

/** 去掉首尾空白、统一 Unicode、合并连续空格、去掉全角空格。 */
export function cleanSpaces(text) {
  return String(text == null ? "" : text).normalize("NFC").replace(/[\u3000\s]+/g, " ").trim();
}
/** 宽松标准化：容错句末标点与多余空白（句中标点仍保留比较）。 */
export function normalizeSentence(text) {
  return cleanSpaces(text).replace(TRAIL_PUNCT_RE, "").replace(/\s+([,?!.])/g, "$1").trim();
}
/** 只比字符：去掉全部标点与空格。 */
export function compactSentence(text) {
  return cleanSpaces(text).replace(PUNCT_RE, "").replace(/\s+/g, "");
}
export function tokenize(text) {
  const s = cleanSpaces(text).replace(PUNCT_RE, " ").trim();
  return s ? s.split(/\s+/) : [];
}

function lcsTable(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  return dp;
}

/**
 * 逐词 diff：返回按「标准句顺序」排列的片段。
 * type: match（正确）/ missing（漏掉）/ extra（多出）/ wrong（拼错，带 expected）。
 */
export function diffTokens(answerTokens, targetTokens) {
  const a = answerTokens, b = targetTokens;
  const dp = lcsTable(a, b);
  const raw = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { raw.push({ type: "match", text: b[j] }); i += 1; j += 1; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { raw.push({ type: "extra", text: a[i] }); i += 1; }
    else { raw.push({ type: "missing", text: b[j] }); j += 1; }
  }
  while (i < a.length) { raw.push({ type: "extra", text: a[i] }); i += 1; }
  while (j < b.length) { raw.push({ type: "missing", text: b[j] }); j += 1; }
  // 相邻的「多出 + 漏掉」且长得像 → 合并成「拼错」
  const out = [];
  for (let k = 0; k < raw.length; k += 1) {
    const cur = raw[k], next = raw[k + 1];
    if (next && ((cur.type === "extra" && next.type === "missing") || (cur.type === "missing" && next.type === "extra"))) {
      const got = cur.type === "extra" ? cur.text : next.text;
      const expected = cur.type === "missing" ? cur.text : next.text;
      if (similar(got, expected)) { out.push({ type: "wrong", text: got, expected }); k += 1; continue; }
    }
    out.push(cur);
  }
  return out;
}

function commonPrefix(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n += 1;
  return n;
}
/** 把韩文音节拆成字母（初声/中声/终声），用于判断「活用变形」这类相近写法。 */
export function toJamo(text) {
  let out = "";
  for (const ch of String(text || "")) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) { out += ch; continue; }
    out += String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor((c % 588) / 28));
    if (c % 28) out += String.fromCharCode(0x11a7 + (c % 28));
  }
  return out;
}
function similar(a, b) {
  if (!a || !b) return false;
  if (commonPrefix(a, b) >= 1) return true;
  if (commonPrefix(toJamo(a), toJamo(b)) >= 2) return true;
  const set = new Set(a);
  let shared = 0;
  for (const ch of b) if (set.has(ch)) shared += 1;
  return shared / Math.max(a.length, b.length) >= 0.5;
}
function particleOf(word) {
  for (const p of PARTICLES) {
    if (word.length > p.length && word.endsWith(p)) return { stem: word.slice(0, -p.length), particle: p };
  }
  return null;
}

/** 针对一处拼错给出简明中文提示（助词 / 词尾 / 拼写）。 */
export function explainWrongToken(got, expected) {
  const pe = particleOf(expected);
  const pg = particleOf(got);
  if (pe && pg && pe.stem === pg.stem && pe.particle !== pg.particle) {
    return "助词用错：「" + pe.stem + "」后面应该用「" + pe.particle + "」，不是「" + pg.particle + "」。";
  }
  if (pe && got === pe.stem) return "漏了助词：「" + got + "」后面要加「" + pe.particle + "」。";
  if (pg && expected === pg.stem) return "多了助词：「" + expected + "」后面这里不加「" + pg.particle + "」。";
  const pre = commonPrefix(got, expected);
  const jamoPre = commonPrefix(toJamo(got), toJamo(expected));
  if ((pre >= 1 && pre >= Math.min(got.length, expected.length) - 2) || jamoPre >= 2) {
    return "词尾/活用不对：应写成「" + expected + "」，你写的是「" + got + "」。";
  }
  return "拼写不对：「" + got + "」应为「" + expected + "」。";
}

function sameMultiset(a, b) {
  if (a.length !== b.length) return false;
  const x = a.slice().sort(), y = b.slice().sort();
  return x.every((v, i) => v === y[i]);
}

/**
 * 判分：answer 与题目（ko + accepted 变体）比较。
 * 返回 { status, ok, matchedTarget, tokens, missing, extra, wrong, orderOnly, hints, model, grammarTag, explanationZh }
 */
export function checkSentence(answer, item) {
  const targets = [item.ko].concat(Array.isArray(item.accepted) ? item.accepted : []).filter(Boolean);
  const base = { model: item.ko, grammarTag: item.grammarTag || "", explanationZh: item.explanationZh || "", hintZh: item.hintZh || "" };
  const cleaned = cleanSpaces(answer);
  if (!cleaned) {
    return Object.assign({ status: SENTENCE_STATUS.EMPTY, ok: false, matchedTarget: null, tokens: [], missing: [], extra: [], wrong: [], orderOnly: false, hints: ["还没作答：先写出句子再提交。"] }, base);
  }
  for (const target of targets) {
    if (normalizeSentence(cleaned) === normalizeSentence(target)) {
      return Object.assign({ status: SENTENCE_STATUS.CORRECT, ok: true, matchedTarget: target, tokens: tokenize(target).map((w) => ({ type: "match", text: w })), missing: [], extra: [], wrong: [], orderOnly: false, hints: [] }, base);
    }
  }
  for (const target of targets) {
    if (compactSentence(cleaned) === compactSentence(target)) {
      const spacing = tokenize(cleaned).join(" ") !== tokenize(target).join(" ");
      return Object.assign({
        status: SENTENCE_STATUS.FORMAT, ok: true, matchedTarget: target,
        tokens: tokenize(target).map((w) => ({ type: "match", text: w })), missing: [], extra: [], wrong: [], orderOnly: false,
        hints: [spacing ? "内容全对，只是空格（띄어쓰기）不太一样，标准写法见范句。" : "内容全对，只是标点不一样。"],
      }, base);
    }
  }
  // 选「最接近」的标准写法做 diff
  const ansTokens = tokenize(cleaned);
  let best = null;
  for (const target of targets) {
    const tt = tokenize(target);
    const score = lcsTable(ansTokens, tt)[0][0] / Math.max(tt.length, ansTokens.length, 1);
    if (!best || score > best.score) best = { target, tokens: tt, score };
  }
  const tokens = diffTokens(ansTokens, best.tokens);
  const missing = tokens.filter((x) => x.type === "missing").map((x) => x.text);
  const extra = tokens.filter((x) => x.type === "extra").map((x) => x.text);
  const wrong = tokens.filter((x) => x.type === "wrong").map((x) => ({ got: x.text, expected: x.expected }));
  const orderOnly = sameMultiset(ansTokens, best.tokens);
  const hints = [];
  if (orderOnly) hints.push("词都对，只是顺序不对：韩语一般是「主语 – 宾语/状语 – 谓语」，谓语放句末。");
  else {
    for (const w of wrong) hints.push(explainWrongToken(w.got, w.expected));
    if (missing.length) hints.push("漏掉了：" + missing.map((m) => "「" + m + "」").join("、") + "。");
    if (extra.length) hints.push("多出或写错：" + extra.map((m) => "「" + m + "」").join("、") + "。");
  }
  if (item.hintZh) hints.push("语法要点：" + item.hintZh);
  return Object.assign({ status: SENTENCE_STATUS.WRONG, ok: false, matchedTarget: best.target, tokens, missing, extra, wrong, orderOnly, hints }, base);
}

/** 无声环境辅助提示：中文释义 + 每个词块的首字提示 + 词块数量。 */
export function buildSilentAssist(item) {
  const chunks = Array.isArray(item.chunks) && item.chunks.length ? item.chunks : tokenize(item.ko);
  return {
    zh: item.zh,
    chunkCount: chunks.length,
    firstLetters: chunks.map((c) => Array.from(c)[0] + "…").join(" "),
    hintZh: item.hintZh || "",
  };
}

/** 稳定的打乱（同一 seed 结果一样），且多于 1 块时保证顺序和原句不同。 */
export function shuffleChunks(chunks, seed = 1) {
  const arr = chunks.map((text, index) => ({ text, index }));
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((x, i) => x.index === i)) arr.push(arr.shift());
  return arr;
}

/** 校验题库结构（单测与运行时共用）。返回问题列表，空数组表示通过。 */
export function validateSentenceBank(bank) {
  const problems = [];
  const items = bank && Array.isArray(bank.items) ? bank.items : [];
  const ids = new Set();
  for (const it of items) {
    for (const k of ["id", "level", "topic", "zh", "ko", "hintZh", "grammarTag", "explanationZh"]) {
      if (typeof it[k] !== "string" || !it[k].trim()) problems.push(it.id + ": missing " + k);
    }
    if (!Array.isArray(it.accepted) || !it.accepted.includes(it.ko)) problems.push(it.id + ": accepted must include ko");
    if (!Array.isArray(it.chunks) || it.chunks.length < 3) problems.push(it.id + ": need >= 3 chunks");
    else if (it.chunks.join(" ") !== normalizeSentence(it.ko)) problems.push(it.id + ": chunks do not rebuild ko");
    if (ids.has(it.id)) problems.push(it.id + ": duplicate id");
    ids.add(it.id);
  }
  return problems;
}
