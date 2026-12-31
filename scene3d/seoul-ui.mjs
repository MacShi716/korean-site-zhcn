// 第八轮：3D 首尔街景的 DOM 控件（光影切换、地标镜头、缩放）与实战韩语卡片弹窗。
// 不依赖 WebGL：无 WebGL 时也能用地标按钮打开卡片。
import {
  SEOUL3D_LANDMARKS, SEOUL3D_LIGHT_MODES, getLandmark, readSeoulFavs, toggleSeoulFav, seoulLabel,
} from "./seoul-data.mjs";

function fb() {
  return (typeof window !== "undefined" && window.koreanSiteFeedback) || null;
}

function toast(msg, sound) {
  const f = fb();
  if (f && typeof f.toast === "function") f.toast(msg, { sound: sound || "toast" });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* 权限被拒时走下面的兜底 */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand ? document.execCommand("copy") : false;
    ta.remove();
    return !!ok;
  } catch {
    return false;
  }
}

/**
 * @param {HTMLElement} mount  #panel-3d
 * @param {object} api  scene3dApi()
 * @param {object} opts { fallback?: boolean, host?: HTMLElement, onLight?, onView?, onZoom?, onOpen?, getLight? }
 */
export function createSeoulUI(mount, api, opts = {}) {
  const lang = () => (api.getUiLang ? api.getUiLang() : "zh") || "zh";
  const L = (k, v) => seoulLabel(lang(), k, v);
  const zhTag = (kind) => (lang() === "ko" ? '<span class="muted seoul3d-zh-label">' + (kind === "note" ? "중국어 설명: " : "중국어: ") + "</span>" : lang() === "en" ? '<span class="muted seoul3d-zh-label">' + (kind === "note" ? "Chinese note: " : "Chinese: ") + "</span>" : "");
  const zhAttr = () => (lang() === "zh" ? "" : ' lang="zh-CN"');
  const esc = api.escape || ((s) => String(s));
  const disposers = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); disposers.push(() => el.removeEventListener(ev, fn, o)); };

  mount.querySelectorAll("#seoul3d-controls, #seoul3d-overlay").forEach((n) => n.remove());

  const controls = document.createElement("div");
  controls.id = "seoul3d-controls";
  controls.className = "seoul3d-controls" + (opts.fallback ? " is-fallback" : "");
  let html = "";
  if (opts.fallback) {
    html += '<h3 class="seoul3d-title">' + esc(L("fallbackTitle")) + '</h3><p class="muted">' + esc(L("fallbackNote")) + "</p>";
  } else {
    html += '<p class="muted seoul3d-hint">' + esc(L("hint")) + "</p>";
    html += '<div class="seoul3d-row" role="group" aria-label="' + esc(L("light")) + '"><span class="seoul3d-row-label">' + esc(L("light")) + "</span>";
    for (const m of SEOUL3D_LIGHT_MODES) html += '<button type="button" class="chip seoul3d-btn" data-seoul-light="' + m + '" aria-pressed="false">' + esc(L(m)) + "</button>";
    html += "</div>";
  }
  html += '<div class="seoul3d-row" role="group" aria-label="' + esc(L("landmarks")) + '">';
  if (!opts.fallback) html += '<button type="button" class="chip seoul3d-btn" data-seoul-view="overview" aria-pressed="true">' + esc(L("overview")) + "</button>";
  for (const l of SEOUL3D_LANDMARKS) html += '<button type="button" class="chip seoul3d-btn" data-seoul-landmark="' + l.id + '" aria-pressed="false">' + l.icon + " " + esc(l.name[lang()] || l.name.zh) + "</button>";
  if (!opts.fallback) {
    html += '<button type="button" class="chip seoul3d-btn seoul3d-zoom" data-seoul-zoom="in" aria-label="' + esc(L("zoomIn")) + '">＋</button>';
    html += '<button type="button" class="chip seoul3d-btn seoul3d-zoom" data-seoul-zoom="out" aria-label="' + esc(L("zoomOut")) + '">－</button>';
  }
  html += "</div>";
  controls.innerHTML = html;
  const host = opts.host || mount.querySelector("#scene3d-stage");
  if (opts.fallback) (opts.host || mount).appendChild(controls);
  else if (host && host.parentNode) host.parentNode.insertBefore(controls, host.nextSibling);
  else mount.appendChild(controls);

  const overlay = document.createElement("div");
  overlay.id = "seoul3d-overlay";
  overlay.className = "seoul3d-overlay";
  overlay.hidden = true;
  overlay.innerHTML = '<div id="seoul3d-card" class="seoul3d-card" role="dialog" aria-modal="true" aria-labelledby="seoul3d-card-title" tabindex="-1">'
    + '<div class="seoul3d-card-head"><h3 id="seoul3d-card-title"></h3><button type="button" id="seoul3d-card-close" class="seoul3d-close site-exit-dialog-btn" data-exit="1" aria-label="' + esc(L("close")) + '">' + esc(L("close")) + "</button></div>"
    + '<p class="muted seoul3d-favcount" id="seoul3d-favcount"></p><ol class="seoul3d-phrases" id="seoul3d-phrases"></ol></div>';
  (mount.querySelector(".scene3d-shell") || mount).appendChild(overlay);
  const card = overlay.querySelector("#seoul3d-card");
  const list = overlay.querySelector("#seoul3d-phrases");
  let openId = null;
  let lastFocus = null;

  function paintFavCount() {
    const n = readSeoulFavs(api.storageGet).length;
    overlay.querySelector("#seoul3d-favcount").textContent = L("favCount", { n });
  }

  function renderCard(id) {
    const l = getLandmark(id);
    if (!l) return;
    const favs = new Set(readSeoulFavs(api.storageGet));
    overlay.querySelector("#seoul3d-card-title").textContent = l.icon + " " + L("cardTitle", { name: l.name[lang()] || l.name.zh });
    list.innerHTML = l.phrases.map((p) => {
      const faved = favs.has(p.id);
      return '<li class="seoul3d-phrase" data-phrase-id="' + p.id + '">'
        + '<div class="seoul3d-ko" lang="ko">' + esc(p.ko) + "</div>"
        + '<div class="seoul3d-zh">' + zhTag() + '<span' + zhAttr() + '>' + esc(p.zh) + "</span></div>"
        + '<div class="seoul3d-pron"><b>' + esc(L("pron")) + "</b> " + zhTag("note") + '<span' + zhAttr() + '>' + esc(p.pron) + "</span></div>"
        + '<div class="seoul3d-tip"><b>' + esc(L("tip")) + "</b> " + zhTag("note") + '<span' + zhAttr() + '>' + esc(p.tip) + "</span></div>"
        + '<div class="seoul3d-acts">'
        + '<button type="button" class="btn secondary seoul3d-act" data-seoul-act="speak">' + esc(L("speak")) + "</button>"
        + '<button type="button" class="btn secondary seoul3d-act" data-seoul-act="copy">' + esc(L("copy")) + "</button>"
        + '<button type="button" class="btn secondary seoul3d-act" data-seoul-act="fav" aria-pressed="' + (faved ? "true" : "false") + '">' + esc(L(faved ? "faved" : "fav")) + "</button>"
        + "</div></li>";
    }).join("");
    paintFavCount();
  }

  function open(id) {
    if (!getLandmark(id)) return;
    if (overlay.hidden) lastFocus = document.activeElement;
    openId = id;
    renderCard(id);
    overlay.hidden = false;
    setLandmarkPressed(id);
    const close = overlay.querySelector("#seoul3d-card-close");
    try { close.focus({ preventScroll: true }); } catch { /* ignore */ }
    if (opts.onOpen) opts.onOpen(id);
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    openId = null;
    if (opts.onClose) opts.onClose();
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      try { lastFocus.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  function setLandmarkPressed(id) {
    controls.querySelectorAll("[data-seoul-landmark]").forEach((b) => b.setAttribute("aria-pressed", b.getAttribute("data-seoul-landmark") === id ? "true" : "false"));
    const ov = controls.querySelector('[data-seoul-view="overview"]');
    if (ov) ov.setAttribute("aria-pressed", id ? "false" : "true");
  }

  function setLight(mode) {
    controls.querySelectorAll("[data-seoul-light]").forEach((b) => {
      const act = b.getAttribute("data-seoul-light") === mode;
      b.setAttribute("aria-pressed", act ? "true" : "false");
      b.classList.toggle("active", act);
    });
  }

  on(controls, "click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !controls.contains(btn)) return;
    const light = btn.getAttribute("data-seoul-light");
    const lm = btn.getAttribute("data-seoul-landmark");
    const view = btn.getAttribute("data-seoul-view");
    const zoom = btn.getAttribute("data-seoul-zoom");
    if (light) {
      setLight(light);
      if (opts.onLight) opts.onLight(light);
      toast(L("lightOn", { mode: L(light).replace(/^\S+\s/, "") }), "tap");
    } else if (lm) {
      if (opts.onView) opts.onView(lm);
      open(lm);
    } else if (view) {
      setLandmarkPressed(null);
      if (opts.onView) opts.onView("overview");
    } else if (zoom && opts.onZoom) opts.onZoom(zoom === "in" ? -1 : 1);
  });

  on(overlay, "click", async (e) => {
    if (e.target === overlay) { close(); return; }
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.id === "seoul3d-card-close") { close(); return; }
    const act = btn.getAttribute("data-seoul-act");
    const li = btn.closest("[data-phrase-id]");
    if (!act || !li) return;
    const l = getLandmark(openId);
    const p = l && l.phrases.find((x) => x.id === li.getAttribute("data-phrase-id"));
    if (!p) return;
    if (act === "speak") {
      try { if (api.speakKo) api.speakKo(p.ko); } catch { /* 没有韩语语音时站点自己会提示 */ }
    } else if (act === "copy") {
      const ok = await copyText(p.ko + "\n" + p.zh);
      toast(ok ? L("copied", { ko: p.ko }) : L("copyFail"), ok ? "toast" : "wrong");
    } else if (act === "fav") {
      const r = toggleSeoulFav(api.storageGet, api.storageSet, p.id);
      btn.setAttribute("aria-pressed", r.on ? "true" : "false");
      btn.textContent = L(r.on ? "faved" : "fav");
      paintFavCount();
      toast(L(r.on ? "favOn" : "favOff"), r.on ? "correct" : "tap");
    }
  });

  const onKey = (e) => {
    if (overlay.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Tab") {
      const f = [...card.querySelectorAll("button")];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  on(document, "keydown", onKey, true);

  return {
    controls, overlay, open, close, setLight, setLandmarkPressed,
    isOpen: () => !overlay.hidden,
    setVisible(v) { controls.hidden = !v; if (!v) close(); },
    dispose() { disposers.forEach((fn) => fn()); controls.remove(); overlay.remove(); },
  };
}
