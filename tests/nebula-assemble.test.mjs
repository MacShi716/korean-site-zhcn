import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  assembleNebula,
  catalogFromBuiltin,
  catalogFromVocab,
  layoutNebula,
  learningStorageKey,
  readLearningRecord,
  LEARNING_STORAGE_KEY,
} from "../nebula/assemble.js";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function read(rel) {
  return readFileSync(join(root, rel), "utf8");
}

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.hypot(dx, dy, dz);
}

test("guest records stay on the guest key and an old local account uses its own key", () => {
  const guest = learningStorageKey(() => null);
  assert.equal(guest, LEARNING_STORAGE_KEY);
  const account = learningStorageKey((key) => {
    if (key !== LEARNING_STORAGE_KEY + "_accounts") return null;
    return JSON.stringify({ current: "acct-1", accounts: { "acct-1": { id: "acct-1" } } });
  });
  assert.equal(account, LEARNING_STORAGE_KEY + "_acct_acct-1");
  const broken = readLearningRecord(() => "{");
  assert.equal(broken.broken, true);
  assert.equal(broken.record, null);
});

test("an empty or chat-only record does not invent stars", () => {
  const empty = assembleNebula({});
  assert.equal(empty.empty, true);
  assert.equal(empty.total, 0);
  assert.deepEqual(empty.groups, []);
  assert.equal(layoutNebula(empty).points.length, 0);
  const chatOnly = assembleNebula({
    aiChat: { messages: [{ id: "m1", role: "user", content: "你好" }] },
    translateSides: { a: { utterances: [{ text: "안녕" }] } },
    dictationIndex: 0,
  });
  assert.equal(chatOnly.empty, true);
  assert.equal(chatOnly.total, 0);
  const dictationOnly = assembleNebula({ dictationIndex: 4 });
  assert.equal(dictationOnly.empty, true);
  assert.equal(dictationOnly.dictationIndex, 4);
  assert.equal(layoutNebula(dictationOnly).points.length, 0);
});

test("real records are grouped with the existing categories and practice prefixes", () => {
  const model = assembleNebula({
    mistakes: {
      p01: { count: 2 },
      "reading:r1": { count: 1 },
      "choice:k1": { count: 1 },
      "picwordrev:img1": { count: 1 },
    },
    reviewQueue: [{ id: "p01", due: "2026-01-01" }, { id: "dict:d1", due: "2026-01-02" }],
    practice: { seen: { p02: true, p03: false } },
    grammarExamples: { g01: [{ text: "지금", at: "t" }], g02: [] },
    composedSentences: [{ id: "c1", text: "나는 학생이에요", at: "t" }],
    translateFavorites: [{ id: "t1", original: "你好", translation: "안녕하세요" }],
    aiFavorites: [{ id: "a1", content: "复习代词" }],
    aiChat: { messages: [{ id: "m", content: "should not appear" }] },
    dictationIndex: 4,
  }, {
    catalog: [
      { id: "p01", category: "pronoun", register: "daily", topic: "person", ko: "나", zh: "我", en: "I" },
      { id: "p02", category: "pronoun", register: "daily", topic: "person", ko: "저", zh: "我", en: "I" },
      { id: "k1", category: "noun", topic: "vocab", ko: "가격", zh: "价格", en: "price" },
      { id: "g01", topic: "grammar_endings", ko: "-는 중", zh: "正在", en: "ing" },
    ],
  });
  assert.equal(model.empty, false);
  assert.equal(model.dictationIndex, 4);
  const byId = new Map(model.groups.flatMap((group) => group.items.map((item) => [item.id, { group: group.id, item }])));
  assert.equal(byId.has("m"), false);
  assert.equal(byId.has("should not appear"), false);
  assert.equal(byId.get("p01").group, "category:pronoun");
  assert.equal(byId.get("p01").item.label, "나");
  assert.deepEqual(byId.get("p01").item.sources.sort(), ["mistakes", "reviewQueue"]);
  assert.equal(byId.get("p02").group, "category:pronoun");
  assert.equal(byId.has("p03"), false);
  assert.equal(byId.get("choice:k1").group, "category:noun");
  assert.equal(byId.get("choice:k1").item.label, "가격");
  assert.equal(byId.get("choice:k1").item.mode, "choice");
  assert.equal(byId.get("reading:r1").group, "mode:reading");
  assert.equal(byId.get("reading:r1").item.label, "r1");
  assert.equal(byId.get("picwordrev:img1").group, "mode:pic-word-reverse");
  assert.equal(byId.get("dict:d1").group, "mode:dict");
  assert.equal(byId.get("grammar:g01").group, "topic:grammar_endings");
  assert.equal(byId.get("grammar:g01").item.label, "-는 중");
  assert.equal(byId.has("grammar:g02"), false);
  assert.equal(byId.get("compose:c1").group, "kind:compose");
  assert.equal(byId.get("compose:c1").item.label, "나는 학생이에요");
  assert.equal(byId.get("translate:t1").group, "kind:translate");
  assert.equal(byId.get("ai:a1").group, "kind:ai");
  assert.equal(model.total, byId.size);
  const pronoun = model.groups.find((group) => group.id === "category:pronoun");
  assert.equal(pronoun.label.zh, "代词");
  assert.equal(pronoun.label.ko, "대명사");
  assert.equal(pronoun.label.en, "Pronouns");
});

