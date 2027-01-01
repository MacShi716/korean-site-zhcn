/**
 * 主题词库（data/vocab-packs/vocab-packs.json）：原创释义与例句，只在打开「词库」页时按需加载。
 * 纯函数（校验、转换、筛选、出题）可在 Node 里直接测试；mountVocabPacks 负责页面里的词库列表和小测验。
 * 学习记录只存本机（沿用站内错题/复习本），不登录也能用。
 */
export const VOCAB_PACKS_URL = "data/vocab-packs/vocab-packs.json";
export const VOCAB_PACKS_PREFS_KEY = "koreanSite_vocab_packs_prefs_v1";
export const POS_CODES = {
  n: "명사", v: "동사", a: "형용사", adv: "부사", num: "수사", pron: "대명사", intj: "감탄사", det: "관형사", dn: "의존 명사", ph: "품사 없음",
};
export const VOCAB_LEVELS = ["초급", "중급", "고급", "없음"];
const POS_TO_CAT = { "명사": "noun", "동사": "verb", "형용사": "adjective", "부사": "adverb", "관형사": "determiner", "대명사": "pronoun", "감탄사": "interjection", "수사": "number", "의존 명사": "noun", "품사 없음": "expression" };
const PAGE_SIZE = 30;
const QUIZ_SIZE = 10;
const PRIVATE_PATTERNS = [/[\w.+-]+@[\w-]+\.[\w.]+/, /\d{6,}/, /01[016789]-?\d{3,4}-?\d{4}/];
const HANGUL = /[\uAC00-\uD7A3]/;
const HAN = /[\u4e00-\u9fff]/;
const filled = (v) => typeof v === "string" && v.trim().length > 0;

function syllableCore(ch) {
  const o = ch.charCodeAt(0) - 0xac00;
  if (o < 0 || o > 11171) return ch;
  return String.fromCharCode(0x1100 + Math.floor(o / 588)) + String.fromCharCode(0x1161 + Math.floor((o % 588) / 28));
}
/** 例句里要出现这个词：名词类整词出现；动词/形容词看词干（하다 类看前半，其余看第一个音节的初声+中声，容许变形）。 */
export function exampleContainsWord(ko, code, example) {
  const ex = String(example || "").normalize("NFC");
  const word = String(ko || "").normalize("NFC");
  if (code === "v" || code === "a") {
    const stem = word.replace(/다$/, "");
    if (stem.length > 1 && /하$/.test(stem)) return ex.includes(stem.slice(0, -1));
    const first = syllableCore(stem[0]);
    const single = stem.length === 1; // 한 음절 어간（주다→줬어요、쓰다→썼어요）모음이 합쳐지므로 초성만 비교
    return [...ex].some((c) => { const k = syllableCore(c); return k === first || (single && k[0] === first[0] && /[\u1161-\u1175]/.test(k[1] || "")); });
  }
  if (code === "ph") {
    const core = word.replace(/[~?!.]/g, "");
    return ex.includes(core) || ex.includes(core.slice(0, Math.max(2, Math.ceil(core.length / 2))));
  }
  return ex.includes(word);
}

