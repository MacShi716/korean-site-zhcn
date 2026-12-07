/**
 * Grammar drill data: grading keys, option quality, shuffle spread.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const PACK = JSON.parse(readFileSync(new URL("../data/grammar/grammar-points.json", import.meta.url), "utf8"));

function isAccepted(ex, val) {
  const accept = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
  return accept.some((a) => String(a).trim() === String(val).trim());
}

test("fill exercises accept the canonical answer and reject obvious distractors", () => {
  for (const point of PACK.points) {
    for (const ex of point.exercises) {
      if (ex.type !== "fill") continue;
      assert.ok(isAccepted(ex, ex.answer), `${ex.id}: answer not in accept`);
      assert.ok(Array.isArray(ex.accept) && ex.accept.length >= 1, ex.id);
      if (ex._rejectSamples) {
        for (const bad of ex._rejectSamples) {
          assert.equal(isAccepted(ex, bad), false, `${ex.id}: accepted bad ${bad}`);
        }
      }
    }
  }
  const gp01ex3 = PACK.points.find((p) => p.id === "gp01").exercises.find((e) => e.id === "gp01-ex3");
  assert.equal(isAccepted(gp01ex3, "이"), true);
  assert.equal(isAccepted(gp01ex3, "가"), false);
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
      for (let i = 0; i < ex.options.length; i += 1) {
        if (i === ex.answerIndex) continue;
        if (ex.options[i] === correct) assert.fail(`${ex.id}: correct duplicated at ${i}`);
      }
      indices.push(ex.answerIndex);
    }
  }
  const atZero = indices.filter((i) => i === 0).length;
  assert.ok(atZero < indices.length * 0.6, `too many first-slot answers: ${atZero}/${indices.length}`);
  const positions = new Set(indices);
  assert.ok(positions.size >= 3, "answer should use at least 3 positions");
});

test("multi-accept fills cover listed variants", () => {
  const gp22 = PACK.points.find((p) => p.id === "gp22").exercises.find((e) => e.id === "gp22-ex1");
  assert.equal(isAccepted(gp22, "먹었어요"), true);
  assert.equal(isAccepted(gp22, "먹었습니다"), true);
  const gp25 = PACK.points.find((p) => p.id === "gp25").exercises.find((e) => e.id === "gp25-ex1");
  assert.equal(isAccepted(gp25, "선생님이"), true);
  assert.equal(isAccepted(gp25, "선생님께서"), true);
  const gp44 = PACK.points.find((p) => p.id === "gp44").exercises.find((e) => e.id === "gp44-ex1");
  assert.equal(isAccepted(gp44, "공부하고 있어요"), true);
  assert.equal(isAccepted(gp44, "공부하는 중이에요"), true);
});