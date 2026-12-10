/**
 * dict/index.json (~1.2 MB gzipped) is loaded only when a panel needs it, not on every visit.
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

const requested = [];
function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    requested.push(url.pathname);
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
  const dir = mkdtempSync(join(tmpdir(), "korean-lazy-dict-"));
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
const DICT_ID = "k65200-s3"; // 가깝다, only in dict/index.json, not a built-in item

function seed(draft) {
  return `try { localStorage.clear(); ${draft ? `localStorage.setItem(${JSON.stringify(DRAFT_KEY)}, ${JSON.stringify(JSON.stringify(draft))});` : ""} } catch (e) {}`;
}

async function boot(chrome, origin, path, source) {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source }, chrome.sessionId);
  await chrome.open(`${origin}${path}`);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
  const ready = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (window.__koreanSite && document.querySelector('#main-nav button')) return resolve(true);
      if (++n > 400) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
  assert.equal(ready, true, "site booted");
}

const dictHits = () => requested.filter((p) => p.endsWith("/dict/index.json")).length;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("dict index loads only when a panel needs it", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* best effort */ }
  });

  await t.test("home page does not download dict/index.json", async () => {
    requested.length = 0;
    await boot(chrome, site.origin, "/", seed(null));
    await sleep(2500);
    assert.ok(requested.some((p) => p.endsWith("/dict/core-overrides.json")), "small core overrides still load");
    assert.equal(dictHits(), 0);
  });

  await t.test("opening the dictionary browse panel loads it once and shows results", async () => {
    const clicked = await chrome.evaluate(`(() => { const b = document.querySelector('#main-nav button[data-panel="browse"]'); if (!b) return false; b.click(); return true; })()`);
    assert.equal(clicked, true, "browse nav exists");
    const text = await chrome.evaluate(`new Promise((resolve) => {
      let n = 0;
      (function read() {
        const box = document.getElementById('dict-results');
        const s = box ? box.innerText : '';
        if (/\\d{4,}/.test(s) || ++n > 400) return resolve(s);
        setTimeout(read, 25);
      })();
    })`);
    assert.match(text, /\d{4,}/, "dictionary count is shown");
    assert.equal(dictHits(), 1);
  });

  await t.test("saved compose sentences with dictionary words still show the Korean word", async () => {
    requested.length = 0;
    const draft = { uiLang: "zh", version: 1, composedSentences: [{ text: "집이 가까워요.", wordIds: [DICT_ID], at: "2026-12-10" }] };
    await boot(chrome, site.origin, "/?panel=practice", seed(draft));
    const opened = await chrome.evaluate(`new Promise((resolve) => {
      let n = 0;
      (function go() {
        const b = document.getElementById('pmode-compose');
        if (b) { b.click(); return resolve(true); }
        if (++n > 200) return resolve(false);
        setTimeout(go, 25);
      })();
    })`);
    assert.equal(opened, true, "free-write entry exists");
    const text = await chrome.evaluate(`new Promise((resolve) => {
      let n = 0;
      (function read() {
        const el = document.getElementById('compose-mount');
        const s = el ? el.innerText : '';
        if (s.indexOf('가깝다') >= 0 || ++n > 400) return resolve(s);
        setTimeout(read, 25);
      })();
    })`);
    assert.ok(text.includes("가깝다"), "dictionary word is resolved: " + text.replace(/\s+/g," ").slice(text.replace(/\s+/g," ").indexOf("집이")-200).slice(0,600));
    assert.ok(!text.includes(DICT_ID), "raw id is not shown");
    assert.equal(dictHits(), 1);
  });

  await t.test("free-write search finds dictionary words after the index loads on demand", async () => {
    requested.length = 0;
    await boot(chrome, site.origin, "/?panel=practice", seed({ uiLang: "zh", version: 1 }));
    await sleep(800);
    assert.equal(dictHits(), 0, "nothing loaded before searching");
    const text = await chrome.evaluate(`new Promise((resolve) => {
      let n = 0, typed = false;
      (function go() {
        if (!typed) {
          const b = document.getElementById('pmode-compose');
          if (b && !document.getElementById('compose-search')) b.click();
          const input = document.getElementById('compose-search');
          if (input) { input.value = '가깝'; input.dispatchEvent(new Event('input')); typed = true; }
        }
        const list = document.getElementById('compose-word-list');
        const s = list ? list.innerText : '';
        if ((typed && s.indexOf('가깝다') >= 0) || ++n > 400) return resolve(s);
        setTimeout(go, 25);
      })();
    })`);
    assert.ok(text.includes("가깝다"), "dictionary hit is listed");
    assert.equal(dictHits(), 1);
  });
});