/** 校验整份词库，返回错误列表（空数组 = 通过）。 */
export function validateVocabPacks(data) {
  const errs = [];
  if (!data || !Array.isArray(data.packs) || !data.packs.length) return ["no packs"];
  const ids = new Set();
  const kos = new Set();
  const packIds = new Set();
  for (const p of data.packs) {
    if (!/^[a-z][a-z0-9-]*$/.test(p.id || "")) errs.push("bad pack id " + p.id);
    if (packIds.has(p.id)) errs.push("dup pack id " + p.id);
    packIds.add(p.id);
    for (const k of ["titleZh", "titleEn", "titleKo", "descZh"]) if (!filled(p[k])) errs.push(p.id + " missing " + k);
    if (!Array.isArray(p.words) || !p.words.length) { errs.push(p.id + " has no words"); continue; }
    for (const w of p.words) {
      const tag = p.id + "/" + (w.id || w.ko);
      for (const k of ["id", "ko", "pos", "level", "zh", "en", "exampleKo", "exampleZh"]) if (!filled(w[k])) errs.push(tag + " missing " + k);
      if (ids.has(w.id)) errs.push("dup id " + w.id);
      ids.add(w.id);
      if (kos.has(w.ko)) errs.push("dup word " + w.ko);
      kos.add(w.ko);
      if (!String(w.id).startsWith("vp-" + p.id + "-")) errs.push(tag + " id prefix");
      if (!HANGUL.test(w.ko || "")) errs.push(tag + " ko has no hangul");
      if (!HANGUL.test(w.exampleKo || "")) errs.push(tag + " example has no hangul");
      if (HAN.test((w.ko || "") + (w.exampleKo || ""))) errs.push(tag + " Korean field contains Chinese characters");
      if (HANGUL.test((w.zh || "") + (w.exampleZh || ""))) errs.push(tag + " Chinese field contains hangul");
      if (!HAN.test(w.zh || "")) errs.push(tag + " zh has no Chinese");
      if (!HAN.test(w.exampleZh || "")) errs.push(tag + " example zh has no Chinese");
      if (!VOCAB_LEVELS.includes(w.level)) errs.push(tag + " bad level " + w.level);
      if (!Object.values(POS_CODES).includes(w.pos)) errs.push(tag + " bad pos " + w.pos);
      const blob = [w.ko, w.zh, w.en, w.exampleKo, w.exampleZh].join(" ");
      if (PRIVATE_PATTERNS.some((re) => re.test(blob))) errs.push(tag + " looks like personal data");
    }
  }
  return errs;
}

export function packStats(data) {
  const packs = (data && data.packs) || [];
  return { packCount: packs.length, wordCount: packs.reduce((s, p) => s + p.words.length, 0) };
}

/** 词条 → 站内通用词卡对象（与 krdict 词条同一格式，getItem/复习本/卡片渲染都能直接用）。 */
export function packWordToItem(pack, w) {
  return {
    id: w.id, ko: w.ko, zh: w.zh, en: w.en, hanja: w.hanja || "", pos: w.pos, level: w.level, unit: w.unit || "단어",
    glossKo: "", example: { ko: w.exampleKo, en: "", zh: w.exampleZh },
    category: POS_TO_CAT[w.pos] || "expression", register: "daily", topic: "packs", source: "pack", packId: pack.id,
    difficulty: w.level === "초급" ? 1 : w.level === "중급" ? 2 : w.level === "고급" ? 3 : 0,
  };
}
export function indexPackItems(data) {
  const byId = {};
  const list = [];
  for (const p of (data && data.packs) || []) for (const w of p.words) { const it = packWordToItem(p, w); byId[it.id] = it; list.push(it); }
  return { byId, list };
}

const VP_HAY_CACHE = new WeakMap();
function packItemHay(it) {
  let hay = VP_HAY_CACHE.get(it);
  if (hay === undefined) {
    hay = (it.ko + " " + it.zh + " " + it.en).toLowerCase();
    VP_HAY_CACHE.set(it, hay);
  }
  return hay;
}

/** 在一个词库里搜索（韩文、中文、英文）。 */
export function filterPackItems(items, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return items.slice();
  return items.filter((it) => packItemHay(it).includes(q));
}

/** 出一道四选一：给韩文选中文释义，干扰项取同一词库里释义不同的词。rand 可注入以便测试。 */
export function buildQuizQuestion(item, pool, rand, label) {
  const lab = label || ((x) => x.zh);
  const r = rand || Math.random;
  const others = pool.filter((x) => x.id !== item.id && lab(x) && lab(x) !== lab(item));
  for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  const picks = others.slice(0, 3).concat([item]);
  for (let i = picks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [picks[i], picks[j]] = [picks[j], picks[i]]; }
  return { id: item.id, options: picks.map((p) => ({ id: p.id, label: lab(p), correct: p.id === item.id })) };
}

