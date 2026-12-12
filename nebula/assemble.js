/**
 * Build a nebula from on-device learning records.
 * This module only reads the object it is given. It does not fetch, upload, or invent items.
 */

export const LEARNING_STORAGE_KEY = "koreanSite_zhcn_draft_v01";

export const CATEGORIES = [
  "pronoun", "honorific", "particle", "title", "job_suffix", "noun", "verb",
  "adjective", "adverb", "number", "determiner", "conjunction", "interjection", "expression",
];

export const REGISTERS = ["daily", "written", "news"];

export const TOPICS = [
  "person", "vocab", "grammar_endings", "particle_topic", "speech_level", "pronunciation",
];

const PRACTICE_PREFIXES = [
  ["picwordrev:", "pic-word-reverse"],
  ["picword:", "pic-word"],
  ["listenmean:", "listen-meaning"],
  ["reading:", "reading"],
  ["choice:", "choice"],
  ["spell:", "spelling"],
  ["flash:", "flashcard"],
  ["match:", "match"],
  ["tile:", "tile"],
  ["dict:", "dict"],
];

const POS_KO_TO_CATEGORY = {
  "명사": "noun",
  "의존명사": "noun",
  "의존 명사": "noun",
  "동사": "verb",
  "보조동사": "verb",
  "보조 동사": "verb",
  "형용사": "adjective",
  "보조용용사": "adjective",
  "보조 형용사": "adjective",
  "부사": "adverb",
  "관형사": "determiner",
  "대명사": "pronoun",
  "감탄사": "interjection",
  "수사": "number",
  "조사": "particle",
};

export const GROUP_LABELS = {
  "category:pronoun": { zh: "代词", ko: "대명사", en: "Pronouns" },
  "category:honorific": { zh: "敬语/半语", ko: "높임/반말", en: "Honorific vs casual" },
  "category:particle": { zh: "助词形态", ko: "조사 형태", en: "Particle forms" },
  "category:title": { zh: "称呼", ko: "호칭", en: "Titles" },
  "category:job_suffix": { zh: "职业后缀", ko: "직업 접미사", en: "Job suffixes" },
  "category:noun": { zh: "名词", ko: "명사", en: "Nouns" },
  "category:verb": { zh: "动词", ko: "동사", en: "Verbs" },
  "category:adjective": { zh: "形容词", ko: "형용사", en: "Adjectives" },
  "category:adverb": { zh: "副词", ko: "부사", en: "Adverbs" },
  "category:number": { zh: "数词", ko: "수사", en: "Numbers" },
  "category:determiner": { zh: "指示词", ko: "관형사", en: "Determiners" },
  "category:conjunction": { zh: "连词", ko: "접속사", en: "Conjunctions" },
  "category:interjection": { zh: "感叹词", ko: "감탄사", en: "Interjections" },
  "category:expression": { zh: "常用表达", ko: "표현", en: "Expressions" },
  "topic:person": { zh: "人称与称呼", ko: "인칭·호칭", en: "Person and address" },
  "topic:vocab": { zh: "词汇", ko: "어휘", en: "Vocabulary" },
  "topic:grammar_endings": { zh: "语法/词尾", ko: "문법/어미", en: "Grammar / endings" },
  "topic:particle_topic": { zh: "助词", ko: "조사", en: "Particles" },
  "topic:speech_level": { zh: "敬语等级", ko: "높임법", en: "Honorific speech" },
  "topic:pronunciation": { zh: "发音", ko: "발음", en: "Pronunciation" },
  "register:daily": { zh: "日常口语", ko: "일상 구어", en: "Daily speech" },
  "register:written": { zh: "书面语", ko: "문어", en: "Written" },
  "register:news": { zh: "新闻", ko: "뉴스", en: "News" },
  "mode:reading": { zh: "阅读", ko: "읽기", en: "Reading" },
  "mode:choice": { zh: "词义选择", ko: "뜻 고르기", en: "Word meaning" },
  "mode:tile": { zh: "选词拼句", ko: "단어 맞추기", en: "Build a sentence" },
  "mode:match": { zh: "选项连线", ko: "뜻 연결", en: "Match words" },
  "mode:dict": { zh: "听写", ko: "받아쓰기", en: "Dictation" },
  "mode:pic-word": { zh: "看词选图", ko: "단어 보고 그림 고르기", en: "Word to picture" },
  "mode:pic-word-reverse": { zh: "看图选词", ko: "그림 보고 단어 고르기", en: "Picture to word" },
  "mode:listen-meaning": { zh: "听音选义", ko: "듣고 뜻 고르기", en: "Listen and choose meaning" },
  "mode:spelling": { zh: "拼写", ko: "철자", en: "Spelling" },
  "mode:flashcard": { zh: "文字闪卡", ko: "글자 플래시카드", en: "Text flashcards" },
  "kind:translate": { zh: "翻译收藏", ko: "번역 즐겨찾기", en: "Translation favorites" },
  "kind:ai": { zh: "AI 收藏", ko: "AI 즐겨찾기", en: "AI favorites" },
  "kind:compose": { zh: "选词造句", ko: "단어로 문장 만들기", en: "Made sentences" },
  "recorded:saved": { zh: "已保存的记录", ko: "저장된 기록", en: "Saved records" },
};

