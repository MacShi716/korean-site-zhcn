import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, rmSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
    const q = path.indexOf("?");
    if (q >= 0) path = path.slice(0, q);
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
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function launchChrome() {
  const dir = mkdtempSync(join(tmpdir(), "fixes-1210-"));
  const chrome = spawn("google-chrome", [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 15000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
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
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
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
    for (let i = 0; i < 80; i += 1) {
      const ready = await evaluate("document.readyState");
      if (ready === "complete") break;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  return { browser, chrome, dir, evaluate, open, sessionId, send };
}



async function setViewport(chrome, width, height, mobile) {
  await chrome.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }, chrome.sessionId);
}

import { readdirSync, readFileSync as readText, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const require = createRequire(import.meta.url);
const repo = (rel) => join(ROOT.pathname, rel);
const read = (rel) => readText(repo(rel), "utf8");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openFresh(chrome, url, init = "") {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: `try { localStorage.clear(); } catch (e) {} ${init}` }, chrome.sessionId);
  await chrome.open(url);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
}

function waitFor(chrome, expr, tries = 400, step = 25) {
  return chrome.evaluate(`new Promise((resolve) => { let n = 0; (function w() { let v = false; try { v = !!(${expr}); } catch (e) {} if (v) return resolve(true); if (++n > ${tries}) return resolve(false); setTimeout(w, ${step}); })(); })`);
}

async function withChrome(t) {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(async () => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    await sleep(300); // Chrome 还在写 profile 时直接删目录会 ENOTEMPTY
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* 临时目录，下次清 */ }
  });
  return { chrome, origin };
}

/* ---------- 静态检查 ---------- */

test("reading explanations are Chinese for every one of the 55 items", () => {
  const pack = JSON.parse(read("data/hangil-reading-55/hangil-text-mcq.json"));
  const zh = JSON.parse(read("data/hangil-reading-55/explanations-zh.json")).explanationsZh;
  assert.equal(pack.items.length, 55);
  assert.equal(Object.keys(zh).length, 55);
  for (const item of pack.items) {
    const note = zh[item.id];
    assert.equal(typeof note, "string", item.id);
    assert.match(note, /[\u4e00-\u9fff]/, item.id);
    assert.ok(note.length >= 8, item.id);
    assert.equal(/\b(is|means|the|to)\b/.test(note), false, `${item.id} still looks English`);
  }
});

test("no internal draft or placeholder wording on public pages", () => {
  const files = ["index.html", "app.js", "i18n-en.js", "i18n-ko.js", "panels/settings-panel.js", "panels/ai-panel.js", "translate.html", "nebula.html", "translate.js", "nebula.js", "auth/preview.html", "auth/forgot.html", "auth/recovery.html", "auth/ui-availability.js", "auth/messages.js", "auth/preview.js", "404.html"];
  const banned = [/国内版初稿/, /example\.cn/, /占位/, /等以后拍板/, /\[域名前缀\]/, /public-config\.js/, /SMTP 未配置/, /自定义 SMTP/, /国내판 초고/, /CN draft/];
  for (const file of files) {
    const text = read(file);
    for (const re of banned) assert.equal(re.test(text.replace(/import \{ publicConfig \} from "\.\/public-config\.js";/, "")), false, `${file} still has ${re}`);
  }
  assert.equal(/id="draft-badge"/.test(read("index.html")), false);
});

