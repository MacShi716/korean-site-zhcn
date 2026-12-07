import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  sectionScoreFromMc,
  estimateLevel,
  totalScorePbt,
  assertMcQuestionShape,
  gradeMcQuestions,
  EXAM_SPECS,
} from "../topik-mock-scoring.mjs";
import { TopikMockTimer } from "../topik-mock-timer.mjs";
import {
  getListeningPlaysUsed,
  playListeningScript,
  resetListeningPlayCounts,
  LISTENING_PLAY_LIMIT,
} from "../topik-mock-listening.mjs";
import { buildExamSession } from "../topik-mock-engine.mjs";

const ROOT = new URL("..", import.meta.url);

function loadBankParts() {
  const manifest = JSON.parse(readFileSync(new URL("../data/topik-mock/manifest.json", import.meta.url), "utf8"));
  const bank = { manifest };
  for (const [key, rel] of Object.entries(manifest.files)) {
    bank[key] = JSON.parse(readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
  }
  return bank;
}

test("PBT section and level scoring", () => {
  assert.equal(sectionScoreFromMc(30, 30), 100);
  assert.equal(sectionScoreFromMc(15, 30), 50);
  assert.equal(totalScorePbt("topik1", { listening: 50, reading: 50 }), 100);
  assert.equal(estimateLevel("topik1", 79), 0);
  assert.equal(estimateLevel("topik1", 80), 1);
  assert.equal(estimateLevel("topik1", 140), 2);
  assert.equal(estimateLevel("topik2", 119), 0);
  assert.equal(estimateLevel("topik2", 120), 3);
  assert.equal(estimateLevel("topik2", 230), 6);
  assert.equal(EXAM_SPECS.topik2.pbt.writingPoints.q54, 50);
});

test("timer auto-submits on expire", async () => {
  let expired = false;
  const timer = new TopikMockTimer(1, { onExpire: () => { expired = true; } });
  timer.start();
  await new Promise((r) => setTimeout(r, 1200));
  assert.equal(expired, true);
  assert.equal(timer.leftSec, 0);
  timer.stop();
});

test("listening play limit is two per question key", () => {
  resetListeningPlayCounts();
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  globalThis.speechSynthesis = {
    cancel() {},
    speak() {},
    getVoices: () => [],
  };
  const key = "q-test";
  assert.equal(playListeningScript(key, "안녕").ok, true);
  assert.equal(playListeningScript(key, "안녕").ok, true);
  assert.equal(playListeningScript(key, "안녕").ok, false);
  assert.equal(getListeningPlaysUsed(key), LISTENING_PLAY_LIMIT);
});

test("every MC item in bank has exactly one valid correctIndex", () => {
  const bank = loadBankParts();
  const files = [
    "topik1-listening",
    "topik1-reading",
    "topik2-listening",
    "topik2-reading",
  ];
  let count = 0;
  for (const f of files) {
    for (const q of bank[f].questions) {
      assertMcQuestionShape(q);
      count += 1;
    }
  }
  assert.ok(count >= 80, `expected 80+ MC items, got ${count}`);
  const manifest = bank.manifest;
  assert.equal(manifest.officialPastPapersUrl, "https://www.topik.go.kr");
});

test("gradeMcQuestions matches single correct choice", () => {
  const qs = [
    { id: "a", exampleSource: "site", choices: ["1", "2", "3", "4"], correctIndex: 2 },
    { id: "b", exampleSource: "site", choices: ["a", "b", "c", "d"], correctIndex: 0 },
  ];
  const g = gradeMcQuestions(qs, { 0: 2, 1: 1 });
  assert.equal(g.correct, 1);
  assert.equal(g.details[0].ok, true);
  assert.equal(g.details[1].ok, false);
});

test("full mock flags shortened when bank smaller than official counts", () => {
  const bank = loadBankParts();
  const session = buildExamSession("topik1", "full", "all", bank, 42);
  assert.equal(session.shortened, true);
  assert.ok(session.items.length < EXAM_SPECS.topik1.pbt.listeningCount + EXAM_SPECS.topik1.pbt.readingCount);
  assert.ok(session.items.length >= 20);
});

test("topik-mock modules are present in repo root", () => {
  const names = readdirSync(join(ROOT.pathname));
  assert.ok(names.includes("topik-mock-client.mjs"));
  assert.ok(names.includes("topik-mock-scoring.mjs"));
});