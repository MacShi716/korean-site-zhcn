/**
 * 1212 第七轮：全站交互反馈——答题对错微动效、连击/打卡弹出、统一 Toast、按压态、可静音 Web Audio 提示音、减少动效降级。
 * 纯函数单测 + 一次性 Chrome（CDP，无外部依赖）浏览器检查（桌面 1280×800、移动 390×844）。
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { SOUND_KEY, SOUND_PATTERNS, isComboMilestone, readSoundEnabled, writeSoundEnabled, label, langOf, createFeedback, FX_CORRECT, FX_WRONG } from "../ui-feedback.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
function memStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

// ---------- 纯函数 ----------
test("sound pref: default on, persisted as 0/1, storage errors fall back to on", () => {
  const s = memStorage();
  assert.equal(readSoundEnabled(s), true);
  writeSoundEnabled(s, false); assert.equal(s.getItem(SOUND_KEY), "0"); assert.equal(readSoundEnabled(s), false);
  writeSoundEnabled(s, true); assert.equal(readSoundEnabled(s), true);
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.equal(readSoundEnabled(broken), true);
  assert.equal(writeSoundEnabled(broken, false), false);
  assert.equal(SOUND_KEY, "koreanSite_sound_enabled_v1");
});

test("sound patterns are soft synthesized tones (no audio files), combo milestones, labels in 3 languages", () => {
  for (const [name, p] of Object.entries(SOUND_PATTERNS)) {
    assert.ok(["sine", "triangle"].includes(p.type), name);
    assert.ok(p.vol >= 0.02 && p.vol <= 0.08, name + " volume " + p.vol);
    for (const [f, at, dur] of p.notes) { assert.ok(f > 100 && f < 2000); assert.ok(at >= 0 && dur > 0 && dur <= 0.3); }
  }
  assert.ok(SOUND_PATTERNS.correct.notes[1][0] > SOUND_PATTERNS.correct.notes[0][0], "correct goes up");
  assert.equal(SOUND_PATTERNS.combo.notes.length, 3); assert.equal(SOUND_PATTERNS.checkin.notes.length, 3);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 9, 10, 11, 20, 30].filter(isComboMilestone), [3, 5, 10, 20, 30]);
  assert.equal(label("zh", "combo", { n: 3 }), "🔥 3 连击！");
  assert.equal(label("ko", "combo", { n: 5 }), "🔥 5연속 정답!");
  assert.equal(label("en", "combo", { n: 10 }), "🔥 10 in a row!");
  for (const l of ["zh", "ko", "en"]) for (const k of ["sound", "on", "off", "checkin", "goal", "step", "allDone", "done"]) assert.ok(label(l, k, { d: 1, t: 3 }).length > 0);
  assert.equal(langOf({ documentElement: { lang: "ko-KR" } }), "ko");
  assert.equal(langOf(null), "zh");
  const src = read("ui-feedback.mjs");
  assert.doesNotMatch(src, /https?:\/\//, "no external URLs");
  assert.doesNotMatch(src, /\.(mp3|wav|ogg|m4a)\b/i, "no audio files");
  assert.doesNotMatch(src, /\bnew Audio\(/);
});

test("createFeedback without Web Audio / DOM: never throws, counts combos, mute stops sounds", () => {
  const storage = memStorage();
  const fb = createFeedback({ win: { navigator: {} }, doc: null, storage });
  assert.equal(fb.isSoundEnabled(), true);
  assert.equal(fb.play("correct"), false, "no AudioContext -> silent");
  assert.deepEqual(fb.played, ["correct"]);
  let r;
  for (let i = 0; i < 3; i++) r = fb.answer(true);
  assert.equal(r.combo, 3); assert.equal(r.milestone, 3);
  assert.equal(fb.answer(false).combo, 0);
  fb.answer(true, { combo: false }); assert.equal(fb.combo, 0);
  fb.setSoundEnabled(false);
  assert.equal(storage.getItem(SOUND_KEY), "0");
  const n = fb.played.length;
  fb.answer(true); fb.play("tap");
  assert.equal(fb.played.length, n, "muted: nothing played");
  assert.equal(fb.toast("x"), null); assert.equal(fb.checkin("checkin"), null);
  const fb2 = createFeedback({ win: { navigator: {} }, doc: null, storage });
  assert.equal(fb2.isSoundEnabled(), false, "pref persisted");
});

test("wiring: loaded on all pages with a cache version, panels call it, CSS has reduced-motion fallbacks", () => {
  const index = read("index.html");
  assert.match(index, /ui-feedback\.css\?v=20261212e/);
  assert.match(index, /<script type="module" src="ui-feedback\.mjs\?v=20261212e">/);
  assert.match(index, /app\.js\?v=20261212f/);
  assert.match(index, /id="toast" role="status" aria-live="polite"/);
  for (const f of ["translate.html", "nebula.html"]) { assert.match(read(f), /ui-feedback\.mjs\?v=20261212e/, f); assert.match(read(f), /ui-feedback\.css\?v=20261212e/, f); }
  const app = read("app.js");
  assert.match(app, /sentence-lab\.mjs\?v=20261212e/); assert.match(app, /dialogues-panel\.mjs\?v=20261212e/); assert.match(app, /survival-cards\.mjs\?v=20261212e/);
  assert.ok((app.match(/kbFx\(/g) || []).length >= 15, "practice / quiz / review / panel answers wired");
  assert.match(read("sentence-lab.mjs"), /koreanSiteFeedback/);
  assert.match(read("dialogues-panel.mjs"), /koreanSiteFeedback/);
  assert.match(read("survival-cards.mjs"), /data-sc-copy/);
  assert.match(read("daily-goal-client.mjs"), /fx\.checkin/);
  const css = read("ui-feedback.css");
  assert.match(css, /\.kb-fx-correct/); assert.match(css, /\.kb-fx-wrong/); assert.match(css, /:active/);
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /animation: none !important/); assert.match(reduced, /transform: none/);
  assert.doesNotMatch(css, /https?:\/\//);
});

// ---------- 浏览器 ----------
const ROOT = new URL("../", import.meta.url);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
function startSite() {
  const requests = [];
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    requests.push(path);
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch { res.writeHead(404); res.end("missing"); }
  });
  return new Promise((resolve) => { server.listen(0, "127.0.0.1", () => resolve({ server, requests, origin: "http://127.0.0.1:" + server.address().port })); });
}
async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "korean-feedback-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--autoplay-policy=no-user-gesture-required", "--remote-debugging-port=0", "--user-data-dir=" + dir, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 20000);
    const onData = (chunk) => { buf += chunk.toString(); const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); resolve(m[1]); } };
    chrome.stderr.on("data", onData); chrome.stdout.on("data", onData);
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
    if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result); }
    if (msg.method === "Runtime.exceptionThrown") errors.push(String(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errors.push(JSON.stringify(msg.params.args.map((a) => a.value || a.description)));
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, { resolve, reject }); browser.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }, sessionId);
    if (result.exceptionDetails) throw new Error((result.exceptionDetails.exception && result.exceptionDetails.exception.description) || result.exceptionDetails.text || "evaluate failed");
    return result.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let i = 0; i < 100; i += 1) { if ((await evaluate("document.readyState")) === "complete") break; await new Promise((r) => setTimeout(r, 50)); }
  }
  return { browser, chrome, evaluate, open, send, sessionId, errors };
}
async function waitFor(chrome, expr, label, tries = 300) {
  const ok = await chrome.evaluate("new Promise((resolve) => { let n = 0; (function tick() { let v = false; try { v = !!(" + expr + "); } catch (e) { v = false; } if (v) return resolve(true); if (++n > " + tries + ") return resolve(false); setTimeout(tick, 30); })(); })");
  assert.equal(ok, true, label);
}
async function withChrome(t, width, height, mobile) {
  const site = await startSite();
  t.after(() => new Promise((resolve) => site.server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); });
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, chrome.sessionId);
  return { chrome, ...site };
}
const noOverflow = "document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1";
/** 记录页面里出现过的 kb-fx 类和弹出徽章文字（动效类 0.7s 后会自动移除）。 */
const RECORDER = "(() => { window.__fxLog = []; window.__burstLog = []; new MutationObserver((ms) => { for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!el) continue; if (m.type === 'attributes' && el.classList) { for (const c of ['kb-fx-correct', 'kb-fx-wrong']) if (el.classList.contains(c)) window.__fxLog.push({ c, id: el.id, cls: el.className, anim: getComputedStyle(el).animationName, outline: getComputedStyle(el).outlineStyle }); } const b = el.closest && el.closest('#kb-fx-burst'); if (b && b.textContent) window.__burstLog.push(b.textContent); if (m.type === 'childList') m.addedNodes.forEach((n) => { if (n.id === 'kb-fx-burst' && n.textContent) window.__burstLog.push(n.textContent); }); } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true }); return true; })()";
const insideViewport = (sel) => "(() => { const r = document.querySelector(" + JSON.stringify(sel) + ").getBoundingClientRect(); return r.left >= -1 && r.right <= window.innerWidth + 1 && r.width > 0; })()";

