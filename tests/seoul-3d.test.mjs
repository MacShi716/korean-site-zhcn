// 第八轮：3D 首尔街景精细建模 —— 单元测试 + 桌面/移动端浏览器端到端测试。
// 线上复验：SEOUL3D_BASE_URL=https://korean-site-zhcn.vercel.app node --test tests/seoul-3d.test.mjs
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, rmSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import {
  SEOUL3D_LANDMARKS, SEOUL3D_LIGHT_PRESETS, SEOUL3D_LIGHT_MODES, SEOUL3D_FAVS_KEY, SEOUL3D_LIGHT_KEY, SEOUL3D_LABELS,
  validateSeoulLandmarks, allPhrases, readSeoulFavs, toggleSeoulFav, readLightMode, writeLightMode, defaultLightMode,
  lerpView, rayBoxDistance, seoulLabel,
} from "../scene3d/seoul-data.mjs";

const ROOT = new URL("..", import.meta.url);
const read = (rel) => readFileSync(join(ROOT.pathname, rel), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BASE = process.env.SEOUL3D_BASE_URL ? process.env.SEOUL3D_BASE_URL.replace(/\/$/, "") : "";

/* ---------- 单元测试 ---------- */

test("seoul3d: 4 landmarks, 3–5 original phrases each, complete fields, no private data", () => {
  assert.deepEqual(SEOUL3D_LANDMARKS.map((l) => l.id), ["hanok", "cafe", "convenience", "subway"]);
  assert.deepEqual(validateSeoulLandmarks(), []);
  const phrases = allPhrases();
  assert.ok(phrases.length >= 16 && phrases.length <= 20, String(phrases.length));
  const text = JSON.stringify(SEOUL3D_LANDMARKS);
  assert.equal(/@|\b\d{3}[- ]?\d{3,4}[- ]?\d{4}\b|https?:\/\/|2023112435|施钦昊|Malcoam/i.test(text), false, "no emails/phones/urls/personal info");
  assert.equal(new Set(phrases.map((p) => p.ko)).size, phrases.length, "no duplicate sentences");
  for (const l of SEOUL3D_LANDMARKS) {
    assert.ok(l.box.min.every((v, i) => v < l.box.max[i]), l.id + " box");
    for (const k of ["tx", "ty", "tz", "theta", "phi", "radius"]) assert.equal(typeof l.view[k], "number");
    for (const lang of ["zh", "ko", "en"]) assert.ok(l.name[lang]);
  }
  // 站牌用真实存在的「시청역 1·2호선」，不写不存在的「서울역 2호선」
  assert.equal(/서울역 2호선/.test(read("scene3d/seoul-street.mjs")), false);
});

test("seoul3d: three light presets drive background, fog, lights and every emissive group", () => {
  assert.deepEqual(SEOUL3D_LIGHT_MODES, ["day", "dusk", "night"]);
  for (const m of SEOUL3D_LIGHT_MODES) {
    const p = SEOUL3D_LIGHT_PRESETS[m];
    assert.match(p.bg, /^#[0-9a-f]{6}$/i);
    assert.ok(p.fog.near < p.fog.far);
    for (const k of ["neon", "lightbox", "lantern", "windows", "lamps"]) assert.equal(typeof p.emissive[k], "number", m + k);
    assert.ok(p.hemi.intensity > 0 && p.sun.intensity > 0);
  }
  const d = SEOUL3D_LIGHT_PRESETS;
  assert.ok(d.night.emissive.neon > d.dusk.emissive.neon && d.dusk.emissive.neon > d.day.emissive.neon);
  assert.ok(d.night.emissive.lamps > 0 && d.day.emissive.lamps === 0, "street lamps light up at dusk/night only");
  assert.ok(d.day.sun.intensity > d.night.sun.intensity);
  for (const lang of ["zh", "ko", "en"]) for (const k of Object.keys(SEOUL3D_LABELS.zh)) assert.ok(SEOUL3D_LABELS[lang][k], lang + k);
  assert.equal(seoulLabel("zh", "favCount", { n: 3 }), "已收藏 3 句");
});

test("seoul3d: favourites and light preference persist in localStorage only", () => {
  const store = new Map();
  const get = (k) => (store.has(k) ? store.get(k) : null);
  const set = (k, v) => store.set(k, v);
  assert.equal(SEOUL3D_FAVS_KEY, "koreanSite_seoul3d_favs_v1");
  assert.deepEqual(readSeoulFavs(get), []);
  assert.equal(toggleSeoulFav(get, set, "cafe-1").on, true);
  assert.equal(toggleSeoulFav(get, set, "sub-2").on, true);
  assert.deepEqual(readSeoulFavs(get), ["cafe-1", "sub-2"]);
  assert.equal(toggleSeoulFav(get, set, "cafe-1").on, false);
  assert.deepEqual(JSON.parse(store.get(SEOUL3D_FAVS_KEY)), ["sub-2"]);
  store.set(SEOUL3D_FAVS_KEY, "{broken");
  assert.deepEqual(readSeoulFavs(get), []);
  store.set(SEOUL3D_FAVS_KEY, JSON.stringify(["nope", "hanok-1", "hanok-1"]));
  assert.deepEqual(readSeoulFavs(get), ["hanok-1"]);
  assert.equal(readLightMode(get, new Date(2026, 0, 1, 12)), "day");
  assert.equal(defaultLightMode(new Date(2026, 0, 1, 18)), "dusk");
  assert.equal(defaultLightMode(new Date(2026, 0, 1, 23)), "night");
  writeLightMode(set, "night");
  assert.equal(store.get(SEOUL3D_LIGHT_KEY), "night");
  assert.equal(readLightMode(get, new Date(2026, 0, 1, 12)), "night");
  assert.equal(writeLightMode(set, "evil"), null);
});

test("seoul3d: camera easing and ray picking math", () => {
  const a = { tx: 0, ty: 0, tz: 0, theta: 3, phi: 0.5, radius: 10 };
  const b = { tx: 4, ty: 1, tz: -2, theta: -3, phi: 1, radius: 6 };
  assert.deepEqual(lerpView(a, b, 0), a);
  const end = lerpView(a, b, 1);
  assert.ok(Math.abs(end.tx - 4) < 1e-9 && Math.abs(end.radius - 6) < 1e-9);
  assert.ok(Math.abs(Math.cos(end.theta) - Math.cos(-3)) < 1e-9, "shortest angle path");
  assert.ok(Math.abs(lerpView(a, b, 0.5).theta - Math.PI) < 0.01, "goes through ±π, not through 0");
  assert.equal(rayBoxDistance([0, 1, 10], [0, 0, -1], [-1, 0, -1], [1, 2, 1]), 9);
  assert.equal(rayBoxDistance([5, 1, 10], [0, 0, -1], [-1, 0, -1], [1, 2, 1]), null);
  assert.equal(rayBoxDistance([0, 1, 10], [0, 0, 1], [-1, 0, -1], [1, 2, 1]), null);
});

test("seoul3d: static checks — local three.js only, instancing/merging, disposal, lazy loading", () => {
  const files = ["scene3d/seoul-street.mjs", "scene3d/seoul-ui.mjs", "scene3d/seoul-data.mjs", "scene3d/scene3d-panel.mjs", "scene3d/scene3d.css"];
  for (const f of files) {
    const src = read(f);
    assert.equal(/https?:\/\/(?!www\.w3\.org)/.test(src), false, f + " has no external URL");
    assert.equal(/cdn|unpkg|jsdelivr|googleapis/i.test(src), false, f + " has no CDN");
  }
  const street = read("scene3d/seoul-street.mjs");
  assert.match(street, /from "\.\.\/vendor\/three\/three\.module\.min\.js"/);
  assert.match(street, /InstancedMesh/);
  assert.match(street, /function mergeGeometries/);
  assert.match(street, /hanokRoofGeometry/);
  for (const t of ["카페 서울", "아메리카노", "24시 편의점", "시청역", "출구"]) assert.ok(street.includes(t), t);
  assert.match(street, /dispose\(\)/);
  const panel = read("scene3d/scene3d-panel.mjs");
  assert.match(panel, /cancelAnimationFrame\(animId\)/);
  assert.match(panel, /webglcontextlost/);
  assert.match(panel, /prefers-reduced-motion/);
  assert.match(panel, /visibilitychange/);
  const index = read("index.html");
  assert.equal(/scene3d-panel|seoul-|vendor\/three/.test(index), false, "home page never preloads 3D code");
  assert.match(read("app.js"), /SCENE3D_ASSET_V = '20261212f'/);
  assert.match(index, /app\.js\?v=20261212f/);
});

/* ---------- 浏览器端到端 ---------- */

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".onnx": "application/octet-stream" };

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, origin: "http://127.0.0.1:" + server.address().port })));
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "seoul3d-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--enable-unsafe-swiftshader", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 15000);
    const onData = (chunk) => { buf += chunk.toString(); const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); resolve(m[1]); } };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const browser = new WebSocket(wsUrl);
  await new Promise((resolve) => browser.addEventListener("open", resolve, { once: true }));
  let seq = 0;
  const pending = new Map();
  const errors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.exceptionThrown") errors.push("exception: " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push("console.error: " + msg.params.args.map((a) => a.value || a.description || "").join(" "));
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error" && !/favicon|ERR_ABORTED/.test(msg.params.entry.url || "")) errors.push("log: " + msg.params.entry.text + " " + (msg.params.entry.url || ""));
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); browser.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  for (const d of ["Page", "Runtime", "Log"]) await send(d + ".enable", {}, sessionId);
  async function evaluate(expression) {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }, sessionId);
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let i = 0; i < 200; i += 1) { await sleep(50); try { if ((await evaluate("document.readyState")) === "complete") break; } catch { /* navigating */ } }
  }
  const s = (m, p) => send(m, p, sessionId);
  return { browser, chrome, dir, evaluate, open, send: s, errors };
}

