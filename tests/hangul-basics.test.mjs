/**
 * Hangul basics data integrity and syllable composition.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  validateHangulBasicsData,
  buildSyllableGrid,
  jamoToSyllable,
  flattenItems,
  makeListenQuestion,
  makeReadQuestion,
  HANGUL_ROMA_STORAGE_KEY,
  HANGUL_PROGRESS_STORAGE_KEY,
} from "../hangul-basics-core.mjs";

const DATA_PATH = new URL("../data/hangul-basics/hangul-basics-data.json", import.meta.url);
const DATA = JSON.parse(readFileSync(DATA_PATH, "utf8"));

test("hangul basics JSON validates", () => {
  validateHangulBasicsData(DATA);
  assert.equal(DATA.sections.length, 6);
  const flat = flattenItems(DATA);
  assert.ok(flat.length >= 40);
});

test("jamoToSyllable builds standard syllables", () => {
  assert.equal(jamoToSyllable("ㄱ", "ㅏ"), "가");
  assert.equal(jamoToSyllable("ㅎ", "ㅏ"), "하");
  assert.equal(jamoToSyllable("ㅇ", "ㅣ"), "이");
});

test("syllable grid matches table dimensions", () => {
  const grid = buildSyllableGrid(DATA);
  assert.equal(grid.length, DATA.syllableTable.consonants.length);
  for (const row of grid) {
    assert.equal(row.cells.length, DATA.syllableTable.vowels.length);
    for (const cell of row.cells) {
      assert.match(cell.syllable, /[\uAC00-\uD7A3]/);
    }
  }
});

test("exercise generators produce valid options", () => {
  const flat = flattenItems(DATA);
  for (let i = 0; i < 20; i++) {
    const listen = makeListenQuestion(flat);
    assert.ok(listen);
    assert.equal(listen.options.length, 4);
    assert.ok(listen.options.includes(listen.correctChar));
    const read = makeReadQuestion(DATA);
    assert.ok(read);
    assert.equal(read.options.length, 4);
    assert.ok(read.options.includes(read.correctSyllable));
  }
});

test("localStorage keys are namespaced", () => {
  assert.match(HANGUL_ROMA_STORAGE_KEY, /^koreanSite_hangul_basics_/);
  assert.match(HANGUL_PROGRESS_STORAGE_KEY, /^koreanSite_hangul_basics_/);
});

test("data file hash is stable for CI", () => {
  const body = readFileSync(DATA_PATH);
  const hash = createHash("sha256").update(body).digest("hex");
  assert.equal(hash, "8fa81dc7a19c0c328b84803d41ea96d88e59488533217295089a32bb494ef1de");
});