test("dictionary parts of speech reuse the site categories", () => {
  const catalog = catalogFromVocab({
    items: [
      { id: "k1", posKo: "명사", headwordKo: "가격", glossZh: "价格", glossEn: "price" },
      { id: "k2", posKo: "동사", headwordKo: "가다", glossZh: "去", glossEn: "go" },
      { id: "k3", posKo: "어미", headwordKo: "-고", glossZh: "然后", glossEn: "and" },
    ],
  });
  const model = assembleNebula({
    mistakes: { "spell:fill|k1": { count: 1 }, k2: { count: 1 }, k3: { count: 1 } },
  }, { catalog });
  const byId = new Map(model.groups.flatMap((group) => group.items.map((item) => [item.id, group.id])));
  assert.equal(byId.get("spell:fill|k1"), "category:noun");
  assert.equal(byId.get("k2"), "category:verb");
  assert.equal(byId.get("k3"), "topic:grammar_endings");
});

test("stars in one category sit together and away from another category", () => {
  const model = assembleNebula({
    mistakes: {
      n1: { count: 1 }, n2: { count: 1 }, n3: { count: 1 },
      v1: { count: 1 }, v2: { count: 1 },
    },
  }, {
    catalog: [
      { id: "n1", category: "noun", ko: "가" },
      { id: "n2", category: "noun", ko: "나" },
      { id: "n3", category: "noun", ko: "다" },
      { id: "v1", category: "verb", ko: "가다" },
      { id: "v2", category: "verb", ko: "오다" },
    ],
  });
  const layout = layoutNebula(model);
  assert.equal(layout.points.length, 5);
  const nouns = layout.points.filter((point) => point.groupId === "category:noun");
  const verbs = layout.points.filter((point) => point.groupId === "category:verb");
  const nounCenter = nouns.reduce((acc, point) => ({
    x: acc.x + point.x / nouns.length,
    y: acc.y + point.y / nouns.length,
    z: acc.z + point.z / nouns.length,
  }), { x: 0, y: 0, z: 0 });
  const verbCenter = verbs.reduce((acc, point) => ({
    x: acc.x + point.x / verbs.length,
    y: acc.y + point.y / verbs.length,
    z: acc.z + point.z / verbs.length,
  }), { x: 0, y: 0, z: 0 });
  for (const point of nouns) {
    assert.ok(distance(point, nounCenter) < distance(point, verbCenter));
  }
  assert.ok(distance(nounCenter, verbCenter) > 2);
});

test("the builtin catalog keeps known teaching items and the page does not upload records", () => {
  const builtin = JSON.parse(read("nebula/builtin-catalog.json"));
  const catalog = catalogFromBuiltin(builtin);
  const p01 = catalog.find((item) => item.id === "p01");
  const g01 = catalog.find((item) => item.id === "g01");
  assert.equal(p01.category, "pronoun");
  assert.equal(p01.ko, "나");
  assert.equal(g01.topic, "grammar_endings");
  assert.equal(g01.ko, "-는 중");
  const page = read("nebula.js");
  const html = read("nebula.html");
  const home = readHomeSource();
  const translate = read("translate.js");
  assert.equal(page.includes("setItem"), false);
  assert.equal(page.includes("supabase"), false);
  assert.equal(/method\s*:\s*["']POST["']/.test(page), false);
  assert.match(page, /vendor\/three\/three\.module\.min\.js/);
  assert.equal(/https?:\/\/(cdn|unpkg|jsdelivr|cdnjs|fonts\.googleapis)/.test(page + html), false);
  assert.match(html, /koreanSite_theme_v1/);
  assert.match(html, /data-theme-switch/);
  const siteNav = read("site-nav.js");
  assert.match(siteNav, /nav_nebula/);
  assert.match(siteNav, /nebula\.html/);
  assert.match(home, /SITE_NAV/);
  assert.match(translate, /SITE_NAV/);
  assert.match(page, /SITE_NAV/);
  assert.match(translate, /korean-site-auth-session/);
  assert.match(translate, /classList\.add\('signed'\)/);
  assert.match(page, /glossSpeakBtnHTML/);
  assert.match(page, /installKoSpeakDelegation/);
});
