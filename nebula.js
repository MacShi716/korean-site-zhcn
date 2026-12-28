import * as THREE from "./vendor/three/three.module.min.js";
import {
  assembleNebula,
  catalogFromBuiltin,
  catalogFromVocab,
  layoutNebula,
  readLearningRecord,
  uiLangOf,
} from "./nebula/assemble.js";
import { REVIEW_STORAGE_KEY, createReviewApi, loadStore as loadReviewStore, masteryMap } from "./mistake-review.mjs";

const MASTERY_ORDER = ["new", "learning", "familiar", "mastered"];
const MASTERY_ZH = { new: "未掌握", learning: "学习中", familiar: "熟悉", mastered: "已掌握" };
const MASTERY_KO = { new: "미학습", learning: "학습 중", familiar: "익숙함", mastered: "완전 습득" };
const MASTERY_EN = { new: "Not yet", learning: "Learning", familiar: "Familiar", mastered: "Mastered" };
function masteryLabel(lang, level) {
  const table = lang === "ko" ? MASTERY_KO : lang === "en" ? MASTERY_EN : MASTERY_ZH;
  return table[level] || table.new;
}
function readReview() {
  return loadReviewStore(() => storageGet(REVIEW_STORAGE_KEY));
}
let MASTERY = {};

const HANGUL_RE = /[\uAC00-\uD7A3]/;

function escHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function glossSpeakBtnHTML(ko) {
  const text = String(ko ?? "").trim();
  if (!text) return "";
  const w = /^ko/.test(document.documentElement.lang) ? "읽기" : /^en/.test(document.documentElement.lang) ? "Listen" : "朗读";
  return ` <button type="button" class="chip gloss-speak" data-ko="${escHtml(text)}" aria-label="${w}">🔊 ${w}</button>`;
}

function installKoSpeakDelegation() {
  if (installKoSpeakDelegation._on) return;
  installKoSpeakDelegation._on = true;
  document.addEventListener("click", (ev) => {
    const btn = ev.target?.closest?.(".gloss-speak");
    if (!btn) return;
    ev.preventDefault();
    const say = btn.getAttribute("data-ko") || "";
    if (!say || typeof speechSynthesis === "undefined") return;
    const utterance = new SpeechSynthesisUtterance(say);
    utterance.lang = "ko-KR";
    speechSynthesis.speak(utterance);
  });
}

// 侧栏条目来自 site-nav.js（与首页、翻译页共用）
const NAV = (window.SITE_NAV ? window.SITE_NAV.items : []).map((item) => (
  item.spacer ? item : { id: item.id, href: window.SITE_NAV.hrefFor(item), icon: item.icon, key: item.key }
));