const AXIS_ORDER = ["category", "topic", "register", "mode", "kind", "recorded"];

export function categoryForPos(posKo) {
  return POS_KO_TO_CATEGORY[String(posKo || "").trim()] || "";
}

export function learningStorageKey(getItem) {
  const read = typeof getItem === "function" ? getItem : () => null;
  try {
    const raw = read(LEARNING_STORAGE_KEY + "_accounts");
    const accounts = raw ? JSON.parse(raw) : null;
    if (accounts && accounts.current && accounts.accounts && accounts.accounts[accounts.current]) {
      return LEARNING_STORAGE_KEY + "_acct_" + accounts.current;
    }
  } catch {
    return LEARNING_STORAGE_KEY;
  }
  return LEARNING_STORAGE_KEY;
}

export function readLearningRecord(getItem) {
  const key = learningStorageKey(getItem);
  let raw = null;
  try {
    raw = getItem(key);
  } catch {
    return { key, record: null, broken: true };
  }
  if (!raw) return { key, record: null, broken: false };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { key, record: null, broken: true };
    }
    return { key, record: parsed, broken: false };
  } catch {
    return { key, record: null, broken: true };
  }
}

export function catalogFromVocab(pack) {
  const items = pack && Array.isArray(pack.items) ? pack.items : [];
  const out = [];
  for (const item of items) {
    if (!item || typeof item.id !== "string" || !item.id) continue;
    const category = categoryForPos(item.posKo);
    const pos = String(item.posKo || "");
    const topic = pos === "어미" || pos === "접사" ? "grammar_endings" : "vocab";
    out.push({
      id: item.id,
      category,
      topic,
      register: "",
      ko: item.headwordKo || "",
      zh: item.glossZh || "",
      en: item.glossEn || "",
    });
  }
  return out;
}

export function catalogFromBuiltin(pack) {
  const out = [];
  const items = pack && Array.isArray(pack.items) ? pack.items : [];
  const grammar = pack && Array.isArray(pack.grammar) ? pack.grammar : [];
  for (const item of items) {
    if (!item || typeof item.id !== "string" || !item.id) continue;
    out.push({
      id: item.id,
      category: item.category || "",
      register: item.register || "",
      topic: item.topic || "person",
      ko: item.ko || "",
      zh: item.zh || "",
      en: item.en || "",
    });
  }
  for (const item of grammar) {
    if (!item || typeof item.id !== "string" || !item.id) continue;
    out.push({
      id: item.id,
      category: "",
      register: "",
      topic: "grammar_endings",
      ko: item.ko || "",
      zh: item.zh || "",
      en: item.en || "",
    });
  }
  return out;
}

function clip(value, max) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}

function indexCatalog(entries) {
  const map = new Map();
  for (const entry of entries || []) {
    if (entry && typeof entry.id === "string" && entry.id && !map.has(entry.id)) map.set(entry.id, entry);
  }
  return map;
}

function groupLabel(id, key) {
  return GROUP_LABELS[id] || { zh: key, ko: key, en: key };
}

function known(list, value) {
  return typeof value === "string" && list.includes(value) ? value : "";
}

function splitPracticeId(id) {
  for (const [prefix, mode] of PRACTICE_PREFIXES) {
    if (id.startsWith(prefix)) {
      return { mode, rest: id.slice(prefix.length) };
    }
  }
  return { mode: "", rest: id };
}

