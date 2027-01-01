/**
 * 开源分类词库与双语例句（data/open-vocab/）：
 * - 国立国语院分级词库 A/B/C + 2002 词频排序（공공누리 제1유형）
 * - 中文/韩文维基词典去重扩展词库（CC BY-SA 4.0，简体中文，按领域分类）
 * - Tatoeba 韩中双语例句库（CC BY 2.0 FR，保留原作者署名与原句链接）
 * - 固有词↔汉字词联想词库（CC BY-SA 4.0，仅词目对照，不含版权例句）
 *
 * 仅在打开「词库」页或解析错题/复习本中的 ov-* 词条时按需分片加载，不影响首屏速度。
 * 学习记录只存本机（沿用站内错题本与复习本），不登录也能使用。
 */
export const OPEN_VOCAB_MANIFEST_URL = "data/open-vocab/manifest.json";
export const OPEN_VOCAB_PREFS_KEY = "koreanSite_open_vocab_prefs_v1";

const PAGE_SIZE = 30;
const QUIZ_SIZE = 10;
const HANGUL = /[\uAC00-\uD7A3]/;
const STRICT_TRAD = /[們這為學書國說時會來經過進開關點體個見長發動實機業電網車門問間語讀寫聽講買賣錢銀醫藥頭臉髮麵魚鳥蟲樹葉風雲]/;

const L = {
  zh: {
    title: "开源分类词库与例句",
    intro: "全部来自已核验许可的开源语料与词典，按等级、领域与句型分类，按需分片加载，支持搜索、分页、韩语朗读与小测验。",
    summary: "共 {c} 大开源分库 · {n} 条词条与例句",
    collections: "开源词库分类",
    categories: "细分类别",
    all: "全部",
    search: "在当前分类里搜索（韩语 / 中文 / 汉字 / 作者）",
    searchPh: "输入韩语、中文释义或汉字…",
    quiz: "当前分类小测验（10 题）",
    loadingShard: "正在按需加载该分库…",
    loadFail: "该分库载入失败，请稍后重试。",
    count: "当前显示 {n} 条",
    empty: "没有找到匹配的内容，换个关键词或分类试试。",
    prev: "上一页",
    nextPage: "下一页",
    page: "第 {n} / {m} 页",
    speak: "朗读",
    quizTitle: "开源词库小测验",
    q: "第 {i} / {n} 题",
    bankProgress: "已复习 {r}/{n} · 已掌握 {m} · 第 {p}/{t} 页",
    right: "答对了！",
    wrong: "再记一下：正确答案是「{a}」",
    next: "下一题",
    exit: "退出测验",
    done: "本轮测验完成",
    score: "答对 {c} / {n} 题，答错的词已自动记入错题本和复习本。",
    again: "再来 10 题",
    back: "返回词库列表",
    grade: "{g} 级",
    rank: "词频 #{r}",
    nativeLabel: "固有词",
    sinoLabel: "汉字词",
    author: "作者：{a}",
    translator: "译者：{a}",
    tatoLink: "Tatoeba 原句 #{id}",
    licenseTitle: "开源许可与署名说明",
    licenseIntro: "以下开源资料均严格遵循原许可协议，不含教材词表、TOPIK 真题及受版权保护的出版物例句：",
    sourceLink: "来源",
    needMoreForQuiz: "当前分类词条不足 4 条，请切换到词量更多的分类再测验。",
  },
  en: {
    title: "Open-Source Categorized Vocabulary & Sentences",
    intro: "Vetted open-licensed Korean word lists and bilingual sentences, organized by level and topic, lazy-loaded per collection.",
    summary: "{c} open collections · {n} entries",
    collections: "Open-source collections",
    categories: "Categories",
    all: "All",
    search: "Search in current category (Korean / Chinese / Hanja)",
    searchPh: "Type Korean, Chinese, or Hanja…",
    quiz: "10-question quiz",
    loadingShard: "Loading collection…",
    loadFail: "Failed to load this collection. Please try again.",
    count: "{n} entries",
    empty: "No matching entries found.",
    prev: "Prev",
    nextPage: "Next",
    page: "Page {n} / {m}",
    speak: "Speak",
    quizTitle: "Open Vocabulary Quiz",
    q: "Question {i} / {n}",
    bankProgress: "Reviewed {r}/{n} · Mastered {m} · Page {p}/{t}",
    right: "Correct!",
    wrong: "Answer: {a}",
    next: "Next",
    exit: "Exit quiz",
    done: "Quiz finished",
    score: "Score: {c} / {n}. Missed words were added to your mistake & review books.",
    again: "Another 10",
    back: "Back to list",
    grade: "Grade {g}",
    rank: "Freq #{r}",
    nativeLabel: "Native",
    sinoLabel: "Sino-Korean",
    author: "Author: {a}",
    translator: "ZH: {a}",
    tatoLink: "Tatoeba #{id}",
    licenseTitle: "Open-Source Licenses & Attribution",
    licenseIntro: "All datasets follow their original open licenses with zero textbooks, TOPIK past papers, or copyrighted publication examples:",
    sourceLink: "Source",
    needMoreForQuiz: "At least 4 words are required for a quiz.",
  },
  ko: {
    title: "오픈소스 분류 단어장 및 예문",
    intro: "라이선스가 검증된 오픈소스 한국어 어휘와 한중 예문을 등급·분야별로 분류해 필요할 때만 불러옵니다.",
    summary: "총 {c}개 오픈소스 모음 · {n}개 항목",
    collections: "오픈소스 단어장 분류",
    categories: "세부 분류",
    all: "전체",
    search: "현재 분류에서 검색 (한국어 / 중국어 / 한자)",
    searchPh: "한국어, 중국어 뜻 또는 한자 입력…",
    quiz: "현재 분류 퀴즈 (10문제)",
    loadingShard: "분류 데이터를 불러오는 중…",
    loadFail: "데이터를 불러오지 못했어요. 다시 시도해 주세요.",
    count: "총 {n}개",
    empty: "일치하는 항목이 없습니다.",
    prev: "이전",
    nextPage: "다음",
    page: "{n} / {m} 페이지",
    speak: "발음",
    quizTitle: "오픈소스 어휘 퀴즈",
    q: "{i} / {n}번 문제",
    bankProgress: "복습 {r}/{n} · 숙달 {m} · {p}/{t} 페이지",
    right: "정답입니다!",
    wrong: "정답은 「{a}」입니다.",
    next: "다음 문제",
    exit: "퀴즈 나가기",
    done: "퀴즈 완료",
    score: "{c} / {n}개 정답! 틀린 단어는 오답노트와 복습장에 저장되었어요.",
    again: "10문제 더 풀기",
    back: "목록으로",
    grade: "{g}등급",
    rank: "빈도 #{r}",
    nativeLabel: "고유어",
    sinoLabel: "한자어",
    author: "작성자: {a}",
    translator: "번역: {a}",
    tatoLink: "Tatoeba 원문 #{id}",
    licenseTitle: "오픈소스 라이선스 및 출처 표시",
    licenseIntro: "모든 자료는 원 라이선스를 준수하며 교재·TOPIK 기출·저작권 예문을 포함하지 않습니다:",
    sourceLink: "출처",
    needMoreForQuiz: "퀴즈를 시작하려면 최소 4개 이상의 단어가 필요합니다.",
  },
};