const I18N = {
  zh: {
    title: "学习星云",
    lead: "把本机已经学过的条目按词类和练习类型放进可旋转的星云。没有记录时这里是空的。",
    empty: "还没有可展示的学习记录。做一些练习、收藏或造句之后，它们会按现有分类出现在这里。这里不会编造进度。",
    broken: "本机学习记录读不出来，所以星云是空的。没有用示例数据填上。",
    dictationOnly: "听写进度停在第 {n} 题，但没有逐题记录，所以这里不补词。",
    summary: "本机 {n} 条记录，分成 {g} 组。拖动旋转，滚轮缩放，触屏也可以旋转。",
    summaryFallback: "这个浏览器没有打开 3D 画面。下面仍是本机记录，按分类列出。",
    privacy: "只读取本机学习记录。不会上传练习、对话或健康相关数据。",
    detailEmpty: "点一颗星或下面的条目，查看它来自哪一类记录。",
    sources: "来源",
    home: "返回首页",
    login: "登录 / 注册",
    account: "账号",
    nav_translate: "翻译",
    nav_practice: "练习",
    nav_nebula: "学习星云",
    nav_video: "视频学习",
    nav_daily: "每日复习",
    nav_review_hub: "复习",
    nav_favorites: "收藏",
    nav_ai: "AI 导师",
    nav_settings: "设置",
    nav_grammar: "语法",
    nav_browse: "词库",
    source_mistakes: "错题",
    source_reviewQueue: "复习队列",
    "source_practice.seen": "练习见过",
    source_grammarExamples: "语法例句",
    source_composedSentences: "选词造句",
    source_translateFavorites: "翻译收藏",
    source_aiFavorites: "AI 收藏",
    source_srs: "间隔复习",
    mastery: "掌握度",
    legend: "颜色 = 掌握度",
    reviewThis: "去复习这个词",
    practiceThis: "去练习",
    listen: "听发音",
    emptyTitle: "星云还是空的",
    emptyBody: "做几道题，学过的词就会变成星星，颜色越亮代表掌握得越好。学习记录只存本机。",
    emptyToday: "去今日学习",
    emptyPlacement: "先测一下水平",
  },
  ko: {
    title: "학습 성운",
    lead: "이 기기에 남은 학습 기록을 품사와 연습 유형으로 모아 돌릴 수 있는 성운으로 보여 줍니다. 기록이 없으면 비어 있습니다.",
    empty: "보여줄 학습 기록이 없습니다. 연습, 즐겨찾기, 문장을 만든 뒤에 기존 분류로 나타납니다. 진행도를 지어내지 않습니다.",
    broken: "이 기기의 학습 기록을 읽지 못해 성운은 비어 있습니다. 예시 데이터로 채우지 않았습니다.",
    dictationOnly: "받아쓰기는 {n}번에서 멈췄지만 문항 기록이 없어 단어를 보태지 않습니다.",
    summary: "이 기기 기록 {n}개, {g}개 묶음. 끌어서 회전하고, 휠로 확대합니다. 터치로도 회전합니다.",
    summaryFallback: "이 브라우저는 3D 화면을 열지 못했습니다. 아래 목록은 이 기기 기록을 분류한 것입니다.",
    privacy: "이 기기의 학습 기록만 읽습니다. 연습, 대화, 건강 관련 데이터는 올리지 않습니다.",
    detailEmpty: "별이나 아래 항목을 누르면 어느 기록에서 왔는지 봅니다.",
    sources: "출처",
    home: "홈으로",
    login: "로그인 / 가입",
    account: "계정",
    nav_translate: "번역",
    nav_practice: "연습",
    nav_nebula: "학습 성운",
    nav_video: "영상",
    nav_daily: "매일 복습",
    nav_review_hub: "복습",
    nav_favorites: "즐겨찾기",
    nav_ai: "AI 튜터",
    nav_settings: "설정",
    nav_grammar: "문법",
    nav_browse: "목록",
    source_mistakes: "오답",
    source_reviewQueue: "복습 대기",
    "source_practice.seen": "연습에서 봄",
    source_grammarExamples: "문법 예문",
    source_composedSentences: "문장 만들기",
    source_translateFavorites: "번역 즐겨찾기",
    source_aiFavorites: "AI 즐겨찾기",
    source_srs: "간격 복습",
    mastery: "숙련도",
    legend: "색 = 숙련도",
    reviewThis: "이 단어 복습하기",
    practiceThis: "연습하러 가기",
    listen: "발음 듣기",
    emptyTitle: "아직 성운이 비어 있습니다",
    emptyBody: "문제를 풀면 배운 단어가 별이 되고, 밝을수록 잘 익힌 단어입니다. 기록은 이 기기에만 저장됩니다.",
    emptyToday: "오늘의 학습",
    emptyPlacement: "레벨 테스트",
  },
  en: {
    title: "Learning nebula",
    lead: "Items already stored on this device, grouped by the site's categories, in a nebula you can rotate. An empty history stays empty.",
    empty: "There is no learning history to show. After practice, favorites, or sentences, they appear under the existing categories. Nothing here is sample progress.",
    broken: "The on-device learning record could not be read, so the nebula is empty. No sample items were added.",
    dictationOnly: "Dictation is parked at item {n}, but there is no per-item record, so no words were added.",
    summary: "{n} on-device records in {g} groups. Drag to rotate, scroll to zoom. Touch can rotate too.",
    summaryFallback: "This browser did not start the 3D view. The list below is still the on-device records, by category.",
    privacy: "Only the on-device learning record is read. Practice, chats, and health-related data are not uploaded.",
    detailEmpty: "Choose a star or a row to see which record it came from.",
    sources: "From",
    home: "Back to home",
    login: "Sign in / Register",
    account: "Account",
    nav_translate: "Translate",
    nav_practice: "Practice",
    nav_nebula: "Learning nebula",
    nav_video: "Video",
    nav_daily: "Daily Review",
    nav_review_hub: "Review",
    nav_favorites: "Favorites",
    nav_ai: "AI Tutor",
    nav_settings: "Settings",
    nav_grammar: "Grammar",
    nav_browse: "Browse",
    source_mistakes: "Mistakes",
    source_reviewQueue: "Review queue",
    "source_practice.seen": "Seen in practice",
    source_grammarExamples: "Grammar examples",
    source_composedSentences: "Made sentences",
    source_translateFavorites: "Translation favorites",
    source_aiFavorites: "AI favorites",
    source_srs: "Spaced review",
    mastery: "Mastery",
    legend: "Colour = mastery",
    reviewThis: "Review this word",
    practiceThis: "Go practise",
    listen: "Listen",
    emptyTitle: "Your nebula is empty",
    emptyBody: "Answer a few questions and the words become stars; brighter means better learned. Records stay on this device.",
    emptyToday: "Today's plan",
    emptyPlacement: "Check my level",
  },
};