for (const [vp, w, h, mobile] of [["desktop 1280x800", 1280, 800, false], ["mobile 390x844", 390, 844, true]]) {
  test("browser " + vp + ": sound toggle, answer micro-effects, combo + check-in pop, toasts, no overflow, no errors", async (t) => {
    const { chrome, origin } = await withChrome(t, w, h, mobile);
    await chrome.open(origin + "/index.html");
    await chrome.evaluate("localStorage.clear(); true");
    await chrome.open(origin + "/index.html");
    await waitFor(chrome, "window.koreanSiteFeedback && document.querySelector('#main-nav [data-kb-sound-toggle]')", "sound toggle mounted");
    // 侧栏仍是 17 项，开关不算菜单项、在最底部、≥44px
    const nav = await chrome.evaluate("(() => { const n = document.getElementById('main-nav'); const b = n.querySelector('[data-kb-sound-toggle]'); return { items: n.querySelectorAll('[data-panel]').length, last: n.lastElementChild === b, panel: b.hasAttribute('data-panel'), pressed: b.getAttribute('aria-pressed'), text: b.textContent, h: b.getBoundingClientRect().height || 44 }; })()");
    assert.equal(nav.items, 17); assert.equal(nav.last, true); assert.equal(nav.panel, false);
    assert.equal(nav.pressed, "true", "sound on by default"); assert.match(nav.text, /音效：开/); assert.ok(nav.h >= 43.5);
    if (mobile) await chrome.evaluate("document.getElementById('nav-toggle').click(); true");
    await chrome.evaluate("document.querySelector('[data-kb-sound-toggle]').click(); true");
    assert.equal(await chrome.evaluate("localStorage.getItem('koreanSite_sound_enabled_v1')"), "0");
    assert.equal(await chrome.evaluate("document.querySelector('[data-kb-sound-toggle]').getAttribute('aria-pressed')"), "false");
    await waitFor(chrome, "document.getElementById('toast').classList.contains('show') && /音效已关闭/.test(document.getElementById('toast').textContent)", "mute toast");
    // 刷新后保持静音；静音下作答不出声
    await chrome.open(origin + "/index.html");
    await waitFor(chrome, "document.querySelector('[data-kb-sound-toggle]')", "toggle after reload");
    assert.equal(await chrome.evaluate("document.querySelector('[data-kb-sound-toggle]').getAttribute('aria-pressed')"), "false");
    assert.match(await chrome.evaluate("document.querySelector('[data-kb-sound-toggle]').textContent"), /音效：关/);
    assert.equal(await chrome.evaluate("(() => { const n = window.koreanSiteFeedback.played.length; window.koreanSiteFeedback.answer(true, { combo: false }); return window.koreanSiteFeedback.played.length - n; })()"), 0);
    // 切换语言后开关文案跟着变
    await chrome.evaluate("document.documentElement.lang = 'ko'; true");
    await waitFor(chrome, "/효과음/.test(document.querySelector('[data-kb-sound-toggle]').textContent)", "ko label");
    await chrome.evaluate("document.documentElement.lang = 'zh-CN'; true");
    await chrome.evaluate("window.koreanSiteFeedback.setSoundEnabled(true); true");
    assert.equal(await chrome.evaluate("localStorage.getItem('koreanSite_sound_enabled_v1')"), "1");

    // 1) 情景对话：选答后对/错动效 + 首次作答打卡
    await chrome.open(origin + "/index.html?panel=dialogues");
    await waitFor(chrome, "document.querySelector('#panel-dialogues.active [data-dlg-opt]')", "dialogue quiz");
    await chrome.evaluate(RECORDER);
    const before = await chrome.evaluate("window.koreanSiteFeedback.played.length");
    await chrome.evaluate("document.querySelector('[data-dlg-opt=\"0\"]').click(); true");
    await waitFor(chrome, "document.querySelector('#dlg-feedback .dlg-verdict')", "verdict");
    const dOk = await chrome.evaluate("document.querySelector('#dlg-feedback .dlg-verdict').dataset.ok === '1'");
    await waitFor(chrome, "window.__fxLog.some(x => x.c === 'kb-fx-correct') && " + (dOk ? "true" : "window.__fxLog.some(x => x.c === 'kb-fx-wrong')"), "dialogue fx classes");
    assert.ok(await chrome.evaluate("window.__fxLog.some(x => x.c === " + JSON.stringify(dOk ? "kb-fx-correct" : "kb-fx-wrong") + " && /dlg-verdict/.test(x.cls))"), "verdict animated");
    assert.ok(await chrome.evaluate("window.__fxLog.filter(x => x.c).every(x => x.anim === 'kb-fx-pulse' || x.anim === 'kb-fx-shake')"), "animations run");
    assert.ok(await chrome.evaluate("window.koreanSiteFeedback.played.slice(" + before + ").includes(" + JSON.stringify(dOk ? "correct" : "wrong") + ")"), "answer sound");
    await waitFor(chrome, "window.__burstLog.some(s => /今日打卡成功/.test(s))", "first answer today -> check-in pop");
    assert.equal(await chrome.evaluate("document.getElementById('kb-fx-burst').getAttribute('role') + '|' + document.getElementById('kb-fx-burst').getAttribute('aria-live')"), "status|polite");
    await waitFor(chrome, "!document.querySelector('.kb-fx-correct, .kb-fx-wrong')", "fx class auto-reset");

    // 2) 连击：连续 3 次答对弹出「🔥 3 连击！」，徽章不横向溢出、不挡点击
    await chrome.evaluate("(() => { const f = window.koreanSiteFeedback; f.resetCombo(); f.answer(true); f.answer(true); f.answer(true); return true; })()");
    await waitFor(chrome, "window.__burstLog.some(s => s.includes('🔥 3 连击！'))", "combo pop");
    assert.equal(await chrome.evaluate("getComputedStyle(document.getElementById('kb-fx-burst')).pointerEvents"), "none");
    assert.ok(await chrome.evaluate(insideViewport("#kb-fx-burst")));
    await chrome.evaluate("window.koreanSiteFeedback.checkin('allDone'); true");
    await waitFor(chrome, "/今日学习全部完成/.test(document.getElementById('kb-fx-burst').textContent)", "today all-done pop");
    assert.ok(await chrome.evaluate(noOverflow), "no overflow with pops");

    // 3) 造句听写：自由输入答错 -> 轻抖
    await chrome.open(origin + "/index.html?panel=sentence-lab");
    await waitFor(chrome, "document.querySelector('#panel-sentence-lab.active #sl-tab-free')", "sentence lab");
    await chrome.evaluate(RECORDER);
    await chrome.evaluate("document.getElementById('sl-tab-free').click(); true");
    await waitFor(chrome, "document.getElementById('sl-input')", "free input");
    await chrome.evaluate("(() => { const i = document.getElementById('sl-input'); i.value = '완전히 틀린 답이에요'; i.dispatchEvent(new Event('input')); document.getElementById('sl-submit').click(); return true; })()");
    await waitFor(chrome, "document.querySelector('#sl-feedback .result-bad')", "wrong verdict");
    await waitFor(chrome, "window.__fxLog.some(x => x.c === 'kb-fx-wrong')", "sentence wrong shake");
    // 重试也会再次触发（重置 class）
    await chrome.evaluate("(() => { const i = document.getElementById('sl-input'); if (!i) return false; i.value = '또 틀린 답'; document.getElementById('sl-submit').click(); return true; })()");
    await waitFor(chrome, "window.__fxLog.filter(x => x.c === 'kb-fx-wrong').length >= 2", "re-trigger on retry");

    // 4) 首页练习：语法未分级选错 -> 轻抖 + 错误提示音
    await chrome.open(origin + "/index.html");
    await waitFor(chrome, "window.__koreanSite && document.querySelector('#panel-practice')", "home");
    await chrome.evaluate(RECORDER);
    const clickBtn = (lab) => chrome.evaluate("new Promise((resolve) => { const lab = " + JSON.stringify(lab) + "; const st = Date.now(); (function tick() { const b = [...document.querySelectorAll('#panel-practice button')].find((x) => { const s = x.textContent.replace(/\\s+/g, ' ').trim(); return (s === lab || s.endsWith(lab) || s.startsWith(lab + ' ')) && !x.disabled; }); if (b) { if (b.closest('#practice-more-list[hidden]')) document.getElementById('practice-more-toggle').click(); b.click(); return resolve(true); } if (Date.now() - st > 8000) return resolve(false); setTimeout(tick, 40); })(); })");
    assert.equal(await clickBtn("语法"), true);
    assert.equal(await clickBtn("未分级"), true);
    await chrome.evaluate("(() => { if (!document.querySelector('#gex-choices')) { const s = document.getElementById('session-start'); if (s && !s.disabled) s.click(); } return true; })()");
    await waitFor(chrome, "document.querySelector('#gex-choices .choice')", "grammar question");
    await chrome.evaluate("(() => { const cur = window.__draft.grammar; const right = cur.ids[cur.index]; [...document.querySelectorAll('#gex-choices .choice')].find((b) => b.getAttribute('data-gid') !== right).click(); return true; })()");
    assert.equal(await clickBtn("检查"), true);
    await waitFor(chrome, "window.__fxLog.some(x => x.c === 'kb-fx-wrong')", "home practice wrong shake");
    assert.ok(await chrome.evaluate("window.koreanSiteFeedback.played.includes('wrong')"));
    assert.equal(await chrome.evaluate("window.koreanSiteFeedback.combo"), 0);

    // 5) 生存速查卡：收藏 / 复制 -> 单槽位 Toast
    await chrome.open(origin + "/index.html?panel=survival-cards");
    await waitFor(chrome, "document.querySelectorAll('#panel-survival-cards.active .sc-card').length === 48", "cards");
    const copyBtn = await chrome.evaluate("(() => { const b = document.querySelector('[data-sc-copy]'); const r = b.getBoundingClientRect(); return { n: document.querySelectorAll('[data-sc-copy]').length, h: r.height, w: r.width, aria: b.getAttribute('aria-label') }; })()");
    assert.equal(copyBtn.n, 48); assert.ok(copyBtn.h >= 43.5 && copyBtn.w >= 43.5, JSON.stringify(copyBtn)); assert.match(copyBtn.aria, /复制韩语和中文/);
    const firstId = await chrome.evaluate("document.querySelector('[data-sc-fav]').getAttribute('data-sc-fav')");
    await chrome.evaluate("document.querySelector('[data-sc-fav]').click(); true");
    await waitFor(chrome, "document.getElementById('toast').classList.contains('show') && document.getElementById('toast').textContent === '已收藏并置顶'", "fav toast");
    const toast = await chrome.evaluate("(() => { const el = document.getElementById('toast'); return { role: el.getAttribute('role'), live: el.getAttribute('aria-live'), n: document.querySelectorAll('.toast').length, focus: document.activeElement === el }; })()");
    assert.deepEqual(toast, { role: "status", live: "polite", n: 1, focus: false });
    assert.ok(await chrome.evaluate(insideViewport("#toast")), "toast inside viewport");
    await chrome.evaluate("document.querySelector('[data-sc-fav=\"" + firstId + "\"]').click(); true");
    await waitFor(chrome, "document.getElementById('toast').textContent === '已取消收藏'", "unfav toast replaces the old one");
    await chrome.evaluate("document.querySelector('[data-sc-copy]').click(); true");
    await waitFor(chrome, "/复制/.test(document.getElementById('toast').textContent) && document.getElementById('toast').classList.contains('show')", "copy toast");
    assert.equal(await chrome.evaluate("document.querySelectorAll('.toast').length"), 1, "single slot");
    assert.ok(await chrome.evaluate("window.koreanSiteFeedback.played.includes('tap') || window.koreanSiteFeedback.played.includes('toast')"), "soft tap sound");
    await chrome.evaluate("window.koreanSiteFeedback.toast('这是一条特别特别长的提示文字，用来检查在窄屏下会不会把页面横向撑开或者被截断——This is a very long toast message to check wrapping on narrow screens.'); true");
    assert.ok(await chrome.evaluate(insideViewport("#toast")), "long toast wraps inside viewport");
    assert.ok(await chrome.evaluate(noOverflow), "no horizontal overflow");
    // 按压态规则存在
    assert.ok(await chrome.evaluate("[...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => /:active/.test(r.selectorText || '') && /scale\\(0?\\.98\\)/.test(r.cssText)); } catch (e) { return false; } })"), "press state rule");
    assert.deepEqual(chrome.errors, []);
  });
}