/* 韩语 / 英语界面用的分库、细分类名称与说明（数据文件里只有中文字段）。 */
const KO_META = {
  "nikl-graded": { title: "국립국어원 등급별 어휘(A/B/C)", short: "국립국어원 등급", desc: "국립국어원 『한국어 학습용 어휘 목록(2003)』을 A/B/C 등급으로 나누고 2002년 현대 국어 사용 빈도 순으로 정렬했습니다. 중국어 뜻은 사이트 내 『한국어기초사전』 기준입니다.", attr: "국립국어원(2003) 「한국어 학습용 어휘 목록」 및 국립국어원(2002) 「현대 국어 사용 빈도 조사」 (공공누리 제1유형, 출처 표시); 중국어 뜻은 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR) 기준." },
  "wikt-ext": { title: "위키낱말사전 확장 어휘", short: "위키 확장 어휘", desc: "중국어·한국어 위키낱말사전(kaikki.org 추출본)에서 사이트 사전과 주제별 단어장에 없는 새 단어만 골라 분야별로 분류했습니다. 뜻은 중국어(간체)로 표시됩니다.", attr: "Wiktionary contributors (zh.wiktionary.org & ko.wiktionary.org) via kaikki.org (CC BY-SA 4.0, 저작자 표시 및 동일조건 변경허락)." },
  "tatoeba-ko-zh": { title: "한중 대역 예문(Tatoeba)", short: "한중 예문", desc: "Tatoeba 커뮤니티가 기여한 한국어·중국어 대역 예문입니다. 문장 길이와 상황별로 분류했으며, 문장마다 원작자 표시와 Tatoeba 원문 링크가 있습니다.", attr: "Tatoeba.org 및 예문 기여자 여러분 (CC BY 2.0 FR, 문장마다 원작자 표시와 Tatoeba 원문 링크 포함)." },
  "hanja-synonyms": { title: "고유어↔한자어 연결", short: "고유어↔한자어", desc: "사이트 사전에 모두 수록된 한국어 고유어와 같은 뜻의 한자어를 짝지은 자료입니다(출판물 인용 예문 제외). 중국어권 학습자가 한자어를 통해 고유어를 쉽게 외우도록 돕습니다.", attr: "hanjadict-data (ongocompany/hanjadict-data, CC BY-SA 4.0, 표제어 동의 관계만 사용, 저작권 예문 제외) + 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)." },
  "nikl-a": { title: "국립국어원 초급 A등급", desc: "국립국어원 학습용 기초 어휘 A등급, 현대 말뭉치 빈도순" },
  "nikl-b": { title: "국립국어원 중급 B등급", desc: "국립국어원 학습용 중급 어휘 B등급, 현대 말뭉치 빈도순" },
  "nikl-c": { title: "국립국어원 고급 C등급", desc: "국립국어원 학습용 고급 어휘 C등급, 현대 말뭉치 빈도순" },
  "wikt-life": { title: "일상과 생활", desc: "음식, 몸, 동식물, 자연, 가정, 이동 관련 확장 어휘" },
  "wikt-society": { title: "사회·문화와 제도", desc: "역사, 경제, 법률, 교육, 예술, 체육, 문화 어휘" },
  "wikt-tech": { title: "과학기술과 현대 생활", desc: "컴퓨터, 과학, 의학, 수학, 공학, 현대 개념" },
  "wikt-verb": { title: "동사와 동작", desc: "위키낱말사전에 수록된 확장 한국어 동사" },
  "wikt-adj": { title: "형용사와 부사", desc: "위키낱말사전에 수록된 확장 형용사와 부사" },
  "wikt-proper": { title: "고유명사와 지명", desc: "나라, 도시, 지역, 언어, 고유 명칭" },
  "wikt-idiom": { title: "성어와 관용 표현", desc: "사자성어, 속담, 고정 표현과 관용 표현" },
  "wikt-general": { title: "기타 확장 어휘", desc: "그 밖의 실용 확장 명사와 표제어" },
  "tato-basic": { title: "짧은 입문 문장", desc: "짧고 자주 쓰는 문장, 초보자의 따라 읽기와 기본 문형 익히기에 적합" },
  "tato-question": { title: "자주 쓰는 질문과 대화", desc: "일상적인 질문, 확인, 요청, 대화 표현" },
  "tato-daily": { title: "일상 회화와 생활", desc: "음식, 시간, 이동, 감정, 생활 장면 예문" },
  "tato-advanced": { title: "심화 긴 문장과 표현", desc: "긴 복문, 문어체 서술, 심화 문형" },
  "hsyn-basic": { title: "초급 고유어↔한자어", desc: "기초 고빈도 고유어에 대응하는 한자어" },
  "hsyn-mid": { title: "중급 고유어↔한자어", desc: "중급 고유어와 같은 뜻의 한자어 대조" },
  "hsyn-adv": { title: "고급·확장 연결", desc: "고급 문어체와 더 많은 고유어↔한자어 대조" },
};
const EN_META = {
  "nikl-graded": { title: "NIKL graded vocabulary (A/B/C)", short: "NIKL graded", desc: "National Institute of Korean Language learner vocabulary list (2003), graded A/B/C and sorted by 2002 modern corpus frequency. Chinese glosses follow the site's Korean Basic Dictionary.", attr: "국립국어원(2003) 「한국어 학습용 어휘 목록」 및 국립국어원(2002) 「현대 국어 사용 빈도 조사」 (KOGL Type 1, attribution); Chinese glosses aligned with 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)." },
  "wikt-ext": { title: "Wiktionary extended vocabulary", short: "Wiktionary extra", desc: "New words from Chinese and Korean Wiktionary (kaikki.org export) not yet in the site dictionary or themed lists, grouped by field. Glosses are in Simplified Chinese.", attr: "Wiktionary contributors (zh.wiktionary.org & ko.wiktionary.org) via kaikki.org (CC BY-SA 4.0, attribution and share-alike)." },
  "tatoeba-ko-zh": { title: "Korean–Chinese sentences (Tatoeba)", short: "Bilingual sentences", desc: "Korean–Chinese sentence pairs contributed by the Tatoeba community, grouped by length and situation, each with author credit and a link to the original sentence.", attr: "Tatoeba.org and sentence contributors (CC BY 2.0 FR, each sentence keeps its author credit and Tatoeba link)." },
  "hanja-synonyms": { title: "Native ↔ Sino-Korean pairs", short: "Native↔Sino", desc: "Korean native words paired with Sino-Korean words of the same meaning, both in the site dictionary (no quoted publication examples). Helps Chinese speakers learn native words through Sino-Korean words.", attr: "hanjadict-data (ongocompany/hanjadict-data, CC BY-SA 4.0, headword synonym relations only, no copyrighted examples) + 국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)." },
  "nikl-a": { title: "NIKL beginner A", desc: "NIKL basic learner vocabulary, grade A, by corpus frequency" },
  "nikl-b": { title: "NIKL intermediate B", desc: "NIKL intermediate learner vocabulary, grade B, by corpus frequency" },
  "nikl-c": { title: "NIKL advanced C", desc: "NIKL advanced learner vocabulary, grade C, by corpus frequency" },
  "wikt-life": { title: "Daily life", desc: "Food, body, animals and plants, nature, home and travel" },
  "wikt-society": { title: "Society, culture & institutions", desc: "History, economy, law, education, art, sports and culture" },
  "wikt-tech": { title: "Technology & modern life", desc: "Computers, science, medicine, math, engineering and modern concepts" },
  "wikt-verb": { title: "Verbs & actions", desc: "Extended Korean verbs from Wiktionary" },
  "wikt-adj": { title: "Adjectives & adverbs", desc: "Extended adjectives and adverbs from Wiktionary" },
  "wikt-proper": { title: "Proper nouns & places", desc: "Countries, cities, regions, languages and proper names" },
  "wikt-idiom": { title: "Idioms & set phrases", desc: "Four-character idioms, proverbs, set phrases and idiomatic expressions" },
  "wikt-general": { title: "Other extended words", desc: "Remaining practical extended nouns and entries" },
  "tato-basic": { title: "Short starter sentences", desc: "Short, frequent sentences for beginners" },
  "tato-question": { title: "Common questions & exchanges", desc: "Everyday questions, confirmation, requests and dialogue" },
  "tato-daily": { title: "Daily conversation & life", desc: "Food, time, travel, feelings and daily situations" },
  "tato-advanced": { title: "Advanced long sentences", desc: "Longer compound sentences and advanced patterns" },
  "hsyn-basic": { title: "Beginner native ↔ Sino-Korean", desc: "Sino-Korean matches for basic high-frequency native words" },
  "hsyn-mid": { title: "Intermediate native ↔ Sino-Korean", desc: "Intermediate native words and Sino-Korean synonyms" },
  "hsyn-adv": { title: "Advanced & extended pairs", desc: "Advanced written style and more native ↔ Sino-Korean pairs" },
};