async function withChrome(t) {
  let origin = BASE;
  if (!origin) {
    const { server, origin: o } = await startSite();
    origin = o;
    t.after(() => new Promise((resolve) => server.close(resolve)));
  }
  const c = await launchChrome();
  t.after(async () => {
    try { c.browser.close(); } catch { /* ignore */ }
    c.chrome.kill("SIGKILL");
    await sleep(300);
    try { rmSync(c.dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* ignore */ }
  });
  try { await c.send("Browser.grantPermissions", { origin, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] }); } catch { /* 老版本没有就走兜底复制 */ }
  return { c, origin };
}

function waitFor(c, expr, ms = 15000) {
  return c.evaluate("new Promise((resolve) => { const end = Date.now() + " + ms + "; (function w() { let v = false; try { v = !!(" + expr + "); } catch (e) {} if (v) return resolve(true); if (Date.now() > end) return resolve(false); setTimeout(w, 40); })(); })");
}

async function openFresh(c, url, init = "") {
  const { identifier } = await c.send("Page.addScriptToEvaluateOnNewDocument", { source: "try { if (!sessionStorage.getItem('__s3d')) { localStorage.clear(); sessionStorage.setItem('__s3d', '1'); } } catch (e) {} " + init });
  await c.open(url);
  await c.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
}

