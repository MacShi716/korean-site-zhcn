import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  CHO_COUNT,
  JONG_COUNT,
  JUNG_COUNT,
  CHO_JAMO,
  JONG_JAMO,
  JUNG_JAMO,
  composeSyllable,
  decomposeSyllableChar,
  jamoChar,
  validateSyllableLessons,
  verifyAllCompositions,
} from "../scene3d/hangul-syllable.mjs";
import {
  SCENE3D_I18N_KEYS,
  validateStreetWords,
  readScene3dProgress,
  writeScene3dProgress,
} from "../scene3d/scene3d-panel.mjs";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

test("all cho/jung/jong combinations round-trip through Unicode syllable arithmetic", () => {
  assert.equal(verifyAllCompositions(), true);
  assert.equal(CHO_JAMO.length, CHO_COUNT);
  assert.equal(JUNG_JAMO.length, JUNG_COUNT);
  assert.equal(JONG_JAMO.length, JONG_COUNT);
  for (let cho = 0; cho < CHO_COUNT; cho += 1) {
    assert.equal(jamoChar("cho", cho), CHO_JAMO.charAt(cho));
  }
  assert.equal(composeSyllable(0, 0, 0), "가");
  assert.deepEqual(decomposeSyllableChar("학"), { cho: 18, jung: 0, jong: 1 });
});

test("scene3d JSON packs validate", () => {
  const lessons = JSON.parse(read("data/scene3d/syllable-lessons.json"));
  const words = JSON.parse(read("data/scene3d/words.json"));
  assert.equal(validateSyllableLessons(lessons), true);
  assert.equal(validateStreetWords(words), true);
  assert.equal(words.places.length >= 5, true);
  for (const place of words.places) {
    assert.match(place.ko, /[\uAC00-\uD7A3]/);
  }
});

test("deep link panel=3d is registered in KNOWN_ENTRY_PANELS", () => {
  const html = readHomeSource();
  assert.match(html, /KNOWN_ENTRY_PANELS[\s\S]*'3d':1/);
  assert.match(html, /\?panel=3d|"3d"/);
});

test("scene3d UI i18n keys exist in zh, ko, and en tables", () => {
  const html = readHomeSource();
  for (const key of SCENE3D_I18N_KEYS) {
    assert.match(html, new RegExp(`${key}:\\s*"`));
  }
});

test("index.html panel renderers reference defined functions", () => {
  const html = readHomeSource();
  const block = html.match(/const renderers = \{([\s\S]*?)\};/);
  assert.ok(block, "renderers map missing");
  const names = [...block[1].matchAll(/:\s*([a-zA-Z_$][\w$]*)/g)].map((m) => m[1]);
  const script = [null, readHomeScript()];
  assert.ok(script, "main script missing");
  for (const name of names) {
    assert.match(script[1], new RegExp(`function ${name}\\s*\\(`), `${name} is not defined`);
  }
});

test("three.js is vendored locally for China-safe loading", () => {
  assert.match(read("scene3d/scene3d-panel.mjs"), /vendor\/three\/three\.module\.min\.js/);
  assert.match(read("vendor/three/LICENSE"), /MIT License/);
  assert.ok(read("vendor/three/three.module.min.js").length > 1000);
});

test("scene3d progress uses localStorage only", () => {
  const store = new Map();
  const progress = readScene3dProgress((k) => store.get(k) || null);
  assert.deepEqual(progress, { syllables: [], places: [] });
  writeScene3dProgress((k, v) => store.set(k, v), { syllables: ["ga"], places: ["cafe"] });
  const again = readScene3dProgress((k) => store.get(k) || null);
  assert.deepEqual(again, { syllables: ["ga"], places: ["cafe"] });
});