function fmt(tpl, map) {
  return String(tpl || "").replace(/\{(\w+)\}/g, (_, k) => (map && map[k] != null ? String(map[k]) : ""));
}

const POS_TO_CAT = {
  "명사": "noun", "동사": "verb", "형용사": "adjective", "부사": "adverb",
  "관형사": "determiner", "대명사": "pronoun", "감탄사": "interjection",
  "수사": "number", "의존 명사": "noun", "고유명사": "noun",
  "보조 용언": "verb", "관용구": "expression", "속담": "expression",
};

/** 把开源词库词条转成站内通用的复习/错题词条格式 */
export function toReviewItem(raw, collectionId) {
  const koDisplay = collectionId === "hanja-synonyms" && raw.sinoKo
    ? raw.ko + " ↔ " + raw.sinoKo + (raw.hanja ? " (" + raw.hanja + ")" : "")
    : raw.ko;
  const level = raw.grade === "A" ? "초급" : raw.grade === "B" ? "중급" : raw.grade === "C" ? "고급" : "";
  return {
    id: raw.id,
    ko: koDisplay,
    speakText: raw.ko,
    sinoKo: raw.sinoKo || "",
    zh: raw.zh,
    en: raw.zh,
    hanja: raw.hanja || "",
    pos: raw.pos || "",
    grade: raw.grade || "",
    rank: raw.rank || null,
    level,
    category: POS_TO_CAT[raw.pos] || "noun",
    topic: "open_vocab",
    source: "open-vocab",
    collectionId,
    cat: raw.cat || "",
    example: raw.exKo ? { ko: raw.exKo, zh: raw.exZh || "", en: raw.exZh || "" } : null,
  };
}