async function setViewport(c, width, height, mobile) {
  await c.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  if (mobile) await c.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
}

async function openStreet(c, origin) {
  await openFresh(c, origin + "/index.html?panel=3d&_s3d=" + Date.now());
  assert.equal(await waitFor(c, "document.querySelector('#scene3d-progress') && document.querySelector('#scene3d-progress').textContent.trim().length > 0", 30000), true, "3D panel progress painted");
  return true;
}

const visible = (c, sel) => c.evaluate("(() => { const n = document.querySelector(" + JSON.stringify(sel) + "); return !!n && !n.closest('[hidden]') && n.getClientRects().length > 0; })()");

async function runStreetFlow(c, origin, { width, height, mobile }) {
  await setViewport(c, width, height, mobile);
  await openStreet(c, origin);
  // 旧功能：进度数字、音节标签页按钮
  assert.match(await c.evaluate("document.querySelector('#scene3d-progress').textContent"), /0/);
  assert.equal(await visible(c, "#scene3d-next-lesson"), true, "syllable buttons still shown on syllable tab");
  assert.equal(await visible(c, "#seoul3d-controls"), false, "street controls hidden on syllable tab");
  await c.evaluate("document.querySelector('[data-scene3d-scene=\"street\"]').click(); true");
  assert.equal(await waitFor(c, "window.__scene3dDebug && document.querySelector('#seoul3d-controls') && !document.querySelector('#seoul3d-controls').hidden"), true, "street controls shown");
  assert.equal(await visible(c, "#scene3d-next-lesson"), false);
  assert.equal(await c.evaluate("document.querySelectorAll('[data-seoul-landmark]').length"), 4);
  await sleep(400);
  const stats = await c.evaluate("window.__scene3dDebug.stats()");
  assert.ok(stats.calls > 20 && stats.calls < 140, "draw calls " + stats.calls);
  assert.ok(stats.triangles > 2000 && stats.triangles < 200000, "triangles " + stats.triangles);
  assert.ok(stats.seoul.instances >= 40, "instanced street furniture " + stats.seoul.instances);

  for (const mode of ["day", "dusk", "night"]) {
    await c.evaluate("document.querySelector('[data-seoul-light=\"" + mode + "\"]').click(); true");
    assert.equal(await waitFor(c, "document.querySelector('#scene3d-stage').dataset.s3dLight === '" + mode + "'", 3000), true, mode);
    assert.equal(await c.evaluate("document.querySelector('[data-seoul-light=\"" + mode + "\"]').getAttribute('aria-pressed')"), "true");
    assert.equal(await c.evaluate("[...document.querySelectorAll('[data-seoul-light]')].filter((b) => b.getAttribute('aria-pressed') === 'true').length"), 1);
    assert.equal(await c.evaluate("localStorage.getItem('koreanSite_seoul3d_light_v1')"), mode);
  }

  for (const id of ["hanok", "cafe", "convenience", "subway"]) {
    await c.evaluate("document.querySelector('[data-seoul-landmark=\"" + id + "\"]').click(); true");
    assert.equal(await waitFor(c, "!document.querySelector('#seoul3d-overlay').hidden", 3000), true, id + " card open");
    const n = await c.evaluate("document.querySelectorAll('#seoul3d-phrases .seoul3d-phrase').length");
    assert.ok(n >= 3 && n <= 5, id + " phrases " + n);
    assert.equal(await c.evaluate("document.querySelector('#scene3d-stage').dataset.s3dView"), id);
    assert.equal(await waitFor(c, "!window.__scene3dDebug.view().flying", 3000), true, id + " camera arrives");
    const tgt = await c.evaluate("window.__scene3dDebug.view().target");
    const lm = SEOUL3D_LANDMARKS.find((l) => l.id === id);
    assert.ok(Math.abs(tgt[0] - lm.view.tx) < 0.05 && Math.abs(tgt[2] - lm.view.tz) < 0.05, id + " camera target " + tgt);
    const tooSmall = await c.evaluate("[...document.querySelectorAll('#seoul3d-card button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length");
    assert.equal(tooSmall, 0, "button hit areas >= 44px");
    const ov = await c.evaluate("(() => { const card = document.querySelector('#seoul3d-card'); const r = card.getBoundingClientRect(); return { right: r.right, left: r.left, sw: document.documentElement.scrollWidth, iw: innerWidth, cardSW: card.scrollWidth, cardCW: card.clientWidth }; })()");
    assert.ok(ov.left >= -0.5 && ov.right <= ov.iw + 0.5 && ov.sw <= ov.iw && ov.cardSW <= ov.cardCW + 1, "no horizontal overflow " + JSON.stringify(ov));
    await c.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await c.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    assert.equal(await waitFor(c, "document.querySelector('#seoul3d-overlay').hidden", 2000), true, id + " Esc closes");
  }

  // 全景复位与缩放按钮
  await c.evaluate("document.querySelector('[data-seoul-view=\"overview\"]').click(); true");
  assert.equal(await waitFor(c, "document.querySelector('#scene3d-stage').dataset.s3dView === 'overview' && !window.__scene3dDebug.view().flying", 3000), true);
  const r0 = await c.evaluate("window.__scene3dDebug.view().radius");
  await c.evaluate("document.querySelector('[data-seoul-zoom=\"in\"]').click(); true");
  await sleep(900);
  assert.ok((await c.evaluate("window.__scene3dDebug.view().radius")) < r0 - 0.5, "zoom in works");

  // Raycaster：直接点 3D 画布里的咖啡馆
  await c.evaluate("document.querySelector('[data-seoul-view=\"overview\"]').click(); true");
  await waitFor(c, "!window.__scene3dDebug.view().flying", 3000);
  await c.evaluate("document.querySelector('#scene3d-stage').scrollIntoView({ block: 'center' }); true");
  await sleep(200);
  const pt = await c.evaluate("window.__scene3dDebug.pickAtLandmark('cafe')");
  if (mobile) {
    await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pt.x, y: pt.y }] });
    await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  } else {
    await c.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y });
    await c.send("Input.dispatchMouseEvent", { type: "mousePressed", x: pt.x, y: pt.y, button: "left", clickCount: 1 });
    await c.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pt.x, y: pt.y, button: "left", clickCount: 1 });
  }
  assert.equal(await waitFor(c, "!document.querySelector('#seoul3d-overlay').hidden", 3000), true, "clicking the 3D café opens its card");
  assert.match(await c.evaluate("document.querySelector('#seoul3d-card-title').textContent"), /咖啡馆/);

  // 复制 + 收藏 → Toast
  await c.evaluate("document.querySelector('#seoul3d-phrases [data-seoul-act=\"copy\"]').click(); true");
  assert.equal(await waitFor(c, "document.getElementById('toast') && document.getElementById('toast').classList.contains('show') && /复制/.test(document.getElementById('toast').textContent)", 3000), true, "copy toast");
  await c.evaluate("document.querySelector('#seoul3d-phrases [data-seoul-act=\"fav\"]').click(); true");
  assert.equal(await waitFor(c, "/收藏/.test(document.getElementById('toast').textContent)", 3000), true, "fav toast");
  assert.deepEqual(JSON.parse(await c.evaluate("localStorage.getItem('koreanSite_seoul3d_favs_v1')")), ["cafe-1"]);
  assert.equal(await c.evaluate("document.querySelector('#seoul3d-phrases [data-seoul-act=\"fav\"]').getAttribute('aria-pressed')"), "true");
  await c.evaluate("document.querySelector('#seoul3d-phrases [data-seoul-act=\"speak\"]').click(); true");
  await c.evaluate("document.querySelector('#seoul3d-card-close').click(); true");
  assert.equal(await waitFor(c, "document.querySelector('#seoul3d-overlay').hidden", 2000), true, "close button works");

  // 切回音节标签：旧按钮恢复、街景控件隐藏
  await c.evaluate("document.querySelector('[data-scene3d-scene=\"syllable\"]').click(); true");
  await sleep(200);
  assert.equal(await visible(c, "#scene3d-clear-slots"), true);
  assert.equal(await visible(c, "#seoul3d-controls"), false);
  assert.ok(await c.evaluate("document.documentElement.scrollWidth <= innerWidth"), "page has no horizontal overflow");
  assert.deepEqual(c.errors, [], "zero console errors");
}

