/**
 * Practice header: compact rows (grade chips + ?, three mode chips + 更多), one question total,
 * no sideways scrolling or cut-off buttons, at most three lines at 375px.
 */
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
  const dir = mkdtempSync(join(tmpdir(), "practice-header-"));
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

async function openPractice(chrome, origin, suffix = "") {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source: "try { localStorage.clear(); } catch (e) {}" }, chrome.sessionId);
  await chrome.open(`${origin}/index.html${suffix}`);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
  const ok = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      const bar = document.querySelector('.practice-toolbar');
      if (bar && bar.querySelector('.session-progress') && bar.querySelector('[data-grade]') && document.querySelector('#practice-body *')) return resolve(true);
      if (++n > 400) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
  assert.equal(ok, true, "practice header rendered");
}

function headerView(chrome) {
  return chrome.evaluate(`(() => {
    const bar = document.querySelector('.practice-toolbar');
    const box = bar.getBoundingClientRect();
    const visible = [...bar.querySelectorAll('button')].filter((b) => b.offsetParent !== null);
    const lines = [];
    visible.forEach((b) => {
      const top = Math.round(b.getBoundingClientRect().top);
      if (!lines.some((x) => Math.abs(x - top) < 14)) lines.push(top);
    });
    const progress = bar.querySelector('.session-progress');
    if (progress) {
      const top = Math.round(progress.getBoundingClientRect().top);
      if (!lines.some((x) => Math.abs(x - top) < 14)) lines.push(top);
    }
    const cut = visible.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.right > innerWidth;
    }).map((b) => b.textContent);
    const shownModes = [...bar.querySelectorAll('.practice-modes > [data-pmode]')].map((b) => b.dataset.pmode);
    const moreModes = [...bar.querySelectorAll('#practice-more-list [data-pmode]')].map((b) => b.dataset.pmode);
    return {
      lines: lines.length,
      cut,
      pageOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      scrollRows: [...bar.querySelectorAll('.practice-row')].filter((r) => r.scrollWidth > r.clientWidth + 1).length,
      text: bar.innerText,
      progress: progress ? progress.querySelector('strong').textContent.replace(/\\s+/g, '') : '',
      shownModes,
      moreModes,
      moreHidden: document.getElementById('practice-more-list').hidden,
      sourcesHidden: document.getElementById('practice-sources').hidden,
      activeMode: (bar.querySelector('[data-pmode].active') || {}).dataset?.pmode || null,
      activeGrade: (bar.querySelector('[data-grade].active') || {}).dataset?.grade || null,
      mode: window.__draft && window.__draft.mode,
    };
  })()`);
}

const ALL_MODES = ["choice", "pic-word", "pic-word-reverse", "listen-meaning", "spelling", "flashcard", "tiles", "match", "dictation", "grammar", "reading", "hanja-pick-word", "hanja-pick-root"];

