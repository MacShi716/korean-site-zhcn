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
  const dir = mkdtempSync(join(tmpdir(), "polish-1212-"));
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


/* ---------- 2026-12-12 第三轮打磨：SEO、巡检修复、题库扩充 ---------- */

const SITE = "https://korean-site-zhcn.vercel.app";
const PAGES = {
  "index.html": { path: "/", noindex: false },
  "translate.html": { path: "/translate.html", noindex: false },
  "nebula.html": { path: "/nebula.html", noindex: false },
  "404.html": { path: "/404.html", noindex: true },
  "auth/preview.html": { path: "/auth/preview.html", noindex: true },
  "auth/forgot.html": { path: "/auth/forgot.html", noindex: true },
  "auth/recovery.html": { path: "/auth/recovery.html", noindex: true },
};
const metaContent = (html, attr, name) => {
  const re = new RegExp("<meta\\s+" + attr + "=\"" + name.replace(/[:.]/g, "\\$&") + "\"\\s+content=\"([^\"]*)\"", "i");
  const m = html.match(re);
  return m ? m[1] : null;
};

test("every page has its own title, description, canonical, Open Graph, Twitter card and favicons", () => {
  const titles = new Set();
  for (const [file, spec] of Object.entries(PAGES)) {
    const html = read(file);
    const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1];
    assert.ok(title, file + ": title");
    titles.add(title);
    assert.ok(metaContent(html, "name", "description")?.length > 10, file + ": description");
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];
    assert.equal(canonical, SITE + spec.path, file + ": canonical");
    for (const key of ["og:type", "og:site_name", "og:locale", "og:title", "og:description", "og:url", "og:image", "og:image:width", "og:image:height"]) {
      assert.ok(metaContent(html, "property", key), file + ": " + key);
    }
    assert.equal(metaContent(html, "property", "og:url"), SITE + spec.path, file);
    assert.equal(metaContent(html, "property", "og:image"), SITE + "/og-cover.png", file);
    assert.equal(metaContent(html, "property", "og:image:width"), "1200", file);
    assert.equal(metaContent(html, "property", "og:image:height"), "630", file);
    assert.equal(metaContent(html, "name", "twitter:card"), "summary_large_image", file);
    for (const key of ["twitter:title", "twitter:description"]) assert.ok(metaContent(html, "name", key), file + ": " + key);
    assert.equal(metaContent(html, "name", "twitter:image"), SITE + "/og-cover.png", file);
    assert.match(html, /<link rel="icon" href="(\.\.\/)?favicon\.ico"/, file + ": favicon.ico");
    assert.match(html, /favicon-32\.png/, file + ": favicon-32");
    assert.match(html, /apple-touch-icon\.png/, file + ": apple-touch-icon");
    const robots = metaContent(html, "name", "robots") || "";
    if (spec.noindex) assert.match(robots, /noindex/, file + ": noindex");
    else assert.doesNotMatch(robots, /noindex/, file + ": must be indexable");
  }
  assert.equal(titles.size, Object.keys(PAGES).length, "titles are unique");
});

test("home page has JSON-LD WebSite/WebApplication and a semantic h1", () => {
  const html = read("index.html");
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, "json-ld");
  const data = JSON.parse(m[1]);
  const types = (data["@graph"] || [data]).map((n) => n["@type"]);
  assert.ok(types.includes("WebSite") && types.includes("WebApplication"), types.join(","));
  assert.match(html, /<h1[^>]*>[^<]*中文韩语学习站<\/h1>/);
});