const L = {
  zh: { title: "主题词库", intro: "按生活场景分的原创词库：每个词有中文释义、例句和读音，点「测验本词库」可以直接练，答错的会进错题与复习本。",
    summary: "共 {p} 个主题词库 · {w} 个词", all: "全部词库", search: "在当前词库里搜索韩文、中文或英文", count: "{n} 个词", empty: "没有找到匹配的词。",
    quiz: "测验本词库（10 题）", quizTitle: "看韩文，选中文意思", exit: "退出测验", next: "下一题", done: "测验结束", score: "答对 {c} / {n} 题", again: "再来一轮", back: "回到词库",
    right: "答对了", wrong: "答错了，正确答案：{a}", loading: "正在载入主题词库…", loadFail: "主题词库载入失败，请刷新重试。", prev: "上一页", nextPage: "下一页", page: "第 {n} / {m} 页", packs: "词库列表", q: "第 {i} / {n} 题", bankProgress: "已复习 {r}/{n} · 已掌握 {m} · 第 {p}/{t} 页", licenseNote: "释义和例句为本站原创；词性与词典等级来自国立国语院《韩国语基础词典》，等级不是 TOPIK 官方定级。" },
  en: { title: "Themed word lists", intro: "Original word lists by real-life situation, each with a gloss, an example and pronunciation. Tap Quiz this list to practise; misses go into your mistakes and review.",
    summary: "{p} themed lists · {w} words", all: "All lists", search: "Search Korean, Chinese or English in this list", count: "{n} words", empty: "No matching words.",
    quiz: "Quiz this list (10 questions)", quizTitle: "Pick the meaning of the Korean word", exit: "Exit quiz", next: "Next", done: "Quiz finished", score: "{c} of {n} correct", again: "Another round", back: "Back to the list",
    right: "Correct", wrong: "Not quite. Answer: {a}", loading: "Loading word lists…", loadFail: "Could not load the word lists. Please refresh.", prev: "Previous", nextPage: "Next", page: "Page {n} / {m}", packs: "Word lists", q: "Question {i} / {n}", bankProgress: "Reviewed {r}/{n} · Mastered {m} · Page {p}/{t}", licenseNote: "Glosses and examples are original. Part of speech and dictionary level come from the NIKL Basic Korean Dictionary; the level is not an official TOPIK grade." },
  ko: { title: "주제별 단어장", intro: "생활 장면별로 나눈 단어장입니다. 뜻, 예문, 발음이 있고 '이 단어장 퀴즈'로 바로 연습할 수 있어요. 틀린 단어는 오답 노트와 복습에 들어갑니다.",
    summary: "주제 단어장 {p}개 · 단어 {w}개", all: "전체 단어장", search: "이 단어장에서 한국어, 중국어, 영어 검색", count: "{n}개", empty: "맞는 단어가 없어요.",
    quiz: "이 단어장 퀴즈 (10문제)", quizTitle: "한국어 단어의 뜻 고르기", exit: "퀴즈 나가기", next: "다음 문제", done: "퀴즈 끝", score: "{n}문제 중 {c}개 정답", again: "한 번 더", back: "단어장으로",
    right: "정답", wrong: "오답. 정답: {a}", loading: "단어장을 불러오는 중…", loadFail: "단어장을 불러오지 못했어요. 새로고침해 주세요.", prev: "이전", nextPage: "다음", page: "{n} / {m} 페이지", packs: "단어장 목록", q: "{i} / {n}번", bankProgress: "복습 {r}/{n} · 숙달 {m} · {p}/{t} 페이지", licenseNote: "뜻풀이와 예문은 직접 쓴 것입니다. 품사와 사전 등급은 국립국어원 한국어기초사전을 따르며 TOPIK 공식 급수가 아닙니다." },
};
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ""));
const PACK_DESC = {
  ko: {
    housing: "집 찾기, 계약, 이사, 수리 등 한국에서 집을 구할 때 만나는 단어.",
    bank: "계좌 개설, 이체, 송금, 환전, 요금 납부 등 한국에서 돈을 관리할 때 쓰는 단어.",
    hospital: "진료, 약 사기, 증상 말하기, 신체 부위 등 아플 때 가장 필요한 단어.",
    transport: "지하철, 버스, 택시, KTX, 길 묻기 등 한국에서 이동할 때 쓰는 단어.",
    shopping: "마트, 온라인 쇼핑, 입어 보기, 교환·환불, 할인 등 물건을 살 때 쓰는 단어.",
    school: "수강 신청, 수업, 과제, 시험, 성적 등 대학 캠퍼스에서 매일 쓰는 단어.",
    parttime: "아르바이트 구하기, 면접, 계약, 동료와의 관계 등 일할 때 쓰는 단어.",
    phone: "휴대폰 개통, 데이터, Wi-Fi, 문자, 앱 등 일상 통신에 쓰는 단어.",
    weather: "비, 눈, 바람, 안개, 기온, 사계절과 환절기 등 날씨 이야기에 쓰는 단어.",
    emotion: "기쁨, 슬픔, 긴장, 부끄러움, 성격 묘사 등 기분과 사람을 표현하는 단어.",
    food: "주문, 맛, 요리, 한국 가정식 등 식사할 때 쓰는 단어.",
    daily: "빨래, 청소, 분리수거, 생활 리듬, 개인 위생 등 매일 만나는 단어.",
    travel: "호텔 예약, 관광지, 사진, 짐 등 한국 여행 때 쓰는 단어.",
    admin: "외국인 등록, 비자 연장, 증명서 발급, 출입국 사무소에서 쓰는 단어.",
    culture: "명절, 호칭, 예절, 대중문화, 사교 자리 등 한국 생활을 이해하는 단어.",
    time: "요일, 월, 시각, 횟수, 수량 단위, 빈도 부사 등 '언제, 얼마나, 얼마나 자주'를 말할 때 쓰는 단어.",
    verbs: "일상 대화에 자주 나오는 동작 동사. 모두 생활 속 예문이 있습니다.",
    adjectives: "크기, 좋고 나쁨, 쉽고 어려움, 정도와 상태를 나타내는 고빈도 형용사와 부사.",
  },
  en: {
    housing: "Finding a place, signing, moving and repairs: words for renting in Korea.",
    bank: "Opening accounts, transfers, remittance, exchange and bills.",
    hospital: "Seeing a doctor, buying medicine, symptoms and body parts.",
    transport: "Subway, bus, taxi, KTX and asking directions.",
    shopping: "Supermarkets, online shopping, trying on, returns and discounts.",
    school: "Course registration, classes, homework, exams and grades.",
    parttime: "Finding a part-time job, interviews, contracts and coworkers.",
    phone: "SIM cards, data, Wi-Fi, texts and apps.",
    weather: "Rain, snow, wind, fog, temperature and seasons.",
    emotion: "Happiness, sadness, nerves, shyness and personality.",
    food: "Ordering, taste, cooking and Korean home dishes.",
    daily: "Laundry, cleaning, recycling, routines and personal care.",
    travel: "Booking hotels, sightseeing, photos and luggage.",
    admin: "Alien registration, visa extension, certificates and immigration.",
    culture: "Holidays, titles, manners, pop culture and social occasions.",
    time: "Days, months, clock time, counts, units and frequency adverbs.",
    verbs: "Frequent action verbs, each with an everyday example.",
    adjectives: "Frequent adjectives and adverbs for size, quality, difficulty and degree.",
  },
};
const packDesc = (p, lang) => ((PACK_DESC[lang] && PACK_DESC[lang][p.id]) || p.descZh || "");
const packTitle = (p, lang) => (lang === "ko" ? p.titleKo : lang === "en" ? p.titleEn : p.titleZh);