test("browser: prefers-reduced-motion keeps colour/text feedback but drops motion", async (t) => {
  const { chrome, origin } = await withChrome(t, 390, 844, true);
  await chrome.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }, chrome.sessionId);
  await chrome.open(origin + "/index.html?panel=dialogues");
  await waitFor(chrome, "document.querySelector('#panel-dialogues.active [data-dlg-opt]')", "dialogue quiz");
  assert.equal(await chrome.evaluate("window.koreanSiteFeedback.reducedMotion()"), true);
  await chrome.evaluate(RECORDER);
  await chrome.evaluate("document.querySelector('[data-dlg-opt=\"1\"]').click(); true");
  await waitFor(chrome, "window.__fxLog.length > 0", "fx classes still applied");
  const log = await chrome.evaluate("window.__fxLog");
  assert.ok(log.every((x) => x.anim === "none"), JSON.stringify(log));
  assert.ok(log.every((x) => x.outline === "solid"), "colour outline instead of motion");
  assert.ok(await chrome.evaluate("!!document.querySelector('#dlg-feedback .dlg-verdict').textContent.trim()"), "text feedback kept");
  await chrome.evaluate("(() => { const f = window.koreanSiteFeedback; f.answer(true); f.answer(true); f.answer(true); return true; })()");
  await waitFor(chrome, "document.getElementById('kb-fx-burst').classList.contains('show')", "pop shown");
  const burst = await chrome.evaluate("(() => { const s = getComputedStyle(document.getElementById('kb-fx-burst')); return { anim: s.animationName, op: s.opacity }; })()");
  assert.equal(burst.anim, "none"); assert.equal(burst.op, "1");
  assert.ok(await chrome.evaluate(noOverflow));
  assert.deepEqual(chrome.errors, []);
});

test("browser: translate and nebula pages also get the sound toggle and toast slot without errors", async (t) => {
  const { chrome, origin } = await withChrome(t, 1280, 800, false);
  for (const page of ["translate.html", "nebula.html"]) {
    await chrome.open(origin + "/" + page);
    await waitFor(chrome, "window.koreanSiteFeedback && document.querySelector('#main-nav [data-kb-sound-toggle]') && document.querySelectorAll('#main-nav [data-panel]').length >= 17", page + " toggle");
    assert.equal(await chrome.evaluate("document.querySelectorAll('#main-nav [data-panel]').length"), 17, page);
    await chrome.evaluate("window.koreanSiteFeedback.toast('ok'); true");
    assert.equal(await chrome.evaluate("document.getElementById('toast').getAttribute('aria-live')"), "polite", page);
    assert.ok(await chrome.evaluate(noOverflow), page);
  }
  assert.deepEqual(chrome.errors, []);
});