/** 校验 manifest 与各分片数据（纯函数，可在 Node 测试里直接调用） */
export function validateOpenVocab(manifest, shardsById) {
  const errs = [];
  if (!manifest || !Array.isArray(manifest.collections) || !manifest.collections.length) {
    return ["manifest has no collections"];
  }
  const seenIds = new Set();
  for (const col of manifest.collections) {
    if (!col.id || !col.titleZh || !col.license || !col.attribution) {
      errs.push("collection missing metadata: " + col.id);
    }
    const shard = shardsById && shardsById[col.id];
    if (!shard || !Array.isArray(shard.items) || !shard.items.length) {
      errs.push("missing or empty shard: " + col.id);
      continue;
    }
    if (shard.items.length !== col.count) {
      errs.push(col.id + " count mismatch: manifest=" + col.count + " shard=" + shard.items.length);
    }
    const catCounts = {};
    for (const it of shard.items) {
      if (!it.id || !String(it.id).startsWith("ov-")) errs.push("bad id: " + it.id);
      if (seenIds.has(it.id)) errs.push("dup id: " + it.id);
      seenIds.add(it.id);
      if (!it.ko || !HANGUL.test(it.ko)) errs.push(it.id + " ko missing hangul");
      if (!it.zh || !String(it.zh).trim()) errs.push(it.id + " missing zh");
      if (STRICT_TRAD.test((it.zh || "") + (it.exZh || ""))) {
        errs.push(it.id + " contains unconverted traditional char: " + it.zh);
      }
      if (col.id === "tatoeba-ko-zh") {
        if (!it.koId || !it.koAuthor) errs.push(it.id + " missing tatoeba attribution");
      }
      if (col.id === "hanja-synonyms") {
        if (!it.sinoKo || !it.hanja) errs.push(it.id + " missing sinoKo/hanja");
      }
      catCounts[it.cat] = (catCounts[it.cat] || 0) + 1;
    }
    for (const c of col.categories || []) {
      if ((catCounts[c.id] || 0) !== c.count) {
        errs.push(col.id + "/" + c.id + " cat count mismatch: manifest=" + c.count + " actual=" + (catCounts[c.id] || 0));
      }
    }
  }
  return errs;
}

const OV_HAY_CACHE = new WeakMap();
function openVocabHay(it) {
  let hay = OV_HAY_CACHE.get(it);
  if (hay === undefined) {
    hay = [
      it.ko, it.zh, it.hanja, it.sinoKo, it.pos, it.grade, it.koAuthor, it.zhAuthor, it.exKo, it.exZh
    ].filter(Boolean).join(" ").toLowerCase();
    OV_HAY_CACHE.set(it, hay);
  }
  return hay;
}

/** 按类别 + 关键词筛选 */
export function filterOpenVocabItems(items, catId, query) {
  const list = Array.isArray(items) ? items : [];
  const byCat = !catId || catId === "all" ? list : list.filter((it) => it.cat === catId);
  const q = String(query || "").trim().toLowerCase();
  if (!q) return byCat;
  return byCat.filter((it) => openVocabHay(it).includes(q));
}

/** 从词池里生成最多 count 道 4 选 1 测验题 */
export function buildOpenVocabQuiz(pool, count = QUIZ_SIZE, rand = Math.random) {
  const src = (Array.isArray(pool) ? pool : []).filter((x) => x && x.ko && x.zh);
  if (src.length < 4) return [];
  const shuffled = src.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = shuffled.slice(0, Math.min(count, shuffled.length));
  return picked.map((target) => {
    const distractors = [];
    const usedLabels = new Set([target.zh]);
    const cand = src.slice();
    for (let i = cand.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [cand[i], cand[j]] = [cand[j], cand[i]];
    }
    for (const c of cand) {
      if (c.id === target.id || usedLabels.has(c.zh)) continue;
      usedLabels.add(c.zh);
      distractors.push({ label: c.zh, correct: false });
      if (distractors.length === 3) break;
    }
    const options = [{ label: target.zh, correct: true }, ...distractors];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { item: target, options };
  });
}

