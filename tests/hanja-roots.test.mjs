import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  buildHanjaRoots,
  buildPracticePack,
  collectAllWords,
  dictZhForChar,
  filterAndSortBrowseRows,
  practiceRoots,
  sortWordsForBrowseSearch,
  wordsToMap,
} from "../scripts/hanja-roots-lib.mjs";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const MANIFEST = JSON.parse(readFileSync(new URL("../data/hanja-roots/manifest.json", import.meta.url), "utf8"));
const PRACTICE = JSON.parse(readFileSync(new URL("../data/hanja-roots/hanja-roots-practice.json", import.meta.url), "utf8"));
const BROWSE_INDEX = JSON.parse(readFileSync(new URL("../data/hanja-roots/hanja-roots-browse-index.json", import.meta.url), "utf8"));
const VARIANTS = JSON.parse(readFileSync(new URL("../data/hanja-roots/hanja-roots-variants.json", import.meta.url), "utf8"));

test("manifest and split packs keep expected counts", () => {
  assert.equal(PRACTICE.kind, "practice");
  assert.equal(BROWSE_INDEX.kind, "browse-index");
  assert.equal(MANIFEST.counts.practiceRoots, PRACTICE.counts.roots);
  assert.equal(MANIFEST.counts.roots, BROWSE_INDEX.roots.length);
  assert.ok(MANIFEST.counts.practiceRoots >= 1000);
});

test("practice pack roots have at least two words each", () => {
  for (const root of PRACTICE.roots) {
    assert.ok(root.wordIds.length >= 2, root.char);
    for (const id of root.wordIds) assert.ok(PRACTICE.words[id], id);
  }
});

test("browse index rows include searchKey without re-sorting", () => {
  for (let i = 1; i < BROWSE_INDEX.roots.length; i += 1) {
    const a = BROWSE_INDEX.roots[i - 1];
    const b = BROWSE_INDEX.roots[i];
    if (a.readingKo && b.readingKo) {
      const cmp = a.readingKo.localeCompare(b.readingKo, "ko");
      if (cmp !== 0) assert.ok(cmp <= 0);
    }
    assert.ok(typeof a.searchKey === "string" && a.searchKey.length > 0);
  }
});

test("browse shards cover every index row", () => {
  const shardDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "hanja-roots", "browse-shards");
  const files = readdirSync(shardDir).filter((f) => f.endsWith(".json"));
  assert.equal(files.length, MANIFEST.counts.browseShards);
  const shardChars = new Set();
  for (const file of files) {
    const shard = JSON.parse(readFileSync(join(shardDir, file), "utf8"));
    shard.roots.forEach((r) => shardChars.add(r.char));
  }
  for (const row of BROWSE_INDEX.roots) assert.ok(shardChars.has(row.char), row.char);
});

test("rebuild roots from sources matches committed count", () => {
  const words = collectAllWords();
  const roots = buildHanjaRoots(words, new Map());
  assert.equal(roots.length, MANIFEST.counts.roots);
  const wordMap = wordsToMap(words);
  const practice = buildPracticePack(roots, wordMap, { id: "test", generatedAt: "" });
  assert.equal(practice.roots.length, MANIFEST.counts.practiceRoots);
});

test("practice pool uses graded beginner/intermediate and site samples", () => {
  const roots = practiceRoots(PRACTICE.roots, PRACTICE.words);
  assert.equal(roots.length, PRACTICE.roots.length);
  for (const root of roots) {
    for (const id of root.wordIds) {
      const w = PRACTICE.words[id];
      assert.ok(w.grade === "beginner" || w.grade === "intermediate" || w.source === "site-sample", id);
    }
  }
});

test("client helper builds stable pick-root question", async () => {
  await import("../hanja-roots-client.js");
  const { buildPickRootQuestion, buildSessionTokens, preparePracticeCache } = globalThis.__hanjaRoots;
  preparePracticeCache(PRACTICE);
  const tokens = buildSessionTokens(PRACTICE);
  assert.ok(tokens.length > 20);
  const q = buildPickRootQuestion(PRACTICE, tokens[0]);
  assert.equal(q.options.length, 4);
  assert.ok(q.options.includes(q.answerChar));
});

test("pick-word review item shows the word not the root", async () => {
  await import("../hanja-roots-client.js");
  const { reviewItemFromMistake, buildSessionTokens } = globalThis.__hanjaRoots;
  const token = buildSessionTokens(PRACTICE).find((t) => t.indexOf("word:") < 0);
  assert.ok(token);
  const item = reviewItemFromMistake(PRACTICE, "hanjaroot:word:" + token);
  assert.ok(item);
  const word = PRACTICE.words[token.split("|")[1]];
  assert.equal(item.ko, word.ko);
  assert.equal(item.hanja, word.hanja);
});

