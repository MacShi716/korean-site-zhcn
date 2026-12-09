/**
 * Review panel: due count, empty state, inline card when an item is due today.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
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
  const dir = mkdtempSync(join(tmpdir(), "mistake-review-panel-"));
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

test("review panel empty state and due queue UI", async (t) => {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
  });

  await chrome.open(`${origin}/index.html?panel=review`);
  await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (window.__koreanSite && window.__mistakeReview) return resolve(true);
      if (++n > 300) return resolve(false);
      requestAnimationFrame(wait);
    })();
  })`);

  // Poll: the panel may still show its loading card for a moment under load (was flaky in full runs).
  const emptyText = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function check() {
      const el = document.getElementById('panel-review');
      const ok = !!el && !el.hidden && !!document.querySelector('#panel-review-hub.active')
        && (el.textContent.includes('今天没有到期') || el.textContent.includes('Nothing due today'));
      if (ok || ++n > 200) return resolve(ok);
      setTimeout(check, 25);
    })();
  })`);
  assert.equal(emptyText, true);

  const store = emptyStore();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  recordMistakeInStore(store, {
    panel: "practice",
    itemId: "choice:test-1",
    prompt: { kind: "choice", id: "nonexistent" },
    answer: "x",
  }, now);
  store.items[Object.keys(store.items)[0]].due = today;
  const payload = JSON.stringify({ v: 1, items: store.items });
  await chrome.evaluate(`
    localStorage.setItem(${JSON.stringify(REVIEW_STORAGE_KEY)}, ${JSON.stringify(payload)});
    window.__koreanSite.showPanel('review');
    true
  `);

  const dueHead = await chrome.evaluate(`
    document.getElementById('panel-review').textContent.includes('今日待复习') ||
    document.getElementById('panel-review').textContent.includes('due today')
  `);
  assert.equal(dueHead, true);

  const badge = await chrome.evaluate(`
    !!document.querySelector('.nav-due-badge')
  `);
  assert.equal(badge, true);

  await chrome.evaluate(`document.getElementById('review-start').click(); true`);
  const started = await chrome.evaluate(`!!document.getElementById('review-question-mount')`);
  assert.equal(started, true);
});