test("custom 404 page links home for both GitHub Pages and Vercel", () => {
  assert.equal(existsSync(repo("404.html")), true);
  const html = read("404.html");
  assert.match(html, /找不到这个页面/);
  assert.match(html, /id="home"[^>]*href="\/"/);
  assert.match(html, /github\\\.io/);
  assert.equal(/\bsrc="(?!data:)/.test(html.replace(/<script>[\s\S]*<\/script>/, "")), false, "no relative assets that break on odd paths");
});

test("sidebar comes from one shared site-nav.js used by home, translate and nebula", () => {
  const nav = require(repo("site-nav.js"));
  const ids = nav.items.filter((i) => !i.spacer).map((i) => i.id);
  assert.deepEqual(ids, ["translate", "practice", "hangul-basics", "sentence-lab", "dialogues", "survival-cards", "nebula", "3d", "video", "review-hub", "favorites", "ai", "settings", "grammar", "topik-mock", "browse", "hanja-roots"]);
  for (const lang of ["zh", "ko", "en"]) {
    for (const item of nav.items.filter((i) => !i.spacer)) assert.ok(nav.labels[lang][item.key], `${lang} ${item.key}`);
  }
  for (const page of ["index.html", "translate.html", "nebula.html"]) assert.match(read(page), /<script src="site-nav\.js/, page);
  assert.match(readHomeSource(), /window\.SITE_NAV/);
  assert.equal(/id: 'topik-mock'|id:'topik-mock', icon/.test(read("translate.js")), false, "translate.js has no private copy of the menu");
  assert.equal(/\{ id: "grammar", href/.test(read("nebula.js")), false, "nebula.js has no private copy of the menu");
  assert.equal(nav.hrefFor(nav.items.find((i) => i.id === "topik-mock")), "index.html?panel=topik-mock");
  assert.equal(nav.hrefFor(nav.items.find((i) => i.id === "nebula")), "nebula.html");
});

test("auth pages never show developer wording and never repeat a notice", async () => {
  const { buildAuthUiModel } = await import(new URL("../auth/ui-availability.js", import.meta.url));
  const base = { supabaseUrl: "https://example.supabase.co", supabasePublishableKey: "sb_publishable_test_only", customSmtpConfigured: false, smsProviderConfigured: false, social: {}, cloudSyncConsent: false };
  for (const cfg of [base, { ...base, customSmtpConfigured: true }, { supabaseUrl: "", supabasePublishableKey: "" }]) {
    for (const flow of ["signup", "forgot", "recovery"]) {
      const model = buildAuthUiModel(cfg, { flow, mailerAutoconfirm: false });
      const all = [...model.availabilityBullets, ...model.footerNotes, model.forgotBlockedMessage].join("\n");
      assert.equal(/SMTP|public-config|customSmtp|Supabase|PKCE/.test(all), false, JSON.stringify(all));
      const lines = [...model.availabilityBullets, ...model.footerNotes];
      assert.equal(new Set(lines).size, lines.length, "no duplicated notice");
    }
  }
  const unavailable = buildAuthUiModel({ supabaseUrl: "", supabasePublishableKey: "" }, { flow: "signup" });
  assert.equal(unavailable.availabilityBullets[0], "登录暂未开放，不登录也能正常学习。");
});

/* ---------- 浏览器检查 ---------- */

test("3D panel fills in the progress numbers and only shows syllable buttons on the syllable tab", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  await openFresh(chrome, `${origin}/index.html?panel=3d`);
  assert.equal(await waitFor(chrome, `document.querySelector('#scene3d-progress') && document.querySelector('#scene3d-progress').textContent.trim().length > 0`, 600), true, "progress painted");
  const progress = await chrome.evaluate(`document.querySelector('#scene3d-progress').textContent`);
  assert.match(progress, /音节 0 个，地点 0 处/);
  assert.equal(/[{}]/.test(progress), false);
  const visible = (sel) => chrome.evaluate(`(() => { const n = document.querySelector(${JSON.stringify(sel)}); return !!n && n.offsetParent !== null; })()`);
  assert.equal(await visible("#scene3d-clear-slots"), true);
  assert.equal(await visible("#scene3d-next-lesson"), true);
  for (const scene of ["street", "hanja"]) {
    await chrome.evaluate(`document.querySelector('[data-scene3d-scene="${scene}"]').click(); true`);
    await sleep(150);
    assert.equal(await visible("#scene3d-clear-slots"), false, `${scene}: clear button hidden`);
    assert.equal(await visible("#scene3d-next-lesson"), false, `${scene}: next button hidden`);
  }
  await chrome.evaluate(`document.querySelector('[data-scene3d-scene="syllable"]').click(); true`);
  await sleep(150);
  assert.equal(await visible("#scene3d-clear-slots"), true);
  for (const lang of ["ko", "en"]) {
    const text = await chrome.evaluate(`(() => { state.uiLang = ${JSON.stringify(lang)}; return tf('scene3dProgressLabel', { s: 3, p: 2 }); })()`);
    assert.equal(/[{}]/.test(text), false, text);
    assert.match(text, /3/);
    assert.match(text, /2/);
  }
});

test("hanja root quiz hides the hanja until answered, shows the right answer on a miss, and rounds are 10 questions", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  await openFresh(chrome, `${origin}/index.html`);
  assert.equal(await waitFor(chrome, `document.querySelector('#practice-more-toggle')`), true);
  await chrome.evaluate(`document.getElementById('practice-more-toggle').click(); document.querySelector('#practice-more-list [data-pmode="hanja-pick-root"]').click(); true`);
  assert.equal(await waitFor(chrome, `document.querySelector('#hanja-options .hanja-opt')`, 800), true, "root quiz loaded");
  const progress = await chrome.evaluate(`document.querySelector('.session-progress strong').textContent.replace(/\\s+/g, '')`);
  assert.equal(progress, "0/10");
  const outside = () => chrome.evaluate(`[...document.querySelectorAll('#practice-body .practice-question .badge.hanja')].filter((b) => !b.closest('#hanja-options') && !b.closest('#hanja-result')).length`);
  let sawMiss = false;
  for (let round = 0; round < 10 && !sawMiss; round += 1) {
    assert.equal(await outside(), 0, "hanja word hidden before answering");
    assert.equal(await chrome.evaluate(`!!document.querySelector('#hanja-reveal')`), false);
    await chrome.evaluate(`document.querySelector('#hanja-options .hanja-opt').click(); true`);
    await chrome.evaluate(`document.getElementById('hanja-check').click(); true`);
    assert.equal(await waitFor(chrome, `document.querySelector('#hanja-next')`), true);
    const after = await chrome.evaluate(`({
      bad: !!document.querySelector('#hanja-result .result-bad'),
      reveal: (document.querySelector('#hanja-reveal') || {}).textContent || '',
      correct: (document.querySelector('#hanja-result .hanja-correct .badge') || {}).textContent || '',
      options: [...document.querySelectorAll('#hanja-options .hanja-opt .badge')].map((b) => b.textContent),
    })`);
    assert.ok(after.reveal.length >= 1, "hanja word shown after the answer");
    if (after.bad) {
      sawMiss = true;
      assert.ok(after.options.includes(after.correct), "correct root is named after a miss");
      assert.ok(after.reveal.includes(after.correct), "the revealed word contains the named root");
    } else {
      await chrome.evaluate(`document.getElementById('hanja-next').click(); true`);
      await waitFor(chrome, `document.querySelector('#hanja-options .hanja-opt:not([disabled])')`);
    }
  }
  assert.equal(sawMiss, true, "hit at least one wrong answer to verify the feedback");
});

test("word-meaning quiz marks the right option after a miss and follows the UI language", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 375, 667, true);
  await openFresh(chrome, `${origin}/index.html`);
  assert.equal(await waitFor(chrome, `document.querySelector('#choice-options .choice-opt')`, 600), true);
  let miss = null;
  for (let i = 0; i < 12 && !miss; i += 1) {
    await chrome.evaluate(`document.querySelector('#choice-options .choice-opt').click(); true`);
    await chrome.evaluate(`document.getElementById('choice-check').click(); true`);
    assert.equal(await waitFor(chrome, `document.querySelector('#choice-next')`), true);
    const v = await chrome.evaluate(`({
      correct: [...document.querySelectorAll('#choice-options .choice-opt.correct')].map((b) => b.textContent),
      wrong: [...document.querySelectorAll('#choice-options .choice-opt.wrong')].map((b) => b.textContent),
      feedback: document.getElementById('choice-result').innerText,
      answerLine: (document.querySelector('#choice-result .choice-answer strong') || {}).textContent || '',
      bad: !!document.querySelector('#choice-result .result-bad'),
    })`);
    assert.equal(v.correct.length, 1, "exactly one option is marked correct");
    assert.equal(v.answerLine, v.correct[0], "feedback names the right option");
    if (v.bad) {
      miss = v;
      assert.equal(v.wrong.length, 1);
      assert.notEqual(v.wrong[0], v.correct[0]);
      assert.match(v.feedback, /正确答案/);
      assert.equal(v.feedback.includes(v.wrong[0]) && !v.feedback.includes(v.correct[0]), false, "feedback is not just the wrong pick");
    } else {
      await chrome.evaluate(`document.getElementById('choice-next').click(); true`);
      await waitFor(chrome, `document.querySelector('#choice-options .choice-opt:not([disabled])')`);
    }
  }
  assert.ok(miss, "saw a wrong answer");

  // 界面语言：题干和释义跟着换
  await chrome.evaluate(`document.querySelector('#ui-lang-seg [data-lang="en"]').click(); true`);
  await waitFor(chrome, `document.querySelector('#practice-body .practice-question h3') && /Word meaning/.test(document.querySelector('#practice-body').innerText)`);
  let v = await chrome.evaluate(`({ text: document.getElementById('practice-body').innerText, opts: [...document.querySelectorAll('#choice-options .choice-opt')].map((b) => b.textContent) })`);
  assert.match(v.text, /What does this word mean/);
  assert.equal(/在原例句语境中/.test(v.text), false);
  assert.ok(v.opts.length >= 3);
  assert.ok(v.opts.every((o) => !/[\u4e00-\u9fff]/.test(o)), `English options: ${JSON.stringify(v.opts)}`);
  await chrome.evaluate(`document.querySelector('#ui-lang-seg [data-lang="ko"]').click(); true`);
  await waitFor(chrome, `/예문의 문맥/.test(document.getElementById('practice-body').innerText)`);
  v = await chrome.evaluate(`({ text: document.getElementById('practice-body').innerText, opts: [...document.querySelectorAll('#choice-options .choice-opt')].map((b) => b.textContent) })`);
  assert.equal(/在原例句语境中/.test(v.text), false);
  assert.ok(v.opts.every((o) => !/[\u4e00-\u9fff]/.test(o)), `Korean options: ${JSON.stringify(v.opts)}`);
  assert.equal(await chrome.evaluate(`uiColon()`), ": ");
  await chrome.evaluate(`document.querySelector('#ui-lang-seg [data-lang="zh"]').click(); true`);
  assert.equal(await chrome.evaluate(`uiColon()`), "：");
});

