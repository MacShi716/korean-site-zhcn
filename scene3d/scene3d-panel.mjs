import * as THREE from "../vendor/three/three.module.min.js";
import {
  CHO_JAMO,
  JONG_JAMO,
  JUNG_JAMO,
  composeSyllable,
  jamoChar,
} from "./hangul-syllable.mjs";
import { buildSeoulStreet } from "./seoul-street.mjs?v=20261212f";
import { createSeoulUI } from "./seoul-ui.mjs?v=20261229d";
import {
  SEOUL3D_LANDMARKS, SEOUL3D_OVERVIEW, getLandmark, lerpView, rayBoxDistance, readLightMode, writeLightMode,
} from "./seoul-data.mjs";

export { createSeoulUI } from "./seoul-ui.mjs?v=20261229d";
export * from "./seoul-data.mjs";

/** 先用一次性画布探测 WebGL，避免 three.js 在不支持的环境里打 console.error。 */
export function hasWebGLSupport() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return false;
    const lose = gl.getExtension && gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    return true;
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  try { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}

export const SCENE3D_STORAGE_KEY = "korean_site_scene3d_v1";

export const SCENE3D_I18N_KEYS = [
  "nav_3d",
  "scene3dTitle",
  "scene3dLead",
  "scene3dTabSyllable",
  "scene3dTabStreet",
  "scene3dTabHanja",
  "scene3dFallbackNote",
  "scene3dSyllableHint",
  "scene3dSnapBtn",
  "scene3dClearBtn",
  "scene3dNextLesson",
  "scene3dRomaLabel",
  "scene3dStreetHint",
  "scene3dHanjaHint",
  "scene3dHanjaEmpty",
  "scene3dProgressLabel",
  "scene3dLoadError",
  "scene3dMeaningZH",
  "scene3dMeaningEN",
  "scene3dExample",
];

export function validateStreetWords(data) {
  if (!data || typeof data !== "object" || !Array.isArray(data.places)) return false;
  for (const place of data.places) {
    if (!place || typeof place !== "object") return false;
    if (typeof place.id !== "string" || typeof place.ko !== "string") return false;
    if (typeof place.zh !== "string" || typeof place.en !== "string") return false;
    if (typeof place.x !== "number" || typeof place.z !== "number") return false;
  }
  return true;
}

export function readScene3dProgress(storageGet) {
  try {
    const raw = storageGet(SCENE3D_STORAGE_KEY);
    if (!raw) return { syllables: [], places: [] };
    const parsed = JSON.parse(raw);
    return {
      syllables: Array.isArray(parsed.syllables) ? parsed.syllables : [],
      places: Array.isArray(parsed.places) ? parsed.places : [],
    };
  } catch {
    return { syllables: [], places: [] };
  }
}

export function writeScene3dProgress(storageSet, progress) {
  storageSet(SCENE3D_STORAGE_KEY, JSON.stringify({
    syllables: progress.syllables || [],
    places: progress.places || [],
  }));
}

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
  return fallback;
}

function themeBg() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  return new THREE.Color(cssColor("--bg", dark ? "#09090b" : "#f4f4f5"));
}

function themeAccent() {
  return cssColor("--accent", "#1a415f");
}

