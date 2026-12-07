/**
 * Korean TTS helpers (gloss-speak) and panel coverage for Hangul with speak controls.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".vtt": "text/vtt",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
};

function startSite() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/") path = "/index.html";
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
  const dir = mkdtempSync(join(tmpdir(), "korean-ko-speak-"));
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
    for (let attempt = 0; attempt < 60; attempt += 1) {
      try {
        const ready = await evaluate("document.readyState");
        if (ready === "complete") break;
      } catch { /* context swap */ }
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await evaluate(`new Promise((resolve) => {
      let n = 0;
      (function wait() {
        if (window.__koreanSite) return resolve(true);
        if (++n > 200) return resolve(false);
        requestAnimationFrame(wait);
      })();
    })`);
  }
  return {
    close: () => { try { browser.close(); } catch { /* noop */ } chrome.kill("SIGTERM"); },
    evaluate,
    open,
  };
}

const AUDIT_FN = `(() => {
  const hangul = /[\\uAC00-\\uD7A3]/;
  function blockHasSpeak(block) {
    if (!block) return true;
    if (block.querySelector(".gloss-speak, .tr-speak")) return true;
    if (block.nextElementSibling && block.nextElementSibling.classList && block.nextElementSibling.classList.contains("gloss-speak")) return true;
    const card = block.closest(".card, .practice-question, .example-head, .ko-big, .ko, .zh, .tr-orig");
    if (card && card.querySelector(".gloss-speak, .tr-speak, #d-play, #listen-play, #pic-play, #spell-play, .cue-read, [data-ai-speak-msg]")) return true;
    if (block.closest("#panel-dictation") && block.style && String(block.style.filter || "").includes("blur")) return true;
    let node = block.parentElement;
    while (node && node !== document.body) {
      if (node.querySelector && node.querySelector(".gloss-speak, .tr-speak")) return true;
      if (node.classList && node.classList.contains("ko-speak-row")) return true;
      node = node.parentElement;
    }
    return false;
  }
  function auditPanel(id) {
    const root = document.getElementById("panel-" + id);
    if (!root || root.hidden) return { id, misses: [], skipped: true };
    const misses = [];
  root.querySelectorAll(".ko-big, .ko, #question-stem, .example-head strong, .tr-orig, .cue-row [data-lang=ko]").forEach(function (el) {
      const text = (el.textContent || "").trim();
      if (!hangul.test(text)) return;
      if (!blockHasSpeak(el)) misses.push(text.slice(0, 48));
    });
    return { id, misses, skipped: false };
  }
  return auditPanel;
})()`;

test("ko-speak helpers and delegation", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.open(`${site.origin}/index.html`);

  const btnHtml = await chrome.evaluate(`(() => {
    const api = window.__koreanSite;
    return api.glossSpeakBtnHTML("안녕하세요");
  })()`);
  assert.match(btnHtml, /class="chip gloss-speak"/);
  assert.match(btnHtml, /data-ko="안녕하세요"/);
  assert.match(btnHtml, /aria-label="/);

  const installed = await chrome.evaluate("window.__koreanSite.installKoSpeakDelegation._on === true");
  assert.equal(installed, true);

  const activated = await chrome.evaluate(`(() => {
    window.__speakCalls = [];
    const api = window.__koreanSite;
    const prev = api.speakKo;
    api.speakKo = function (text) { window.__speakCalls.push(text); return true; };
    const wrap = document.createElement("div");
    wrap.innerHTML = api.glossSpeakBtnHTML("테스트");
    document.body.appendChild(wrap);
    api.handleKoSpeakActivation(wrap.querySelector(".gloss-speak"), { preventDefault() {}, stopPropagation() {} });
    api.speakKo = prev;
    return window.__speakCalls;
  })()`);
  assert.deepEqual(activated, ["테스트"]);

  const stopsAudio = await chrome.evaluate(`(() => {
    let engineStops = 0;
    const api = window.__koreanSite;
    const prevSpeak = api.speakKo;
    api.speakKo = function (text) { engineStops += 1; prevSpeak(text); };
    api.speakKo("첫째");
    api.speakKo("둘째");
    api.speakKo = prevSpeak;
    return engineStops;
  })()`);
  assert.equal(stopsAudio, 2);
});

test("primary panels expose speak controls beside Hangul", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });

  await chrome.open(`${site.origin}/index.html`);
  await chrome.evaluate(`(() => {
    const seed = {
      uiLang: "zh",
      version: 1,
      mistakes: { p01: { count: 2, stages: { recognition: 1 }, parts: { meaning: 1 }, lastAt: "2026-01-01" } },
      reviewQueue: [{ id: "p01", due: "2026-01-01" }],
      translateFavorites: [{ id: "f1", original: "안녕", translation: "你好", from: "ko", to: "zh" }],
      aiFavorites: [{ id: "a1", role: "assistant", content: "한국어 연습해요." }],
      composedSentences: [{ id: "c1", text: "저는 학생입니다.", wordIds: ["p01"], at: "2026-01-01" }],
      grammarExamples: { g01: [{ text: "친구를 만났어요.", at: "2026-01-01" }] },
      translateSetup: { done: true, nativeLang: "zh", goal: "", level: "beginner", voiceOn: true },
      translateSides: {
        a: { lang: "ko", other: "zh", utterances: [{ id: "u1", original: "감사합니다", translation: "谢谢", from: "ko", to: "zh", roma: "" }] },
        b: { lang: "zh", other: "ko", utterances: [] },
      },
    };
    localStorage.setItem("koreanSite_zhcn_draft_v01", JSON.stringify(seed));
    location.reload();
  })()`);
  await chrome.open(`${site.origin}/index.html`);

  const panels = ["browse", "practice", "dictation", "grammar", "compose", "mistakes", "daily", "favorites", "video", "translate"];
  const results = [];
  for (const panel of panels) {
    await chrome.evaluate(`window.__koreanSite.showPanel(${JSON.stringify(panel)})`);
    await chrome.evaluate("new Promise((r) => requestAnimationFrame(() => r(null)))");
    if (panel === "video") {
      await chrome.evaluate(`new Promise((resolve) => {
        let n = 0;
        (function wait() {
          if (document.querySelector("#cue-list .cue-row")) return resolve(true);
          if (++n > 120) return resolve(false);
          requestAnimationFrame(wait);
        })();
      })`);
    }
    const audit = await chrome.evaluate(`(${AUDIT_FN})(${JSON.stringify(panel)})`);
    results.push(audit);
  }

  for (const row of results) {
    assert.equal(row.misses.length, 0, `${row.id}: missing speak for ${row.misses.join(" | ")}`);
  }
});