test("seoul3d e2e: desktop 1280×800 street, lights, landmarks, cards, copy/fav toast", async (t) => {
  const { c, origin } = await withChrome(t);
  await runStreetFlow(c, origin, { width: 1280, height: 800, mobile: false });
});

test("seoul3d e2e: mobile 390×844 street, lights, landmarks, cards, copy/fav toast", async (t) => {
  const { c, origin } = await withChrome(t);
  await runStreetFlow(c, origin, { width: 390, height: 844, mobile: true });
});

test("seoul3d e2e: prefers-reduced-motion cuts the camera instantly, no errors", async (t) => {
  const { c, origin } = await withChrome(t);
  await setViewport(c, 1280, 800, false);
  await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await openStreet(c, origin);
  await c.evaluate("document.querySelector('[data-scene3d-scene=\"street\"]').click(); true");
  assert.equal(await waitFor(c, "window.__scene3dDebug && document.querySelector('#scene3d-stage').dataset.reducedMotion === '1'"), true);
  await c.evaluate("document.querySelector('[data-seoul-landmark=\"subway\"]').click(); true");
  const v = await c.evaluate("window.__scene3dDebug.view()");
  assert.equal(v.flying, false, "no tween under reduced motion");
  assert.equal(v.view, "subway");
  assert.ok(Math.abs(v.target[0] - (-1.8)) < 1e-6, "instant cut");
  assert.equal(await waitFor(c, "!document.querySelector('#seoul3d-overlay').hidden", 2000), true);
  assert.deepEqual(c.errors, []);
});

