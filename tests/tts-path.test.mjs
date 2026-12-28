/**
 * Korean TTS code path with mocked speechSynthesis + real static neural MP3 manifest.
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
  ".mp3": "audio/mpeg",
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

/** Mock speechSynthesis + Worker (+ optional Audio mock) before the page runs. */
function mockScript({ voices, engine, koVoiceDefaultV, mockAudio = false }) {
  const saved = { uiLang: "zh", version: 1, koVoiceChoice: { engine, sid: 0 } };
  if (koVoiceDefaultV != null) saved.koVoiceDefaultV = koVoiceDefaultV;
  return `
    try {
      localStorage.clear();
      localStorage.setItem(${JSON.stringify(DRAFT_KEY)}, ${JSON.stringify(JSON.stringify(saved))});
    } catch (e) {}
    window.__tts = { calls: [], workers: 0, audioPlays: [] };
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
    ${mockAudio ? `
    window.Audio = class FakeAudio {
      constructor(src) { this.src = src || ""; this.preload = ""; this._ev = {}; }
      addEventListener(ev, fn) { this._ev[ev] = fn; }
      play() { window.__tts.audioPlays.push(this.src); return Promise.resolve(); }
      pause() {}
      removeAttribute() {}
      load() {}
    };
    ` : ""}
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

function speakPhrase(chrome, phrase) {
  return chrome.evaluate(`new Promise((resolve) => {
    window.__koreanSite.speakKo(${JSON.stringify(phrase)});
    setTimeout(() => {
      const toast = [...document.querySelectorAll('.toast, #toast, [role=status]')].map((el) => el.textContent).join(' ');
      resolve({ calls: window.__tts.calls, workers: window.__tts.workers, audioPlays: window.__tts.audioPlays, toast });
    }, 200);
  })`);
}

function clickSpeak(chrome) {
  return chrome.evaluate(`new Promise((resolve) => {
    const btn = document.querySelector('#panel-browse .gloss-speak[data-ko]');
    const ko = btn.getAttribute('data-ko');
    btn.click();
    setTimeout(() => {
      const toast = [...document.querySelectorAll('.toast, #toast, [role=status]')].map((el) => el.textContent).join(' ');
      resolve({ ko, calls: window.__tts.calls, workers: window.__tts.workers, audioPlays: window.__tts.audioPlays, disabled: btn.disabled, connected: btn.isConnected, label: btn.getAttribute('aria-label') || btn.textContent, toast });
    }, 250);
  })`);
}

test("Korean TTS path: static neural MP3, voice ranking, low latency, and fallbacks", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => {
    chrome.browser.close();
    chrome.chrome.kill("SIGKILL");
    site.server.close();
    try { rmSync(chrome.dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* best effort */ }
  });

  await t.test("static neural audio manifest loads, plays core browse word via MP3 with caching, 0 workers and 0 /api/tts calls", async () => {
    requested.length = 0;
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [{ name: "Yuna", lang: "ko-KR" }], mockAudio: true }));
    const manifestCount = await chrome.evaluate("window.__koreanSite.ensureKoAudioManifest().then((m) => Object.keys(m).length)");
    assert.ok(manifestCount >= 2000, `expected >=2000 static audio clips, got ${manifestCount}`);
    const r = await clickSpeak(chrome);
    assert.equal(r.workers, 0, "default fast mode does not spawn 152MB Supertonic worker");
    assert.ok(r.audioPlays.length >= 1, `expected static MP3 play, got ${JSON.stringify(r)}`);
    assert.match(r.audioPlays[0], /audio\/ko\/[a-f0-9]+\.mp3$/);
    assert.equal(r.disabled, false);
    assert.equal(r.connected, true);
    // Wait briefly for background prefetch to populate blob cache, then verify second tap uses blob: URL
    await new Promise((res) => setTimeout(res, 200));
    const again = await clickSpeak(chrome);
    assert.ok(again.audioPlays.length >= 2, "a second tap plays again");
    assert.match(again.audioPlays[1], /^blob:/, "second tap plays instantaneously from in-memory Blob cache");
    assert.equal(requested.filter((p) => p.includes("/api/tts")).length, 0, "zero /api/tts requests on static host");
  });

  await t.test("static host detection and Korean voice ranking pick natural/enhanced voices over compact defaults", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [] }));
    const check = await chrome.evaluate(`(() => {
      const k = window.__koreanSite;
      const hostChecks = {
        gh: k.isStaticTtsHost("macshi716.github.io"),
        local: k.isStaticTtsHost("127.0.0.1"),
        vercel: k.isStaticTtsHost("korean-site-zhcn.vercel.app"),
      };
      const best1 = k.pickBestKoVoice([
        { name: "Samantha", lang: "en-US", localService: true },
        { name: "Yuna (Compact)", lang: "ko-KR", localService: true },
        { name: "Google 한국의", lang: "ko-KR", localService: false },
        { name: "Microsoft SunHi Online (Natural) - Korean (Korea)", lang: "ko-KR", localService: false },
      ]);
      const best2 = k.pickBestKoVoice([
        { name: "Yuna (Compact)", lang: "ko-KR", localService: true },
        { name: "Yuna (Enhanced)", lang: "ko-KR", localService: true },
      ]);
      return { hostChecks, best1: best1 && best1.name, best2: best2 && best2.name };
    })()`);
    assert.equal(check.hostChecks.gh, true);
    assert.equal(check.hostChecks.local, true);
    assert.equal(check.hostChecks.vercel, false);
    assert.equal(check.best1, "Microsoft SunHi Online (Natural) - Korean (Korea)");
    assert.equal(check.best2, "Yuna (Enhanced)");
  });

  await t.test("v2 supertonic default migrates to fast device+static mode automatically", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "supertonic", koVoiceDefaultV: 2, voices: [{ name: "Yuna", lang: "ko-KR" }] }));
    const choice = await chrome.evaluate("window.__koreanSite.getKoVoiceChoice()");
    assert.equal(choice.engine, "device");
  });

  await t.test("device fallback for non-manifest phrase: cancels, speaks ko-KR with best ranked voice at natural 0.94 rate", async () => {
    await boot(chrome, site.origin, mockScript({
      engine: "device",
      voices: [
        { name: "Samantha", lang: "en-US" },
        { name: "Yuna (Compact)", lang: "ko-KR" },
        { name: "Yuna (Enhanced)", lang: "ko-KR" },
      ],
    }));
    const phrase = "테스트용 희귀 한국어 문장입니다";
    const r = await speakPhrase(chrome, phrase);
    const ops = r.calls.map((c) => c.op);
    assert.ok(ops.includes("speak"), JSON.stringify(r.calls));
    assert.ok(ops.indexOf("cancel") < ops.lastIndexOf("speak"), "cancel runs before speak");
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.equal(speak.text, phrase);
    assert.equal(speak.lang, "ko-KR");
    assert.equal(speak.voice, "Yuna (Enhanced)");
    assert.equal(speak.rate, 0.94);
    assert.equal(r.workers, 0);
  });

  await t.test("voice list loaded but no Korean voice: non-manifest phrase is not spoken and Chinese hint is shown", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [{ name: "Samantha", lang: "en-US" }] }));
    const r = await speakPhrase(chrome, "테스트용 희귀 한국어 문장입니다");
    assert.equal(r.calls.filter((c) => c.op === "speak").length, 0);
    assert.match(r.toast, /韩语\(ko-KR\)语音/);
  });

  await t.test("empty voice list (iOS/Android before first use): non-manifest phrase still speaks with lang ko-KR", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "device", voices: [] }));
    const r = await speakPhrase(chrome, "테스트용 희귀 한국어 문장입니다");
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.ok(speak, JSON.stringify(r.calls));
    assert.equal(speak.lang, "ko-KR");
    assert.equal(speak.voice, null);
  });

  await t.test("explicit supertonic choice not loaded yet: starts worker in background and speaks device voice immediately", async () => {
    await boot(chrome, site.origin, mockScript({ engine: "supertonic", koVoiceDefaultV: 3, voices: [{ name: "Yuna", lang: "ko-KR" }] }));
    const r = await speakPhrase(chrome, "테스트용 희귀 한국어 문장입니다");
    assert.equal(r.workers, 1, "model worker started once");
    const speak = r.calls.filter((c) => c.op === "speak").at(-1);
    assert.ok(speak, JSON.stringify(r.calls));
    assert.equal(speak.voice, "Yuna");
  });
});