function navLabel(lang, key) {
  return window.SITE_NAV ? window.SITE_NAV.label(lang, key) : text(lang, key);
}

function text(lang, key, vars) {
  const table = I18N[lang] || I18N.zh;
  let value = table[key];
  if (value == null) value = I18N.zh[key] || key;
  if (vars) {
    Object.keys(vars).forEach((name) => {
      value = value.replace(new RegExp("\\{" + name + "\\}", "g"), String(vars[name]));
    });
  }
  return value;
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function maskSiteEmail(value) {
  const email = String(value || "").trim();
  const at = email.indexOf("@");
  if (at <= 0 || at === email.length - 1) return "";
  const name = email.slice(0, at);
  const visible = name.length <= 2 ? name.slice(0, 1) : name.slice(0, 2);
  return visible + "***@" + email.slice(at + 1);
}

function readSiteAuthSessionNow() {
  try {
    const raw = localStorage.getItem("korean-site-auth-session");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const token = parsed && typeof parsed.access_token === "string" ? parsed.access_token.trim() : "";
    const user = parsed && parsed.user && typeof parsed.user === "object" ? parsed.user : null;
    const userId = user && typeof user.id === "string" ? user.id.trim() : "";
    if (!token || !userId) return null;
    const expiresAt = Number(parsed.expires_at) || 0;
    if (expiresAt && expiresAt * 1000 < Date.now() - 60000) return null;
    return { email: user && typeof user.email === "string" ? user.email.trim() : "" };
  } catch {
    return null;
  }
}

function renderChrome(lang) {
  document.title = text(lang, "title") + (lang === "ko" ? " · 동행 · Together" : lang === "en" ? " · 동행 · Together" : " · 동행 · Together · 同行");
  document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
  const title = document.getElementById("nebula-title");
  const lead = document.getElementById("nebula-lead");
  const privacy = document.getElementById("nebula-privacy");
  const home = document.getElementById("nebula-home");
  const auth = document.getElementById("auth-top-btn");
  if (title) title.textContent = text(lang, "title");
  if (lead) lead.textContent = text(lang, "lead");
  if (privacy) privacy.textContent = text(lang, "privacy");
  if (home) home.textContent = text(lang, "home");
  if (auth) {
    const session = readSiteAuthSessionNow();
    if (session) {
      const label = maskSiteEmail(session.email);
      auth.textContent = "👤 " + (label || text(lang, "account"));
      auth.classList.add("signed");
      auth.title = session.email || text(lang, "account");
    } else {
      auth.textContent = text(lang, "login");
      auth.classList.remove("signed");
      auth.title = text(lang, "login");
    }
    auth.onclick = () => { location.href = "auth/preview.html"; };
  }
  const brand = document.getElementById("brand-name");
  if (brand) brand.textContent = lang === "ko" ? "당신과 동행" : lang === "en" ? "Together With You" : "与你同行";
  const canvasEl = document.getElementById("nebula-canvas");
  if (canvasEl) canvasEl.setAttribute("aria-label", text(lang, "title"));
  const nav = document.getElementById("main-nav");
  if (!nav) return;
  nav.setAttribute("aria-label", lang === "ko" ? "주 메뉴" : lang === "en" ? "Main navigation" : "主导航");
  nav.innerHTML = NAV.map((item) => {
    if (item.spacer) return '<div class="nav-spacer"></div>';
    const active = item.id === "nebula";
    return '<a class="nav-link' + (active ? " active" : "") + '" href="' + item.href + '" data-panel="' + item.id + '"'
      + (active ? ' aria-current="page"' : "") + ">"
      + '<span class="ico">' + item.icon + "</span><span>" + navLabel(lang, item.key) + "</span></a>";
  }).join("");
}

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
  return fallback;
}

