/**
 * Grammar drill data: grading keys, option quality, shuffle spread, accept hygiene.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const PACK = JSON.parse(readFileSync(new URL("../data/grammar/grammar-points.json", import.meta.url), "utf8"));

function isAccepted(ex, val) {
  const accept = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
  return accept.some((a) => String(a).trim() === String(val).trim());
}

test("fill accept lists: only valid forms, length <= 2 unless acceptNote", () => {
  for (const point of PACK.points) {
    for (const ex of point.exercises) {
      if (ex.type !== "fill") continue;
      assert.ok(isAccepted(ex, ex.answer), `${ex.id}: canonical answer missing from accept`);
      assert.ok(Array.isArray(ex.accept) && ex.accept.length >= 1, ex.id);
      if (ex.accept.length > 2) {
        assert.ok(typeof ex.acceptNote === "string" && ex.acceptNote.length > 10, `${ex.id}: needs acceptNote`);
      }
      for (const alt of ex.accept) {
        assert.notEqual(alt, ex.answer === "가" ? "이" : "__skip__", `${ex.id}`);
      }
    }
  }
  const gp01ex3 = PACK.points.find((p) => p.id === "gp01").exercises.find((e) => e.id === "gp01-ex3");
  assert.equal(isAccepted(gp01ex3, "가"), true);
  assert.equal(isAccepted(gp01ex3, "이"), false);
  const gp08ex2 = PACK.points.find((p) => p.id === "gp08").exercises.find((e) => e.id === "gp08-ex2");
  assert.equal(isAccepted(gp08ex2, "도"), true);
  assert.equal(isAccepted(gp08ex2, "만"), false);
  const gp42ex2 = PACK.points.find((p) => p.id === "gp42").exercises.find((e) => e.id === "gp42-ex2");
  assert.equal(isAccepted(gp42ex2, "보다"), true);
  assert.equal(isAccepted(gp42ex2, "에서"), false);
  const gp14ex3 = PACK.points.find((p) => p.id === "gp14").exercises.find((e) => e.id === "gp14-ex3");
  assert.equal(isAccepted(gp14ex3, "습니다"), true);
  assert.equal(isAccepted(gp14ex3, "어요"), false);
  const gp49ex2 = PACK.points.find((p) => p.id === "gp49").exercises.find((e) => e.id === "gp49-ex2");
  assert.equal(isAccepted(gp49ex2, "니"), true);
  assert.equal(isAccepted(gp49ex2, "습니까"), false);
  const gp37ex2 = PACK.points.find((p) => p.id === "gp37").exercises.find((e) => e.id === "gp37-ex2");
  assert.equal(isAccepted(gp37ex2, "후에"), true);
  assert.equal(isAccepted(gp37ex2, "전에"), false);
  const gp03ex3 = PACK.points.find((p) => p.id === "gp03").exercises.find((e) => e.id === "gp03-ex3");
  assert.equal(isAccepted(gp03ex3, "를"), true);
  assert.equal(isAccepted(gp03ex3, "을"), false);
  const gp50ex3 = PACK.points.find((p) => p.id === "gp50").exercises.find((e) => e.id === "gp50-ex3");
  assert.equal(isAccepted(gp50ex3, "어요"), true);
  assert.equal(isAccepted(gp50ex3, "워요"), false);
});

test("choice exercises: unique options, stem not listed, spread positions", () => {
  const indices = [];
  for (const point of PACK.points) {
    for (const ex of point.exercises) {
      if (ex.type !== "choice") continue;
      assert.ok(Array.isArray(ex.options), ex.id);
      assert.equal(new Set(ex.options).size, ex.options.length, `${ex.id}: duplicate options`);
      const correct = ex.options[ex.answerIndex];
      assert.ok(correct, ex.id);
      if (ex.promptZh.trim() === correct.trim()) {
        assert.fail(`${ex.id}: stem equals correct option`);
      }
      indices.push(ex.answerIndex);
    }
  }
  const atZero = indices.filter((i) => i === 0).length;
  assert.ok(atZero < indices.length * 0.6, `too many first-slot answers: ${atZero}/${indices.length}`);
  assert.ok(new Set(indices).size >= 3, "answer should use at least 3 positions");
});

test("multi-accept fills with notes", () => {
  const gp22 = PACK.points.find((p) => p.id === "gp22").exercises.find((e) => e.id === "gp22-ex1");
  assert.equal(isAccepted(gp22, "먹었어요"), true);
  assert.equal(isAccepted(gp22, "먹었습니다"), true);
  assert.ok(gp22.acceptNote);
  const gp25 = PACK.points.find((p) => p.id === "gp25").exercises.find((e) => e.id === "gp25-ex1");
  assert.equal(isAccepted(gp25, "선생님이"), true);
  assert.equal(isAccepted(gp25, "선생님께서"), true);
  const gp44 = PACK.points.find((p) => p.id === "gp44").exercises.find((e) => e.id === "gp44-ex1");
  assert.equal(isAccepted(gp44, "공부하고 있어요"), true);
  assert.equal(isAccepted(gp44, "공부하는 중이에요"), true);
});