/**
 * 在 host 里画出主题词库区块。deps：esc, uiLang(), cardHTML(item), bindReveal(el), meaningLabel(item), toast(msg),
 * onMistake(item, pickedLabel, correctLabel), onCorrect(item, pickedLabel), data（已载入的 JSON）。
 */
export function mountVocabPacks(host, deps) {
  const esc = deps.esc;
  const data = deps.data;
  const { byId, list } = indexPackItems(data);
  const stats = packStats(data);
  const lang = () => (deps.uiLang() === "ko" || deps.uiLang() === "en" ? deps.uiLang() : "zh");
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
  const ui = { packId: "all", q: "", page: 1, quiz: null };
  try { const saved = JSON.parse((deps.storage && deps.storage.getItem(VOCAB_PACKS_PREFS_KEY)) || "null"); if (saved && (saved.packId === "all" || data.packs.some((p) => p.id === saved.packId))) ui.packId = saved.packId; } catch (e) { /* ignore */ }
  const savePrefs = () => { try { deps.storage && deps.storage.setItem(VOCAB_PACKS_PREFS_KEY, JSON.stringify({ packId: ui.packId })); } catch (e) { /* private mode */ } };
  const itemsOf = (id) => (id === "all" ? list : list.filter((it) => it.packId === id));

  function paintQuiz() {
    const qz = ui.quiz;
    if (qz.index >= qz.questions.length) {
      if (qz.questions.length > 0 && qz.correct === qz.questions.length && window.__koreanSite && window.__koreanSite.recordRetentionEvent) {
        window.__koreanSite.recordRetentionEvent("quiz_perfect");
      }
      host.innerHTML = '<div class="card vocab-packs" id="vocab-packs-root"><h2>' + esc(T("done")) + '</h2><p>' + esc(T("score", { c: qz.correct, n: qz.questions.length })) + '</p>'
        + '<div class="row"><button type="button" class="btn" id="vp-again">' + esc(T("again")) + '</button> <button type="button" class="btn secondary" id="vp-back">' + esc(T("back")) + '</button></div></div>';
      host.querySelector("#vp-again").onclick = () => startQuiz();
      host.querySelector("#vp-back").onclick = () => { ui.quiz = null; paint(); };
      return;
    }
    const q = qz.questions[qz.index];
    const it = byId[q.id];
    let h = '<div class="card vocab-packs" id="vocab-packs-root"><h2>' + esc(T("quizTitle")) + '</h2>' + quizProgressHTML(qz)
      + '<div class="ko-big">' + esc(it.ko) + '</div><div class="choices" id="vp-choices">';
    q.options.forEach((o, i) => { h += '<button type="button" class="btn secondary choice" data-i="' + i + '"' + (qz.answered ? " disabled" : "") + '>' + esc(o.label) + '</button> '; });
    h += '</div><div id="vp-result" role="status" aria-live="polite"></div><div class="row" style="margin-top:10px">'
      + (qz.answered ? '<button type="button" class="btn" id="vp-next">' + esc(T("next")) + '</button> ' : "")
      + '<button type="button" class="btn ghost" id="vp-exit">' + esc(T("exit")) + '</button></div></div>';
    host.innerHTML = h;
    const res = host.querySelector("#vp-result");
    if (qz.answered) {
      host.querySelectorAll(".choice").forEach((b, i) => { if (q.options[i].correct) b.classList.add("correct"); else if (i === qz.picked) b.classList.add("wrong"); });
      const ok = q.options[qz.picked] && q.options[qz.picked].correct;
      const right = q.options.find((o) => o.correct);
      res.innerHTML = '<p class="' + (ok ? "result-ok" : "result-bad") + '">' + esc(ok ? T("right") : T("wrong", { a: right.label })) + '</p>';
    }
    host.querySelectorAll(".choice").forEach((b) => {
      b.onclick = () => {
        if (qz.answered) return;
        qz.answered = true; qz.picked = Number(b.dataset.i);
        const pick = q.options[qz.picked];
        const right = q.options.find((o) => o.correct);
        if (pick.correct) { qz.correct += 1; deps.onCorrect && deps.onCorrect(it, pick.label); }
        else deps.onMistake && deps.onMistake(it, pick.label, right.label);
        paintQuiz();
      };
    });
    const nx = host.querySelector("#vp-next");
    if (nx) nx.onclick = () => { qz.index += 1; qz.answered = false; qz.picked = null; paintQuiz(); };
    host.querySelector("#vp-exit").onclick = () => { ui.quiz = null; paint(); };
  }
  function startQuiz() {
    const pool = itemsOf(ui.packId);
    const label = (x) => deps.meaningLabel(x);
    const order = pool.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const questions = order.slice(0, QUIZ_SIZE).map((it) => buildQuizQuestion(it, pool, Math.random, label));
    ui.quiz = { questions, index: 0, correct: 0, answered: false, picked: null };
    paintQuiz();
  }
  function paint() {
    if (ui.quiz) { paintQuiz(); return; }
    const l = lang();
    const pool = filterPackItems(itemsOf(ui.packId), ui.q);
    const pages = Math.max(1, Math.ceil(pool.length / PAGE_SIZE));
    if (ui.page > pages) ui.page = pages;
    const slice = pool.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
    const chip = (id, label, count) => '<button type="button" class="chip soft' + (ui.packId === id ? " active" : "") + '" data-pack="' + esc(id) + '">' + esc(label) + ' · ' + count + '</button>';
    const pager = pool.length > PAGE_SIZE ? '<div class="dict-pager"><button type="button" class="btn ghost vp-prev"' + (ui.page <= 1 ? " disabled" : "") + '>' + esc(T("prev")) + '</button><span class="muted">' + esc(T("page", { n: ui.page, m: pages })) + '</span><button type="button" class="btn ghost vp-next-page"' + (ui.page >= pages ? " disabled" : "") + '>' + esc(T("nextPage")) + '</button></div>' : "";
    host.innerHTML = '<div class="card vocab-packs" id="vocab-packs-root"><h2>' + esc(T("title")) + '</h2><p class="muted">' + esc(T("intro")) + '</p>'
      + '<p class="vp-summary"><strong>' + esc(T("summary", { p: stats.packCount, w: stats.wordCount })) + '</strong></p>'
      + '<div class="chip-row" id="vp-chips" role="group" aria-label="' + esc(T("packs")) + '">' + chip("all", T("all"), stats.wordCount) + data.packs.map((p) => chip(p.id, packTitle(p, l), p.words.length)).join("") + '</div>'
      + (ui.packId !== "all" ? '<p class="muted">' + esc((() => { const p = data.packs.find((p) => p.id === ui.packId); return p ? packDesc(p, l) : ""; })()) + '</p>' : "")
      + '<div class="field"><label for="vp-search">' + esc(T("search")) + '</label><input id="vp-search" type="search" value="' + esc(ui.q) + '" autocomplete="off"></div>'
      + '<div class="row"><button type="button" class="btn" id="vp-quiz">' + esc(T("quiz")) + '</button></div>'
      + '<p class="muted" id="vp-count">' + esc(T("count", { n: pool.length })) + (pool.length ? "" : " · " + esc(T("empty"))) + '</p>'
      + '<p class="muted">' + esc(T("licenseNote")) + '</p></div>'
      + '<div id="vp-cards">' + bankProgressHTML(pool, ui.page, pages) + pager + slice.map((it) => deps.cardHTML(it)).join("") + pager + '</div>';
    host.querySelectorAll("#vp-chips .chip").forEach((b) => { b.onclick = () => { ui.packId = b.dataset.pack; ui.page = 1; savePrefs(); paint(); }; });
    let searchTimer = null;
    function bindCardsEvents(root) {
      root.querySelectorAll(".vp-prev").forEach((b) => { b.onclick = () => { ui.page -= 1; paintCardsOnly(); }; });
      root.querySelectorAll(".vp-next-page").forEach((b) => { b.onclick = () => { ui.page += 1; paintCardsOnly(); }; });
      deps.bindReveal(root);
    }
    function paintCardsOnly() {
      const cardsEl = host.querySelector("#vp-cards");
      const countEl = host.querySelector("#vp-count");
      if (!cardsEl) { paint(); return; }
      const pool = filterPackItems(itemsOf(ui.packId), ui.q);
      const pages = Math.max(1, Math.ceil(pool.length / PAGE_SIZE));
      if (ui.page > pages) ui.page = pages;
      if (ui.page < 1) ui.page = 1;
      const slice = pool.slice((ui.page - 1) * PAGE_SIZE, ui.page * PAGE_SIZE);
      const pager = pool.length > PAGE_SIZE ? '<div class="dict-pager"><button type="button" class="btn ghost vp-prev"' + (ui.page <= 1 ? " disabled" : "") + '>' + esc(T("prev")) + '</button><span class="muted">' + esc(T("page", { n: ui.page, m: pages })) + '</span><button type="button" class="btn ghost vp-next-page"' + (ui.page >= pages ? " disabled" : "") + '>' + esc(T("nextPage")) + '</button></div>' : "";
      if (countEl) countEl.textContent = T("count", { n: pool.length }) + (pool.length ? "" : " · " + T("empty"));
      cardsEl.innerHTML = bankProgressHTML(pool, ui.page, pages) + pager + slice.map((it) => deps.cardHTML(it)).join("") + pager;
      bindCardsEvents(cardsEl);
    }
    const s = host.querySelector("#vp-search");
    s.oninput = () => {
      ui.q = s.value;
      ui.page = 1;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { searchTimer = null; paintCardsOnly(); }, 130);
    };
    host.querySelector("#vp-quiz").onclick = startQuiz;
    bindCardsEvents(host);
  }
  paint();
  return { repaint: paint, stats };
}