function masteryPalette() {
  const mode = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const fb = mode === "dark"
    ? { new: "#71717a", learning: "#f0a8a8", familiar: "#9ec0dc", mastered: "#8dceb0" }
    : { new: "#a1a1aa", learning: "#9f2d32", familiar: "#1a415f", mastered: "#1d6b45" };
  return {
    new: cssColor("--muted", fb.new),
    learning: cssColor("--danger", fb.learning),
    familiar: cssColor("--primary", fb.familiar),
    mastered: cssColor("--ok", fb.mastered),
  };
}
function masteryOfId(id) {
  return MASTERY[id] || "new";
}

function palette() {
  const mode = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const fallbacks = mode === "dark"
    ? ["#9ec0dc", "#8dceb0", "#f0a8a8", "#d4d4d8"]
    : ["#1a415f", "#1d6b45", "#9f2d32", "#3f3f46"];
  return ["--primary", "--ok", "--danger", "--accent"].map((token, index) => cssColor(token, fallbacks[index]));
}

async function loadCatalog() {
  const [vocab, builtin] = await Promise.all([
    fetch("data/krdict-graded-300/graded-vocab-300.json").then((response) => (response.ok ? response.json() : null)).catch(() => null),
    fetch("nebula/builtin-catalog.json").then((response) => (response.ok ? response.json() : null)).catch(() => null),
  ]);
  return catalogFromVocab(vocab).concat(catalogFromBuiltin(builtin));
}

function renderModel(model, lang, onPick) {
  const summary = document.getElementById("nebula-summary");
  const empty = document.getElementById("nebula-empty");
  const detail = document.getElementById("nebula-detail");
  const groups = document.getElementById("nebula-groups");
  if (detail) detail.textContent = text(lang, "detailEmpty");
  if (groups) groups.replaceChildren();
  if (!model || model.empty) {
    if (empty) {
      empty.hidden = false;
      const note = model && model.note === "broken"
        ? text(lang, "broken")
        : (model && model.dictationIndex ? text(lang, "dictationOnly", { n: model.dictationIndex }) : "");
      empty.innerHTML = '<span class="card nebula-empty-card" id="nebula-empty-card">'
        + "<strong>" + escHtml(text(lang, "emptyTitle")) + "</strong>"
        + "<span>" + escHtml(text(lang, "emptyBody")) + "</span>"
        + (note ? '<span class="muted">' + escHtml(note) + "</span>" : "")
        + '<span class="nebula-empty-actions">'
        + '<a class="btn" id="nebula-go-today" href="index.html?panel=practice&amp;today=1">' + escHtml(text(lang, "emptyToday")) + "</a>"
        + '<a class="btn secondary" id="nebula-go-placement" href="index.html?panel=practice&amp;placement=1">' + escHtml(text(lang, "emptyPlacement")) + "</a>"
        + "</span></span>";
    }
    if (summary) summary.textContent = "";
    return;
  }
  const legend = document.getElementById("nebula-legend");
  if (legend) {
    const pal = masteryPalette();
    const counts = { new: 0, learning: 0, familiar: 0, mastered: 0 };
    for (const g of model.groups) for (const it of g.items) counts[masteryOfId(it.id)] += 1;
    legend.hidden = false;
    legend.innerHTML = "<strong>" + escHtml(text(lang, "legend")) + "</strong> " + MASTERY_ORDER.map((lv) =>
      '<span class="nebula-legend-item" data-mastery="' + lv + '"><span class="nebula-dot" style="background:' + pal[lv] + '"></span>'
      + escHtml(masteryLabel(lang, lv)) + " " + counts[lv] + "</span>").join(" ");
  }
  if (empty) empty.hidden = true;
  if (summary) {
    summary.textContent = text(lang, "summary", { n: model.total, g: model.groups.length });
  }
  if (!groups) return;
  for (const group of model.groups) {
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    const label = group.label[lang] || group.label.zh;
    heading.textContent = label + " (" + group.items.length + ")";
    const list = document.createElement("ul");
    for (const item of group.items) {
      const row = document.createElement("li");
      if (HANGUL_RE.test(item.label)) row.className = "ko-speak-row";
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.star = item.id;
      button.dataset.mastery = masteryOfId(item.id);
      button.textContent = item.label;
      button.addEventListener("click", () => onPick(item.id));
      row.append(button);
      if (HANGUL_RE.test(item.label)) {
        const wrap = document.createElement("span");
        wrap.innerHTML = glossSpeakBtnHTML(item.label).trim();
        const speakBtn = wrap.firstElementChild;
        if (speakBtn) row.append(speakBtn);
      }
      list.append(row);
    }
    section.append(heading, list);
    groups.append(section);
  }
}

