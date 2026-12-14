/**
 * 把 scripts/vocab-pack-src/*.txt（原创手写词条）编译成 data/vocab-packs/vocab-packs.json。
 * 每行：韩文|词性代码|中文释义|英文释义|韩语例句|例句中文；文件首行 #id|中文名|英文名|韩文名|简介。
 * 词性、词典等级、汉字词只从本站 dict/index.json（国立国语院《韩国语基础词典》）核对/回填，释义与例句均为本站原创。
 * 用法：node scripts/build-vocab-packs.mjs        （写出 JSON）
 *       node scripts/build-vocab-packs.mjs --check （只校验，不写文件）
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POS_CODES, validateVocabPacks, exampleContainsWord } from "../vocab-packs.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "scripts", "vocab-pack-src");
const OUT = join(ROOT, "data", "vocab-packs", "vocab-packs.json");
const LEVEL_RANK = { "초급": 0, "중급": 1, "고급": 2, "없음": 3, "": 3 };

const dictRows = JSON.parse(readFileSync(join(ROOT, "dict", "index.json"), "utf8"));
const byKo = new Map();
for (const r of dictRows) {
  if (r[6] !== "단어" && r[6] !== "구" && r[6] !== "관용구") continue;
  const k = r[1];
  if (!byKo.has(k)) byKo.set(k, []);
  byKo.get(k).push(r);
}
// 已有词库里的韩文（内置词条 + 分级 300 词），新词库不得重复
const taken = new Set();
for (const m of readFileSync(join(ROOT, "app.js"), "utf8").matchAll(/\bko:\s*'([^']+)'/g)) taken.add(m[1]);
for (const it of JSON.parse(readFileSync(join(ROOT, "data/krdict-graded-300/graded-vocab-300.json"), "utf8")).items) taken.add(it.headwordKo);

const errors = [];
const seen = new Map();
const packs = [];
const files = readdirSync(SRC).filter((f) => f.endsWith(".txt")).sort();
for (const f of files) {
  const lines = readFileSync(join(SRC, f), "utf8").split(/\r?\n/).filter((l) => l.trim());
  const head = lines[0].replace(/^#/, "").split("|");
  const pack = { id: head[0], titleZh: head[1], titleEn: head[2], titleKo: head[3], descZh: head[4], words: [] };
  let n = 0;
  for (const line of lines.slice(1)) {
    const c = line.split("|");
    if (c.length !== 6) { errors.push(f + ": 列数不是 6 -> " + line); continue; }
    const [ko, rawCode, zh, en, exKo, exZh] = c.map((x) => x.trim());
    const code = rawCode.replace(/!$/, ""); // 带 ! 表示常用复合词：词典没有单独词条，等级记为 없음
    const compound = rawCode.endsWith("!");
    const posKo = POS_CODES[code];
    if (!posKo) { errors.push(f + ": 未知词性代码 " + code + " -> " + ko); continue; }
    if (taken.has(ko)) errors.push(f + ": 与已有词库重复 -> " + ko);
    if (seen.has(ko)) errors.push(f + ": 与 " + seen.get(ko) + " 重复 -> " + ko);
    seen.set(ko, f);
    let level = "없음", hanja = "", unit = "단어";
    if (code === "ph") {
      unit = "구";
      const hit = (byKo.get(ko) || [])[0];
      if (hit) { level = hit[5] || "없음"; hanja = hit[3] || ""; }
    } else {
      const hits = (byKo.get(ko) || []).filter((r) => r[4] === posKo);
      if (!hits.length && compound) { level = "없음"; }
      else if (!hits.length) { errors.push(f + ": 词典里没有「" + ko + "」(" + posKo + ")，检查拼写或词性"); continue; }
      if (hits.length) {
        hits.sort((a, b) => LEVEL_RANK[a[5]] - LEVEL_RANK[b[5]]);
        level = hits[0][5] || "없음";
        hanja = (hits.find((r) => r[3]) || [])[3] || "";
      }
    }
    if (!exampleContainsWord(ko, code, exKo)) errors.push(f + ": 例句里没有出现该词 -> " + ko + " / " + exKo);
    n += 1;
    const w = { id: "vp-" + pack.id + "-" + String(n).padStart(3, "0"), ko, pos: posKo, level, zh, en, exampleKo: exKo, exampleZh: exZh };
    if (hanja) w.hanja = hanja;
    if (unit !== "단어") w.unit = unit;
    pack.words.push(w);
  }
  packs.push(pack);
}
const out = {
  schemaVersion: 1,
  license: "释义与例句均为本站原创（100% 原创，不抄教材、TOPIK 真题或其他网站）。词性、词典等级、汉字词取自国立国语院《韩国语基础词典》(CC BY-SA 2.0 KR) 的词目信息；等级是词典等级，不是 TOPIK 官方定级。",
  levelNote: "초급/중급/고급 = 词典等级；없음 = 词典没有标注等级（多为固定表达）",
  packs,
};
errors.push(...validateVocabPacks(out));
if (errors.length) {
  console.error(errors.length + " 个问题：\n" + errors.join("\n"));
  process.exit(1);
}
if (!process.argv.includes("--check")) writeFileSync(OUT, JSON.stringify(out) + "\n");
console.log("packs", packs.length, "words", packs.reduce((s, p) => s + p.words.length, 0));
