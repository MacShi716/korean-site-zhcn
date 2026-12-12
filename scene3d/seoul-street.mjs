// 第八轮：程序化 3D 首尔街景（韩屋、霓虹咖啡馆、24h 便利店、地铁入口 + 街道设施）。
// 只用本地 vendor/three；同材质的零件合并成一个网格，重复设施用 InstancedMesh，控制 draw call。
import * as THREE from "../vendor/three/three.module.min.js";
import { SEOUL3D_LANDMARKS, SEOUL3D_LIGHT_PRESETS } from "./seoul-data.mjs";

function mergeGeometries(list) {
  let vCount = 0;
  let iCount = 0;
  for (const g of list) {
    vCount += g.attributes.position.count;
    iCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(vCount * 3);
  const nor = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const idx = new Uint32Array(iCount);
  let vo = 0;
  let io = 0;
  for (const g of list) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3);
    if (g.attributes.normal) nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
    if (g.index) { for (let i = 0; i < g.index.count; i += 1) idx[io + i] = g.index.array[i] + vo; io += g.index.count; }
    else { for (let i = 0; i < n; i += 1) idx[io + i] = vo + i; io += n; }
    vo += n;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
function place(geo, t = {}) {
  _e.set(t.rx || 0, t.ry || 0, t.rz || 0);
  _q.setFromEuler(_e);
  _m.compose(new THREE.Vector3(t.x || 0, t.y || 0, t.z || 0), _q, new THREE.Vector3(t.sx || 1, t.sy || 1, t.sz || 1));
  geo.applyMatrix4(_m);
  return geo;
}

/** 收集「材质 → 零件」，最后每种材质合并成一个网格。 */
class Kit {
  constructor() { this.parts = new Map(); }
  add(key, geo, t) { if (!this.parts.has(key)) this.parts.set(key, []); this.parts.get(key).push(place(geo, t)); return this; }
  box(key, w, h, d, t) { return this.add(key, new THREE.BoxGeometry(w, h, d), t); }
  cyl(key, r, h, t, seg = 10) { return this.add(key, new THREE.CylinderGeometry(r, r, h, seg), t); }
  plane(key, w, h, t) { return this.add(key, new THREE.PlaneGeometry(w, h), t); }
  build(mats, group, offset) {
    for (const [key, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list), mats[key]);
      if (offset) mesh.position.set(offset.x, 0, offset.z);
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      group.add(mesh);
    }
    this.parts.clear();
  }
}

