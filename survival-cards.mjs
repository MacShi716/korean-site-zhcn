/**
 * 「在韩生存速查卡包」面板（?panel=survival-cards）。由 app.js 在打开面板时用 import() 按需加载；
 * 卡包 data/survival-cards/korea-survival-cards.json 也只在这里 fetch，首页冷启动不会请求。
 * 收藏与离线缓存只存本机 localStorage；朗读用设备自带的 Web Speech，没有语音时给出无声提示。
 */
export const SURVIVAL_CARDS_URL = "data/survival-cards/korea-survival-cards.json";
export const SURVIVAL_FAVS_KEY = "koreanSite_survival_favs_v1";
export const SURVIVAL_CACHE_KEY = "koreanSite_survival_cache_v1";
export const SURVIVAL_PREFS_KEY = "koreanSite_survival_prefs_v1";
export const SURVIVAL_CATEGORY_IDS = ["campus", "bank", "visa", "hospital", "delivery", "housing"];
const CACHE_SCHEMA = 1;
const RATES = { normal: 1.0, slow: 0.75 };

const L = {
  zh: { title: "在韩生存速查", intro: "留学生活办事常用句：点「全屏展示」直接把大字韩文给韩国人看，常用的收藏置顶。",
    all: "全部", favs: "只看收藏", search: "搜索中文、韩文或关键词", searchLabel: "搜索卡片", filters: "分类筛选",
    count: "共 {n} 张", empty: "没有找到匹配的卡片，换个关键词试试。", emptyFavs: "还没有收藏，点卡片上的「☆ 收藏置顶」就会出现在这里。",
    show: "全屏展示", play: "朗读 (1.0x)", slow: "慢速 (0.75x)", fav: "☆ 收藏置顶", unfav: "★ 已收藏", pinned: "已置顶", copy: "复制", copyAria: "复制韩语和中文", copied: "已复制韩语和中文", copyFail: "复制失败，请长按文字手动复制", favAdded: "已收藏并置顶", favRemoved: "已取消收藏",
    pron: "读音", tip: "小贴士", prev: "上一张", next: "下一张", close: "退出", showTo: "请看这句话 · 이 문장을 봐 주세요",
    silent: "我现在不方便开声音（无声模式）", silentOn: "无声模式已开启：不会播放声音，直接把大字韩文给对方看就行。",
    noVoice: "这台设备没有可用的韩语朗读语音，已自动切到无声模式：把大字韩文给对方看就行。",
    cached: "已离线缓存 · 共 {n} 张，断网也能直接看", offline: "当前使用离线缓存（{t} 保存）· 共 {n} 张", noCache: "已加载 {n} 张（浏览器不允许本地缓存，断网后无法查看）",
    loading: "生存速查卡加载中…", loadFail: "卡包加载失败，也没有离线缓存。请联网后刷新重试。", position: "第 {i} / {n} 张" },
  ko: { title: "한국 생활 카드", intro: "유학 생활 필수 문장: '크게 보기'로 한국 사람에게 바로 보여 주고, 자주 쓰는 카드는 즐겨찾기로 위에 고정하세요.",
    all: "전체", favs: "즐겨찾기만", search: "중국어, 한국어, 키워드 검색", searchLabel: "카드 검색", filters: "분류",
    count: "{n}장", empty: "맞는 카드가 없어요. 다른 키워드로 찾아보세요.", emptyFavs: "즐겨찾기한 카드가 없어요. 카드의 '☆ 즐겨찾기'를 눌러 보세요.",
    show: "크게 보기", play: "읽기 (1.0x)", slow: "천천히 (0.75x)", fav: "☆ 즐겨찾기", unfav: "★ 즐겨찾기됨", pinned: "고정됨", copy: "복사", copyAria: "한국어와 중국어 복사", copied: "한국어와 중국어를 복사했어요", copyFail: "복사하지 못했어요. 길게 눌러 직접 복사해 주세요", favAdded: "즐겨찾기에 고정했어요", favRemoved: "즐겨찾기를 해제했어요",
    pron: "발음", tip: "팁", prev: "이전", next: "다음", close: "나가기", showTo: "이 문장을 봐 주세요",
    silent: "지금 소리를 켤 수 없어요 (무음 모드)", silentOn: "무음 모드: 소리 없이 큰 글씨로 보여 주세요.",
    noVoice: "이 기기에는 한국어 음성이 없어 무음 모드로 바꿨어요. 큰 글씨로 보여 주세요.",
    cached: "오프라인 저장됨 · {n}장, 인터넷 없이도 볼 수 있어요", offline: "오프라인 저장본 사용 중 ({t} 저장) · {n}장", noCache: "{n}장 불러옴 (브라우저가 로컬 저장을 막아 오프라인에서는 볼 수 없어요)",
    loading: "불러오는 중…", loadFail: "카드를 불러오지 못했고 오프라인 저장본도 없어요. 인터넷 연결 후 새로고침해 주세요.", position: "{i} / {n}" },
  en: { title: "Survival cards", intro: "Everyday phrases for studying in Korea: tap Full screen to show large Korean text to locals, and pin the ones you use most.",
    all: "All", favs: "Favorites only", search: "Search Chinese, Korean or keywords", searchLabel: "Search cards", filters: "Categories",
    count: "{n} cards", empty: "No matching cards. Try another keyword.", emptyFavs: "No favorites yet. Tap \"☆ Pin\" on a card.",
    show: "Full screen", play: "Read (1.0x)", slow: "Slow (0.75x)", fav: "☆ Pin", unfav: "★ Pinned", pinned: "Pinned", copy: "Copy", copyAria: "Copy Korean and Chinese", copied: "Copied Korean and Chinese", copyFail: "Copy failed. Long-press the text to copy it", favAdded: "Pinned to top", favRemoved: "Removed from favorites",
    pron: "Pronunciation", tip: "Tip", prev: "Previous", next: "Next", close: "Exit", showTo: "Please read this · 이 문장을 봐 주세요",
    silent: "I can't play sound right now (silent mode)", silentOn: "Silent mode: no audio. Just show the large Korean text.",
    noVoice: "No Korean voice on this device, so silent mode is on. Just show the large Korean text.",
    cached: "Saved offline · {n} cards, works without internet", offline: "Using offline copy (saved {t}) · {n} cards", noCache: "{n} cards loaded (this browser blocks local storage, so they won't work offline)",
    loading: "Loading…", loadFail: "Could not load the cards and there is no offline copy. Connect and refresh.", position: "{i} / {n}" },
};

