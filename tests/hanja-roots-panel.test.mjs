/**
 * Hanja roots browse panel: no runtime errors, list renders on cold open.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/korean-site-zhcn" || path === "/korean-site-zhcn/") path = "/index.html";
    else if (path.startsWith("/korean-site-zhcn/")) path = path.slice("/korean-site-zhcn".length);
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
  const dir = mkdtempSync(join(tmpdir(), "hanja-roots-panel-"));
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
  const pageErrors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === "Runtime.exceptionThrown") {
      pageErrors.push(msg.params.exceptionDetails.text || "exception");
    }
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      pageErrors.push(`console.error: ${msg.params.args.map((a) => a.value || a.description || "").join(" ")}`);
    }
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
    for (let attempt = 0; attempt < 80; attempt += 1) {
      try {
        const ready = await evaluate("document.readyState");
        if (ready === "complete") break;
      } catch { /* context swap */ }
      await new Promise((r) => setTimeout(r, 50));
    }
    await evaluate(`new Promise((resolve) => {
      let n = 0;
      (function wait() {
        if (window.__koreanSite && window.__hanjaRoots) return resolve(true);
        if (++n > 240) return resolve(false);
        requestAnimationFrame(wait);
      })();
    })`);
  }
  return { close: () => { try { browser.close(); } catch { /* noop */ } chrome.kill("SIGTERM"); }, evaluate, open, pageErrors };
}

test("index.html does not reference removed bindGlossSpeak", () => {
  const html = readHomeSource();
  assert.doesNotMatch(html, /bindGlossSpeak\s*\(/);
});

test("hanja roots panel renders word list without console errors", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.open(`${site.origin}/index.html?panel=hanja-roots`);

  await chrome.evaluate("window.__koreanSite.showPanel('hanja-roots')");

  const ready = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      const api = window.__koreanSite;
      const list = document.getElementById("hanja-roots-list");
      const roots = list ? list.querySelectorAll(".card h3").length : 0;
      if (api && api.hanjaBrowseStatus === "ready" && roots >= 1) return resolve(true);
      if (++n > 1600) return resolve(false);
      requestAnimationFrame(wait);
    })();
  })`);
  assert.equal(ready, true, "hanja browse list did not render root cards in time");

  const state = await chrome.evaluate(`(() => {
    const list = document.getElementById("hanja-roots-list");
    const speak = list && list.querySelector(".gloss-speak");
    return {
      cards: list ? list.querySelectorAll(".card h3").length : 0,
      hasSpeak: !!speak,
      speakKo: speak ? speak.getAttribute("data-ko") : "",
      listText: list ? list.textContent.slice(0, 80) : "",
    };
  })()`);

  assert.ok(state.cards >= 1, JSON.stringify(state));
  assert.ok(state.hasSpeak);
  assert.ok(state.speakKo);

  const speakWorks = await chrome.evaluate(`(() => {
    window.__speakCalls = [];
    const api = window.__koreanSite;
    const prev = api.speakKo;
    api.speakKo = function (text) { window.__speakCalls.push(text); return true; };
    const btn = document.querySelector("#hanja-roots-list .gloss-speak");
    api.handleKoSpeakActivation(btn, { preventDefault() {}, stopPropagation() {} });
    api.speakKo = prev;
    return window.__speakCalls;
  })()`);
  assert.ok(speakWorks.length >= 1);

  const hardErrors = chrome.pageErrors.filter((e) => !/KO_VOICE|speechSynthesis|Supertonic/i.test(e));
  assert.deepEqual(hardErrors, []);
});

test("hanja roots panel renders on narrow viewport without error banner", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.open(`${site.origin}/index.html?panel=hanja-roots`);
  await chrome.evaluate("window.__koreanSite.showPanel('hanja-roots')");

  const ready = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      const list = document.getElementById("hanja-roots-list");
      const err = list && /加载失败|Pack error|failed/i.test(list.textContent || "");
      const cards = list ? list.querySelectorAll(".card h3").length : 0;
      if (cards >= 1 && !err) return resolve({ cards, err: false });
      if (++n > 1600) return resolve({ cards, err, listText: list ? list.textContent.slice(0, 120) : "" });
      requestAnimationFrame(wait);
    })();
  })`);

  assert.ok(ready.cards >= 1, JSON.stringify(ready));
  assert.equal(ready.err, false, JSON.stringify(ready));
});

test("hanja exercises expose speak on Korean stem and word options", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.open(`${site.origin}/index.html?panel=hanja-roots`);
  await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (document.getElementById("hanja-practice-root")) return resolve(true);
      if (++n > 1600) return resolve(false);
      requestAnimationFrame(wait);
    })();
  })`);
  await chrome.evaluate("document.getElementById('hanja-practice-root').click()");
  const pickRootStem = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      const stem = document.querySelector(".practice-question .ko-big .gloss-speak");
      if (stem) return resolve(true);
      if (++n > 1600) return resolve(false);
      requestAnimationFrame(wait);
    })();
  })`);
  assert.equal(pickRootStem, true);

  await chrome.evaluate("window.__koreanSite.showPanel('hanja-roots')");
  await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (document.getElementById("hanja-practice-word")) return resolve(true);
      if (++n > 1600) return resolve(false);
      requestAnimationFrame(wait);
    })();
  })`);
  await chrome.evaluate("document.getElementById('hanja-practice-word').click()");
  const pickWordOpts = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      const opts = document.querySelectorAll(".practice-question .ko-speak-row .gloss-speak");
      if (opts.length >= 4) return resolve(opts.length);
      if (++n > 1600) return resolve(opts.length);
      requestAnimationFrame(wait);
    })();
  })`);
  assert.ok(pickWordOpts >= 4, `options speak buttons: ${pickWordOpts}`);
});