/** 韩屋翘角飞檐屋顶：前后两坡 + 两端山面，檐口向四角上翘、坡面略内凹。 */
export function hanokRoofGeometry(L, W, H, curl) {
  const nu = 20;
  const nv = 8;
  const pos = [];
  const uvs = [];
  const idx = [];
  const sideStart = [];
  for (const s of [1, -1]) {
    sideStart.push(pos.length / 3);
    for (let i = 0; i <= nu; i += 1) {
      const u = -1 + (2 * i) / nu;
      for (let j = 0; j <= nv; j += 1) {
        const v = j / nv;
        const halfL = (L / 2) * (1 - 0.2 * v);
        const y = v * H - Math.sin(v * Math.PI) * 0.12 * H + curl * Math.pow(Math.abs(u), 5) * Math.pow(1 - v, 1.4);
        pos.push(u * halfL, y, s * (W / 2) * (1 - v) * (1 + 0.04 * Math.pow(Math.abs(u), 4)));
        uvs.push(((u + 1) / 2) * L * 3, v * W * 1.2);
      }
    }
    const base = sideStart[sideStart.length - 1];
    for (let i = 0; i < nu; i += 1) {
      for (let j = 0; j < nv; j += 1) {
        const a = base + i * (nv + 1) + j;
        const b = a + nv + 1;
        if (s > 0) idx.push(a, b, a + 1, b, b + 1, a + 1);
        else idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  // 两端山面：把前坡与后坡同一端的边连起来
  for (const end of [0, nu]) {
    for (let j = 0; j < nv; j += 1) {
      const f = sideStart[0] + end * (nv + 1) + j;
      const k = sideStart[1] + end * (nv + 1) + j;
      if (end === 0) idx.push(f, k, f + 1, k, k + 1, f + 1);
      else idx.push(f, f + 1, k, k, f + 1, k + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) { tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  return tex;
}

const KR_FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function neonText(ctx, text, x, y, size, color) {
  ctx.font = "bold " + size + "px " + KR_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = color;
  for (const blur of [24, 12, 4]) { ctx.shadowBlur = blur; ctx.fillStyle = color; ctx.fillText(text, x, y); }
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff";
  ctx.fillText(text, x, y);
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildSeoulStreet() {
  const group = new THREE.Group();
  group.name = "seoul-street";
  const textures = [];
  const T = (...a) => { const t = canvasTex(...a); textures.push(t); return t; };

  const tex = {
    tile: T(128, 128, (c, w, h) => { c.fillStyle = "#3b3f46"; c.fillRect(0, 0, w, h); c.fillStyle = "#2b2e33"; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 3, h); c.fillStyle = "#4a4f57"; c.fillRect(0, 0, w, 6); c.fillRect(0, 64, w, 4); }, null),
    paving: T(64, 64, (c) => { c.fillStyle = "#c2bcb0"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "#a59f93"; c.lineWidth = 2; for (let i = 0; i <= 64; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 64); c.moveTo(0, i); c.lineTo(64, i); c.stroke(); } }, [24, 4]),
    lattice: T(128, 128, (c, w, h) => { c.fillStyle = "#f6e7c4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#6b3f22"; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); c.lineWidth = 2.5; for (let i = 16; i < w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let j = 21; j < h; j += 21) { c.beginPath(); c.moveTo(0, j); c.lineTo(w, j); c.stroke(); } }, null),
    awning: T(128, 32, (c) => { for (let i = 0; i < 8; i += 1) { c.fillStyle = i % 2 ? "#f4ecdc" : "#1f6f5c"; c.fillRect(i * 16, 0, 16, 32); } }, null),
    cafeSign: T(512, 128, (c, w, h) => { c.fillStyle = "#14121a"; c.fillRect(0, 0, w, h); neonText(c, "카페 서울", w / 2, h / 2 + 4, 76, "#ff4fa3"); }, null),
    cafeBlade: T(96, 384, (c, w, h) => { c.fillStyle = "#101820"; c.fillRect(0, 0, w, h); const t = "아메리카노"; for (let i = 0; i < t.length; i += 1) neonText(c, t[i], w / 2, 44 + i * 74, 58, "#38e1ff"); }, null),
    cafeInside: T(256, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffd9a0"); g.addColorStop(1, "#b9773f"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#5a3a22"; c.fillRect(20, 80, 216, 48); c.fillStyle = "#3a2618"; for (const x of [50, 128, 206]) { c.fillRect(x - 2, 0, 4, 26); c.beginPath(); c.arc(x, 32, 12, Math.PI, 0); c.fill(); } }, null),
    convSign: T(512, 64, (c, w, h) => { const cols = ["#13a8a8", "#8cc63f", "#ff6b4a"]; for (let i = 0; i < 3; i += 1) { c.fillStyle = cols[i]; c.fillRect(0, i * (h / 3), w, h / 3 + 1); } c.fillStyle = "#ffffff"; c.fillRect(w * 0.27, 4, w * 0.46, h - 8); c.fillStyle = "#13435a"; c.font = "bold 40px " + KR_FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("24시 편의점", w / 2, h / 2 + 2); }, null),
    convInside: T(256, 128, (c, w, h) => { c.fillStyle = "#f7fbff"; c.fillRect(0, 0, w, h); const cols = ["#e74c3c", "#3498db", "#f1c40f", "#2ecc71", "#9b59b6"]; for (let r = 0; r < 4; r += 1) { c.fillStyle = "#9aa5ad"; c.fillRect(0, 26 + r * 28, w, 3); for (let x = 4; x < w; x += 9) { c.fillStyle = cols[(x + r * 7) % 5]; c.fillRect(x, 10 + r * 28, 6, 16); } } }, null),
    subwaySign: T(128, 512, (c, w, h) => { c.fillStyle = "#f4f6f8"; c.fillRect(0, 0, w, h); c.fillStyle = "#00a84d"; c.beginPath(); c.arc(64, 70, 46, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.font = "bold 60px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("2", 64, 74); c.fillStyle = "#0052a4"; c.fillRect(30, 130, 68, 26); c.fillStyle = "#fff"; c.font = "bold 20px sans-serif"; c.fillText("1", 64, 144); c.fillStyle = "#1b2430"; c.font = "bold 44px " + KR_FONT; c.fillText("시", 64, 210); c.fillText("청", 64, 262); c.font = "bold 18px sans-serif"; c.fillText("City Hall", 64, 312); c.fillStyle = "#ffcc00"; c.beginPath(); c.arc(64, 400, 36, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1b2430"; c.font = "bold 48px sans-serif"; c.fillText("3", 64, 404); c.font = "bold 22px " + KR_FONT; c.fillText("출구", 64, 462); }, null),
    exitSign: T(256, 64, (c, w, h) => { c.fillStyle = "#1b2430"; c.fillRect(0, 0, w, h); c.fillStyle = "#ffcc00"; c.beginPath(); c.arc(36, 32, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1b2430"; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("3", 36, 34); c.fillStyle = "#fff"; c.font = "bold 30px " + KR_FONT; c.fillText("시청역 · 2호선", 150, 34); }, null),
    windows: T(64, 128, (c, w, h) => { c.fillStyle = "#6b7280"; c.fillRect(0, 0, w, h); const rnd = seeded(7); for (let y = 6; y < h - 6; y += 14) for (let x = 5; x < w - 5; x += 14) { c.fillStyle = rnd() > 0.45 ? "#ffe2a8" : "#2a3140"; c.fillRect(x, y, 9, 8); } }, null),
    busSign: T(128, 64, (c, w, h) => { c.fillStyle = "#1f5fbf"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 34px " + KR_FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("버스", w / 2, h / 2 + 2); }, null),
    glow: T(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, null),
  };
  tex.tile.wrapS = THREE.RepeatWrapping; tex.tile.wrapT = THREE.RepeatWrapping;

  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0.02 }, o));
  const mats = {
    asphalt: std({ color: "#3a3d43", roughness: 0.95 }),
    paving: std({ map: tex.paving, roughness: 0.9 }),
    curb: std({ color: "#d9d5cc" }),
    lot: std({ color: "#b8b0a0", roughness: 0.95 }),
    paint: std({ color: "#f3f3ee", roughness: 0.6 }),
    yellow: std({ color: "#e8b923", roughness: 0.6 }),
    wood: std({ color: "#7b4a2a", roughness: 0.75 }),
    woodDark: std({ color: "#4e2e1a", roughness: 0.75 }),
    plaster: std({ color: "#efe5d1" }),
    stone: std({ color: "#9f998e", roughness: 0.95 }),
    roof: std({ map: tex.tile, color: "#ffffff", roughness: 0.7, side: THREE.DoubleSide }),
    lattice: std({ map: tex.lattice, emissiveMap: tex.lattice, emissive: new THREE.Color("#ffcf86"), emissiveIntensity: 0.1 }),
    lantern: std({ color: "#e8552d", emissive: new THREE.Color("#ff6a2a"), emissiveIntensity: 0.1, roughness: 0.5 }),
    cafeBody: std({ color: "#d9cbb6" }),
    trim: std({ color: "#2b2826", roughness: 0.5, metalness: 0.3 }),
    glass: std({ color: "#a9d8ea", transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, depthWrite: false }),
    awning: std({ map: tex.awning, side: THREE.DoubleSide }),
    cafeSign: std({ color: "#111111", map: tex.cafeSign, emissiveMap: tex.cafeSign, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.3 }),
    cafeBlade: std({ color: "#111111", map: tex.cafeBlade, emissiveMap: tex.cafeBlade, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.3 }),
    cafeInside: std({ map: tex.cafeInside, emissiveMap: tex.cafeInside, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.1 }),
    convBody: std({ color: "#f3f3f1" }),
    convSign: std({ map: tex.convSign, emissiveMap: tex.convSign, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.5 }),
    convInside: std({ map: tex.convInside, emissiveMap: tex.convInside, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.5 }),
    metal: std({ color: "#9aa3ab", roughness: 0.35, metalness: 0.6 }),
    stepStone: std({ color: "#8f9294", roughness: 0.9 }),
    wallTile: std({ color: "#cdd5dc", roughness: 0.6 }),
    subwaySign: std({ map: tex.subwaySign, emissiveMap: tex.subwaySign, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.4 }),
    exitSign: std({ map: tex.exitSign, emissiveMap: tex.exitSign, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.4 }),
    busSign: std({ map: tex.busSign, emissiveMap: tex.busSign, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.3 }),
    pole: std({ color: "#30353a", roughness: 0.5, metalness: 0.4 }),
    lampHead: std({ color: "#fff6dc", emissive: new THREE.Color("#ffd98a"), emissiveIntensity: 0 }),
    trunk: std({ color: "#5b4636" }),
    canopy: std({ color: "#ffffff", roughness: 0.85 }),
    city: std({ map: tex.windows, emissiveMap: tex.windows, emissive: new THREE.Color("#ffd9a0"), emissiveIntensity: 0.05, roughness: 0.7 }),
    school: std({ map: tex.windows, emissiveMap: tex.windows, emissive: new THREE.Color("#ffe6b8"), emissiveIntensity: 0.05, color: "#f0d7c0" }),
    darkTunnel: std({ color: "#15181c", roughness: 1 }),
    red: std({ color: "#c0392b" }),
    green: std({ color: "#2f8f4e" }),
  };
  // 发光分组：切换光影时统一改 emissiveIntensity
  const emissiveGroups = {
    neon: [mats.cafeSign, mats.cafeBlade],
    lightbox: [mats.convSign, mats.convInside, mats.subwaySign, mats.exitSign, mats.busSign],
    lantern: [mats.lantern, mats.lattice],
    windows: [mats.city, mats.school, mats.cafeInside],
    lamps: [mats.lampHead],
  };

  /* ---------- 街道：马路、人行道、斑马线 ---------- */
  const street = new Kit();
  street.plane("asphalt", 17, 3, { rx: -Math.PI / 2, y: 0.002 });
  street.box("paving", 17, 0.12, 1.5, { y: 0.06, z: -2.25 });
  // 南侧人行道在地铁口处留洞（洞 x∈[-2.5,-1.1] z∈[1.95,2.75]）
  street.box("paving", 5.9, 0.12, 1.7, { x: -5.45, y: 0.06, z: 2.35 });
  street.box("paving", 9.6, 0.12, 1.7, { x: 3.7, y: 0.06, z: 2.35 });
  street.box("paving", 1.4, 0.12, 0.45, { x: -1.8, y: 0.06, z: 1.725 });
  street.box("paving", 1.4, 0.12, 0.45, { x: -1.8, y: 0.06, z: 2.975 });
  street.box("curb", 17, 0.14, 0.08, { y: 0.07, z: -1.5 });
  street.box("curb", 17, 0.14, 0.08, { y: 0.07, z: 1.5 });
  street.plane("lot", 17, 6.5, { rx: -Math.PI / 2, z: -6.25 });
  street.plane("lot", 17, 6, { rx: -Math.PI / 2, z: 6.2 });
  for (const zz of [-0.05, 0.05]) { street.box("yellow", 7.0, 0.01, 0.04, { x: -4.9, y: 0.008, z: zz }); street.box("yellow", 5.4, 0.01, 0.04, { x: 5.6, y: 0.008, z: zz }); }
  for (let x = -8; x < 8; x += 1.2) { if (x > 0.9 && x < 3.0) continue; for (const zz of [-0.78, 0.78]) street.box("paint", 0.55, 0.01, 0.05, { x: x + 0.3, y: 0.008, z: zz }); }
  for (let i = 0; i < 6; i += 1) street.box("paint", 1.3, 0.012, 0.24, { x: 1.95, y: 0.009, z: -1.2 + i * 0.48 });
  street.build(mats, group);

  /* ---------- 韩屋 ---------- */
  const hk = new Kit();
  hk.box("stone", 4.1, 0.36, 2.7, { y: 0.18 });
  for (let i = 0; i < 3; i += 1) hk.box("stone", 1.2 - i * 0.0, 0.12, 0.3, { y: 0.06 + i * 0.12, z: 1.65 - i * 0.28 });
  const colX = [-1.65, -0.55, 0.55, 1.65];
  for (const x of colX) for (const z of [-1.05, 1.05]) hk.cyl("wood", 0.075, 1.3, { x, y: 1.01, z }, 8);
  for (const z of [-1.05, 1.05]) hk.box("woodDark", 3.6, 0.15, 0.16, { y: 1.68, z });
  for (const x of [-1.65, 1.65]) hk.box("woodDark", 0.16, 0.15, 2.26, { x, y: 1.68 });
  hk.box("plaster", 3.3, 1.2, 0.08, { y: 1.0, z: -1.05 });
  for (const x of [-1.65, 1.65]) hk.box("plaster", 0.08, 1.2, 2.1, { x, y: 1.0 });
  for (const x of [-1.1, 0, 1.1]) { hk.plane("lattice", 0.95, 1.05, { x, y: 0.94, z: 1.06 }); hk.box("woodDark", 1.0, 0.16, 0.06, { x, y: 0.42, z: 1.06 }); }
  hk.box("wood", 3.9, 0.08, 0.5, { y: 0.38, z: 1.35 });
  const roofY = 1.74;
  hk.add("roof", hanokRoofGeometry(5.0, 3.4, 1.05, 0.38), { y: roofY });
  hk.box("woodDark", 3.1, 0.18, 0.2, { y: roofY + 1.0 });
  for (const s of [-1, 1]) hk.box("woodDark", 0.3, 0.32, 0.22, { x: s * 1.55, y: roofY + 1.1, rz: s * -0.35 });
  for (let i = 0; i < 14; i += 1) for (const s of [-1, 1]) hk.box("woodDark", 0.06, 0.06, 0.4, { x: -1.95 + i * 0.3, y: roofY - 0.05, z: s * 1.45 });
  for (const x of [-1.1, 1.1]) { hk.cyl("lantern", 0.11, 0.24, { x, y: 1.42, z: 1.35 }, 12); hk.box("woodDark", 0.16, 0.04, 0.16, { x, y: 1.56, z: 1.35 }); hk.box("woodDark", 0.02, 0.12, 0.02, { x, y: 1.64, z: 1.35 }); }
  hk.box("stone", 1.6, 0.5, 0.25, { x: -3.0, y: 0.25, z: 1.4 });
  hk.box("roof", 1.7, 0.08, 0.35, { x: -3.0, y: 0.54, z: 1.4 });
  hk.build(mats, group, SEOUL3D_LANDMARKS[0].pos);

  /* ---------- 霓虹咖啡馆 ---------- */
  const cf = new Kit();
  cf.box("cafeBody", 2.6, 2.3, 0.1, { y: 1.15, z: -1.0 });
  for (const x of [-1.25, 1.25]) cf.box("cafeBody", 0.1, 2.3, 2.0, { x, y: 1.15 });
  cf.box("trim", 2.75, 0.14, 2.15, { y: 2.35 });
  cf.box("trim", 2.6, 0.1, 2.0, { y: 1.42 });
  cf.plane("glass", 2.4, 1.3, { y: 0.72, z: 1.0 });
  cf.plane("glass", 2.4, 0.75, { y: 1.95, z: 1.0 });
  for (const x of [-1.2, -0.4, 0.4, 1.2]) cf.box("trim", 0.05, 2.3, 0.06, { x, y: 1.15, z: 1.0 });
  cf.box("trim", 2.5, 0.06, 0.06, { y: 0.06, z: 1.0 });
  cf.plane("cafeInside", 2.38, 1.25, { y: 0.72, z: 0.55 });
  cf.plane("cafeInside", 2.38, 0.72, { y: 1.95, z: 0.55 });
  cf.plane("awning", 2.7, 0.8, { y: 1.52, z: 1.32, rx: -Math.PI / 2 + 0.55 });
  cf.plane("cafeSign", 1.7, 0.42, { y: 2.06, z: 1.04 });
  cf.plane("cafeBlade", 0.32, 1.28, { x: 1.31, y: 1.75, z: 0.9, ry: Math.PI / 2 });
  cf.plane("cafeBlade", 0.32, 1.28, { x: 1.33, y: 1.75, z: 0.9, ry: -Math.PI / 2 });
  for (const tx of [-0.6, 0.75]) {
    cf.cyl("trim", 0.22, 0.04, { x: tx, y: 0.56, z: 1.75 }, 14);
    cf.cyl("trim", 0.025, 0.5, { x: tx, y: 0.31, z: 1.75 }, 6);
    for (const s of [-1, 1]) { cf.box("wood", 0.2, 0.04, 0.2, { x: tx + s * 0.38, y: 0.36, z: 1.75 }); cf.box("wood", 0.2, 0.22, 0.03, { x: tx + s * 0.48, y: 0.48, z: 1.75, ry: Math.PI / 2 }); cf.cyl("trim", 0.015, 0.3, { x: tx + s * 0.38, y: 0.2, z: 1.75 }, 5); }
  }
  cf.build(mats, group, SEOUL3D_LANDMARKS[1].pos);

  /* ---------- 24h 便利店 ---------- */
  const cv = new Kit();
  cv.box("convBody", 2.8, 1.75, 0.1, { y: 0.875, z: -0.95 });
  for (const x of [-1.35, 1.35]) cv.box("convBody", 0.1, 1.75, 1.9, { x, y: 0.875 });
  cv.box("convBody", 2.9, 0.12, 2.0, { y: 1.81 });
  cv.box("convSign", 2.9, 0.36, 0.08, { y: 1.55, z: 1.0 });
  cv.plane("glass", 2.6, 1.15, { y: 0.66, z: 0.97 });
  cv.plane("convInside", 2.58, 1.12, { y: 0.66, z: 0.6 });
  for (const x of [-1.3, -0.45, 0.45, 1.3]) cv.box("trim", 0.05, 1.3, 0.05, { x, y: 0.66, z: 0.98 });
  cv.box("trim", 2.7, 0.05, 0.05, { y: 1.3, z: 0.98 });
  cv.box("green", 0.32, 0.5, 0.32, { x: -1.0, y: 0.25, z: 1.35 });
  cv.box("red", 0.32, 0.5, 0.32, { x: -0.6, y: 0.25, z: 1.35 });
  cv.cyl("pole", 0.025, 1.35, { x: 0.4, y: 0.67, z: 1.85 }, 6);
  cv.add("red", new THREE.ConeGeometry(0.75, 0.32, 10), { x: 0.4, y: 1.45, z: 1.85 });
  cv.cyl("convBody", 0.32, 0.04, { x: 0.4, y: 0.55, z: 1.85 }, 12);
  cv.build(mats, group, SEOUL3D_LANDMARKS[2].pos);

  /* ---------- 首尔地铁入口（下沉阶梯） ---------- */
  const sb = new Kit();
  const top = 0.12;
  for (let i = 0; i < 9; i += 1) {
    const yTop = top - (i + 1) * 0.13;
    sb.box("stepStone", 0.155, yTop + 1.3, 0.8, { x: -1.18 - i * 0.155, y: (yTop - 1.3) / 2 + 0.0, z: 2.35 });
  }
  sb.box("stepStone", 0.4, 0.1, 0.8, { x: -2.3, y: -1.15, z: 2.35 });
  for (const z of [1.95, 2.75]) sb.box("wallTile", 1.45, 1.3, 0.04, { x: -1.8, y: -0.53, z });
  sb.plane("darkTunnel", 0.8, 1.2, { x: -2.49, y: -0.6, z: 2.35, ry: Math.PI / 2 });
  for (const z of [1.91, 2.79]) sb.box("wallTile", 1.5, 0.36, 0.08, { x: -1.8, y: top + 0.18, z });
  sb.box("wallTile", 0.08, 0.36, 0.96, { x: -2.54, y: top + 0.18, z: 2.35 });
  for (const z of [1.91, 2.79]) { sb.cyl("metal", 0.02, 1.5, { x: -1.8, y: top + 0.62, z, rz: Math.PI / 2 }, 6); for (const x of [-2.5, -1.8, -1.1]) sb.cyl("metal", 0.015, 0.28, { x, y: top + 0.48, z }, 5); }
  for (const z of [2.02, 2.68]) sb.cyl("metal", 0.018, 1.62, { x: -1.8, y: -0.42, z, rz: Math.PI / 2 - 0.69 }, 6);
  for (const x of [-2.5, -1.1]) for (const z of [1.92, 2.78]) sb.cyl("metal", 0.03, 1.3 + (x > -2 ? 0.2 : 0), { x, y: top + 0.36 + 0.65 + (x > -2 ? 0.1 : 0), z }, 6);
  sb.plane("glass", 1.6, 1.0, { x: -1.8, y: 1.62, z: 2.35, rx: -Math.PI / 2, ry: -0.12 });
  sb.box("metal", 1.65, 0.04, 0.05, { x: -1.8, y: 1.62, z: 1.86 });
  sb.box("metal", 1.65, 0.04, 0.05, { x: -1.8, y: 1.62, z: 2.84 });
  sb.box("exitSign", 1.0, 0.25, 0.04, { x: -1.05, y: 1.86, z: 2.35, ry: Math.PI / 2 });
  sb.box("subwaySign", 0.24, 1.9, 0.24, { x: -0.75, y: 1.07, z: 3.0 });
  sb.box("lampHead", 0.3, 0.12, 0.3, { x: -0.75, y: 2.08, z: 3.0 });
  sb.build(mats, group);

  /* ---------- 其他地点：公交站、学校 ---------- */
  const misc = new Kit();
  misc.plane("glass", 1.4, 0.9, { x: -3.3, y: 0.62, z: -2.75 });
  misc.box("trim", 1.55, 0.05, 0.6, { x: -3.3, y: 1.12, z: -2.5 });
  for (const x of [-4.0, -2.6]) misc.cyl("pole", 0.025, 1.0, { x, y: 0.62, z: -2.72 }, 6);
  misc.box("wood", 1.0, 0.05, 0.25, { x: -3.3, y: 0.42, z: -2.6 });
  misc.cyl("pole", 0.02, 1.6, { x: -2.35, y: 0.9, z: -1.75 }, 6);
  misc.box("busSign", 0.4, 0.22, 0.03, { x: -2.35, y: 1.62, z: -1.75 });
  misc.box("school", 4.2, 1.9, 1.6, { x: 4.4, y: 0.95, z: 5.4 });
  misc.box("trim", 4.3, 0.1, 1.7, { x: 4.4, y: 1.95, z: 5.4 });
  misc.cyl("pole", 0.02, 2.2, { x: 2.0, y: 1.1, z: 4.4 }, 6);
  misc.plane("red", 0.45, 0.28, { x: 2.24, y: 2.0, z: 4.4 });
  misc.build(mats, group);

  /* ---------- 背景楼群（InstancedMesh，一次绘制） ---------- */
  const rnd = seeded(20261212);
  const lots = [];
  for (let x = -7.6; x <= 7.6; x += 1.9) lots.push({ x: x + (rnd() - 0.5) * 0.3, z: -8.4 - rnd() * 0.8, w: 1.4 + rnd() * 0.4, h: 2.4 + rnd() * 3.4, d: 1.4 });
  for (let x = -7.6; x <= 1.5; x += 1.9) lots.push({ x, z: 7.6 + rnd() * 0.6, w: 1.5, h: 2 + rnd() * 2.6, d: 1.4 });
  for (const x of [7.2]) lots.push({ x, z: 7.6, w: 1.4, h: 3.6, d: 1.4 });
  const cityMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mats.city, lots.length);
  const tint = new THREE.Color();
  const tints = ["#d7dde4", "#e7ddd0", "#c9d3dc", "#e2e2e2", "#d9cfc6"];
  lots.forEach((b, i) => {
    _m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d));
    cityMesh.setMatrixAt(i, _m);
    cityMesh.setColorAt(i, tint.set(tints[i % tints.length]));
  });
  group.add(cityMesh);

  /* ---------- 路灯与行道树（InstancedMesh） ---------- */
  const lampPos = [];
  for (const x of [-6.5, -3.5, 0.0, 3.0, 6.3]) { lampPos.push([x, -1.7, 1]); lampPos.push([x + (x === -3.5 ? 1.0 : 0), 1.72, -1]); }
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.05, 2.1, 6), mats.pole, lampPos.length);
  const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), mats.pole, lampPos.length);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.07, 0.3), mats.lampHead, lampPos.length);
  const glowPts = [];
  const glowCols = [];
  lampPos.forEach(([x, z, dirZ], i) => {
    _m.makeTranslation(x, 1.17, z); poles.setMatrixAt(i, _m);
    _m.makeTranslation(x, 2.2, z + dirZ * 0.22); arms.setMatrixAt(i, _m);
    _m.makeTranslation(x, 2.16, z + dirZ * 0.42); heads.setMatrixAt(i, _m);
    glowPts.push(x, 2.08, z + dirZ * 0.42); glowCols.push(1, 0.85, 0.55);
  });
  group.add(poles, arms, heads);

  const treePos = [[-5.6, -2.25, 0], [-1.4, -2.3, 1], [1.0, -2.2, 0], [5.6, -2.25, 1], [-6.6, 2.4, 1], [-4.2, 2.4, 0], [0.9, 2.45, 1], [4.6, 2.4, 0], [6.9, 2.4, 1]];
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.07, 0.9, 6), mats.trunk, treePos.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 1), mats.canopy, treePos.length * 2);
  treePos.forEach(([x, z, kind], i) => {
    _m.makeTranslation(x, 0.57, z); trunks.setMatrixAt(i, _m);
    const col = kind ? "#f3b4c8" : "#e2b73a";
    _m.compose(new THREE.Vector3(x, 1.2, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.9, 1)); crowns.setMatrixAt(i * 2, _m); crowns.setColorAt(i * 2, tint.set(col));
    _m.compose(new THREE.Vector3(x + 0.18, 1.55, z - 0.08), new THREE.Quaternion(), new THREE.Vector3(0.7, 0.7, 0.7)); crowns.setMatrixAt(i * 2 + 1, _m); crowns.setColorAt(i * 2 + 1, tint.set(col).offsetHSL(0, 0, 0.06));
  });
  group.add(trunks, crowns);

  // 灯笼、招牌的光晕（一个 Points，加法混合）
  const H = SEOUL3D_LANDMARKS;
  const addGlow = (x, y, z, c) => { glowPts.push(x, y, z); glowCols.push(c[0], c[1], c[2]); };
  for (const dx of [-1.1, 1.1]) addGlow(H[0].pos.x + dx, 1.42, H[0].pos.z + 1.35, [1, 0.45, 0.2]);
  addGlow(H[1].pos.x, 2.06, H[1].pos.z + 1.1, [1, 0.3, 0.65]);
  addGlow(H[1].pos.x + 1.32, 1.75, H[1].pos.z + 0.9, [0.25, 0.85, 1]);
  addGlow(H[2].pos.x, 1.55, H[2].pos.z + 1.08, [0.75, 1, 0.9]);
  addGlow(-0.75, 2.08, 3.0, [1, 1, 1]);
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute("position", new THREE.Float32BufferAttribute(glowPts, 3));
  glowGeo.setAttribute("color", new THREE.Float32BufferAttribute(glowCols, 3));
  const glowMat = new THREE.PointsMaterial({ size: 1.1, map: tex.glow, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const glow = new THREE.Points(glowGeo, glowMat);
  group.add(glow);

  /* ---------- 光源 ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0x777777, 1);
  const pointDefs = [
    { color: "#ffa060", x: H[0].pos.x, y: 1.4, z: H[0].pos.z + 1.8, power: 4 },
    { color: "#ff5fae", x: H[1].pos.x, y: 1.8, z: H[1].pos.z + 1.8, power: 4 },
    { color: "#e8fff6", x: H[2].pos.x, y: 1.3, z: H[2].pos.z + 1.8, power: 4 },
  ];
  const points = pointDefs.map((d) => { const p = new THREE.PointLight(d.color, 0, 6, 2); p.position.set(d.x, d.y, d.z); p.userData.power = d.power; group.add(p); return p; });
  group.add(hemi);

  /* ---------- 地标高亮圈 ---------- */
  const ringMat = new THREE.MeshBasicMaterial({ color: "#ffd166", transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
  const ringGeo = new THREE.RingGeometry(1.0, 1.15, 40);
  const rings = {};
  for (const l of H) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    const cx = (l.box.min[0] + l.box.max[0]) / 2;
    const cz = (l.box.min[2] + l.box.max[2]) / 2;
    const r = Math.max(l.box.max[0] - l.box.min[0], l.box.max[2] - l.box.min[2]) / 2;
    ring.position.set(cx, 0.15, cz);
    ring.scale.setScalar(r * 0.95);
    ring.visible = false;
    group.add(ring);
    rings[l.id] = ring;
  }

  const fog = new THREE.Fog(0xffffff, 20, 46);
  const state = { mode: "day", bg: new THREE.Color("#bfe2fb"), hover: null, selected: null };

  function setLightMode(mode, lights) {
    const p = SEOUL3D_LIGHT_PRESETS[mode] || SEOUL3D_LIGHT_PRESETS.day;
    state.mode = SEOUL3D_LIGHT_PRESETS[mode] ? mode : "day";
    state.bg.set(p.bg);
    fog.color.set(p.fog.color); fog.near = p.fog.near; fog.far = p.fog.far;
    hemi.color.set(p.hemi.sky); hemi.groundColor.set(p.hemi.ground); hemi.intensity = p.hemi.intensity;
    if (lights && lights.sun) { lights.sun.color.set(p.sun.color); lights.sun.intensity = p.sun.intensity; lights.sun.position.set(p.sun.pos[0], p.sun.pos[1], p.sun.pos[2]); }
    if (lights && lights.ambient) { lights.ambient.color.set(p.ambient.color); lights.ambient.intensity = p.ambient.intensity; }
    for (const [k, list] of Object.entries(emissiveGroups)) for (const m of list) { m.emissiveIntensity = p.emissive[k]; m.userData.base = p.emissive[k]; }
    points.forEach((pt) => { pt.intensity = pt.userData.power * p.points; });
    glowMat.opacity = p.glow;
    glow.visible = p.glow > 0;
  }

  function refreshRings() {
    for (const [id, ring] of Object.entries(rings)) ring.visible = id === state.hover || id === state.selected;
  }

  return {
    group, fog, state,
    get bg() { return state.bg; },
    setLightMode,
    setHover(id) { if (state.hover !== id) { state.hover = id; refreshRings(); return true; } return false; },
    setSelected(id) { state.selected = id; refreshRings(); },
    /** 待机微动：霓虹轻闪、高亮圈呼吸。减少动效时不调用。 */
    tick(time) {
      const flick = 1 + 0.06 * Math.sin(time * 0.006) + (Math.sin(time * 0.031) > 0.97 ? -0.25 : 0);
      for (const m of emissiveGroups.neon) m.emissiveIntensity = (m.userData.base || 0) * flick;
      const s = 1 + 0.05 * Math.sin(time * 0.004);
      ringMat.opacity = 0.65 + 0.25 * s - 0.25;
    },
    stats() {
      let meshes = 0;
      let instances = 0;
      group.traverse((o) => { if (o.isMesh) { meshes += 1; if (o.isInstancedMesh) instances += o.count; } });
      return { meshes, instances };
    },
    dispose() {
      group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh && o.dispose) o.dispose(); });
      Object.values(mats).forEach((m) => m.dispose());
      ringMat.dispose(); glowMat.dispose();
      textures.forEach((t) => t.dispose());
      if (group.parent) group.parent.remove(group);
    },
  };
}
