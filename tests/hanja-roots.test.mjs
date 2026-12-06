import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  buildHanjaRoots,
  collectAllWords,
  dictZhForChar,
  practiceRoots,
  wordsToMap,
} from "../scripts/hanja-roots-lib.mjs";

const PACK = JSON.parse(readFileSync(new URL("../data/hanja-roots/hanja-roots.json", import.meta.url), "utf8"));

test("hanja pack structure and minimum root size", () => {
  assert.equal(PACK.schemaVersion, "1.0");
  assert.ok(PACK.counts.roots >= 100);
  assert.ok(PACK.roots.length === PACK.counts.roots);
  for (const root of PACK.roots) {
    assert.ok(root.wordIds.length >= 2, root.char);
    for (const id of root.wordIds) {
      assert.ok(PACK.words[id], id);
      assert.ok(PACK.words[id].hanja.includes(root.char));
    }
  }
});

test("rebuild roots from sources matches committed count", () => {
  const words = collectAllWords();
  const roots = buildHanjaRoots(words, new Map());
  assert.equal(roots.length, PACK.counts.roots);
});

test("practice pool uses graded beginner/intermediate and site samples", () => {
  const roots = practiceRoots(PACK.roots, PACK.words);
  assert.ok(roots.length >= 50);
  assert.ok(roots.length <= PACK.roots.length);
  for (const root of roots) {
    assert.ok(root.wordIds.length >= 2);
    for (const id of root.wordIds) {
      const w = PACK.words[id];
      assert.ok(w.grade === "beginner" || w.grade === "intermediate" || w.source === "site-sample", id);
    }
  }
});

test("client helper builds stable pick-root question", async () => {
  await import("../hanja-roots-client.js");
  const { buildPickRootQuestion, buildSessionTokens } = globalThis.__hanjaRoots;
  const tokens = buildSessionTokens(PACK, "hanja-pick-root");
  assert.ok(tokens.length > 20);
  const q = buildPickRootQuestion(PACK, tokens[0]);
  assert.equal(q.options.length, 4);
  assert.ok(q.options.includes(q.answerChar));
  assert.ok(q.word && q.word.ko);
});

test("學 root links school-family words", () => {
  const root = PACK.roots.find((r) => r.char === "學");
  assert.ok(root, "missing 學");
  const names = root.wordIds.map((id) => PACK.words[id].ko);
  assert.ok(names.some((k) => k === "학교"));
  assert.ok(names.some((k) => k === "학생"));
});

test("roots with chinese gloss cite krdict license", () => {
  const withZh = PACK.roots.filter((r) => r.zh);
  assert.ok(withZh.length > 100);
  for (const root of withZh.slice(0, 20)) {
    assert.match(root.zhSource || "", /CC BY-SA 2.0 KR/i);
  }
});

test("unihan snapshot file present when pack built", () => {
  const body = readFileSync(new URL("../data/hanja-roots/unihan-kDefinition.txt", import.meta.url));
  assert.ok(body.length > 1000);
  const hash = createHash("sha256").update(body).digest("hex");
  assert.ok(hash);
});

test("dictZhForChar uses krdict when a single-character headword exists", () => {
  const words = collectAllWords();
  const zh = dictZhForChar("校", words);
  assert.ok(zh);
});