test("practical reading explains in Chinese and marks the right option", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  await openFresh(chrome, `${origin}/index.html`);
  assert.equal(await waitFor(chrome, `document.querySelector('[data-grade="reading"]')`, 600), true);
  await chrome.evaluate(`document.querySelector('[data-grade="reading"]').click(); true`);
  assert.equal(await waitFor(chrome, `document.querySelector('#reading-card #choice-options .choice-opt')`, 600), true);
  await chrome.evaluate(`document.querySelector('#choice-options .choice-opt').click(); true`);
  await chrome.evaluate(`document.getElementById('choice-check').click(); true`);
  assert.equal(await waitFor(chrome, `document.querySelector('#choice-next')`), true);
  const v = await chrome.evaluate(`({ note: (document.querySelector('#choice-result p.muted') || {}).textContent || '', correct: document.querySelectorAll('#choice-options .choice-opt.correct').length })`);
  assert.match(v.note, /[\u4e00-\u9fff]/);
  assert.equal(/\b(is|means|the)\b/.test(v.note), false, v.note);
  assert.equal(v.correct, 1);
});

test("hanja root search says 没找到 and hides 加载更多 when nothing matches", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  await openFresh(chrome, `${origin}/index.html?panel=hanja-roots`);
  assert.equal(await waitFor(chrome, `document.querySelector('#hanja-search') && document.querySelector('#hanja-roots-list .badge')`, 800), true);
  await chrome.evaluate(`(() => { const i = document.getElementById('hanja-search'); i.value = 'xyz없는말'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  assert.equal(await waitFor(chrome, `document.querySelector('#hanja-no-result')`, 400), true);
  const v = await chrome.evaluate(`({ text: document.getElementById('hanja-no-result').textContent, more: document.getElementById('hanja-load-more').offsetParent !== null })`);
  assert.match(v.text, /没找到/);
  assert.match(v.text, /xyz없는말/);
  assert.equal(v.more, false);
});

test("account pages settle on a clear state and keep developer text off the page", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 375, 667, true);
  for (const page of ["preview", "forgot", "recovery"]) {
    await openFresh(chrome, `${origin}/auth/${page}.html`);
    assert.equal(await waitFor(chrome, `document.querySelector('#auth-status') && !/正在打开账号登录/.test(document.querySelector('#auth-status').textContent)`, 400, 50), true, `${page}: status leaves 正在打开`);
    const text = await chrome.evaluate(`document.body.innerText`);
    assert.equal(/SMTP|public-config|customSmtpConfigured|Supabase|PKCE/.test(text), false, `${page}: ${text}`);
    const paras = (await chrome.evaluate(`[...document.querySelectorAll('main li, main p')].map((n) => n.textContent.trim()).filter(Boolean)`));
    assert.equal(new Set(paras).size, paras.length, `${page}: no repeated paragraph`);
  }
});

test("translate and nebula pages show the same 17 sidebar items as the home page", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  await openFresh(chrome, `${origin}/index.html`);
  assert.equal(await waitFor(chrome, `document.querySelectorAll('#main-nav [data-panel]').length >= 17`), true);
  const home = await chrome.evaluate(`[...document.querySelectorAll('#main-nav [data-panel]')].map((n) => n.dataset.panel + '|' + n.textContent.trim())`);
  assert.equal(home.length, 17);
  for (const page of ["translate.html", "nebula.html"]) {
    await openFresh(chrome, `${origin}/${page}`);
    assert.equal(await waitFor(chrome, `document.querySelectorAll('#main-nav a.nav-link').length >= 14`, 400), true, page);
    const items = await chrome.evaluate(`[...document.querySelectorAll('#main-nav a.nav-link')].map((n) => ({ id: n.dataset.panel, label: n.textContent.trim(), href: n.getAttribute('href') }))`);
    assert.deepEqual(items.map((i) => `${i.id}|${i.label}`), home, page);
    assert.ok(items.every((i) => i.href), `${page}: every item is a real link`);
    assert.equal(await chrome.evaluate(`document.getElementById('draft-badge')`), null, `${page}: no draft badge`);
    assert.equal(await chrome.evaluate(`document.body.innerText.includes('初稿')`), false, `${page}: no 初稿`);
  }
});

test("public panels carry no draft text and the site-status page shows the credit once", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 1280, 800, false);
  for (const panel of ["site-status", "ai-help", "about", "login-help", "features", "settings"]) {
    await openFresh(chrome, `${origin}/index.html?panel=${panel}`);
    await sleep(500);
    const text = await chrome.evaluate(`document.body.innerText`);
    assert.equal(/初稿|占位|example\.cn|等以后拍板|\[域名前缀\]/.test(text), false, `${panel}: ${text.slice(0, 200)}`);
  }
  await openFresh(chrome, `${origin}/index.html?panel=site-status`);
  await sleep(500);
  const credit = await chrome.evaluate(`document.body.innerText.split('CC BY-SA 2.0 KR').length - 1`);
  assert.equal(credit, 1, "dictionary credit appears once (footer only)");
});