function describe(model, id, lang) {
  for (const group of model.groups) {
    const item = group.items.find((row) => row.id === id);
    if (!item) continue;
    const sources = item.sources.map((source) => text(lang, "source_" + source)).join(", ");
    return (group.label[lang] || group.label.zh) + " · " + item.label + " · " + text(lang, "sources") + ": " + sources;
  }
  return "";
}

function describeDetailHTML(model, id, lang) {
  for (const group of model.groups) {
    const item = group.items.find((row) => row.id === id);
    if (!item) continue;
    const sources = item.sources.map((source) => text(lang, "source_" + source)).join(", ");
    const level = masteryOfId(item.id);
    const say = item.speakKo || (HANGUL_RE.test(item.label) ? item.label : "");
    const reviewable = Object.prototype.hasOwnProperty.call(MASTERY, item.id);
    return '<span class="nebula-detail-card" data-detail="' + escHtml(item.id) + '">'
      + '<strong class="nebula-detail-label">' + escHtml(item.label) + "</strong> "
      + '<span class="nebula-mastery-tag" data-mastery="' + level + '">' + escHtml(text(lang, "mastery") + ": " + masteryLabel(lang, level)) + "</span><br>"
      + '<span class="muted">' + escHtml(group.label[lang] || group.label.zh) + " · " + escHtml(text(lang, "sources") + ": " + sources) + "</span><br>"
      + '<span class="nebula-detail-actions">'
      + (reviewable
        ? '<a class="btn" id="nebula-review-this" data-review-id="' + escHtml(item.id) + '" href="index.html?panel=review-hub&amp;tab=mistakes">' + escHtml(text(lang, "reviewThis")) + "</a>"
        : '<a class="btn" id="nebula-practice-this" href="index.html?panel=practice">' + escHtml(text(lang, "practiceThis")) + "</a>")
      + (say ? ' <button type="button" class="btn secondary gloss-speak" id="nebula-listen" data-ko="' + escHtml(say) + '">🔊 ' + escHtml(text(lang, "listen")) + "</button>" : "")
      + "</span></span>";
  }
  return "";
}


function mountScene(layout, model, lang) {
  const canvas = document.getElementById("nebula-canvas");
  const stage = document.getElementById("nebula-stage");
  if (!canvas || !stage || !layout.points.length) return false;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    return false;
  }
  if (!renderer.getContext()) return false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  let distance = 9;
  const cloud = new THREE.Group();
  const colors = palette();
  const mcolors = masteryPalette();
  const positions = new Float32Array(layout.points.length * 3);
  const colorAttr = new Float32Array(layout.points.length * 3);
  const baseColors = [];
  layout.points.forEach((point, index) => {
    positions[index * 3] = point.x;
    positions[index * 3 + 1] = point.y;
    positions[index * 3 + 2] = point.z;
    const level = masteryOfId(point.id);
    const color = new THREE.Color(mcolors[level] || colors[0]);
    if (level === "new") color.multiplyScalar(0.8);
    baseColors.push(color.clone());
    colorAttr[index * 3] = color.r;
    colorAttr[index * 3 + 1] = color.g;
    colorAttr[index * 3 + 2] = color.b;
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colorAttr, 3));
  const material = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, sizeAttenuation: true });
  const points = new THREE.Points(geometry, material);
  cloud.add(points);
  scene.add(cloud);
  const raycaster = new THREE.Raycaster();
  if (raycaster.params.Points) raycaster.params.Points.threshold = 0.22;
  const pointer = new THREE.Vector2();

  function clearColor() {
    const mode = document.documentElement.getAttribute("data-theme") === "dark";
    return new THREE.Color(cssColor("--bg", mode ? "#09090b" : "#f4f4f5"));
  }
  function frame() {
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setClearColor(clearColor(), 1);
    renderer.render(scene, camera);
  }
  function paintActive(activeId) {
    const attr = geometry.getAttribute("color");
    layout.points.forEach((point, index) => {
      const color = baseColors[index].clone();
      if (activeId && point.id !== activeId) color.multiplyScalar(0.35);
      attr.setXYZ(index, color.r, color.g, color.b);
    });
    attr.needsUpdate = true;
    frame();
  }
  function select(id) {
    const detail = document.getElementById("nebula-detail");
    if (detail) detail.innerHTML = describeDetailHTML(model, id, lang);
    document.querySelectorAll("[data-star]").forEach((node) => {
      node.classList.toggle("active", node.dataset.star === id);
    });
    paintActive(id);
  }

  const active = new Map();
  let drag = null;
  let pinch = 0;
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (active.size === 1) drag = { x: event.clientX, y: event.clientY, moved: 0 };
    if (active.size === 2) pinch = pointerSpan();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!active.has(event.pointerId)) return;
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (active.size >= 2 && pinch) {
      const next = pointerSpan();
      distance = Math.min(18, Math.max(3.2, distance * (pinch / next)));
      pinch = next;
      frame();
      return;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    cloud.rotation.y += dx * 0.008;
    cloud.rotation.x = Math.max(-1.2, Math.min(1.2, cloud.rotation.x + dy * 0.008));
    frame();
  });
  function endPointer(event) {
    const moved = drag ? drag.moved : 0;
    active.delete(event.pointerId);
    if (active.size < 2) pinch = 0;
    if (active.size === 0 && drag && moved < 6) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      cloud.updateMatrixWorld(true);
      const hit = raycaster.intersectObject(points, false)[0];
      if (hit) select(layout.points[hit.index].id);
    }
    if (active.size === 0) drag = null;
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    distance = Math.min(18, Math.max(3.2, distance * (event.deltaY > 0 ? 1.08 : 0.92)));
    frame();
  }, { passive: false });
  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") cloud.rotation.y -= 0.12;
    else if (event.key === "ArrowRight") cloud.rotation.y += 0.12;
    else if (event.key === "ArrowUp") cloud.rotation.x = Math.max(-1.2, cloud.rotation.x - 0.08);
    else if (event.key === "ArrowDown") cloud.rotation.x = Math.min(1.2, cloud.rotation.x + 0.08);
    else if (event.key === "+" || event.key === "=") distance = Math.max(3.2, distance * 0.92);
    else if (event.key === "-" || event.key === "_") distance = Math.min(18, distance * 1.08);
    else return;
    frame();
  });
  window.addEventListener("koreansthemechange", frame);
  window.addEventListener("resize", frame);
  function pointerSpan() {
    const pts = [...active.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
  }
  frame();
  return select;
}