test("robots.txt and sitemap.xml list the public canonical pages and block /auth/", () => {
  const robots = read("robots.txt");
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Disallow: \/auth\//);
  assert.match(robots, new RegExp("Sitemap: " + SITE + "/sitemap.xml"));
  const sitemap = read("sitemap.xml");
  for (const path of ["/", "/translate.html", "/nebula.html"]) {
    assert.ok(sitemap.includes("<loc>" + SITE + path + "</loc>"), path);
  }
  assert.doesNotMatch(sitemap, /\/auth\//);
});

test("og-cover.png exists and is a 1200x630 PNG", () => {
  const buf = readFileSync(repo("og-cover.png"));
  assert.equal(buf.subarray(1, 4).toString("latin1"), "PNG");
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
  assert.ok(buf.length > 20_000, "not an empty image");
});

test("auth pages: guest button goes home, password length checked before CAPTCHA, recovery form gated, copy fixed", () => {
  const js = read("auth/preview.js");
  assert.match(js, /guest\.addEventListener\("click"[\s\S]{0,300}window\.location\.assign\(homePagePath\(window\.location\)\)/);
  const reg = js.indexOf('registerButton.addEventListener("click"');
  assert.ok(reg > 0 && js.slice(reg, reg + 200).includes("passwordTooShort(password)"), "register checks length first");
  const setPw = js.indexOf('setPasswordButton.addEventListener("click"');
  assert.ok(setPw > 0 && js.slice(setPw, setPw + 200).includes("passwordTooShort(newPassword)"), "reset checks length first");
  assert.match(js, /recoveryForm\.hidden = recoveryOpen \? null : "hidden"/);
  assert.match(js, /auth-recovery-missing/);
  const forgot = read("auth/forgot.html");
  const recovery = read("auth/recovery.html");
  assert.doesNotMatch(forgot, /<small>找回密码<\/small>/, "topbar and h1 no longer both say 找回密码");
  assert.doesNotMatch(recovery, /<small>设置新密码<\/small>/);
  assert.match(js, /\.\.\.\(flow === "signup" \? \[h\("div", \{ className: "card" \}, \[\s*h\("h2", \{ text: "当前可用性" \}\)/, "availability card only on login page");
});

test("site-nav drawer: Chinese default aria-label, labels per UI language, Escape wiring", () => {
  const nav = require(repo("site-nav.js"));
  assert.equal(nav.drawerLabel("zh", false), "打开菜单");
  assert.equal(nav.drawerLabel("zh", true), "关闭菜单");
  assert.equal(nav.drawerLabel("ko", false), "메뉴 열기");
  assert.equal(nav.drawerLabel("en", true), "Close menu");
  assert.match(read("site-nav.js"), /event\.key !== 'Escape'/);
  for (const file of ["index.html", "translate.html", "nebula.html"]) {
    const html = read(file);
    assert.match(html, /id="nav-toggle" aria-label="打开菜单"/, file);
    assert.doesNotMatch(html, /aria-label="Menu"/, file);
  }
});

test("TOPIK mock bank: 120 original MC items, unique ids, valid keys, real English and Korean explanations", () => {
  const manifest = JSON.parse(read("data/topik-mock/manifest.json"));
  const ids = new Set();
  let total = 0;
  for (const key of ["topik1-listening", "topik1-reading", "topik2-listening", "topik2-reading"]) {
    const { questions } = JSON.parse(read(manifest.files[key]));
    assert.ok(questions.length >= 30, key + ": at least 30");
    for (const q of questions) {
      total += 1;
      assert.ok(!ids.has(q.id), "duplicate id " + q.id);
      ids.add(q.id);
      assert.equal(q.exampleSource, "site", q.id);
      assert.equal(q.choices.length, 4, q.id);
      assert.equal(new Set(q.choices).size, 4, q.id);
      assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, q.id);
      assert.ok(q.explanationZh && /[\u4e00-\u9fff]/.test(q.explanationZh), q.id + ": zh");
      assert.notEqual(q.explanationEn, q.explanationZh, q.id + ": en copies zh");
      assert.notEqual(q.explanationKo, q.explanationZh, q.id + ": ko copies zh");
      assert.match(q.explanationEn, /[A-Za-z]{3,}/, q.id + ": en has English");
      assert.doesNotMatch(q.explanationEn, /[\u4e00-\u9fff]/, q.id + ": en has no Chinese");
      assert.match(q.explanationKo, /[\uac00-\ud7a3]/, q.id + ": ko has Hangul");
      assert.doesNotMatch(q.explanationKo, /[\u4e00-\u9fff]/, q.id + ": ko has no Chinese");
      if (q.section === "listening") assert.ok(q.listenScript, q.id + ": listening script");
    }
  }
  assert.ok(total >= 120, "total " + total);
  assert.equal(manifest.counts.topik1Listening + manifest.counts.topik1Reading + manifest.counts.topik2Listening + manifest.counts.topik2Reading, total);
});

test("grammar pack: 60+ points and 180+ exercises, new points gp51–gp60 complete", () => {
  const pack = JSON.parse(read("data/grammar/grammar-points.json"));
  assert.ok(pack.points.length >= 60, String(pack.points.length));
  const exercises = pack.points.reduce((n, p) => n + p.exercises.length, 0);
  assert.ok(exercises >= 180, String(exercises));
  const exIds = new Set();
  for (const p of pack.points) for (const e of p.exercises) { assert.ok(!exIds.has(e.id), e.id); exIds.add(e.id); }
  for (let i = 51; i <= 60; i += 1) {
    const p = pack.points.find((x) => x.id === "gp" + i);
    assert.ok(p, "gp" + i);
    assert.ok(p.examples.length >= 3 && p.exercises.length >= 3, p.id);
    assert.ok(p.exercises.some((e) => e.type === "choice") && p.exercises.some((e) => e.type === "fill"), p.id);
  }
  const patterns = pack.points.map((p) => p.pattern);
  assert.equal(new Set(patterns).size, patterns.length, "no duplicate grammar patterns");
});

/* ---------- 浏览器复验 ---------- */

test("browser: guest button returns home, short password blocked, recovery without token hides the form", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await openFresh(chrome, origin + "/auth/preview.html?harness=1");
  assert.ok(await waitFor(chrome, "document.querySelector('#auth-guest')"));
  await chrome.evaluate("document.querySelector('#auth-email').value = 'learner@example.com'; document.querySelector('#auth-password').value = 'abc'; document.querySelector('#auth-register').click(); true");
  assert.ok(await waitFor(chrome, "document.querySelector('#auth-status').textContent.includes('至少 8 位')"), "short password message");
  await chrome.evaluate("document.querySelector('#auth-guest').click(); true");
  assert.ok(await waitFor(chrome, "location.pathname.endsWith('/index.html')", 600), "went home");

  await openFresh(chrome, origin + "/auth/recovery.html?harness=1");
  assert.ok(await waitFor(chrome, "document.querySelector('#auth-recovery-missing')"));
  const state = await chrome.evaluate("({ form: document.querySelector('#auth-recovery-form').hidden, missing: document.querySelector('#auth-recovery-missing').hidden, availability: [...document.querySelectorAll('h2')].some((n) => n.textContent === '当前可用性'), intro: document.querySelector('#auth-banner p').textContent })");
  assert.equal(state.form, true, "save-password form hidden");
  assert.equal(state.missing, false, "invalid-link notice shown");
  assert.equal(state.availability, false);
  assert.doesNotMatch(state.intro, /线上账号登录页/);
});

test("browser: mobile drawer closes on Escape and the toggle label is Chinese", async (t) => {
  const { chrome, origin } = await withChrome(t);
  await setViewport(chrome, 390, 844, true);
  await openFresh(chrome, origin + "/index.html");
  assert.ok(await waitFor(chrome, "document.getElementById('nav-toggle') && document.getElementById('nav-toggle').dataset.drawerWired === '1'"));
  assert.equal(await chrome.evaluate("document.getElementById('nav-toggle').getAttribute('aria-label')"), "打开菜单");
  await chrome.evaluate("document.getElementById('nav-toggle').click(); true");
  assert.ok(await waitFor(chrome, "document.body.classList.contains('nav-open') && document.getElementById('nav-toggle').getAttribute('aria-label') === '关闭菜单'"));
  await chrome.evaluate("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true");
  assert.ok(await waitFor(chrome, "!document.body.classList.contains('nav-open') && document.getElementById('nav-toggle').getAttribute('aria-label') === '打开菜单'"));
  assert.equal(await chrome.evaluate("document.getElementById('nav-toggle').getAttribute('aria-expanded')"), "false");
});
