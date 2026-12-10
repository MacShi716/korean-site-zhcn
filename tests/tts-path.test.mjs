/**
 * Korean TTS code path with a mocked speechSynthesis (real audio cannot be heard in CI).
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
  const dir = mkdtempSync(join(tmpdir(), "korean-tts-"));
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

/** Mock speechSynthesis + Worker before the page runs. voices: list of {name, lang}. */
function mockScript({ voices, engine }) {
  return `
    try {
      localStorage.clear();
      localStorage.setItem(${JSON.stringify(DRAFT_KEY)}, ${JSON.stringify(JSON.stringify({ uiLang: "zh", version: 1, koVoiceChoice: { engine, sid: 0 } }))});
    } catch (e) {}
    window.__tts = { calls: [], workers: 0 };
    const voices = ${JSON.stringify(voices)}.map((v) => Object.assign({ default: false, localService: true, voiceURI: v.name }, v));
    class FakeUtterance { constructor(text) { this.text = text; this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; } }
    const synth = {
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      getVoices() { return voices.slice(); },
      speak(u) { window.__tts.calls.push({ op: "speak", text: u.text, lang: u.lang, voice: u.voice ? u.voice.name : null, rate: u.rate }); },
      cancel() { window.__tts.calls.push({ op: "cancel" }); },
      pause() {}, resume() {},
      addEventListener() {}, removeEventListener() {},
    };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, get() { return synth; } });
    window.SpeechSynthesisUtterance = FakeUtterance;
    window.Worker = class { constructor() { window.__tts.workers += 1; } postMessage() {} terminate() {} };
  `;
}

async function boot(chrome, origin, source) {
  const { identifier } = await chrome.send("Page.addScriptToEvaluateOnNewDocument", { source }, chrome.sessionId);
  await chrome.open(`${origin}/?panel=browse`);
  await chrome.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }, chrome.sessionId);
  const ready = await chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      if (window.__koreanSite && document.querySelector('#panel-browse .gloss-speak[data-ko]')) return resolve(true);
      if (++n > 400) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
  assert.equal(ready, true, "browse cards with speak buttons rendered");
}

function clickSpeak(chrome) {
  return chrome.evaluate(`new Promise((resolve) => {
    const btn = document.querySelector('#panel-browse .gloss-speak[data-ko]');
    const ko = btn.getAttribute('data-ko');
    btn.click();
    setTimeout(() => {
      const toast = [...document.querySelectorAll('.toast, #toast, [role=status]')].map((el) => el.textContent).join(' ');
      resolve({ ko, calls: window.__tts.calls, workers: window.__tts.workers, disabled: btn.disabled, connected: btn.isConnected, label: btn.getAttribute('aria-label') || btn.textContent, toast });
    }, 300);
  })`);
}

test("Korean TTS path with a mocked speechSynthesis", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* best effort */ }
  });

  await t.test("device voice: cancels, then speaks ko-KR with the Korean voice at the slower rate; button stays usable", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [{ name: "Samantha", lang: "en-US" }, { name: "Yuna", lang: "ko-KR" }] }));
    const r = await clickSpeak(chrome);
    const ops = r.calls.map((c) => c.op);
    assert.ok(ops.includes("speak"), JSON.stringify(r.calls));
    assert.ok(ops.indexOf("cancel") < ops.lastIndexOf("speak"), "cancel runs before speak");
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.equal(speak.text, r.ko);
    assert.equal(speak.lang, "ko-KR");
    assert.equal(speak.voice, "Yuna");
    assert.equal(speak.rate, 0.72);
    assert.equal(r.disabled, false);
    assert.equal(r.connected, true);
    const again = await clickSpeak(chrome);
    assert.equal(again.calls.filter((c) => c.op === "speak").length, 2, "a second tap speaks again");
  });

  await t.test("voice list loaded but no Korean voice: nothing is spoken and a Chinese hint is shown", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [{ name: "Samantha", lang: "en-US" }] }));
    const r = await clickSpeak(chrome);
    assert.equal(r.calls.filter((c) => c.op === "speak").length, 0);
    assert.match(r.toast, /韩语\(ko-KR\)语音/);
  });

  await t.test("empty voice list (iOS/Android before first use): still speaks with lang ko-KR and lets the system pick", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [] }));
    const r = await clickSpeak(chrome);
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.ok(speak, JSON.stringify(r.calls));
    assert.equal(speak.lang, "ko-KR");
    assert.equal(speak.voice, null);
  });

  await t.test("default open-source voice not loaded yet: starts loading it in the background and speaks with the device voice now", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "supertonic", voices: [{ name: "Yuna", lang: "ko-KR" }] }));
    const r = await clickSpeak(chrome);
    assert.equal(r.workers, 1, "model worker started once");
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.ok(speak, JSON.stringify(r.calls));
    assert.equal(speak.voice, "Yuna");
  });
});