function lookupIdFor(rest) {
  const text = String(rest || "");
  const cut = text.indexOf("|");
  if (cut >= 0) return text.slice(cut + 1);
  return text;
}

function labelFrom(entry, fallback) {
  const text = (entry && (entry.ko || entry.zh || entry.en)) || "";
  return clip(text, 80) || fallback;
}

function emptyModel(dictationIndex, note) {
  return {
    empty: true,
    total: 0,
    groups: [],
    dictationIndex,
    note,
  };
}

function positiveDictation(record) {
  const value = Number(record && record.dictationIndex);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function assembleNebula(record, options = {}) {
  const hasReview = !!(options.review && options.review.items && Object.keys(options.review.items).length);
  const source = record && typeof record === "object" && !Array.isArray(record) ? record : (hasReview ? {} : null);
  const dictationIndex = positiveDictation(source);
  if (!source) return emptyModel(dictationIndex, "empty");
  const catalog = indexCatalog(options.catalog);
  const byId = new Map();

  function add(id, spec) {
    if (typeof id !== "string" || !id) return;
    const existing = byId.get(id);
    if (existing) {
      if (!existing.sources.includes(spec.source)) existing.sources.push(spec.source);
      return;
    }
    byId.set(id, {
      id,
      source: spec.source,
      sources: [spec.source],
      lookupId: spec.lookupId || "",
      mode: spec.mode || "",
      kind: spec.kind || "",
      category: spec.category || "",
      register: spec.register || "",
      topic: spec.topic || "",
      labelText: spec.labelText || "",
    });
  }

  const mistakes = source.mistakes && typeof source.mistakes === "object" ? source.mistakes : {};
  for (const id of Object.keys(mistakes)) {
    const row = mistakes[id];
    const count = row && typeof row === "object" ? Number(row.count) : 0;
    if (!(count > 0)) continue;
    add(id, { source: "mistakes" });
  }

  const queue = Array.isArray(source.reviewQueue) ? source.reviewQueue : [];
  for (const row of queue) {
    if (!row || typeof row.id !== "string" || !row.id) continue;
    add(row.id, { source: "reviewQueue" });
  }

  const seen = source.practice && source.practice.seen;
  if (seen && typeof seen === "object") {
    const ids = Array.isArray(seen) ? seen : Object.keys(seen).filter((id) => seen[id]);
    for (const id of ids) {
      if (typeof id === "string" && id) add(id, { source: "practice.seen" });
    }
  }

  // Spaced-repetition rows (korean_site_review_v1): every practised word, right or wrong.
  const reviewItems = options.review && typeof options.review === "object" && options.review.items ? options.review.items : {};
  for (const row of Object.values(reviewItems)) {
    if (!row || typeof row.itemId !== "string" || !row.itemId) continue;
    if (row.panel && row.panel !== "practice") continue;
    add(row.itemId, { source: "srs" });
  }

  const grammar = source.grammarExamples && typeof source.grammarExamples === "object" ? source.grammarExamples : {};
  for (const gid of Object.keys(grammar)) {
    const rows = grammar[gid];
    if (!Array.isArray(rows) || rows.length === 0) continue;
    add("grammar:" + gid, { source: "grammarExamples", lookupId: gid, kind: "grammar", topic: "grammar_endings" });
  }

  const sentences = Array.isArray(source.composedSentences) ? source.composedSentences : [];
  for (const row of sentences) {
    if (!row || typeof row !== "object") continue;
    const text = typeof row.text === "string" ? row.text.trim() : "";
    if (!row.id && !text) continue;
    const id = row.id ? "compose:" + row.id : "compose:" + text;
    add(id, { source: "composedSentences", kind: "compose", labelText: text });
  }

  const translations = Array.isArray(source.translateFavorites) ? source.translateFavorites : [];
  for (const row of translations) {
    if (!row || typeof row !== "object" || !row.id) continue;
    const text = row.original || row.translation || "";
    if (!String(text).trim()) continue;
    add("translate:" + row.id, { source: "translateFavorites", kind: "translate", labelText: String(text) });
  }

  const aiFavs = Array.isArray(source.aiFavorites) ? source.aiFavorites : [];
  for (const row of aiFavs) {
    if (!row || typeof row !== "object" || !row.id) continue;
    const text = typeof row.content === "string" ? row.content : "";
    if (!text.trim()) continue;
    add("ai:" + row.id, { source: "aiFavorites", kind: "ai", labelText: text });
  }

  if (byId.size === 0) return emptyModel(dictationIndex, "empty");

  const groups = new Map();
  for (const draft of byId.values()) {
    const practice = draft.kind ? { mode: "", rest: draft.id } : splitPracticeId(draft.id);
    const mode = draft.mode || practice.mode;
    const lookupKey = draft.lookupId || (draft.kind ? "" : lookupIdFor(practice.rest));
    const entry = lookupKey ? catalog.get(lookupKey) : null;
    let category = known(CATEGORIES, draft.category) || known(CATEGORIES, entry && entry.category);
    let topic = known(TOPICS, draft.topic) || known(TOPICS, entry && entry.topic);
    let register = known(REGISTERS, draft.register) || known(REGISTERS, entry && entry.register);
    if (draft.kind === "grammar") {
      category = "";
      topic = known(TOPICS, "grammar_endings");
    }
    if (draft.kind === "translate" || draft.kind === "ai" || draft.kind === "compose") {
      category = "";
      topic = "";
      register = "";
    }
    let axis = "recorded";
    let key = "saved";
    if (category) {
      axis = "category";
      key = category;
    } else if (topic) {
      axis = "topic";
      key = topic;
    } else if (register) {
      axis = "register";
      key = register;
    } else if (mode) {
      axis = "mode";
      key = mode;
    } else if (draft.kind === "translate" || draft.kind === "ai" || draft.kind === "compose") {
      axis = "kind";
      key = draft.kind;
    }
    const groupId = axis + ":" + key;
    const label = draft.labelText
      ? clip(draft.labelText, 80)
      : labelFrom(entry, draft.kind === "grammar" && entry ? entry.ko : lookupKey || draft.id);
    const item = {
      id: draft.id,
      lookupId: lookupKey || "",
      speakKo: entry && entry.ko ? entry.ko : "",
      label,
      sources: draft.sources,
      category: category || "",
      register: register || "",
      topic: topic || "",
      mode: mode || "",
      kind: draft.kind || "",
    };
    if (!groups.has(groupId)) {
      groups.set(groupId, {
        id: groupId,
        axis,
        key,
        label: groupLabel(groupId, key),
        items: [],
      });
    }
    groups.get(groupId).items.push(item);
  }

  const ordered = [...groups.values()].sort((a, b) => {
    const axisDelta = AXIS_ORDER.indexOf(a.axis) - AXIS_ORDER.indexOf(b.axis);
    if (axisDelta !== 0) return axisDelta;
    return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
  });
  for (const group of ordered) {
    group.items.sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : a.id < b.id ? -1 : 1));
  }
  const total = ordered.reduce((sum, group) => sum + group.items.length, 0);
  return {
    empty: total === 0,
    total,
    groups: ordered,
    dictationIndex,
    note: "ready",
  };
}