function makeTextTexture(text, opts) {
  const size = opts?.size || 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d");
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  ctx.fillStyle = dark ? "#18181b" : "#fafafa";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = cssColor("--border", "#e4e4e7");
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, size - 8, size - 8);
  ctx.fillStyle = cssColor("--ink", dark ? "#fafafa" : "#030712");
  ctx.font = `bold ${Math.floor(size * 0.42)}px "Noto Sans KR", "Malgun Gothic", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, size / 2, size / 2 + 4);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function jamoMesh(text, userData) {
  const tex = makeTextTexture(text);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.18), mat);
  mesh.userData = userData;
  return mesh;
}

/**
 * @param {HTMLElement} mount panel root (contains canvas + detail)
 * @param {object} api hooks from index.html
 */
export function createScene3D(mount, api) {
  const stage = mount.querySelector("#scene3d-stage");
  const canvas = mount.querySelector("#scene3d-canvas");
  const detail = mount.querySelector("#scene3d-detail");
  if (!stage || !canvas || !detail) {
    return { dispose() {}, failed: true };
  }
  if (!hasWebGLSupport()) return { dispose() {}, failed: true };

  let disposed = false;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" });
  } catch {
    return { dispose() {}, failed: true };
  }
  if (!renderer.getContext()) {
    renderer.dispose();
    return { dispose() {}, failed: true };
  }
  let reduced = prefersReducedMotion();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  const disposables = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let animId = 0;
  let activeScene = "syllable";

  let orbit = { theta: 0.6, phi: 0.35, radius: 8, targetTheta: 0.6, targetPhi: 0.35, targetRadius: 8, tx: 0, ty: 0.6, tz: 0, ttx: 0, tty: 0.6, ttz: 0 };
  let tween = null;
  let seoul = null;
  let seoulUI = null;
  let lightMode = readLightMode(api.storageGet);
  let currentView = "overview";
  let paused = false;
  const rayOrigin = [0, 0, 0];
  const rayDir = [0, 0, 0];
  const dragPointers = new Map();
  let dragMesh = null;
  let dragOffset = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const intersect = new THREE.Vector3();

  let lessons = [];
  let lessonIndex = 0;
  let places = [];
  let syllableGroup = new THREE.Group();
  let streetGroup = new THREE.Group();
  let hanjaGroup = new THREE.Group();
  scene.add(syllableGroup, streetGroup, hanjaGroup);

  // Building names are DOM text over the canvas (not tiny textures), so they
  // stay a real 13–14px on phones and desktops. pointer-events:none keeps
  // taps and drags going to the canvas.
  const labelLayer = document.createElement("div");
  labelLayer.className = "scene3d-labels";
  labelLayer.setAttribute("aria-hidden", "true");
  stage.appendChild(labelLayer);
  let streetLabels = [];
  const labelVec = new THREE.Vector3();

  const ambient = new THREE.AmbientLight(0xffffff, 0.65);
  const dir = new THREE.DirectionalLight(0xffffff, 0.85);
  dir.position.set(4, 8, 5);
  scene.add(ambient, dir);

  let slots = { cho: null, jung: null, jong: null };
  let slotMeshes = {};
  let floating = [];
  let assembled = null;

  function t(key, vars) {
    return api.t(key, vars);
  }

  function meaningLine(place) {
    const lang = api.getUiLang();
    const zh = place.zh ? `<div>${api.escape(place.zh)}</div>` : "";
    const en = place.en ? `<div class="muted">${api.escape(place.en)}</div>` : "";
    if (lang === "ko") return en || zh;
    if (lang === "en") return zh;
    return zh + en;
  }

  function progress() {
    return readScene3dProgress(api.storageGet);
  }

  function markSyllable(id) {
    const p = progress();
    if (!p.syllables.includes(id)) {
      p.syllables.push(id);
      writeScene3dProgress(api.storageSet, p);
    }
    paintProgress();
  }

  function markPlace(id) {
    const p = progress();
    if (!p.places.includes(id)) {
      p.places.push(id);
      writeScene3dProgress(api.storageSet, p);
    }
    paintProgress();
  }

  function paintProgress() {
    const node = mount.querySelector("#scene3d-progress");
    if (!node) return;
    const p = progress();
    node.textContent = t("scene3dProgressLabel", { s: p.syllables.length, p: p.places.length });
  }

  function clearGroup(group) {
    while (group.children.length) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    }
  }

  function currentLesson() {
    return lessons[lessonIndex] || lessons[0];
  }

  function resetSlots() {
    slots = { cho: null, jung: null, jong: null };
    Object.values(slotMeshes).forEach((m) => {
      if (m.parent) m.parent.remove(m);
    });
    slotMeshes = {};
    if (assembled) {
      syllableGroup.remove(assembled);
      assembled.geometry.dispose();
      assembled.material.dispose();
      assembled = null;
    }
    floating.forEach((m) => syllableGroup.remove(m));
    floating = [];
  }

  function buildSyllableScene() {
    clearGroup(syllableGroup);
    resetSlots();
    const lesson = currentLesson();
    if (!lesson) return;
    orbit.targetRadius = 7.5;
    orbit.targetTheta = 0.4;
    orbit.targetPhi = 0.42;
    setTargetPoint(0, 0.6, 0);

    const pool = [
      { kind: "cho", index: lesson.cho },
      { kind: "jung", index: lesson.jung },
    ];
    const jong = lesson.jong || 0;
    if (jong > 0) pool.push({ kind: "jong", index: jong });

    // distractors
    const choAlt = (lesson.cho + 3) % CHO_JAMO.length;
    const jungAlt = (lesson.jung + 2) % JUNG_JAMO.length;
    pool.push({ kind: "cho", index: choAlt }, { kind: "jung", index: jungAlt });

    pool.forEach((item, i) => {
      const label = jamoChar(item.kind, item.index) || "·";
      const mesh = jamoMesh(label, { scene: "syllable", kind: item.kind, index: item.index });
      mesh.position.set(-2.4 + (i % 3) * 1.1, 0.6 + Math.floor(i / 3) * 0.9, -1.8 + (i % 2) * 0.6);
      syllableGroup.add(mesh);
      floating.push(mesh);
    });

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 48),
      new THREE.MeshBasicMaterial({ color: themeAccent(), transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.02, 0);
    syllableGroup.add(ring);

    detail.innerHTML = `<p class="muted">${api.escape(t("scene3dSyllableHint"))}</p>`;
    paintProgress();
  }

  function tryAssemble() {
    const lesson = currentLesson();
    if (!lesson) return;
    const needJong = lesson.jong || 0;
    if (slots.cho !== lesson.cho || slots.jung !== lesson.jung) return;
    if ((slots.jong || 0) !== needJong) return;

    const syll = composeSyllable(lesson.cho, lesson.jung, needJong);
    const tex = makeTextTexture(syll, { size: 320 });
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color(themeAccent()), emissiveIntensity: 0.15 });
    assembled = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.28), mat);
    assembled.position.set(0, 0.55, 0);
  assembled.scale.set(0.2, 0.2, 0.2);
    syllableGroup.add(assembled);

    const start = performance.now();
    function pop(now) {
      if (disposed || paused || document.hidden) return;
      const u = reduced ? 1 : Math.min(1, (now - start) / 420);
      const e = 1 - Math.pow(1 - u, 3);
      assembled.scale.setScalar(0.2 + e * 0.8);
      frame();
      if (u < 1) requestAnimationFrame(pop);
    }
    requestAnimationFrame(pop);

    const roma = api.romanizeHangul(syll);
    const lang = api.getUiLang();
    const explain = lang === "ko" ? lesson.ko : (lang === "en" ? lesson.en : lesson.zh);
    detail.innerHTML = `<div class="ko-big">${api.escape(syll)}${api.glossSpeakBtnHTML(syll)}</div>`
      + (roma ? `<div class="gloss-roma">${api.escape(t("scene3dRomaLabel"))}: ${api.escape(roma)}</div>` : "")
      + `<p>${api.escape(explain || "")}</p>`;
    api.speakKo(syll);
    markSyllable(lesson.id);
    api.installKoSpeakDelegation();
  }

  function assignSlot(kind, index) {
    slots[kind] = index;
    const label = jamoChar(kind, index) || "·";
    const mesh = jamoMesh(label, { scene: "syllable", kind, index, locked: true });
    mesh.position.set(kind === "cho" ? -0.55 : (kind === "jung" ? 0 : 0.55), 0.45, 0);
    syllableGroup.add(mesh);
    slotMeshes[kind] = mesh;
    tryAssemble();
  }

  function snapBlock(mesh) {
    const lesson = currentLesson();
    if (!lesson || mesh.userData.locked) return;
    const { kind, index } = mesh.userData;
    if (kind === "cho" && slots.cho == null && index === lesson.cho) assignSlot("cho", index);
    else if (kind === "jung" && slots.jung == null && index === lesson.jung) assignSlot("jung", index);
    else if (kind === "jong" && (lesson.jong || 0) > 0 && slots.jong == null && index === lesson.jong) assignSlot("jong", index);
    else return;
    syllableGroup.remove(mesh);
    floating = floating.filter((m) => m !== mesh);
    mesh.position.set(0, 1.2, 0);
    const target = slotMeshes[kind];
    if (target) {
      mesh.position.copy(target.position);
    }
    syllableGroup.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }

  function setTargetPoint(x, y, z) {
    tween = null;
    orbit.ttx = x; orbit.tty = y; orbit.ttz = z;
  }

  function disposeSeoul() {
    if (seoul) { seoul.dispose(); seoul = null; }
    scene.fog = null;
    ambient.color.set(0xffffff); ambient.intensity = 0.65;
    dir.color.set(0xffffff); dir.intensity = 0.85; dir.position.set(4, 8, 5);
  }

  /** 平滑飞到某个机位；减少动效时瞬切。 */
  function flyTo(viewId) {
    const lm = viewId === "overview" ? null : getLandmark(viewId);
    const to = lm ? lm.view : SEOUL3D_OVERVIEW;
    currentView = lm ? lm.id : "overview";
    stage.dataset.s3dView = currentView;
    if (seoul) seoul.setSelected(lm ? lm.id : null);
    const from = { tx: orbit.tx, ty: orbit.ty, tz: orbit.tz, theta: orbit.theta, phi: orbit.phi, radius: orbit.radius };
    orbit.targetTheta = to.theta; orbit.targetPhi = to.phi; orbit.targetRadius = to.radius;
    orbit.ttx = to.tx; orbit.tty = to.ty; orbit.ttz = to.tz;
    if (reduced) {
      tween = null;
      Object.assign(orbit, { tx: to.tx, ty: to.ty, tz: to.tz, theta: to.theta, phi: to.phi, radius: to.radius });
      stage.dataset.s3dFlying = "0";
    } else {
      tween = { from, to, start: performance.now(), dur: 950 };
      stage.dataset.s3dFlying = "1";
    }
    frame();
  }

  function applyLight(mode) {
    lightMode = writeLightMode(api.storageSet, mode) || lightMode;
    stage.dataset.s3dLight = lightMode;
    if (seoul) seoul.setLightMode(lightMode, { sun: dir, ambient });
    if (seoulUI) seoulUI.setLight(lightMode);
    frame();
  }

  function openLandmark(id) {
    const lm = getLandmark(id);
    if (!lm) return;
    const place = places.find((p) => p.id === lm.placeId);
    if (place) showPlaceDetail(place);
    flyTo(id);
    if (seoulUI && !seoulUI.isOpen()) seoulUI.open(id);
  }

  function buildStreetScene() {
    clearGroup(streetGroup);
    disposeSeoul();
    clearStreetLabels();
    seoul = buildSeoulStreet();
    streetGroup.add(seoul.group);
    scene.fog = seoul.fog;
    if (!seoulUI) {
      seoulUI = createSeoulUI(mount, api, {
        onLight: (m) => applyLight(m),
        onView: (id) => { if (id === "overview") flyTo("overview"); else { flyTo(id); const lm = getLandmark(id); const place = lm && places.find((p) => p.id === lm.placeId); if (place) showPlaceDetail(place); } },
        onZoom: (d) => { tween = null; orbit.targetRadius = Math.min(18, Math.max(4.5, orbit.targetRadius * (d > 0 ? 1.18 : 0.85))); frame(); },
      });
    }
    seoulUI.setVisible(true);
    applyLight(lightMode);
    for (const lm of SEOUL3D_LANDMARKS) {
      const node = document.createElement("span");
      node.className = "scene3d-label seoul3d-label";
      node.lang = "ko";
      node.textContent = lm.icon + " " + lm.ko;
      labelLayer.appendChild(node);
      streetLabels.push({ node, x: (lm.box.min[0] + lm.box.max[0]) / 2, y: lm.labelY, z: (lm.box.min[2] + lm.box.max[2]) / 2, w: 0, h: 0 });
    }
    for (const place of places) {
      const pos = EXTRA_PLACE_POS[place.id];
      if (!pos) continue;
      const node = document.createElement("span");
      node.className = "scene3d-label";
      node.lang = "ko";
      node.textContent = place.ko;
      labelLayer.appendChild(node);
      streetLabels.push({ node, x: pos.x, y: pos.y, z: pos.z, w: 0, h: 0 });
    }
    Object.assign(orbit, { tx: SEOUL3D_OVERVIEW.tx, ty: SEOUL3D_OVERVIEW.ty, tz: SEOUL3D_OVERVIEW.tz });
    flyTo("overview");
    detail.innerHTML = '<p class="muted">' + api.escape(t("scene3dStreetHint")) + "</p>";
  }

  /** 非地标地点（公交站、学校）的点选盒，沿用 words.json 的地点数据。 */
  const EXTRA_PLACE_POS = {
    bus_stop: { x: -3.3, y: 1.55, z: -2.6, box: { min: [-4.2, 0, -3.0], max: [-2.2, 1.8, -1.6] } },
    school: { x: 4.4, y: 2.4, z: 5.4, box: { min: [2.2, 0, 4.4], max: [6.6, 2.4, 6.3] } },
  };

  function pickStreet(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const o = raycaster.ray.origin;
    const d = raycaster.ray.direction;
    rayOrigin[0] = o.x; rayOrigin[1] = o.y; rayOrigin[2] = o.z;
    rayDir[0] = d.x; rayDir[1] = d.y; rayDir[2] = d.z;
    let best = null;
    for (const lm of SEOUL3D_LANDMARKS) {
      const dist = rayBoxDistance(rayOrigin, rayDir, lm.box.min, lm.box.max);
      if (dist != null && (!best || dist < best.dist)) best = { dist, landmark: lm.id };
    }
    for (const place of places) {
      const pos = EXTRA_PLACE_POS[place.id];
      if (!pos) continue;
      const dist = rayBoxDistance(rayOrigin, rayDir, pos.box.min, pos.box.max);
      if (dist != null && (!best || dist < best.dist)) best = { dist, place };
    }
    return best;
  }

  function showPlaceDetail(place) {
    markPlace(place.id);
    const exKo = place.exampleKo || "";
    const exZh = place.exampleZh || "";
    const exEn = place.exampleEn || "";
    const lang = api.getUiLang();
    let ex = exZh;
    if (lang === "ko") ex = exKo;
    if (lang === "en") ex = exEn;
    detail.innerHTML = `<div class="ko-big">${api.escape(place.ko)}${api.glossSpeakBtnHTML(place.ko)}</div>`
      + meaningLine(place)
      + (ex ? `<p class="muted">${api.escape(t("scene3dExample"))}: ${api.escape(ex)}</p>` : "");
    api.installKoSpeakDelegation();
  }

  async function buildHanjaScene() {
    clearGroup(hanjaGroup);
    orbit.targetRadius = 10;
    orbit.targetTheta = 0.2;
    orbit.targetPhi = 0.38;
    setTargetPoint(0, 0.6, 0);
    let pack = null;
    try {
      const res = await fetch(api.siteAsset("data/hanja-roots/hanja-roots-practice.json"));
      if (res.ok) pack = await res.json();
    } catch {
      pack = null;
    }
    if (!pack || !Array.isArray(pack.roots)) {
      detail.innerHTML = `<p class="result-bad">${api.escape(t("scene3dHanjaEmpty"))}</p>`;
      return;
    }
    const roots = pack.roots
      .filter((r) => (r.wordIds || []).length >= 2)
      .slice(0, 10);
  const lines = [];
  const starMeshes = [];
  roots.forEach((root, i) => {
    const angle = (i / roots.length) * Math.PI * 2;
    const radius = 3.2;
    const cx = Math.cos(angle) * radius;
    const cz = Math.sin(angle) * radius;
      const star = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshStandardMaterial({ color: themeAccent(), emissive: new THREE.Color(themeAccent()), emissiveIntensity: 0.35 }),
      );
      star.position.set(cx, 1.4, cz);
      star.userData = { scene: "hanja", root, words: (root.wordIds || []).slice(0, 4).map((id) => pack.words[id]).filter(Boolean) };
      hanjaGroup.add(star);
      starMeshes.push(star);

      const wordNodes = star.userData.words;
      wordNodes.forEach((w, j) => {
        const a2 = angle + (j - (wordNodes.length - 1) / 2) * 0.22;
        const wx = cx + Math.cos(a2) * 1.1;
        const wz = cz + Math.sin(a2) * 1.1;
        const node = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 12, 12),
          new THREE.MeshStandardMaterial({ color: cssColor("--ok", "#1d6b45") }),
        );
        node.position.set(wx, 1.05, wz);
        node.userData = { scene: "hanja", word: w, root };
        hanjaGroup.add(node);
        lines.push(cx, 1.2, cz, wx, 1.05, wz);
      });
    });

    if (lines.length) {
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
      const line = new THREE.LineSegments(geom, new THREE.LineBasicMaterial({ color: cssColor("--muted", "#a1a1aa"), transparent: true, opacity: 0.55 }));
      hanjaGroup.add(line);
    }
    detail.innerHTML = `<p class="muted">${api.escape(t("scene3dHanjaHint"))}</p>`;
  }

  function clearStreetLabels() {
    streetLabels = [];
    labelLayer.textContent = "";
  }

  function placeStreetLabels(w, h) {
    labelLayer.hidden = activeScene !== "street" || !streetLabels.length;
    if (labelLayer.hidden) return;
    const placed = [];
    const items = streetLabels.map((item) => {
      if (!item.w) {
        item.w = item.node.offsetWidth;
        item.h = item.node.offsetHeight;
      }
      labelVec.set(item.x, item.y, item.z).project(camera);
      return { item, sx: (labelVec.x * 0.5 + 0.5) * w, sy: (-labelVec.y * 0.5 + 0.5) * h, behind: labelVec.z > 1 };
    }).sort((a, b) => b.sy - a.sy);
    for (const it of items) {
      const { item } = it;
      const halfW = item.w / 2;
      let left = Math.min(Math.max(it.sx - halfW, 4), Math.max(4, w - item.w - 4));
      let top = it.sy - item.h - 6;
      // Nudge up past any label already placed nearer the viewer.
      for (let guard = 0; guard < 6; guard += 1) {
        const hit = placed.find((r) => left < r.right + 4 && left + item.w > r.left - 4 && top < r.bottom + 2 && top + item.h > r.top - 2);
        if (!hit) break;
        top = hit.top - item.h - 4;
      }
      top = Math.max(4, top);
      placed.push({ left, top, right: left + item.w, bottom: top + item.h });
      item.node.style.visibility = it.behind ? "hidden" : "visible";
      item.node.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    }
  }

  function setActiveScene(id) {
    activeScene = id;
    syllableGroup.visible = id === "syllable";
    streetGroup.visible = id === "street";
    hanjaGroup.visible = id === "hanja";
    mount.querySelectorAll("[data-scene3d-scene]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-scene3d-scene") === id);
      btn.setAttribute("aria-pressed", btn.classList.contains("active") ? "true" : "false");
    });
    // 「清空卡槽 / 下一个音节」只对音节拼字有用
    const syllableActions = mount.querySelector("#scene3d-syllable-actions");
    if (syllableActions) syllableActions.hidden = id !== "syllable";
    if (id !== "street") {
      disposeSeoul();
      if (seoulUI) seoulUI.setVisible(false);
      canvas.style.cursor = "";
    }
    if (id === "syllable") buildSyllableScene();
    else if (id === "street") buildStreetScene();
    else buildHanjaScene();
    frame();
  }

  function frame() {
    if (disposed) return;
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (tween) {
      const u = (performance.now() - tween.start) / tween.dur;
      const v = lerpView(tween.from, tween.to, u);
      Object.assign(orbit, { tx: v.tx, ty: v.ty, tz: v.tz, theta: v.theta, phi: v.phi, radius: v.radius });
      if (u >= 1) { tween = null; stage.dataset.s3dFlying = "0"; }
    } else {
      const k = reduced ? 1 : 0.08;
      orbit.theta += (orbit.targetTheta - orbit.theta) * k;
      orbit.phi += (orbit.targetPhi - orbit.phi) * k;
      orbit.radius += (orbit.targetRadius - orbit.radius) * k;
      orbit.tx += (orbit.ttx - orbit.tx) * k;
      orbit.ty += (orbit.tty - orbit.ty) * k;
      orbit.tz += (orbit.ttz - orbit.tz) * k;
    }
    const x = orbit.tx + orbit.radius * Math.sin(orbit.phi) * Math.sin(orbit.theta);
    const y = orbit.ty + orbit.radius * Math.cos(orbit.phi);
    const z = orbit.tz + orbit.radius * Math.sin(orbit.phi) * Math.cos(orbit.theta);
    camera.position.set(x, y, z);
    camera.lookAt(orbit.tx, orbit.ty, orbit.tz);
    camera.updateProjectionMatrix();
    if (activeScene === "street" && seoul) {
      if (!reduced) seoul.tick(performance.now());
      renderer.setClearColor(seoul.bg, 1);
    } else renderer.setClearColor(themeBg(), 1);
    renderer.render(scene, camera);
    placeStreetLabels(w, h);
  }

  function loop() {
    if (disposed || paused) return;
    frame();
    animId = requestAnimationFrame(loop);
  }

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const groups = activeScene === "syllable" ? [syllableGroup] : activeScene === "street" ? [streetGroup] : [hanjaGroup];
    const hits = raycaster.intersectObjects(groups, true);
    return hits[0] || null;
  }

  function onPointerDown(event) {
    canvas.setPointerCapture(event.pointerId);
    dragPointers.set(event.pointerId, { x: event.clientX, y: event.clientY, moved: 0 });
    const hit = pick(event.clientX, event.clientY);
    if (hit && hit.object.userData.scene === "syllable" && !hit.object.userData.locked) {
      dragMesh = hit.object;
      raycaster.ray.intersectPlane(plane, intersect);
      dragOffset.copy(dragMesh.position).sub(intersect);
    } else {
      dragMesh = null;
    }
  }

  function onPointerMove(event) {
    const rec = dragPointers.get(event.pointerId);
    if (!rec) {
      if (activeScene === "street" && seoul && event.pointerType !== "touch") {
        const hit = pickStreet(event.clientX, event.clientY);
        const id = hit && hit.landmark ? hit.landmark : null;
        canvas.style.cursor = hit ? "pointer" : "grab";
        if (seoul.setHover(id) && reduced) frame();
      }
      return;
    }
    rec.moved += Math.abs(event.clientX - rec.x) + Math.abs(event.clientY - rec.y);
    rec.x = event.clientX;
    rec.y = event.clientY;
    if (dragMesh) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        dragMesh.position.copy(intersect.add(dragOffset));
        dragMesh.position.y = 0.55;
        frame();
      }
      return;
    }
    if (dragPointers.size === 1 && activeScene !== "syllable") {
      if (tween && rec.moved > 8) { tween = null; stage.dataset.s3dFlying = "0"; orbit.targetTheta = orbit.theta; orbit.targetPhi = orbit.phi; orbit.targetRadius = orbit.radius; orbit.ttx = orbit.tx; orbit.tty = orbit.ty; orbit.ttz = orbit.tz; }
      orbit.targetTheta += (event.movementX || 0) * 0.006;
      orbit.targetPhi = Math.max(0.18, Math.min(1.2, orbit.targetPhi + (event.movementY || 0) * 0.005));
    }
  }

  function onPointerUp(event) {
    const rec = dragPointers.get(event.pointerId);
    dragPointers.delete(event.pointerId);
    if (dragMesh) {
      const dist = Math.hypot(dragMesh.position.x, dragMesh.position.z);
      if (dist < 1.05 || (rec && rec.moved < 8)) snapBlock(dragMesh);
      dragMesh = null;
      frame();
    } else if (rec && rec.moved < 8 && activeScene === "street") {
      const hit = pickStreet(event.clientX, event.clientY);
      if (hit && hit.landmark) openLandmark(hit.landmark);
      else if (hit && hit.place) showPlaceDetail(hit.place);
    } else if (rec && rec.moved < 8) {
      const hit = pick(event.clientX, event.clientY);
      if (!hit) return;
      const ud = hit.object.userData;
      if (ud.scene === "street" && ud.place) showPlaceDetail(ud.place);
      else if (ud.scene === "hanja" && ud.root) {
        const words = (ud.words || (ud.word ? [ud.word] : [])).map((w) => w.ko).filter(Boolean);
        detail.innerHTML = `<div class="ko-big">${api.escape(ud.root.char)} ${api.escape(ud.root.readingKo || "")}</div>`
          + `<p>${api.getUiLang() === "ko" ? "뜻(중국어): " : api.getUiLang() === "en" ? "Chinese: " : ""}${api.escape(ud.root.zh || "")}</p>`
          + (words.length ? `<p>${words.map((w) => api.escape(w)).join(" · ")}</p>` : "");
      } else if (ud.scene === "syllable") snapBlock(hit.object);
    }
    if (dragPointers.size === 0) dragMesh = null;
  }

  function onWheel(event) {
    event.preventDefault();
    tween = null;
    orbit.targetRadius = Math.min(18, Math.max(4.5, orbit.targetRadius * (event.deltaY > 0 ? 1.07 : 0.93)));
  }

  function onKey(event) {
    if (seoulUI && seoulUI.isOpen()) return;
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (activeScene === "syllable") {
      if (event.key === "n" || event.key === "N") {
        lessonIndex = (lessonIndex + 1) % lessons.length;
        buildSyllableScene();
      } else if (event.key === "c" || event.key === "C") {
        resetSlots();
        buildSyllableScene();
      }
    }
    if (event.key === "ArrowLeft") orbit.targetTheta -= 0.1;
    if (event.key === "ArrowRight") orbit.targetTheta += 0.1;
    frame();
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("koreansthemechange", frame);
  window.addEventListener("resize", frame);
  const onVisibility = () => {
    if (document.hidden) { paused = true; cancelAnimationFrame(animId); }
    else if (paused && !disposed) { paused = false; loop(); }
  };
  const onContextLost = (event) => {
    event.preventDefault();
    paused = true;
    cancelAnimationFrame(animId);
    if (typeof api.fallback === "function") api.fallback();
  };
  let mql = null;
  const onMotionChange = () => { reduced = prefersReducedMotion(); stage.dataset.reducedMotion = reduced ? "1" : "0"; };
  try { mql = matchMedia("(prefers-reduced-motion: reduce)"); mql.addEventListener("change", onMotionChange); } catch { mql = null; }
  stage.dataset.reducedMotion = reduced ? "1" : "0";
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  disposables.push(() => {
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    if (mql) mql.removeEventListener("change", onMotionChange);
  });
  window.__scene3dDebug = {
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, seoul: seoul ? seoul.stats() : null }),
    view: () => ({ view: currentView, flying: !!tween, light: lightMode, reduced, target: [orbit.tx, orbit.ty, orbit.tz], radius: orbit.radius }),
    openLandmark,
    pickAtLandmark(id) {
      const lm = getLandmark(id);
      if (!lm) return null;
      const v = new THREE.Vector3((lm.box.min[0] + lm.box.max[0]) / 2, (lm.box.min[1] + lm.box.max[1]) / 2 + 0.3, (lm.box.min[2] + lm.box.max[2]) / 2).project(camera);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + (v.x * 0.5 + 0.5) * rect.width, y: rect.top + (-v.y * 0.5 + 0.5) * rect.height };
    },
  };
  disposables.push(() => {
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("koreansthemechange", frame);
    window.removeEventListener("resize", frame);
  });

  mount.querySelectorAll("[data-scene3d-scene]").forEach((btn) => {
    const handler = () => setActiveScene(btn.getAttribute("data-scene3d-scene"));
    btn.addEventListener("click", handler);
    disposables.push(() => btn.removeEventListener("click", handler));
  });
  const nextBtn = mount.querySelector("#scene3d-next-lesson");
  if (nextBtn) {
    const handler = () => {
      lessonIndex = (lessonIndex + 1) % lessons.length;
      buildSyllableScene();
    };
    nextBtn.addEventListener("click", handler);
    disposables.push(() => nextBtn.removeEventListener("click", handler));
  }
  const clearBtn = mount.querySelector("#scene3d-clear-slots");
  if (clearBtn) {
    const handler = () => buildSyllableScene();
    clearBtn.addEventListener("click", handler);
    disposables.push(() => clearBtn.removeEventListener("click", handler));
  }

  Promise.all([
    fetch(api.siteAsset("data/scene3d/syllable-lessons.json")).then((r) => (r.ok ? r.json() : null)),
    fetch(api.siteAsset("data/scene3d/words.json")).then((r) => (r.ok ? r.json() : null)),
  ]).then(([lessonPack, wordPack]) => {
    if (disposed) return;
    lessons = lessonPack && Array.isArray(lessonPack.lessons) ? lessonPack.lessons : [];
    places = wordPack && Array.isArray(wordPack.places) ? wordPack.places : [];
    paintProgress();
    setActiveScene(activeScene);
    loop();
  }).catch(() => {
    if (detail) detail.innerHTML = `<p class="result-bad">${api.escape(t("scene3dLoadError"))}</p>`;
  });

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(animId);
      disposables.forEach((fn) => fn());
      clearGroup(syllableGroup);
      disposeSeoul();
      if (seoulUI) { seoulUI.dispose(); seoulUI = null; }
      clearGroup(streetGroup);
      clearGroup(hanjaGroup);
      clearStreetLabels();
      labelLayer.remove();
      if (window.__scene3dDebug) delete window.__scene3dDebug;
      renderer.dispose();
    },
  };
}

export function buildScene3dFallbackHTML(data, api) {
  const lessons = data?.lessons || [];
  const places = data?.places || [];
  const lang = api.getUiLang();
  let html = `<p class="muted">${api.escape(api.t("scene3dFallbackNote"))}</p><div class="scene3d-fallback-grid">`;
  for (const lesson of lessons.slice(0, 6)) {
    const jong = lesson.jong || 0;
    const syll = composeSyllable(lesson.cho, lesson.jung, jong);
    const explain = lang === "ko" ? lesson.ko : (lang === "en" ? lesson.en : lesson.zh);
    html += `<article class="card scene3d-card"><div class="ko-big">${api.escape(syll)}${api.glossSpeakBtnHTML(syll)}</div>`
      + `<p>${api.escape(explain || "")}</p>`
      + `<p class="gloss-roma">${api.escape(api.romanizeHangul(syll))}</p></article>`;
  }
  for (const place of places) {
    html += `<article class="card scene3d-card"><div class="ko-big">${api.escape(place.ko)}${api.glossSpeakBtnHTML(place.ko)}</div>`
      + `<p>${api.escape(lang === "en" || lang === "ko" ? (place.en || place.zh) : place.zh)}</p></article>`;
  }
  html += "</div>";
  return html;
}
/** 无 WebGL / 上下文丢失时：在降级卡片区加上 4 个地标按钮与实战韩语卡片。 */
export function mountSeoulFallback(container, api) {
  if (!container) return null;
  const panel = container.closest("#panel-3d") || container.parentNode || container;
  const old = panel.querySelector("#seoul3d-controls");
  if (old && !old.classList.contains("is-fallback")) old.remove();
  if (panel.querySelector("#seoul3d-controls.is-fallback")) return null;
  return createSeoulUI(panel, api, { fallback: true, host: container });
}