test("學 root links school-family words in full index", () => {
  const row = BROWSE_INDEX.roots.find((r) => r.char === "學");
  assert.ok(row);
  assert.ok(row.searchKey.includes("학교"));
  assert.ok(row.searchKey.includes("학생"));
});

test("roots with chinese gloss cite krdict license", () => {
  const fullRoots = buildHanjaRoots(collectAllWords(), new Map());
  const withZh = fullRoots.filter((r) => r.zh);
  assert.ok(withZh.length > 100);
  for (const root of withZh.slice(0, 20)) assert.match(root.zhSource || "", /CC BY-SA 2.0 KR/i);
});

test("unihan snapshot file present when pack built", () => {
  const body = readFileSync(new URL("../data/hanja-roots/unihan-kDefinition.txt", import.meta.url));
  assert.ok(body.length > 1000);
  assert.ok(createHash("sha256").update(body).digest("hex"));
});

test("dictZhForChar uses krdict when a single-character headword exists", () => {
  const words = collectAllWords();
  assert.ok(dictZhForChar("校", words));
});

test("hanja browse word markup includes gloss-speak controls", () => {
  const html = readHomeSource();
  assert.match(html, /glossSpeakBtnHTML\(w\.ko\)/);
  assert.match(html, /koBigHTML\(q\.word \? q\.word\.ko/);
  assert.match(html, /glossSpeakBtnHTML\(label\)/);
  assert.doesNotMatch(html, /bindGlossSpeak\s*\(/);
  assert.match(html, /function ensureHanjaRootsRuntime/);
});

test("legacy monolith hanja-roots.json is not shipped", () => {
  assert.throws(() => readFileSync(new URL("../data/hanja-roots/hanja-roots.json", import.meta.url)), /ENOENT/);
});

test("browse paint: stale async responses are ignored", async () => {
  await import("../hanja-roots-client.js");
  const { shouldApplyHanjaPaint } = globalThis.__hanjaRoots;
  const latest = 3;
  assert.equal(shouldApplyHanjaPaint(2, latest), false);
  assert.equal(shouldApplyHanjaPaint(3, latest), true);
});

test("browse paint: cached shards skip fetch plan", async () => {
  await import("../hanja-roots-client.js");
  const { shardFetchPlan } = globalThis.__hanjaRoots;
  const slice = [{ char: "學", shard: "000" }, { char: "校", shard: "001" }];
  const cache = { "000": { id: "000" }, "001": { id: "001" } };
  const plan = shardFetchPlan(slice, cache);
  assert.equal(plan.allCached, true);
  assert.deepEqual(plan.uncachedIds, []);
  assert.deepEqual(plan.shardIds, ["000", "001"]);
  const cold = shardFetchPlan(slice, { "000": { id: "000" } });
  assert.equal(cold.allCached, false);
  assert.deepEqual(cold.uncachedIds, ["001"]);
});

test("browse search: 学/學/학/학생 rank 學 first", () => {
  assert.match(VARIANTS.attribution || "", /kTraditionalVariant|kSimplifiedVariant/i);
  assert.ok((VARIANTS.simpToTrad["学"] || []).includes("學"));
  for (const q of ["学", "學", "학", "학생"]) {
    const rows = filterAndSortBrowseRows(BROWSE_INDEX.roots, q, VARIANTS);
    assert.ok(rows.length > 0, q);
    assert.equal(rows[0].char, "學", q);
  }
});

test("browse search: matching words sort before others in a card", () => {
  const words = [
    { id: "a", ko: "학교", hanja: "學校", zh: "学校" },
    { id: "b", ko: "학생", hanja: "學生", zh: "学生" },
    { id: "c", ko: "학습", hanja: "學習", zh: "学习" },
  ];
  const sorted = sortWordsForBrowseSearch(words, "학생", VARIANTS);
  assert.equal(sorted[0].ko, "학생");
});

test("browse paint: missing shard data is reported as failure", async () => {
  await import("../hanja-roots-client.js");
  const { failedShardsForSlice, shardsByIdFromResults } = globalThis.__hanjaRoots;
  const slice = [{ char: "學", shard: "000" }];
  assert.deepEqual(failedShardsForSlice(slice, {}), ["000"]);
  const shardsById = shardsByIdFromResults(["000"], [null], {});
  assert.deepEqual(failedShardsForSlice(slice, shardsById), ["000"]);
  const good = {
    "000": {
      id: "000",
      roots: [{ char: "學", wordIds: ["k1-s1", "k2-s1"] }],
      words: {
        "k1-s1": { id: "k1-s1", ko: "학교", hanja: "學校", zh: "学校" },
        "k2-s1": { id: "k2-s1", ko: "학생", hanja: "學生", zh: "学生" },
      },
    },
  };
  assert.deepEqual(failedShardsForSlice(slice, good), []);
});