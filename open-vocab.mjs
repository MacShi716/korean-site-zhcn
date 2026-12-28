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

    if (col.id === "tatoeba-ko-zh") {
      const catMeta = (col.categories || []).find((c) => c.id === it.cat);
      const url = "https://tatoeba.org/en/sentences/show/" + encodeURIComponent(it.koId);
      return '<div class="card ov-card" data-id="' + esc(it.id) + '">'
        + '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px">'
        + '<div style="font-size:1.18em;font-weight:700;line-height:1.45">' + esc(it.ko) + '</div>'
        + speakBtn(it.ko)
        + '</div>'
        + '<div style="margin-top:6px;font-size:1.02em">' + esc(it.zh) + '</div>'
        + '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">'
        + (catMeta ? '<span class="badge">' + esc(catMeta.titleZh) + '</span>' : '')
        + '<span class="muted" style="font-size:0.85em">' + esc(T("author", { a: it.koAuthor })) + ' · ' + esc(T("translator", { a: it.zhAuthor })) + '</span>'
        + '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="muted" style="font-size:0.85em;text-decoration:underline">' + esc(T("tatoLink", { id: it.koId })) + '</a>'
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
        + '<div style="margin-top:6px">' + esc(it.zh) + '</div>'
        + (it.pos ? '<div style="margin-top:6px"><span class="badge">' + esc(it.pos) + '</span></div>' : '')
        + '</div>';
    }

    // Standard vocab card (nikl-graded, wikt-ext)
    const badges = [];
    if (it.grade) badges.push('<span class="badge">' + esc(T("grade", { g: it.grade })) + '</span>');
    if (it.rank) badges.push('<span class="badge">' + esc(T("rank", { r: it.rank })) + '</span>');
    if (it.pos) badges.push('<span class="badge">' + esc(it.pos) + '</span>');
    if (it.hanja) badges.push('<span class="badge">' + esc(it.hanja) + '</span>');
    if (col.id === "wikt-ext") {
      const catMeta = (col.categories || []).find((c) => c.id === it.cat);
      if (catMeta) badges.push('<span class="badge">' + esc(catMeta.titleZh) + '</span>');
    }

    return '<div class="card ov-card" data-id="' + esc(it.id) + '">'
      + '<div class="row" style="justify-content:space-between;align-items:center;gap:8px">'
      + '<div class="ko-big" style="margin:0">' + esc(it.ko) + '</div>'
      + speakBtn(it.ko)
      + '</div>'
      + '<div style="margin-top:6px;font-size:1.02em">' + esc(it.zh) + '</div>'
      + (badges.length ? '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">' + badges.join("") + '</div>' : '')
      + (it.exKo ? '<div class="muted" style="margin-top:8px;font-size:0.92em"><div>' + esc(it.exKo) + '</div>' + (it.exZh ? '<div>' + esc(it.exZh) + '</div>' : '') + '</div>' : '')
      + '</div>';
  }

  function renderLicenseBox() {
    const itemsHtml = collections.map((c) =>
      '<li style="margin-bottom:4px"><strong>' + esc(c.titleZh) + '</strong>（' + esc(c.license) + '）：'
      + esc(c.attribution)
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
    let h = '<div class="card open-vocab" id="open-vocab-root"><h2>' + esc(T("quizTitle")) + ' · ' + esc(col.shortZh || col.titleZh) + '</h2>'
      + '<p class="muted">' + esc(T("q", { i: qz.index + 1, n: qz.questions.length })) + '</p>'
      + '<div class="row" style="align-items:center;gap:10px;margin:8px 0">'
      + '<div class="ko-big" style="margin:0">' + esc(reviewIt.ko) + '</div>'
      + '<button type="button" class="btn ghost ov-speak" data-ko="' + esc(it.ko) + '">🔊 ' + esc(T("speak")) + '</button>'
      + '</div>'
      + '<div class="choices" id="ov-choices">';
    q.options.forEach((o, i) => {
      h += '<button type="button" class="btn secondary choice" data-i="' + i + '"' + (qz.answered ? " disabled" : "") + '>' + esc(o.label) + '</button> ';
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
      + esc(c.shortZh || c.titleZh) + ' · ' + c.count + '</button>';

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
      cardsHtml = '<div id="ov-cards">' + pager + slice.map((it) => renderCard(it, col)).join("") + pager + '</div>';
    }

    host.innerHTML =
      '<div class="card open-vocab" id="open-vocab-root">'
      + '<h2>' + esc(T("title")) + '</h2>'
      + '<p class="muted">' + esc(T("intro")) + '</p>'
      + '<p class="ov-summary"><strong>' + esc(T("summary", { c: collections.length, n: totalCount })) + '</strong></p>'
      + '<div class="chip-row" id="ov-collections" role="group" aria-label="' + esc(T("collections")) + '">'
      + collections.map(colChip).join("")
      + '</div>'
      + (col ? '<p class="muted" style="margin-top:6px">' + esc(col.descZh) + '</p>' : '')
      + (cats.length
        ? '<div class="chip-row" id="ov-cats" role="group" aria-label="' + esc(T("categories")) + '" style="margin-top:8px">'
          + catChip("all", T("all"), col.count)
          + cats.map((ct) => catChip(ct.id, ct.titleZh, ct.count)).join("")
          + '</div>'
        : '')
      + (activeCatMeta ? '<p class="muted" style="margin-top:4px">' + esc(activeCatMeta.descZh) + '</p>' : '')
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
      cardsEl.innerHTML = pager + slice.map((it) => renderCard(it, c)).join("") + pager;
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