const filled = (v) => typeof v === "string" && v.trim().length > 0;
const PRIVATE_PATTERNS = [/[\w.+-]+@[\w-]+\.[\w.]+/, /\d{6,}/, /01[016789]-?\d{3,4}-?\d{4}/];

/** 卡包校验：返回错误列表（空数组 = 通过）。 */
export function validateSurvivalPack(pack) {
  const errs = [];
  if (!pack || !Array.isArray(pack.cards) || !Array.isArray(pack.categories)) return ["no cards"];
  if (!/100% 原创/.test(String(pack.license || ""))) errs.push("license must declare 100% 原创");
  if (!filled(pack.version)) errs.push("missing version");
  const catIds = pack.categories.map((c) => c && c.id);
  if (catIds.join(",") !== SURVIVAL_CATEGORY_IDS.join(",")) errs.push("categories must be " + SURVIVAL_CATEGORY_IDS.join(","));
  for (const c of pack.categories) for (const k of ["titleZh", "titleKo", "titleEn"]) if (!filled(c && c[k])) errs.push((c && c.id) + ": empty " + k);
  const ids = new Set();
  const perCat = {};
  for (const card of pack.cards) {
    const id = card && card.id;
    if (!filled(id)) { errs.push("card missing id"); continue; }
    if (ids.has(id)) errs.push("duplicate id " + id); else ids.add(id);
    if (!SURVIVAL_CATEGORY_IDS.includes(card.category)) errs.push(id + ": bad category");
    perCat[card.category] = (perCat[card.category] || 0) + 1;
    for (const k of ["zh", "ko", "pronunciation", "tipZh"]) if (!filled(card[k])) errs.push(id + ": empty " + k);
    if (!/[\uAC00-\uD7A3]/.test(card.ko || "")) errs.push(id + ": ko has no Hangul");
    if (!/[\u4e00-\u9fff]/.test(card.zh || "")) errs.push(id + ": zh has no Chinese");
    if (!Array.isArray(card.tags) || !card.tags.length || !card.tags.every(filled)) errs.push(id + ": needs tags");
    const text = [card.zh, card.ko, card.pronunciation, card.tipZh].concat(card.tags || []).join(" ");
    if (PRIVATE_PATTERNS.some((re) => re.test(text))) errs.push(id + ": looks like private data");
  }
  for (const c of SURVIVAL_CATEGORY_IDS) if (perCat[c] !== 8) errs.push(c + ": needs exactly 8 cards");
  return errs;
}