test("seoul3d e2e: no WebGL → fallback cards keep the 4 landmark buttons and phrase cards", async (t) => {
  const { c, origin } = await withChrome(t);
  await setViewport(c, 390, 844, true);
  const init = "(() => { const orig = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { if (/webgl/i.test(String(type))) return null; return orig.call(this, type, ...rest); }; })();";
  await openFresh(c, origin + "/index.html?panel=3d&_nogl=" + Date.now(), init);
  assert.equal(await waitFor(c, "document.querySelector('#scene3d-fallback') && !document.querySelector('#scene3d-fallback').hidden && document.querySelectorAll('#scene3d-fallback [data-seoul-landmark]').length === 4", 20000), true, "fallback landmark buttons");
  await c.evaluate("document.querySelector('#scene3d-fallback [data-seoul-landmark=\"convenience\"]').click(); true");
  assert.equal(await waitFor(c, "!document.querySelector('#seoul3d-overlay').hidden && document.querySelectorAll('#seoul3d-phrases .seoul3d-phrase').length >= 3", 3000), true);
  await c.evaluate("document.querySelector('#seoul3d-phrases [data-seoul-act=\"fav\"]').click(); true");
  assert.equal(await waitFor(c, "/收藏/.test(document.getElementById('toast').textContent)", 3000), true);
  assert.deepEqual(c.errors, []);
});

test("seoul3d e2e: home cold start loads no 3D code or three.js", async (t) => {
  const { c, origin } = await withChrome(t);
  await setViewport(c, 1280, 800, false);
  await openFresh(c, origin + "/index.html?_cold=" + Date.now());
  assert.equal(await waitFor(c, "document.querySelector('#question-stem')", 20000), true);
  await sleep(600);
  const res = await c.evaluate("performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /scene3d-panel|seoul-|vendor\\/three/.test(n))");
  assert.deepEqual(res, []);
  if (BASE) assert.match(await c.evaluate("document.documentElement.outerHTML"), /app\.js\?v=20261212f/, "live site serves the new version");
});
