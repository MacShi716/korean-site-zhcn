/**
 * 复习 entry: 错题 / 今日 tabs, default tab, counts, old links, resume rows, no data migration.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, rmSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { REVIEW_STORAGE_KEY, emptyStore, recordMistakeInStore } from "../mistake-review.mjs";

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
  const dir = mkdtempSync(join(tmpdir(), "review-hub-"));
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


const DRAFT_KEY = "koreanSite_zhcn_draft_v01";

function seedScript({ mistakesDue = false, todayDue = false, resume = null } = {}) {
  const today = new Date().toISOString().slice(0, 10);
  let reviewPayload = null;
  if (mistakesDue) {
    const store = emptyStore();
    recordMistakeInStore(store, { panel: "practice", itemId: "choice:hub-1", prompt: { kind: "choice", id: "nonexistent" }, answer: "x" }, new Date());
    store.items[Object.keys(store.items)[0]].due = today;
    reviewPayload = JSON.stringify({ v: 1, items: store.items });
  }
  const draft = JSON.stringify({
    uiLang: "zh",
    mistakes: { p01: { count: 2, stages: { listening: 2 }, parts: {}, lastAt: today } },
    reviewQueue: todayDue ? [{ id: "p01", due: today }] : [],
    version: 1,
  });
  return `try {
    localStorage.clear();
    localStorage.setItem(${JSON.stringify(DRAFT_KEY)}, ${JSON.stringify(draft)});
    ${reviewPayload ? `localStorage.setItem(${JSON.stringify(REVIEW_STORAGE_KEY)}, ${JSON.stringify(reviewPayload)});` : ""}
    ${resume ? `localStorage.setItem("korean_site_resume_v1", ${JSON.stringify(JSON.stringify(resume))});` : ""}
  } catch (e) {}`;
}

async function boot(chrome, origin, path, seed) {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: seed }, chrome.sessionId);
  await chrome.open(`${origin}${path}`);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
  const ready = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (window.__koreanSite && window.__mistakeReview && document.querySelector('#main-nav button')) return resolve(true);
      if (++n > 400) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
  assert.equal(ready, true, "site booted");
}

function hubView(chrome) {
  return chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function read() {
      const tabs = [...document.querySelectorAll('#review-tabs [data-review-tab]')].map((b) => ({
        id: b.dataset.reviewTab, text: b.textContent.replace(/\\s+/g, ' ').trim(), selected: b.getAttribute('aria-selected') === 'true',
      }));
      const active = document.querySelector('.panel.active');
      const view = {
        active: active && active.id,
        tabs,
        selected: (tabs.find((x) => x.selected) || {}).id || null,
        mistakesShown: !document.getElementById('panel-review').hidden,
        todayShown: !document.getElementById('panel-daily').hidden,
        mistakesText: document.getElementById('panel-review').innerText,
        todayText: document.getElementById('panel-daily').innerText,
      };
      if ((view.active === 'panel-review-hub' && tabs.length === 2 && (view.mistakesText || view.todayText)) || ++n > 200) return resolve(view);
      setTimeout(read, 25);
    })();
  })`);
}

async function clickHubNav(chrome) {
  const status = await chrome.evaluate(`(() => {
    const b = document.querySelector('#main-nav button[data-panel="review-hub"]');
    if (!b) return 'missing';
    b.click();
    return 'clicked';
  })()`);
  assert.equal(status, "clicked");
}

test("复习 is one sidebar entry with 错题 / 今日 tabs, counts, and a sensible default", async (t) => {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* profile cleanup is best effort */ } });

  await t.test("nav: one 复习 entry, old two entries gone", async () => {
    await boot(chrome, origin, "/index.html", seedScript());
    const nav = await chrome.evaluate(`[...document.querySelectorAll('#main-nav button')].map((b) => ({ id: b.dataset.panel, text: b.textContent.replace(/\\s+/g, '') }))`);
    const ids = nav.map((x) => x.id);
    assert.equal(ids.includes("review-hub"), true);
    assert.equal(ids.includes("review"), false);
    assert.equal(ids.includes("daily"), false);
    assert.equal(nav.find((x) => x.id === "review-hub").text.endsWith("复习"), true);
    assert.equal(nav.some((x) => /错题复习|每日复习/.test(x.text)), false);
  });

  await t.test("nothing due: opens on 错题 and both tabs show 0", async () => {
    await boot(chrome, origin, "/index.html", seedScript());
    await clickHubNav(chrome);
    const v = await hubView(chrome);
    assert.equal(v.active, "panel-review-hub");
    assert.deepEqual(v.tabs.map((x) => x.text), ["错题 0", "今日 0"]);
    assert.equal(v.selected, "mistakes");
    assert.equal(v.mistakesShown, true);
    assert.equal(v.todayShown, false);
  });

  await t.test("only 今日 has items: opens on 今日", async () => {
    await boot(chrome, origin, "/index.html", seedScript({ todayDue: true }));
    await clickHubNav(chrome);
    const v = await hubView(chrome);
    assert.deepEqual(v.tabs.map((x) => x.text), ["错题 0", "今日 1"]);
    assert.equal(v.selected, "today");
    assert.equal(v.todayShown, true);
    assert.equal(v.mistakesShown, false);
    assert.match(v.todayText, /每日复习/);
  });

  await t.test("only 错题 has items: opens on 错题", async () => {
    await boot(chrome, origin, "/index.html", seedScript({ mistakesDue: true }));
    await clickHubNav(chrome);
    const v = await hubView(chrome);
    assert.deepEqual(v.tabs.map((x) => x.text), ["错题 1", "今日 0"]);
    assert.equal(v.selected, "mistakes");
  });

  await t.test("both have items: 错题 wins; clicking 今日 switches and is remembered for resume", async () => {
    await boot(chrome, origin, "/index.html", seedScript({ mistakesDue: true, todayDue: true }));
    await clickHubNav(chrome);
    let v = await hubView(chrome);
    assert.deepEqual(v.tabs.map((x) => x.text), ["错题 1", "今日 1"]);
    assert.equal(v.selected, "mistakes");
    assert.match(v.mistakesText, /今日待复习/);
    await chrome.evaluate(`document.querySelector('[data-review-tab="today"]').click(); true`);
    v = await hubView(chrome);
    assert.equal(v.selected, "today");
    assert.equal(v.todayShown, true);
    assert.equal(v.mistakesShown, false);
    const resume = await chrome.evaluate(`JSON.parse(localStorage.getItem('korean_site_resume_v1'))`);
    assert.equal(resume.panel, "review-hub");
    assert.equal(resume.itemId, "today");
  });

  await t.test("local data is not migrated or lost", async () => {
    await boot(chrome, origin, "/index.html", seedScript({ mistakesDue: true, todayDue: true }));
    const before = await chrome.evaluate(`({ d: localStorage.getItem(${JSON.stringify(DRAFT_KEY)}), r: localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)}) })`);
    await clickHubNav(chrome);
    await hubView(chrome);
    await chrome.evaluate(`document.querySelector('[data-review-tab="today"]').click(); true`);
    await hubView(chrome);
    await chrome.evaluate(`document.querySelector('[data-review-tab="mistakes"]').click(); true`);
    await hubView(chrome);
    const after = await chrome.evaluate(`({ d: localStorage.getItem(${JSON.stringify(DRAFT_KEY)}), r: localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)}) })`);
    assert.deepEqual(JSON.parse(after.r), JSON.parse(before.r));
    const bd = JSON.parse(before.d), ad = JSON.parse(after.d);
    assert.deepEqual(ad.mistakes, bd.mistakes);
    assert.deepEqual(ad.reviewQueue, bd.reviewQueue);
  });
});