function hashString(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function fibonacci(index, count, radius) {
  if (count <= 1) return { x: 0, y: 0, z: 0 };
  const y = 1 - (2 * index) / (count - 1);
  const ring = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = Math.PI * (3 - Math.sqrt(5)) * index;
  return {
    x: radius * ring * Math.cos(theta),
    y: radius * y,
    z: radius * ring * Math.sin(theta),
  };
}

export function layoutNebula(model) {
  const groups = model && Array.isArray(model.groups) ? model.groups : [];
  const points = [];
  groups.forEach((group, groupIndex) => {
    const center = fibonacci(groupIndex, groups.length, 3.4);
    group.items.forEach((item, itemIndex) => {
      const hash = hashString(item.id + ":" + itemIndex);
      const radius = 0.28 + (hash % 100) / 100 * 0.62;
      const theta = ((hash >>> 8) % 1000) / 1000 * Math.PI * 2;
      const phi = ((hash >>> 16) % 1000) / 1000 * Math.PI;
      points.push({
        id: item.id,
        groupId: group.id,
        label: item.label,
        x: center.x + radius * Math.sin(phi) * Math.cos(theta),
        y: center.y + radius * Math.cos(phi),
        z: center.z + radius * Math.sin(phi) * Math.sin(theta),
      });
    });
  });
  return { empty: !points.length, points };
}

export function uiLangOf(record) {
  const lang = record && record.uiLang;
  return lang === "ko" || lang === "en" || lang === "zh" ? lang : "zh";
}