test("practice header is short, uncut, and keeps every mode and grade", async (t) => {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => { chrome.browser.close(); chrome.chrome.kill("SIGKILL"); try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* profile cleanup is best effort */ } });

  for (const [name, w, h, mobile] of [["375px", 375, 667, true], ["desktop", 1280, 800, false]]) {
    await t.test(`${name}: at most three lines, no cut buttons, no sideways scroll, one question total`, async () => {
      await setViewport(chrome, w, h, mobile);
      for (const suffix of ["", "?mode=tiles", "?mode=match", "?mode=dictation"]) {
        await openPractice(chrome, origin, suffix);
        const v = await headerView(chrome);
        assert.ok(v.lines <= 3, `${name}${suffix}: ${v.lines} lines`);
        assert.deepEqual(v.cut, [], `${name}${suffix}`);
        assert.equal(v.pageOverflow, false, `${name}${suffix}`);
        assert.equal(v.scrollRows, 0, `${name}${suffix}`);
        assert.equal(v.text.includes("本档本题"), false);
        assert.match(v.progress, /^0\/\d+$/);
        const total = v.progress.split("/")[1];
        assert.equal(v.text.split(total).length - 1, 1, `${name}${suffix}: total shown once`);
      }
    });
  }

  await t.test("three mode chips plus 更多; the current mode is always one of them", async () => {
    await setViewport(chrome, 375, 667, true);
    await openPractice(chrome, origin);
    let v = await headerView(chrome);
    assert.deepEqual(v.shownModes, ["choice", "listen-meaning", "spelling"]);
    assert.equal(v.activeMode, "choice");
    assert.deepEqual([...v.shownModes, ...v.moreModes].sort(), [...ALL_MODES].sort());
    assert.equal(v.moreHidden, true);

    await chrome.evaluate(`document.getElementById('practice-more-toggle').click(); true`);
    v = await headerView(chrome);
    assert.equal(v.moreHidden, false);
    assert.equal(await chrome.evaluate(`!!document.querySelector('#practice-more-list #pmode-quiz') && !!document.querySelector('#practice-more-list #pmode-compose')`), true);

    await chrome.evaluate(`document.querySelector('#practice-more-list [data-pmode="match"]').click(); true`);
    v = await headerView(chrome);
    assert.equal(v.mode, "match");
    assert.equal(v.activeMode, "match");
    assert.equal(v.moreHidden, true, "picking from 更多 closes it");
    assert.equal(v.shownModes.length, 3);
    assert.equal(v.shownModes.includes("match"), true);
    assert.ok(v.lines <= 3);
    assert.deepEqual(v.cut, []);
  });

  await t.test("grade chips are short, keep full labels, and remember mode/grade choices", async () => {
    await setViewport(chrome, 375, 667, true);
    await openPractice(chrome, origin);
    const grades = await chrome.evaluate(`[...document.querySelectorAll('.practice-grades button')].map((b) => [b.textContent.trim(), b.getAttribute('aria-label')])`);
    assert.deepEqual(grades.map((g) => g[0]), ["初级", "中级", "高级", "阅读", "未分级", "?"]);
    assert.match(grades[0][1], /^词典初级 · 100$/);
    assert.match(grades[3][1], /^实用阅读 · \d+$/);
    assert.match(grades[4][1], /^未分级/);
    assert.equal(grades[5][1], "来源与分级说明");

    await chrome.evaluate(`document.querySelector('[data-pmode="spelling"]').click(); true`);
    await chrome.evaluate(`document.querySelector('[data-grade="intermediate"]').click(); true`);
    let v = await headerView(chrome);
    assert.equal(v.activeGrade, "intermediate");
    assert.equal(v.activeMode, "spelling", "grade change keeps the mode");
    await chrome.evaluate(`document.querySelector('[data-pmode="listen-meaning"]').click(); true`);
    v = await headerView(chrome);
    assert.equal(v.activeGrade, "intermediate", "mode change keeps the grade");
    assert.equal(v.activeMode, "listen-meaning");
  });

  await t.test("? opens and closes 来源与分级说明 without losing TOPIK or credits", async () => {
    await setViewport(chrome, 375, 667, true);
    await openPractice(chrome, origin);
    let v = await headerView(chrome);
    assert.equal(v.sourcesHidden, true);
    await chrome.evaluate(`document.getElementById('practice-sources-toggle').click(); true`);
    v = await headerView(chrome);
    assert.equal(v.sourcesHidden, false);
    const text = await chrome.evaluate(`document.getElementById('practice-sources').innerText`);
    assert.match(text, /TOPIK 1/);
    assert.match(text, /국립국어원|CC BY-SA/);
    assert.equal(await chrome.evaluate(`document.getElementById('practice-sources-toggle').getAttribute('aria-expanded')`), "true");
    await chrome.evaluate(`document.getElementById('practice-sources-toggle').click(); true`);
    v = await headerView(chrome);
    assert.equal(v.sourcesHidden, true);
  });

  await t.test("URL ?mode= still opens that mode and shows it as a chip", async () => {
    await setViewport(chrome, 375, 667, true);
    for (const mode of ["tiles", "match", "dictation", "grammar"]) {
      await openPractice(chrome, origin, `?mode=${mode}`);
      const v = await headerView(chrome);
      assert.equal(v.activeMode, mode, mode);
      assert.equal(v.shownModes.includes(mode), true, mode);
    }
  });
});