/** 收藏读写（只存卡片 id 数组，最新收藏在前）。 */
export function readFavs(storage) {
  try { const v = JSON.parse(storage.getItem(SURVIVAL_FAVS_KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}
function writeFavs(storage, favs) { try { storage.setItem(SURVIVAL_FAVS_KEY, JSON.stringify(favs)); } catch { /* private mode */ } }

/** 过滤 + 排序：收藏的卡片按收藏先后排最前，其余保持原顺序。 */
export function filterCards(cards, opts = {}) {
  const favs = opts.favs || [];
  const rank = new Map(favs.map((id, i) => [id, i]));
  const q = String(opts.query || "").trim().toLowerCase();
  const cat = opts.category || "all";
  const out = (cards || []).filter((c) => {
    if (cat === "favs") { if (!rank.has(c.id)) return false; }
    else if (cat !== "all" && c.category !== cat) return false;
    if (!q) return true;
    const hay = [c.zh, c.ko, c.pronunciation, c.tipZh].concat(c.tags || []).join(" ").toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
  return out.map((c, i) => ({ c, i })).sort((a, b) => {
    const ra = rank.has(a.c.id) ? rank.get(a.c.id) : Infinity;
    const rb = rank.has(b.c.id) ? rank.get(b.c.id) : Infinity;
    return ra === rb ? a.i - b.i : ra - rb;
  }).map((x) => x.c);
}

export function readCache(storage) {
  try {
    const v = JSON.parse(storage.getItem(SURVIVAL_CACHE_KEY) || "null");
    if (v && v.schema === CACHE_SCHEMA && v.pack && validateSurvivalPack(v.pack).length === 0) return v;
  } catch { /* broken cache */ }
  return null;
}
export function writeCache(storage, pack, now = Date.now()) {
  try { storage.setItem(SURVIVAL_CACHE_KEY, JSON.stringify({ schema: CACHE_SCHEMA, version: pack.version, cachedAt: now, pack })); return true; } catch { return false; }
}

/** 拉卡包：联网成功就刷新离线缓存；失败自动回退缓存。返回 { pack, source: network|cache, cached, cachedAt }。 */
export async function loadSurvivalPack(fetchImpl, storage, base = "") {
  try {
    const r = await fetchImpl(base + SURVIVAL_CARDS_URL + "?v=20261212d", { cache: "no-cache" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const pack = await r.json();
    const errs = validateSurvivalPack(pack);
    if (errs.length) throw new Error("bad pack: " + errs[0]);
    const now = Date.now();
    const cached = writeCache(storage, pack, now);
    return { pack, source: "network", cached, cachedAt: now };
  } catch (e) {
    const c = readCache(storage);
    if (c) return { pack: c.pack, source: "cache", cached: true, cachedAt: c.cachedAt, error: String(e && e.message || e) };
    throw e;
  }
}

/** 设备是否有韩语语音：none / missing / ok / unknown（列表还没就绪）。 */
export function koVoiceSupport(win) {
  const ss = win && win.speechSynthesis;
  if (!ss || typeof win.SpeechSynthesisUtterance !== "function") return "none";
  const voices = (ss.getVoices && ss.getVoices()) || [];
  if (!voices.length) return "unknown";
  return voices.some((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) ? "ok" : "missing";
}

export function mountSurvivalCards(el, deps = {}) {
  const win = deps.window || window;
  const doc = win.document;
  const storage = deps.storage || win.localStorage;
  const esc = deps.esc || ((s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const lang = () => { const l = deps.uiLang ? deps.uiLang() : "zh"; return L[l] ? l : "zh"; };
  const tx = (k, vars) => { let s = (L[lang()] || L.zh)[k] || L.zh[k] || k; for (const v of Object.keys(vars || {})) s = s.split("{" + v + "}").join(String(vars[v])); return s; };
  let prefs = {};
  try { prefs = JSON.parse(storage.getItem(SURVIVAL_PREFS_KEY) || "{}") || {}; } catch { prefs = {}; }
  const st = { pack: null, source: "", cached: false, cachedAt: 0, category: "all", query: "", favs: readFavs(storage), silent: !!prefs.silent, voice: koVoiceSupport(win), overlay: null, list: [], idx: -1, returnFocus: null };
  const savePrefs = () => { try { storage.setItem(SURVIVAL_PREFS_KEY, JSON.stringify({ silent: st.silent })); } catch { /* ignore */ } };
  const silentActive = () => st.silent || st.voice === "none" || st.voice === "missing";
  // 卡片上的中文是给中国学习者看的内容：韩语/英语界面标明「중국어」，老师能分清界面和教学内容。
  const zhTag = (kind) => (lang() === "ko" ? '<span class="muted sc-zh-label">' + (kind === "tip" ? "중국어 설명: " : "중국어: ") + "</span>" : lang() === "en" ? '<span class="muted sc-zh-label">' + (kind === "tip" ? "Chinese note: " : "Chinese: ") + "</span>" : "");
  const zhAttr = () => (lang() === "zh" ? "" : ' lang="zh-CN"');
  const colon = () => (lang() === "zh" ? "：" : ": ");
  const catTitle = (id) => { const c = st.pack && st.pack.categories.find((x) => x.id === id); if (!c) return id; return lang() === "ko" ? c.titleKo : lang() === "en" ? c.titleEn : c.titleZh; };
  const catIcon = (id) => { const c = st.pack && st.pack.categories.find((x) => x.id === id); return c ? c.icon || "" : ""; };

  function koVoice() {
    const ss = win.speechSynthesis;
    const voices = (ss && ss.getVoices && ss.getVoices()) || [];
    return voices.find((v) => /^ko(-|_)/i.test(v.lang) || /korean/i.test(v.name)) || null;
  }
  /** 朗读；返回 false 表示走了无声降级（只更新提示条，不报错）。 */
  function speak(text, rate) {
    if (st.silent) { paintBanner(); return false; }
    const ss = win.speechSynthesis;
    if (!ss || typeof win.SpeechSynthesisUtterance !== "function") { st.voice = "none"; paintBanner(); return false; }
    const voices = ss.getVoices() || [];
    const ko = koVoice();
    if (voices.length && !ko) { st.voice = "missing"; paintBanner(); return false; }
    try {
      ss.cancel();
      const u = new win.SpeechSynthesisUtterance(text);
      u.lang = "ko-KR"; if (ko) u.voice = ko; u.rate = rate; u.pitch = 1;
      ss.speak(u);
      return true;
    } catch { return false; }
  }
  function stop() { try { if (win.speechSynthesis) win.speechSynthesis.cancel(); } catch { /* ignore */ } }

  function bannerHTML() {
    if (!silentActive()) return "";
    return '<div class="sc-silent-banner" role="note" data-reason="' + (st.silent ? "user" : st.voice) + '">' + esc(st.silent ? tx("silentOn") : tx("noVoice")) + "</div>";
  }
  function paintBanner() {
    el.querySelectorAll(".sc-banner-slot").forEach((slot) => { slot.innerHTML = bannerHTML(); });
  }
  function statusText() {
    const n = st.pack ? st.pack.cards.length : 0;
    if (st.source === "cache") {
      let t = "";
      try { t = new Date(st.cachedAt).toLocaleString(lang() === "zh" ? "zh-CN" : lang() === "ko" ? "ko-KR" : "en-US"); } catch { t = ""; }
      return tx("offline", { n, t });
    }
    return st.cached ? tx("cached", { n }) : tx("noCache", { n });
  }

  function chipsHTML() {
    const cards = st.pack.cards;
    const chip = (id, label, n) => {
      const on = st.category === id;
      return '<button type="button" class="chip sc-chip' + (on ? " active" : "") + '" data-sc-cat="' + esc(id) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(label) + ' <span class="sc-chip-n">' + n + "</span></button>";
    };
    const favN = st.favs.filter((id) => cards.some((c) => c.id === id)).length;
    return chip("all", tx("all"), cards.length)
      + SURVIVAL_CATEGORY_IDS.map((id) => chip(id, catIcon(id) + " " + catTitle(id), cards.filter((c) => c.category === id).length)).join("")
      + chip("favs", "★ " + tx("favs"), favN);
  }

  function cardHTML(c) {
    const fav = st.favs.includes(c.id);
    return '<li class="sc-item"><article class="card sc-card' + (fav ? " is-fav" : "") + '" data-card="' + esc(c.id) + '" data-category="' + esc(c.category) + '" aria-labelledby="sc-ko-' + esc(c.id) + '">'
      + '<p class="sc-meta"><span class="sc-cat">' + esc(catIcon(c.category) + " " + catTitle(c.category)) + "</span>"
      + (fav ? '<span class="sc-pinned">📌 ' + esc(tx("pinned")) + "</span>" : "") + "</p>"
      + '<p class="sc-zh">' + zhTag() + '<span' + zhAttr() + '>' + esc(c.zh) + "</span></p>"
      + '<p class="sc-ko" lang="ko" id="sc-ko-' + esc(c.id) + '">' + esc(c.ko) + "</p>"
      + '<p class="sc-pron muted"><strong>' + esc(tx("pron")) + colon() + '</strong><span lang="ko">' + esc(c.pronunciation) + "</span></p>"
      + '<p class="sc-tip"><strong>💡 ' + esc(tx("tip")) + colon() + "</strong>" + zhTag("tip") + '<span' + zhAttr() + '>' + esc(c.tipZh) + "</span></p>"
      + '<div class="sc-actions">'
      + '<button type="button" class="btn sc-btn" data-sc-show="' + esc(c.id) + '">⛶ ' + esc(tx("show")) + "</button>"
      + '<button type="button" class="btn secondary sc-btn" data-sc-play="' + esc(c.id) + '" data-rate="normal" aria-label="' + esc(tx("play") + " " + c.ko) + '">🔊 ' + esc(tx("play")) + "</button>"
      + '<button type="button" class="btn secondary sc-btn" data-sc-play="' + esc(c.id) + '" data-rate="slow" aria-label="' + esc(tx("slow") + " " + c.ko) + '">🐢 ' + esc(tx("slow")) + "</button>"
      + '<button type="button" class="btn ghost sc-btn sc-copy" data-sc-copy="' + esc(c.id) + '" aria-label="' + esc(tx("copyAria") + " " + c.ko) + '">📋 ' + esc(tx("copy")) + "</button>"
      + '<button type="button" class="btn ghost sc-btn sc-fav" data-sc-fav="' + esc(c.id) + '" aria-pressed="' + (fav ? "true" : "false") + '">' + esc(fav ? tx("unfav") : tx("fav")) + "</button>"
      + "</div></article></li>";
  }

  function paintList() {
    if (!st.pack) return;
    st.list = filterCards(st.pack.cards, { category: st.category, query: st.query, favs: st.favs });
    const chips = el.querySelector("#sc-chips");
    if (chips) chips.innerHTML = chipsHTML();
    const listEl = el.querySelector("#sc-list");
    const countEl = el.querySelector("#sc-count");
    if (countEl) countEl.textContent = tx("count", { n: st.list.length });
    if (listEl) {
      listEl.innerHTML = st.list.length ? st.list.map(cardHTML).join("")
        : '<li class="sc-empty muted">' + esc(st.category === "favs" && !st.query ? tx("emptyFavs") : tx("empty")) + "</li>";
    }
    bindList();
  }

  function paint() {
    if (!st.pack) return;
    el.innerHTML = '<div class="card sc-head"><h2>🧳 ' + esc(tx("title")) + '</h2><p class="muted">' + esc(tx("intro")) + "</p>"
      + '<p class="sc-status" id="sc-status" role="status" aria-live="polite" data-source="' + esc(st.source) + '">' + (st.source === "cache" ? "📴 " : "✅ ") + esc(statusText()) + "</p>"
      + '<label class="sc-search"><span class="sr-only">' + esc(tx("searchLabel")) + '</span><input type="search" id="sc-search" autocomplete="off" placeholder="' + esc(tx("search")) + '" aria-label="' + esc(tx("searchLabel")) + '" value="' + esc(st.query) + '"></label>'
      + '<div class="chip-row sc-chips" id="sc-chips" role="group" aria-label="' + esc(tx("filters")) + '"></div>'
      + '<label class="sc-silent-toggle"><input type="checkbox" id="sc-silent"' + (st.silent ? " checked" : "") + "> " + esc(tx("silent")) + "</label>"
      + '<div class="sc-banner-slot"></div>'
      + '<p class="muted sc-count" id="sc-count" aria-live="polite"></p></div>'
      + '<ul class="sc-list" id="sc-list"></ul>';
    paintBanner();
    const search = el.querySelector("#sc-search");
    search.oninput = () => { st.query = search.value; paintList(); };
    const sil = el.querySelector("#sc-silent");
    sil.onchange = () => { st.silent = !!sil.checked; savePrefs(); if (st.silent) stop(); paintBanner(); };
    paintList();
  }

  function fxToast(msg, sound) {
    const fx = win.koreanSiteFeedback;
    if (fx && typeof fx.toast === "function") { try { fx.toast(msg, { sound: sound || "tap" }); } catch { /* ignore */ } }
  }
  async function copyCard(id, btn) {
    const c = st.pack && st.pack.cards.find((x) => x.id === id);
    if (!c) return;
    const text = c.ko + "\n" + c.zh;
    let ok = false;
    try {
      if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) { await win.navigator.clipboard.writeText(text); ok = true; }
    } catch { ok = false; }
    if (!ok) {
      try {
        const doc = win.document;
        const ta = doc.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
        doc.body.appendChild(ta); ta.select();
        ok = !!doc.execCommand("copy");
        doc.body.removeChild(ta);
        if (btn) try { btn.focus({ preventScroll: true }); } catch { /* ignore */ }
      } catch { ok = false; }
    }
    fxToast(ok ? tx("copied") : tx("copyFail"), ok ? "tap" : false);
  }
  function toggleFav(id) {
    const i = st.favs.indexOf(id);
    if (i >= 0) st.favs.splice(i, 1); else st.favs.unshift(id);
    writeFavs(storage, st.favs);
    fxToast(tx(i >= 0 ? "favRemoved" : "favAdded"));
    paintList();
    const again = el.querySelector('[data-sc-fav="' + CSS.escape(id) + '"]');
    if (again) try { again.focus({ preventScroll: false }); } catch { /* ignore */ }
  }

  function bindList() {
    el.querySelectorAll("[data-sc-cat]").forEach((b) => { b.onclick = () => { st.category = b.getAttribute("data-sc-cat"); paintList(); const again = el.querySelector('[data-sc-cat="' + st.category + '"]'); if (again) again.focus(); }; });
    el.querySelectorAll("[data-sc-fav]").forEach((b) => { b.onclick = () => toggleFav(b.getAttribute("data-sc-fav")); });
    el.querySelectorAll("[data-sc-copy]").forEach((b) => { b.onclick = () => { copyCard(b.getAttribute("data-sc-copy"), b); }; });
    el.querySelectorAll("[data-sc-play]").forEach((b) => {
      b.onclick = () => { const c = st.pack.cards.find((x) => x.id === b.getAttribute("data-sc-play")); if (c) speak(c.ko, b.getAttribute("data-rate") === "slow" ? RATES.slow : RATES.normal); };
    });
    el.querySelectorAll("[data-sc-show]").forEach((b) => { b.onclick = () => openOverlay(b.getAttribute("data-sc-show"), b); });
  }

  // ---------- 大字全屏展示 ----------
  function overlayHTML(c) {
    const n = st.list.length;
    return '<div class="sc-overlay-inner">'
      + '<div class="sc-ov-top"><span class="sc-ov-pos" aria-live="polite">' + esc(tx("position", { i: st.idx + 1, n })) + " · " + esc(catTitle(c.category)) + "</span>"
      + '<button type="button" class="btn sc-ov-close site-exit-dialog-btn" id="sc-ov-close" data-exit="1">' + esc(tx("close")) + "</button></div>"
      + '<p class="sc-ov-hint" id="sc-ov-title">' + esc(tx("showTo")) + "</p>"
      + '<p class="sc-ov-ko" lang="ko" data-card="' + esc(c.id) + '">' + esc(c.ko) + "</p>"
      + '<p class="sc-ov-zh">' + zhTag() + '<span' + zhAttr() + '>' + esc(c.zh) + "</span></p>"
      + '<div class="sc-banner-slot">' + bannerHTML() + "</div>"
      + '<div class="sc-ov-actions">'
      + '<button type="button" class="btn secondary sc-btn" id="sc-ov-play" data-rate="normal">🔊 ' + esc(tx("play")) + "</button>"
      + '<button type="button" class="btn secondary sc-btn" id="sc-ov-slow" data-rate="slow">🐢 ' + esc(tx("slow")) + "</button></div>"
      + '<div class="sc-ov-nav">'
      + '<button type="button" class="btn secondary sc-btn" id="sc-ov-prev"' + (n < 2 ? " disabled" : "") + ">← " + esc(tx("prev")) + "</button>"
      + '<button type="button" class="btn secondary sc-btn" id="sc-ov-next"' + (n < 2 ? " disabled" : "") + ">" + esc(tx("next")) + " →</button></div></div>";
  }
  function paintOverlay(focusId) {
    const ov = st.overlay;
    if (!ov) return;
    const c = st.list[st.idx];
    if (!c) { closeOverlay(); return; }
    ov.innerHTML = overlayHTML(c);
    ov.querySelector("#sc-ov-close").onclick = () => closeOverlay();
    ov.querySelector("#sc-ov-play").onclick = () => speak(c.ko, RATES.normal);
    ov.querySelector("#sc-ov-slow").onclick = () => speak(c.ko, RATES.slow);
    ov.querySelector("#sc-ov-prev").onclick = () => step(-1);
    ov.querySelector("#sc-ov-next").onclick = () => step(1);
    const f = ov.querySelector("#" + (focusId || "sc-ov-close"));
    if (f) try { f.focus({ preventScroll: true }); } catch { /* ignore */ }
  }
  function step(d) {
    if (!st.overlay || st.list.length < 2) return;
    stop();
    st.idx = (st.idx + d + st.list.length) % st.list.length;
    paintOverlay(d > 0 ? "sc-ov-next" : "sc-ov-prev");
  }
  function onKey(ev) {
    if (!st.overlay) return;
    if (ev.key === "Escape") { ev.preventDefault(); closeOverlay(); return; }
    if (ev.key === "ArrowRight") { ev.preventDefault(); step(1); return; }
    if (ev.key === "ArrowLeft") { ev.preventDefault(); step(-1); return; }
    if (ev.key === "Tab") {
      const items = Array.from(st.overlay.querySelectorAll("button:not([disabled])"));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
      else if (!st.overlay.contains(doc.activeElement)) { ev.preventDefault(); first.focus(); }
    }
  }
  function openOverlay(id, opener) {
    const i = st.list.findIndex((c) => c.id === id);
    if (i < 0) return;
    st.idx = i;
    st.returnFocus = opener || doc.activeElement;
    if (!st.overlay) {
      const ov = doc.createElement("div");
      ov.className = "sc-overlay";
      ov.id = "sc-overlay";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-labelledby", "sc-ov-title");
      doc.body.appendChild(ov);
      doc.documentElement.classList.add("sc-overlay-open");
      doc.addEventListener("keydown", onKey, true);
      st.overlay = ov;
    }
    paintOverlay();
  }
  function closeOverlay() {
    if (!st.overlay) return;
    stop();
    doc.removeEventListener("keydown", onKey, true);
    st.overlay.remove();
    st.overlay = null;
    doc.documentElement.classList.remove("sc-overlay-open");
    const id = st.list[st.idx] && st.list[st.idx].id;
    st.idx = -1;
    const back = (id && el.querySelector('[data-sc-show="' + CSS.escape(id) + '"]')) || st.returnFocus;
    st.returnFocus = null;
    if (back && back.focus) try { back.focus({ preventScroll: true }); } catch { /* ignore */ }
  }

  if (win.speechSynthesis && st.voice === "unknown") {
    const recheck = () => { const v = koVoiceSupport(win); if (v !== st.voice && v !== "unknown") { st.voice = v; paintBanner(); } };
    try { win.speechSynthesis.addEventListener("voiceschanged", recheck); } catch { /* old browsers */ }
    setTimeout(() => { if (st.voice === "unknown") { const v = koVoiceSupport(win); st.voice = v === "unknown" ? "missing" : v; paintBanner(); } }, 1500);
  }

  el.innerHTML = '<div class="card"><p class="muted" role="status" aria-live="polite">' + esc(tx("loading")) + "</p></div>";
  const ready = loadSurvivalPack(deps.fetch || win.fetch.bind(win), storage, deps.base || "").then((res) => {
    st.pack = res.pack; st.source = res.source; st.cached = res.cached; st.cachedAt = res.cachedAt;
    paint();
    return true;
  }).catch((e) => {
    console.warn("survival cards", e);
    el.innerHTML = '<div class="card"><p class="result-bad" role="status" aria-live="polite">' + esc(tx("loadFail")) + "</p></div>";
    return false;
  });
  return { ready, repaint: paint, open: openOverlay, close: closeOverlay, stop: () => { stop(); closeOverlay(); }, state: st };
}