function showFallback(lang) {
  const summary = document.getElementById("nebula-summary");
  const canvas = document.getElementById("nebula-canvas");
  if (canvas) canvas.hidden = true;
  if (summary && summary.textContent) {
    summary.textContent = text(lang, "summaryFallback") + " " + summary.textContent;
  }
}

async function boot() {
  installKoSpeakDelegation();
  const loaded = readLearningRecord(storageGet);
  let urlLang = "";
  try {
    urlLang = String(new URLSearchParams(location.search).get("lang") || "").toLowerCase();
    if (urlLang === "zh-cn" || urlLang === "zh-hans") urlLang = "zh";
  } catch (e) { urlLang = ""; }
  const lang = (urlLang === "ko" || urlLang === "en" || urlLang === "zh") ? urlLang : uiLangOf(loaded.record);
  renderChrome(lang);
  const catalog = await loadCatalog();
  const review = readReview();
  MASTERY = masteryMap(review);
  const model = loaded.broken
    ? { empty: true, total: 0, groups: [], dictationIndex: 0, note: "broken" }
    : assembleNebula(loaded.record, { catalog, review });
  document.addEventListener("click", (ev) => {
    const link = ev.target?.closest?.("#nebula-review-this");
    if (!link) return;
    // Local only: the review module moves this word's due date to today, nothing is uploaded.
    try { createReviewApi(localStorage).markDueNow(link.getAttribute("data-review-id")); } catch { /* still navigate */ }
  });
  const layout = layoutNebula(model);
  let selectStar = (id) => {
    const detail = document.getElementById("nebula-detail");
    if (detail) detail.innerHTML = describeDetailHTML(model, id, lang);
    document.querySelectorAll("[data-star]").forEach((node) => {
      node.classList.toggle("active", node.dataset.star === id);
    });
  };
  renderModel(model, lang, (id) => selectStar(id));
  if (!model.empty) {
    const sceneSelect = mountScene(layout, model, lang);
    if (typeof sceneSelect === "function") selectStar = sceneSelect;
    else showFallback(lang);
  }
  const toggle = document.getElementById("nav-toggle");
  const backdrop = document.getElementById("nav-backdrop");
  if (toggle) toggle.addEventListener("click", () => document.body.classList.toggle("nav-open"));
  if (backdrop) backdrop.addEventListener("click", () => document.body.classList.remove("nav-open"));
}

boot();