test("old ?panel= links and old resume rows land on the right 复习 tab", async (t) => {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* profile cleanup is best effort */ } });

  const cases = [
    ["/index.html?panel=review", "mistakes"],
    ["/index.html?panel=daily", "today"],
    ["/index.html?panel=mistakes", "today"],
    ["/index.html?panel=review-hub&tab=today", "today"],
    ["/index.html?panel=review-hub&tab=mistakes", "mistakes"],
  ];
  for (const [path, tab] of cases) {
    // Seed both sides due so the auto default would be 错题; an explicit old link must still win.
    await boot(chrome, origin, path, seedScript({ mistakesDue: true, todayDue: true }));
    const v = await hubView(chrome);
    assert.equal(v.active, "panel-review-hub", path);
    assert.equal(v.selected, tab, path);
    assert.equal(tab === "today" ? v.todayShown : v.mistakesShown, true, path);
  }

  for (const [old, tab] of [["daily", "today"], ["review", "mistakes"]]) {
    await boot(chrome, origin, "/index.html", seedScript({ resume: { panel: old, itemId: null, at: Date.now() } }));
    const bar = await chrome.evaluate(`new Promise((resolve) => {
      let n = 0;
      (function read() {
        const el = document.getElementById('resume-bar');
        if (el || ++n > 200) return resolve(el ? el.innerText.replace(/\\s+/g, '') : '');
        setTimeout(read, 25);
      })();
    })`);
    assert.match(bar, new RegExp("复习·" + (tab === "today" ? "今日" : "错题")), old);
    await chrome.evaluate(`document.getElementById('resume-go').click(); true`);
    const v = await hubView(chrome);
    assert.equal(v.active, "panel-review-hub");
    assert.equal(v.selected, tab, old);
  }
});

test("translate and nebula sidebars link to the merged 复习 entry", () => {
  // 侧栏现在只有 site-nav.js 一份；其他页面用 index.html?panel=<id> 打开，所以 review-hub 条目就是合并后的复习入口
  const nav = readFileSync(new URL("../site-nav.js", import.meta.url), "utf8");
  assert.match(nav, /id: 'review-hub'/);
  assert.equal(/id: 'daily'/.test(nav), false);
  for (const file of ["translate.js", "nebula.js"]) {
    const src = readFileSync(new URL("../" + file, import.meta.url), "utf8");
    assert.match(src, /SITE_NAV/, file);
    assert.equal(/href: ['"]index\.html\?panel=daily['"]/.test(src), false, file);
  }
});
