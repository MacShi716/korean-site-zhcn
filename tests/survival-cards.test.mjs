/**
 * 1212 第六轮：「在韩生存速查卡包」——原创卡包校验、严格懒加载、搜索/分类、收藏置顶、大字全屏展示、离线缓存回退。
 * 纯函数单测 + 一次性 Chrome（CDP，无外部依赖）浏览器检查（桌面 1280×800、移动 390×844）。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { validateSurvivalPack, filterCards, loadSurvivalPack, readCache, koVoiceSupport, SURVIVAL_CARDS_URL, SURVIVAL_FAVS_KEY, SURVIVAL_CACHE_KEY, SURVIVAL_CATEGORY_IDS } from "../survival-cards.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const PACK = JSON.parse(read(SURVIVAL_CARDS_URL));
function memStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

// ---------- 卡包 ----------
test("survival pack: 6 categories x 8 original cards, unique ids, no empty fields, no private data", () => {
  assert.deepEqual(validateSurvivalPack(PACK), []);
  assert.deepEqual(SURVIVAL_CATEGORY_IDS, ["campus", "bank", "visa", "hospital", "delivery", "housing"]);
  assert.deepEqual(PACK.categories.map((c) => c.id), SURVIVAL_CATEGORY_IDS);
  assert.equal(PACK.cards.length, 48);
  assert.equal(new Set(PACK.cards.map((c) => c.id)).size, 48);
  for (const id of SURVIVAL_CATEGORY_IDS) assert.equal(PACK.cards.filter((c) => c.category === id).length, 8, id);
  for (const c of PACK.cards) {
    for (const k of ["id", "category", "zh", "ko", "pronunciation", "tipZh"]) assert.ok(typeof c[k] === "string" && c[k].trim(), c.id + " " + k);
    assert.ok(Array.isArray(c.tags) && c.tags.length >= 2, c.id + " tags");
    assert.match(c.ko, /[\uAC00-\uD7A3]/, c.id);
    assert.match(c.zh, /[\u4e00-\u9fff]/, c.id);
    assert.match(c.pronunciation, /→ \[/, c.id + " pronunciation hint");
  }
  assert.match(PACK.license, /100% 原创/);
  assert.match(PACK.privacy, /不含任何个人信息/);
  // 无个人隐私：没有邮箱、手机号、证件号/学号一类的长数字
  const all = JSON.stringify(PACK.cards);
  assert.doesNotMatch(all, /[\w.+-]+@[\w-]+\.[\w.]+/);
  assert.doesNotMatch(all, /\d{6,}/);
  assert.doesNotMatch(all, /01[016789]-?\d{3,4}-?\d{4}/);
  // 过敏卡只用通用表达
  const allergy = PACK.cards.find((c) => c.id === "hospital-allergy");
  assert.match(allergy.ko, /알레르기가 있어요/);
  // 校验器能抓出问题
  const bad = structuredClone(PACK);
  bad.cards[0].ko = " ";
  bad.cards[2].id = bad.cards[1].id;
  bad.cards[3].tipZh = "联系 010-1234-5678";
  bad.cards.pop();
  bad.license = "";
  const errs = validateSurvivalPack(bad);
  assert.ok(errs.some((e) => /empty ko/.test(e)));
  assert.ok(errs.some((e) => /duplicate id/.test(e)));
  assert.ok(errs.some((e) => /private/.test(e)));
  assert.ok(errs.some((e) => /exactly 8/.test(e)));
  assert.ok(errs.some((e) => /原创/.test(e)));
  assert.equal(koVoiceSupport({}), "none");
});

test("filterCards: category, favorites-only, keyword in zh / ko / tags, favorites pinned first", () => {
  assert.equal(filterCards(PACK.cards, { category: "bank" }).length, 8);
  assert.deepEqual(filterCards(PACK.cards, { query: "过敏" }).map((c) => c.id), ["hospital-allergy"]);
  assert.ok(filterCards(PACK.cards, { query: "보증금" }).every((c) => c.category === "housing"));
  assert.ok(filterCards(PACK.cards, { query: "ATM" }).some((c) => c.id === "bank-atm"));
  const favs = ["housing-dorm", "visa-extend"];
  const all = filterCards(PACK.cards, { favs });
  assert.deepEqual(all.slice(0, 2).map((c) => c.id), favs);
  assert.equal(all.length, 48);
  assert.deepEqual(filterCards(PACK.cards, { category: "favs", favs }).map((c) => c.id), favs);
  assert.equal(filterCards(PACK.cards, { category: "visa", favs })[0].id, "visa-extend");
  assert.equal(filterCards(PACK.cards, { query: "zzzz-no-hit" }).length, 0);
});

test("loadSurvivalPack: network success writes the offline cache; network failure falls back to it", async () => {
  const storage = memStorage();
  const ok = await loadSurvivalPack(async () => ({ ok: true, json: async () => structuredClone(PACK) }), storage);
  assert.equal(ok.source, "network");
  assert.equal(ok.cached, true);
  const c = readCache(storage);
  assert.equal(c.version, PACK.version);
  assert.ok(c.cachedAt > 0);
  const off = await loadSurvivalPack(async () => { throw new TypeError("Failed to fetch"); }, storage);
  assert.equal(off.source, "cache");
  assert.equal(off.pack.cards.length, 48);
  const http = await loadSurvivalPack(async () => ({ ok: false, status: 503 }), storage);
  assert.equal(http.source, "cache");
  await assert.rejects(loadSurvivalPack(async () => { throw new TypeError("Failed to fetch"); }, memStorage()));
  // 坏缓存不会被拿来渲染
  await assert.rejects(loadSurvivalPack(async () => { throw new TypeError("x"); }, memStorage({ [SURVIVAL_CACHE_KEY]: "{broken" })));
  // 本地存储被禁用时照样能用（只是不缓存）
  const noStore = { getItem: () => null, setItem: () => { throw new Error("quota"); } };
  const ns = await loadSurvivalPack(async () => ({ ok: true, json: async () => structuredClone(PACK) }), noStore);
  assert.equal(ns.cached, false);
});

test("survival wiring: nav entry in three languages, panel, strict lazy import, no external CDN", () => {
  const nav = read("site-nav.js");
  assert.match(nav, /id: 'survival-cards', icon: '[^']+', key: 'nav_survival_cards'/);
  assert.match(nav, /nav_survival_cards: '生存速查'/);
  assert.match(nav, /nav_survival_cards: '생활 카드'/);
  assert.match(nav, /nav_survival_cards: 'Survival cards'/);
  assert.match(read("i18n-en.js"), /nav_survival_cards: "Survival cards"/);
  assert.match(read("i18n-ko.js"), /nav_survival_cards: "생활 카드"/);
  const html = read("index.html");
  assert.match(html, /id="panel-survival-cards" data-panel="survival-cards"/);
  assert.doesNotMatch(html, /survival-cards\.(mjs|css)|korea-survival-cards\.json/);
  const app = read("app.js");
  assert.match(app, /import\(siteAsset\('survival-cards\.mjs/);
  assert.match(app, /'survival-cards': renderSurvivalCards/);
  assert.doesNotMatch(app, /korea-survival-cards\.json/, "pack is only fetched by the module");
  const mod = read("survival-cards.mjs") + read("survival-cards.css");
  assert.doesNotMatch(mod, /https?:\/\//, "no external CDN");
  assert.match(read("survival-cards.mjs"), /role="status" aria-live="polite"/);
  assert.match(read("survival-cards.mjs"), /"aria-modal", "true"/);
  assert.match(read("survival-cards.css"), /min-height: 44px/);
});

// ---------- 浏览器 ----------
const ROOT = new URL("..", import.meta.url);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png" };

function startSite() {
  const requests = [];
  const fail = new Set();
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    requests.push(path);
    if ([...fail].some((f) => path.endsWith(f))) { res.writeHead(503); res.end("offline"); return; }
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, requests, fail, origin: "http://127.0.0.1:" + server.address().port }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-survival-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 20000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => { browser.addEventListener("open", resolve, { once: true }); });
  let seq = 0;
  const pending = new Map();
  const errors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === "Runtime.exceptionThrown") errors.push(String(msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(JSON.stringify(msg.params.args.map((a) => a.value || a.description)));
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    browser.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "evaluate failed");
    return result.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let i = 0; i < 100; i += 1) {
      const ready = await evaluate("document.readyState");
      if (ready === "complete") break;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  return { browser, chrome, evaluate, open, send, sessionId, errors };
}

async function waitFor(chrome, expr, label, tries = 300) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, label);
}

async function withChrome(t, width = 1280, height = 800, mobile = false) {
  const site = await startSite();
  t.after(() => new Promise((resolve) => site.server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); });
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, chrome.sessionId);
  return { chrome, ...site };
}


const noOverflow = "document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1";


const smallButtons = "[...document.querySelectorAll('#panel-survival-cards button, #panel-survival-cards input[type=search], #sc-overlay button')].filter(b => b.offsetParent || b.closest('#sc-overlay')).map(b => b.getBoundingClientRect()).filter(r => r.width > 0 && r.height < 43.5).length";
const pressKey = (chrome, key, code, vk) => chrome.send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk }, chrome.sessionId).then(() => chrome.send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk }, chrome.sessionId));

test("browser: cold home never requests the survival module, styles or pack", async (t) => {
  const { chrome, origin, requests } = await withChrome(t, 390, 844, true);
  await chrome.open(origin + "/index.html");
  await waitFor(chrome, "window.__koreanSite && document.querySelector('#main-nav [data-panel=\"survival-cards\"]')", "nav entry");
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(requests.some((p) => /survival-cards/.test(p)), false, requests.join(","));
  assert.match(await chrome.evaluate("document.querySelector('#main-nav [data-panel=\"survival-cards\"]').textContent"), /生存速查/);
  assert.equal(await chrome.evaluate("localStorage.getItem('" + SURVIVAL_CACHE_KEY + "')"), null);
  assert.deepEqual(chrome.errors, []);
});

for (const [label, w, hgt, mobile] of [["desktop 1280x800", 1280, 800, false], ["mobile 390x844", 390, 844, true]]) {
  test("browser " + label + ": 48 cards, filters, search, pin to top, full-screen display, offline cache fallback", async (t) => {
    const { chrome, origin, requests, fail } = await withChrome(t, w, hgt, mobile);
    await chrome.open(origin + "/index.html?panel=survival-cards");
    await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards.active .sc-card').length === 48", "48 cards rendered");
    assert.ok(requests.some((p) => p.endsWith(SURVIVAL_CARDS_URL)), "pack fetched on demand");
    assert.ok(await chrome.evaluate("!!document.getElementById('survival-cards-css')"));
    // 离线缓存写入 + 状态提示
    const cache = JSON.parse(await chrome.evaluate("localStorage.getItem('" + SURVIVAL_CACHE_KEY + "')"));
    assert.equal(cache.version, PACK.version); assert.equal(cache.pack.cards.length, 48); assert.ok(cache.cachedAt > 0);
    const status = await chrome.evaluate("(() => { const s = document.getElementById('sc-status'); return { text: s.textContent, live: s.getAttribute('aria-live'), src: s.dataset.source }; })()");
    assert.match(status.text, /已离线缓存 · 共 48 张/); assert.equal(status.live, "polite"); assert.equal(status.src, "network");
    // 分类切换
    const chips = await chrome.evaluate("[...document.querySelectorAll('[data-sc-cat]')].map(b => b.dataset.scCat)");
    assert.deepEqual(chips, ["all", ...SURVIVAL_CATEGORY_IDS, "favs"]);
    await chrome.evaluate("document.querySelector('[data-sc-cat=\"visa\"]').click(); true");
    assert.deepEqual(await chrome.evaluate("[...new Set([...document.querySelectorAll('.sc-card')].map(c => c.dataset.category))]"), ["visa"]);
    assert.equal(await chrome.evaluate("document.querySelectorAll('.sc-card').length"), 8);
    assert.equal(await chrome.evaluate("document.querySelector('[data-sc-cat=\"visa\"]').getAttribute('aria-pressed')"), "true");
    await chrome.evaluate("document.querySelector('[data-sc-cat=\"all\"]').click(); true");
    // 关键词搜索（中文 / 韩文 / 标签）
    const search = async (q) => chrome.evaluate("(() => { const i = document.getElementById('sc-search'); i.value = " + JSON.stringify(q) + "; i.dispatchEvent(new Event('input', { bubbles: true })); return [...document.querySelectorAll('.sc-card')].map(c => c.dataset.card); })()");
    assert.deepEqual(await search("过敏"), ["hospital-allergy"]);
    assert.ok((await search("보증금")).includes("housing-deposit"));
    assert.ok((await search("OTP")).includes("bank-mobile"));
    assert.deepEqual(await search("zzzz"), []);
    assert.ok(await chrome.evaluate("!!document.querySelector('.sc-empty')"));
    assert.equal((await search("")).length, 48);
    // 收藏置顶
    const target = PACK.cards[13].id;
    await chrome.evaluate("document.querySelector('[data-sc-fav=\"" + target + "\"]').click(); true");
    const top = await chrome.evaluate("(() => { const c = document.querySelector('.sc-card'); return { id: c.dataset.card, pinned: !!c.querySelector('.sc-pinned'), pressed: c.querySelector('[data-sc-fav]').getAttribute('aria-pressed') }; })()");
    assert.deepEqual(top, { id: target, pinned: true, pressed: "true" });
    assert.match(await chrome.evaluate("document.querySelector('[data-sc-cat=\"favs\"]').textContent"), /1/);
    assert.deepEqual(JSON.parse(await chrome.evaluate("localStorage.getItem('" + SURVIVAL_FAVS_KEY + "')")), [target]);
    await chrome.evaluate("document.querySelector('[data-sc-cat=\"favs\"]').click(); true");
    assert.deepEqual(await chrome.evaluate("[...document.querySelectorAll('.sc-card')].map(c => c.dataset.card)"), [target]);
    await chrome.evaluate("document.querySelector('[data-sc-cat=\"all\"]').click(); true");
    // 朗读按钮 + 无声降级（无头浏览器没有韩语语音）
    await chrome.evaluate("document.querySelector('[data-sc-play][data-rate=\"slow\"]').click(); true");
    await new Promise((r) => setTimeout(r, 1700));
    const voice = await chrome.evaluate("window.__survivalCards.state.voice");
    if (voice !== "ok") assert.ok(await chrome.evaluate("!!document.querySelector('.sc-silent-banner')"), "fallback banner");
    await chrome.evaluate("document.getElementById('sc-silent').click(); true");
    await waitFor(chrome, "document.querySelector('.sc-silent-banner[data-reason=\"user\"]')", "silent banner (user)");
    await chrome.evaluate("document.getElementById('sc-silent').click(); true");
    // 大字全屏展示
    await chrome.evaluate("document.querySelectorAll('[data-sc-show]')[1].click(); true");
    await waitFor(chrome, "document.querySelector('#sc-overlay[role=dialog][aria-modal=true] .sc-ov-ko')", "overlay open");
    const ov = await chrome.evaluate("(() => { const o = document.getElementById('sc-overlay'); const ko = o.querySelector('.sc-ov-ko'); const r = ko.getBoundingClientRect(); return { id: ko.dataset.card, text: ko.textContent, size: parseFloat(getComputedStyle(ko).fontSize), right: r.right, left: r.left, ow: o.scrollWidth, cw: o.clientWidth, zh: o.querySelector('.sc-ov-zh').textContent, focus: document.activeElement && document.activeElement.id, label: document.getElementById(o.getAttribute('aria-labelledby')) ? 1 : 0 }; })()");
    const list1 = await chrome.evaluate("[...document.querySelectorAll('.sc-card')].map(c => c.dataset.card)");
    assert.equal(ov.id, list1[1]);
    assert.equal(ov.text, PACK.cards.find((c) => c.id === ov.id).ko);
    assert.ok(ov.size >= 30, "big Korean text " + ov.size);
    assert.ok(ov.left >= 0 && ov.right <= w + 1 && ov.ow <= ov.cw + 1, "no horizontal overflow in overlay " + JSON.stringify(ov));
    assert.ok(ov.zh.length > 0); assert.equal(ov.focus, "sc-ov-close"); assert.equal(ov.label, 1);
    assert.equal(await chrome.evaluate(noOverflow), true, "page not overflowing with overlay");
    assert.equal(await chrome.evaluate(smallButtons), 0, "overlay buttons >= 44px");
    await chrome.evaluate("document.getElementById('sc-ov-next').click(); true");
    assert.equal(await chrome.evaluate("document.querySelector('#sc-overlay .sc-ov-ko').dataset.card"), list1[2]);
    await pressKey(chrome, "ArrowLeft", "ArrowLeft", 37);
    assert.equal(await chrome.evaluate("document.querySelector('#sc-overlay .sc-ov-ko').dataset.card"), list1[1]);
    await chrome.evaluate("document.getElementById('sc-ov-play').click(); true");
    await pressKey(chrome, "Escape", "Escape", 27);
    await waitFor(chrome, "!document.getElementById('sc-overlay')", "Escape closes overlay");
    assert.equal(await chrome.evaluate("document.activeElement && document.activeElement.getAttribute('data-sc-show')"), list1[1], "focus returns to opener");
    // 版面：无横向溢出，按钮热区 >= 44px
    assert.equal(await chrome.evaluate(noOverflow), true, "no horizontal overflow");
    assert.equal(await chrome.evaluate(smallButtons), 0, "all module buttons >= 44px tall");
    // 刷新后收藏仍置顶
    await chrome.open(origin + "/index.html?panel=survival-cards");
    await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards .sc-card').length === 48", "rendered after reload");
    assert.equal(await chrome.evaluate("document.querySelector('.sc-card').dataset.card"), target);
    // 断网：卡包请求失败 → 自动用离线缓存渲染全部 48 张并提示
    fail.add(SURVIVAL_CARDS_URL);
    await chrome.open(origin + "/index.html?panel=survival-cards");
    await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards .sc-card').length === 48", "rendered from offline cache");
    const off = await chrome.evaluate("(() => { const s = document.getElementById('sc-status'); return { text: s.textContent, src: s.dataset.source }; })()");
    assert.equal(off.src, "cache"); assert.match(off.text, /当前使用离线缓存/); assert.match(off.text, /48/);
    assert.equal(await chrome.evaluate("document.querySelector('.sc-card').dataset.card"), target);
    assert.deepEqual(chrome.errors, []);
  });
}

test("browser: offline with no cache shows a clear message; fetch rejection also falls back to cache", async (t) => {
  const { chrome, origin, fail } = await withChrome(t, 390, 844, true);
  fail.add(SURVIVAL_CARDS_URL);
  await chrome.open(origin + "/index.html?panel=survival-cards");
  await waitFor(chrome, "document.querySelector('#panel-survival-cards .result-bad')", "load failure message");
  assert.match(await chrome.evaluate("document.querySelector('#panel-survival-cards .result-bad').textContent"), /离线缓存/);
  fail.clear();
  await chrome.open(origin + "/index.html?panel=survival-cards");
  await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards .sc-card').length === 48", "online again");
  await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: "(() => { const f = window.fetch; window.fetch = function (u, o) { if (String(u).includes('korea-survival-cards')) return Promise.reject(new TypeError('Failed to fetch')); return f.call(this, u, o); }; })();" }, chrome.sessionId);
  await chrome.open(origin + "/index.html?panel=survival-cards");
  await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards .sc-card').length === 48 && document.getElementById('sc-status').dataset.source === 'cache'", "fetch rejected → cache");
  assert.deepEqual(chrome.errors, []);
});