/** 在「词库」页挂载开源分类词库 UI */
export function mountOpenVocab(host, deps) {
  const esc = deps.esc;
  const manifest = deps.manifest;
  const collections = manifest.collections || [];
  const totalCount = collections.reduce((s, c) => s + (c.count || 0), 0);
  const lang = () => (deps.uiLang && (deps.uiLang() === "ko" || deps.uiLang() === "en") ? deps.uiLang() : "zh");
  const T = (k, o) => fmt(L[lang()][k], o);

  function reviewMasteryLookup() {
    const out = {};
    try {
      const raw = deps.storage && deps.storage.getItem("korean_site_review_v1");
      const parsed = raw ? JSON.parse(raw) : null;
      const items = parsed && parsed.items && typeof parsed.items === "object" ? parsed.items : {};
      for (const it of Object.values(items)) {
        if (!it || !it.itemId) continue;
        const step = Math.max(0, Math.floor(Number(it.step) || 0));
        const id = String(it.itemId);
        if (!(id in out) || step > out[id]) out[id] = step;
      }
    } catch (e) { /* private mode */ }
    return out;
  }
  function learnProgressHTML(kind, label, done, total, pct) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    return '<div class="learn-progress" data-progress="' + kind + '">'
      + '<span class="learn-progress-label">' + esc(label) + '</span>'
      + '<div class="learn-progress-track" role="progressbar" aria-label="' + esc(label) + '" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '">'
      + '<span class="learn-progress-fill" style="width:' + p + '%"></span></div>'
      + '<strong class="learn-progress-pct">' + p + '%</strong></div>';
  }
  function quizProgressHTML(qz) {
    const n = qz.questions.length || 0;
    const i = Math.min(qz.index + 1, n);
    const done = Math.min(qz.index + (qz.answered ? 1 : 0), n);
    return learnProgressHTML("quiz", T("q", { i: i, n: n }), done, n, n ? (done / n) * 100 : 0);
  }
  function bankProgressHTML(pool, page, pages) {
    const m = reviewMasteryLookup();
    let reviewed = 0, mastered = 0;
    for (const it of pool) {
      const id = String(it.id);
      if (id in m) { reviewed += 1; if (m[id] >= 4) mastered += 1; }
    }
    const n = pool.length;
    return learnProgressHTML("bank", T("bankProgress", { r: reviewed, n: n, m: mastered, p: page, t: pages }), reviewed, n, n ? (reviewed / n) * 100 : 0);
  }
  const metaPack = () => (lang() === "ko" ? KO_META : lang() === "en" ? EN_META : null);
  const metaTitle = (m, short) => {
    if (!m) return "";
    const pack = metaPack();
    const hit = pack && pack[m.id];
    if (hit) return (short && hit.short) || hit.title;
    return (short && m.shortZh) || m.titleZh;
  };
  const metaDesc = (m) => {
    if (!m) return "";
    const pack = metaPack();
    const hit = pack && pack[m.id];
    return hit && hit.desc ? hit.desc : (m.descZh || "");
  };
  const metaAttr = (m) => {
    const pack = metaPack();
    const hit = pack && pack[m.id];
    return hit && hit.attr ? hit.attr : m.attribution;
  };
  // 中文释义是学习内容：韩语/英语界面标明它是中文意思，老师一眼能看懂。
  const zhGloss = (zh) => {
    const text = String(zh == null ? "" : zh);
    if (!text) return "";
    if (lang() === "ko") return '<span class="muted ov-zh-label">중국어 뜻: </span><span lang="zh-CN">' + esc(text) + "</span>";
    if (lang() === "en") return '<span class="muted ov-zh-label">Chinese: </span><span lang="zh-CN">' + esc(text) + "</span>";
    return esc(text);
  };

  const ui = {
    colId: collections[0] ? collections[0].id : "",
    catId: "all",
    q: "",
    page: 1,
    quiz: null,
    loading: false,
    error: false,
  };

  try {
    const saved = JSON.parse((deps.storage && deps.storage.getItem(OPEN_VOCAB_PREFS_KEY)) || "null");
    if (saved && collections.some((c) => c.id === saved.colId)) {
      ui.colId = saved.colId;
      const col = collections.find((c) => c.id === ui.colId);
      if (saved.catId === "all" || (col && (col.categories || []).some((ct) => ct.id === saved.catId))) {
        ui.catId = saved.catId;
      }
    }
  } catch (e) { /* ignore */ }

  const savePrefs = () => {
    try {
      deps.storage && deps.storage.setItem(OPEN_VOCAB_PREFS_KEY, JSON.stringify({ colId: ui.colId, catId: ui.catId }));
    } catch (e) { /* private mode */ }
  };

  const activeCol = () => collections.find((c) => c.id === ui.colId) || collections[0];

  function ensureActiveShard() {
    const col = activeCol();
    if (!col) return;
    if (deps.getShard(col.id)) {
      ui.loading = false;
      ui.error = false;
      paint();
      return;
    }
    ui.loading = true;
    ui.error = false;
    paint();
    deps.loadShard(col).then((ok) => {
      if (ui.colId !== col.id) return;
      ui.loading = false;
      ui.error = !ok;
      paint();
    });
  }

  function renderCard(it, col) {
    const speakBtn = (text, label) =>
      '<button type="button" class="btn ghost ov-speak" data-ko="' + esc(text) + '" aria-label="' + esc(T("speak") + " " + text) + '" style="padding:4px 10px;font-size:0.85em">🔊 ' + esc(label || T("speak")) + '</button>';
    const askAiBtn = (koText, meaningText) => {
      const api = window.__koreanSite;
      const label = api && api.t ? api.t("askAiMemberBtn") : "Ask AI Tutor (Member)";
      const prompt = api && api.askAiPromptForWord ? api.askAiPromptForWord(koText, meaningText || "") : String(koText || "");
      return prompt ? '<button type="button" class="btn ghost ask-ai-btn" data-ask-ai="' + esc(prompt) + '">✨ ' + esc(label) + '</button>' : "";
    };

    if (col.id === "tatoeba-ko-zh") {
      const catMeta = (col.categories || []).find((c) => c.id === it.cat);
      const url = "https://tatoeba.org/en/sentences/show/" + encodeURIComponent(it.koId);
      return '<div class="card ov-card" data-id="' + esc(it.id) + '">'
        + '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px">'
        + '<div style="font-size:1.18em;font-weight:700;line-height:1.45">' + esc(it.ko) + '</div>'
        + speakBtn(it.ko)
        + '</div>'
        + '<div style="margin-top:6px;font-size:1.02em">' + zhGloss(it.zh) + '</div>'
        + '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
        + (catMeta ? '<span class="badge">' + esc(metaTitle(catMeta)) + '</span>' : '')
        + '<span class="muted" style="font-size:0.85em">' + esc(T("author", { a: it.koAuthor })) + ' · ' + esc(T("translator", { a: it.zhAuthor })) + '</span>'
        + '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="muted" style="font-size:0.85em;text-decoration:underline">' + esc(T("tatoLink", { id: it.koId })) + '</a>'
        + askAiBtn(it.ko, it.zh)
        + '</div></div>';
    }

    if (col.id === "hanja-synonyms") {
      return '<div class="card ov-card" data-id="' + esc(it.id) + '">'
        + '<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
        + '<div style="font-size:1.15em;font-weight:700">'
        + '<span class="badge" style="margin-right:6px">' + esc(T("nativeLabel")) + '</span>' + esc(it.ko)
        + ' <span class="muted">↔</span> '
        + '<span class="badge" style="margin-right:6px">' + esc(T("sinoLabel")) + '</span>' + esc(it.sinoKo)
        + (it.hanja ? ' <span class="muted">(' + esc(it.hanja) + ')</span>' : '')
        + '</div>'
        + '<div class="row" style="gap:6px">' + speakBtn(it.ko, it.ko) + speakBtn(it.sinoKo, it.sinoKo) + '</div>'
        + '</div>'
        + '<div style="margin-top:6px">' + zhGloss(it.zh) + '</div>'
        + '<div class="card-ai-foot">' + (it.pos ? '<span class="badge">' + esc(it.pos) + '</span>' : '') + askAiBtn(it.ko + ' / ' + it.sinoKo, it.zh) + '</div>'
        + '</div>';
    }

    // Standard vocab card (nikl-graded, wikt-ext)
    const badges = [];
    if (it.grade) badges.push('<span class="badge">' + esc(T("grade", { g: it.grade })) + '</span>');
    if (it.rank) badges.push('<span class="badge">' + esc(T("rank", { r: it.rank })) + '</span>');
    if (it.pos) badges.push('<span class="badge">' + esc(it.pos) + '</span>');
    if (it.hanja) badges.push('<span class="badge hanja">' + esc(it.hanja) + '</span>');
    if (col.id === "wikt-ext") {
      const catMeta = (col.categories || []).find((c) => c.id === it.cat);
      if (catMeta) badges.push('<span class="badge">' + esc(metaTitle(catMeta)) + '</span>');
    }

    return '<div class="card ov-card" data-id="' + esc(it.id) + '">'
      + '<div class="row" style="justify-content:space-between;align-items:center;gap:8px">'
      + '<div class="ko-big" style="margin:0">' + esc(it.ko) + '</div>'
      + speakBtn(it.ko)
      + '</div>'
      + '<div style="margin-top:6px;font-size:1.02em">' + zhGloss(it.zh) + '</div>'
      + (badges.length ? '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">' + badges.join("") + '</div>' : '')
      + (it.exKo ? '<div class="muted" style="margin-top:8px;font-size:0.92em"><div>' + esc(it.exKo) + '</div>' + (it.exZh ? '<div>' + zhGloss(it.exZh) + '</div>' : '') + '</div>' : '')
      + '<div class="card-ai-foot">' + askAiBtn(it.ko, it.zh) + '</div>'
      + '</div>';
  }

  function renderLicenseBox() {
    const itemsHtml = collections.map((c) =>
      '<li style="margin-bottom:4px"><strong>' + esc(metaTitle(c)) + '</strong>' + (lang() === 'zh' ? '（' : ' (') + esc(c.license) + (lang() === 'zh' ? '）：' : '): ')
      + esc(metaAttr(c))
      + (c.sourceUrl ? ' <a href="' + esc(c.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(T("sourceLink")) + '</a>' : '')
      + '</li>'
    ).join("");
    return '<details id="ov-license-box" open style="margin-top:12px">'
      + '<summary style="cursor:pointer;font-weight:600">' + esc(T("licenseTitle")) + '</summary>'
      + '<p class="muted" style="margin:6px 0">' + esc(T("licenseIntro")) + '</p>'
      + '<ul class="muted" style="margin:0;padding-left:18px;font-size:0.88em;line-height:1.5">' + itemsHtml + '</ul>'
      + '</details>';
  }

  function paintQuiz() {
    const qz = ui.quiz;
    const col = activeCol();
    if (qz.index >= qz.questions.length) {
      if (qz.questions.length > 0 && qz.correct === qz.questions.length && window.__koreanSite && window.__koreanSite.recordRetentionEvent) {
        window.__koreanSite.recordRetentionEvent("quiz_perfect");
      }
      host.innerHTML = '<div class="card open-vocab" id="open-vocab-root"><h2>' + esc(T("done")) + '</h2>'
        + '<p>' + esc(T("score", { c: qz.correct, n: qz.questions.length })) + '</p>'
        + '<div class="row"><button type="button" class="btn" id="ov-again">' + esc(T("again")) + '</button> '
        + '<button type="button" class="btn secondary" id="ov-back">' + esc(T("back")) + '</button></div></div>';
      host.querySelector("#ov-again").onclick = () => startQuiz();
      host.querySelector("#ov-back").onclick = () => { ui.quiz = null; paint(); };
      return;
    }
    const q = qz.questions[qz.index];
    const it = q.item;
    const reviewIt = toReviewItem(it, col.id);
    let h = '<div class="card open-vocab" id="open-vocab-root"><h2>' + esc(T("quizTitle")) + ' · ' + esc(metaTitle(col, true)) + '</h2>'
      + quizProgressHTML(qz)
      + '<div class="row" style="align-items:center;gap:10px;margin:8px 0">'
      + '<div class="ko-big" style="margin:0">' + esc(reviewIt.ko) + '</div>'
      + '<button type="button" class="btn ghost ov-speak" data-ko="' + esc(it.ko) + '">🔊 ' + esc(T("speak")) + '</button>'
      + '</div>'
      + (lang() === 'ko' ? '<p class="muted ov-zh-label">선택지는 중국어 뜻입니다.</p>' : (lang() === 'en' ? '<p class="muted ov-zh-label">Options are Chinese meanings.</p>' : ''))
      + '<div class="choices" id="ov-choices">';
    q.options.forEach((o, i) => {
      h += '<button type="button" class="btn secondary choice" data-i="' + i + '"' + (qz.answered ? " disabled" : "") + (lang() === 'zh' ? '' : ' lang="zh-CN"') + '>' + esc(o.label) + '</button> ';
    });
    h += '</div><div id="ov-result" role="status" aria-live="polite"></div>'
      + '<div class="row" style="margin-top:10px">'
      + (qz.answered ? '<button type="button" class="btn" id="ov-next">' + esc(T("next")) + '</button> ' : "")
      + '<button type="button" class="btn ghost" id="ov-exit">' + esc(T("exit")) + '</button></div></div>';
    host.innerHTML = h;

    const res = host.querySelector("#ov-result");
    if (qz.answered) {
      host.querySelectorAll("#ov-choices .choice").forEach((b, i) => {
        if (q.options[i].correct) b.classList.add("correct");
        else if (i === qz.picked) b.classList.add("wrong");
      });
      const ok = q.options[qz.picked] && q.options[qz.picked].correct;
      const right = q.options.find((o) => o.correct);
      res.innerHTML = '<p class="' + (ok ? "result-ok" : "result-bad") + '">' + esc(ok ? T("right") : T("wrong", { a: right.label })) + '</p>';
    }

    host.querySelectorAll(".ov-speak").forEach((b) => {
      b.onclick = () => deps.speakKo && deps.speakKo(b.dataset.ko);
    });
    host.querySelectorAll("#ov-choices .choice").forEach((b) => {
      b.onclick = () => {
        if (qz.answered) return;
        qz.answered = true;
        qz.picked = Number(b.dataset.i);
        const pick = q.options[qz.picked];
        const right = q.options.find((o) => o.correct);
        if (pick.correct) {
          qz.correct += 1;
          deps.onCorrect && deps.onCorrect(reviewIt, pick.label);
        } else {
          deps.onMistake && deps.onMistake(reviewIt, pick.label, right.label);
        }
        paintQuiz();
      };
    });
    const nx = host.querySelector("#ov-next");
    if (nx) nx.onclick = () => { qz.index += 1; qz.answered = false; qz.picked = null; paintQuiz(); };
    host.querySelector("#ov-exit").onclick = () => { ui.quiz = null; paint(); };
  }

  function startQuiz() {
    const col = activeCol();
    const shard = col && deps.getShard(col.id);
    if (!shard) return;
    const pool = filterOpenVocabItems(shard.items, ui.catId, "");
    const questions = buildOpenVocabQuiz(pool, QUIZ_SIZE, Math.random);
    if (!questions.length) {
      deps.toast && deps.toast(T("needMoreForQuiz"));
      return;
    }
    ui.quiz = { questions, index: 0, correct: 0, answered: false, picked: null };
    paintQuiz();
  }

  function paint() {
    if (ui.quiz) { paintQuiz(); return; }
    const col = activeCol();
    const shard = col ? deps.getShard(col.id) : null;
    const colChip = (c) =>
      '<button type="button" class="chip soft' + (ui.colId === c.id ? " active" : "") + '" data-col="' + esc(c.id) + '">'
      + esc(metaTitle(c, true)) + ' · ' + c.count + '</button>';

    const catChip = (id, label, count) =>
      '<button type="button" class="chip soft' + (ui.catId === id ? " active" : "") + '" data-cat="' + esc(id) + '">'
      + esc(label) + ' · ' + count + '</button>';

    const cats = (col && col.categories) || [];
    const activeCatMeta = ui.catId !== "all" ? cats.find((c) => c.id === ui.catId) : null;

    let bodyHtml = "";
    let cardsHtml = "";
    if (ui.loading) {
      bodyHtml = '<p class="muted" role="status" aria-live="polite">' + esc(T("loadingShard")) + '</p>';
    } else if (ui.error || !shard) {
      bodyHtml = '<p class="result-bad" role="status" aria-live="polite">' + esc(T("loadFail")) + '</p>';
    } else {
      const pool = filterOpenVocabItems(shard.items, ui.catId, ui.q);
      const pages = Math.max(1, Math.ceil(pool.length / PAGE_SIZE));
      if (ui.page > pages) ui.page = pages;
      if (ui.page < 1) ui.page = 1;
      const slice = pool.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
      const pager = pool.length > PAGE_SIZE
        ? '<div class="dict-pager">'
          + '<button type="button" class="btn ghost ov-prev"' + (ui.page <= 1 ? " disabled" : "") + '>' + esc(T("prev")) + '</button>'
          + '<span class="muted">' + esc(T("page", { n: ui.page, m: pages })) + '</span>'
          + '<button type="button" class="btn ghost ov-next-page"' + (ui.page >= pages ? " disabled" : "") + '>' + esc(T("nextPage")) + '</button>'
          + '</div>'
        : "";
      bodyHtml =
        '<div class="field"><label for="ov-search">' + esc(T("search")) + '</label>'
        + '<input id="ov-search" type="search" value="' + esc(ui.q) + '" placeholder="' + esc(T("searchPh")) + '" autocomplete="off"></div>'
        + (col.kind === "vocab"
          ? '<div class="row"><button type="button" class="btn" id="ov-quiz">' + esc(T("quiz")) + '</button></div>'
          : '')
        + '<p class="muted" id="ov-count">' + esc(T("count", { n: pool.length })) + (pool.length ? "" : " · " + esc(T("empty"))) + '</p>';
      cardsHtml = '<div id="ov-cards">' + bankProgressHTML(pool, ui.page, pages) + pager + slice.map((it) => renderCard(it, col)).join("") + pager + '</div>';
    }

    host.innerHTML =
      '<div class="card open-vocab" id="open-vocab-root">'
      + '<h2>' + esc(T("title")) + '</h2>'
      + '<p class="muted">' + esc(T("intro")) + '</p>'
      + '<p class="ov-summary"><strong>' + esc(T("summary", { c: collections.length, n: totalCount })) + '</strong></p>'
      + '<div class="chip-row" id="ov-collections" role="group" aria-label="' + esc(T("collections")) + '">'
      + collections.map(colChip).join("")
      + '</div>'
      + (col ? '<p class="muted" style="margin-top:6px">' + esc(metaDesc(col)) + '</p>' : '')
      + (cats.length
        ? '<div class="chip-row" id="ov-cats" role="group" aria-label="' + esc(T("categories")) + '" style="margin-top:8px">'
          + catChip("all", T("all"), col.count)
          + cats.map((ct) => catChip(ct.id, metaTitle(ct), ct.count)).join("")
          + '</div>'
        : '')
      + (activeCatMeta ? '<p class="muted" style="margin-top:4px">' + esc(metaDesc(activeCatMeta)) + '</p>' : '')
      + bodyHtml
      + renderLicenseBox()
      + '</div>'
      + cardsHtml;

    host.querySelectorAll("#ov-collections .chip").forEach((b) => {
      b.onclick = () => {
        if (ui.colId === b.dataset.col) return;
        ui.colId = b.dataset.col;
        ui.catId = "all";
        ui.q = "";
        ui.page = 1;
        ui.quiz = null;
        savePrefs();
        ensureActiveShard();
      };
    });
    host.querySelectorAll("#ov-cats .chip").forEach((b) => {
      b.onclick = () => {
        ui.catId = b.dataset.cat;
        ui.page = 1;
        savePrefs();
        paint();
      };
    });
    let searchTimer = null;
    function bindCardsEvents(root) {
      root.querySelectorAll(".ov-prev").forEach((b) => { b.onclick = () => { ui.page -= 1; paintCardsOnly(); }; });
      root.querySelectorAll(".ov-next-page").forEach((b) => { b.onclick = () => { ui.page += 1; paintCardsOnly(); }; });
      root.querySelectorAll(".ov-speak").forEach((b) => {
        b.onclick = () => deps.speakKo && deps.speakKo(b.dataset.ko);
      });
    }
    function paintCardsOnly() {
      const c = activeCol();
      const sh = c ? deps.getShard(c.id) : null;
      const cardsEl = host.querySelector("#ov-cards");
      const countEl = host.querySelector("#ov-count");
      if (!sh || !cardsEl) { paint(); return; }
      const pool = filterOpenVocabItems(sh.items, ui.catId, ui.q);
      const pages = Math.max(1, Math.ceil(pool.length / PAGE_SIZE));
      if (ui.page > pages) ui.page = pages;
      if (ui.page < 1) ui.page = 1;
      const slice = pool.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
      const pager = pool.length > PAGE_SIZE
        ? '<div class="dict-pager">'
          + '<button type="button" class="btn ghost ov-prev"' + (ui.page <= 1 ? " disabled" : "") + '>' + esc(T("prev")) + '</button>'
          + '<span class="muted">' + esc(T("page", { n: ui.page, m: pages })) + '</span>'
          + '<button type="button" class="btn ghost ov-next-page"' + (ui.page >= pages ? " disabled" : "") + '>' + esc(T("nextPage")) + '</button>'
          + '</div>'
        : "";
      if (countEl) countEl.textContent = T("count", { n: pool.length }) + (pool.length ? "" : " · " + T("empty"));
      cardsEl.innerHTML = bankProgressHTML(pool, ui.page, pages) + pager + slice.map((it) => renderCard(it, c)).join("") + pager;
      bindCardsEvents(cardsEl);
    }
    const s = host.querySelector("#ov-search");
    if (s) {
      s.oninput = () => {
        ui.q = s.value;
        ui.page = 1;
        if (searchTimer) clearTimeout(searchTimer);
        searchTimer = setTimeout(() => { searchTimer = null; paintCardsOnly(); }, 130);
      };
    }
    const qBtn = host.querySelector("#ov-quiz");
    if (qBtn) qBtn.onclick = startQuiz;
    bindCardsEvents(host);
  }

  ensureActiveShard();
  return {
    repaint: paint,
    selectCollection: (colId) => {
      if (!collections.some((c) => c.id === colId)) return;
      ui.colId = colId;
      ui.catId = "all";
      ui.q = "";
      ui.page = 1;
      ui.quiz = null;
      savePrefs();
      ensureActiveShard();
    },
  };
}
