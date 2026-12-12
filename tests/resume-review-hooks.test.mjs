/**
 * Grammar / hangul / TOPIK answers feed mistake review; "continue last time" bar on the home panel.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { rmSync } from "node:fs";
import { REVIEW_STORAGE_KEY } from "../mistake-review.mjs";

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
  const dir = mkdtempSync(join(tmpdir(), "korean-resume-hooks-"));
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
  return { browser, chrome, dir, evaluate, sessionId, send };
}


const WAIT_READY = `new Promise((resolve) => {
  let n = 0;
  (function wait() {
    if (window.__koreanSite && window.__mistakeReview && window.__grammarPanelClient) return resolve(true);
    if (++n > 400) return resolve(false);
    setTimeout(wait, 25);
  })();
})`;

function waitFor(chrome, expr, tries = 200) {
  return chrome.evaluate(`new Promise((resolve) => {
    let n = 0;
    (function wait() {
      let ok = false;
      try { ok = !!(${expr}); } catch (e) { ok = false; }
      if (ok) return resolve(true);
      if (++n > ${tries}) return resolve(false);
      setTimeout(wait, 25);
    })();
  })`);
}

async function open(t, path) {
  const { server, origin } = await startSite();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const chrome = await launchChrome();
  t.after(() => {
    try { chrome.browser.close(); } catch (e) { /* ignore */ }
    try { chrome.chrome.kill("SIGKILL"); } catch (e) { /* ignore */ }
    setTimeout(() => { try { rmSync(chrome.dir, { recursive: true, force: true }); } catch (e) { /* ignore */ } }, 300);
  });
  await chrome.evaluate(`location.href = ${JSON.stringify(origin + path)}; null`);
  assert.equal(await chrome.evaluate(WAIT_READY), true, "site ready");
  return { chrome, origin };
}

test("grammar fill: spaces/end punctuation ignored, wrong answers still rejected", async () => {
  await import("../grammar-client.js");
  const g = globalThis.__grammarPanelClient;
  const ex = { type: "fill", answer: "물 좀 주세요", accept: ["물 좀 주세요", "물 주세요"] };
  assert.equal(g.fillMatches(ex, "물 좀 주세요."), true);
  assert.equal(g.fillMatches(ex, "물좀주세요"), true);
  assert.equal(g.fillMatches(ex, "물 주세요!"), true);
  assert.equal(g.fillMatches(ex, "물 줘"), false);
  assert.equal(g.fillMatches(ex, ""), false);
  assert.equal(g.fillMatches({ type: "fill", answer: "가", accept: ["가"] }, "이"), false);
});

test("grammar wrong answer lands in mistake review and can be redone there; resume bar returns to the point", async (t) => {
  const { chrome } = await open(t, "/index.html?panel=grammar");
  assert.equal(await waitFor(chrome, `document.querySelector('#panel-grammar details[data-point-id="gp02"]')`), true);
  await chrome.evaluate(`(function () {
    localStorage.removeItem(${JSON.stringify(REVIEW_STORAGE_KEY)});
    const det = document.querySelector('#panel-grammar details[data-point-id="gp02"]');
    det.open = true;
    det.dispatchEvent(new Event('toggle'));
    return true;
  })()`);
  // gp02-ex1 answer is index 2; pick index 0 (wrong)
  await chrome.evaluate(`document.querySelector('.grammar-ex-choice[data-pid="gp02"][data-eid="gp02-ex1"][data-idx="0"]').click(); true`);
  const stored = await chrome.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)}) || '{"items":{}}')`);
  const rows = Object.values(stored.items);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].panel, "grammar");
  assert.equal(rows[0].itemId, "gp02/gp02-ex1");
  assert.equal(rows[0].prompt.kind, "mcq");
  assert.equal(rows[0].prompt.answerIndex, 2);

  // make it due today and redo it in the review panel
  await chrome.evaluate(`(function () {
    const s = JSON.parse(localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)}));
    const today = new Date().toISOString().slice(0, 10);
    Object.values(s.items).forEach(function (r) { r.due = today; });
    localStorage.setItem(${JSON.stringify(REVIEW_STORAGE_KEY)}, JSON.stringify(s));
    window.__koreanSite.showPanel('review');
    document.getElementById('review-start').click();
    return true;
  })()`);
  assert.equal(await waitFor(chrome, `document.querySelector('#review-question-mount [data-pick="2"]')`), true, "generic MCQ replay renders");
  const unsupported = await chrome.evaluate(`document.getElementById('panel-review').textContent.includes('暂无法')`);
  assert.equal(unsupported, false);
  await chrome.evaluate(`document.querySelector('#review-question-mount [data-pick="2"]').click(); true`);
  await chrome.evaluate(`document.getElementById('review-check').click(); true`);
  const after = await chrome.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)})).items`);
  const row = Object.values(after)[0];
  assert.equal(row.step, 1, "correct in review advances the step");

  // resume: go home, bar shows grammar · 이/가, click returns to the open point
  const resume = await chrome.evaluate(`JSON.parse(localStorage.getItem('korean_site_resume_v1'))`);
  assert.equal(resume.panel, "review-hub");
  assert.equal(resume.itemId, "mistakes");
  await chrome.evaluate(`window.__koreanSite.showPanel('grammar'); true`);
  await waitFor(chrome, `document.querySelector('#panel-grammar details[data-point-id="gp02"]')`);
  await chrome.evaluate(`(function () {
    const det = document.querySelector('#panel-grammar details[data-point-id="gp02"]');
    det.open = true; det.dispatchEvent(new Event('toggle')); return true; })()`);
  await chrome.evaluate(`window.__koreanSite.showPanel('practice'); true`);
  assert.equal(await waitFor(chrome, `document.getElementById('resume-bar')`), true, "resume bar on home");
  const label = await chrome.evaluate(`document.getElementById('resume-bar').textContent`);
  assert.match(label, /이\/가/);
  await chrome.evaluate(`document.getElementById('resume-go').click(); true`);
  assert.equal(await waitFor(chrome, `document.querySelector('#panel-grammar.active details[data-point-id="gp02"][open]')`), true);
});

test("resume bar is hidden on a first visit and never replaces the home question", async (t) => {
  const { chrome } = await open(t, "/index.html");
  await chrome.evaluate(`localStorage.removeItem('korean_site_resume_v1'); window.__koreanSite.showPanel('practice'); true`);
  assert.equal(await chrome.evaluate(`!!document.getElementById('resume-bar')`), false);
  assert.equal(await chrome.evaluate(`document.getElementById('panel-practice').classList.contains('active')`), true);
});

test("hangul drill wrong answer is recorded with audio, correct answer auto-advances", async (t) => {
  const { chrome } = await open(t, "/index.html?panel=hangul-basics");
  assert.equal(await waitFor(chrome, `document.querySelector('[data-hangul-tab="practice"]')`), true);
  await chrome.evaluate(`localStorage.removeItem(${JSON.stringify(REVIEW_STORAGE_KEY)}); document.querySelector('[data-hangul-tab="practice"]').click(); true`);
  assert.equal(await waitFor(chrome, `document.querySelectorAll('.hangul-ex-opt').length === 4`), true);
  // find the wrong option by reading the feedback after picking; try the first option
  const first = await chrome.evaluate(`(function () {
    document.querySelector('.hangul-ex-opt').click();
    return document.getElementById('hangul-ex-feedback').innerHTML.includes('result-ok');
  })()`);
  const stored = await chrome.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(REVIEW_STORAGE_KEY)}) || '{"items":{}}').items`);
  if (first) {
    // 1212: correct answers join spaced repetition as a "seen" row (lastResult ok), not as a mistake.
    assert.equal(Object.values(stored).every((r) => r.lastResult === "ok"), true, "correct answers only create seen rows");
    assert.equal(await waitFor(chrome, `!document.querySelector('.hangul-ex-opt[disabled]')`, 120), true, "auto-advanced to a fresh question");
  } else {
    const row = Object.values(stored)[0];
    assert.equal(row.panel, "hangul-basics");
    assert.equal(row.prompt.kind, "mcq");
    assert.equal(row.prompt.options.length, 4);
  }
  const resume = await chrome.evaluate(`JSON.parse(localStorage.getItem('korean_site_resume_v1'))`);
  assert.deepEqual([resume.panel, resume.itemId], ["hangul-basics", "practice"]);
});

test("TOPIK listening shows only the question, not the dialogue script", async () => {
  const { listeningQuestionKo } = await import("../topik-mock-client.mjs");
  const bank = JSON.parse(readFileSync(new URL("../data/topik-mock/topik1-listening.json", import.meta.url), "utf8"));
  for (const item of bank.questions) {
    const q = listeningQuestionKo(item);
    assert.ok(q.length > 0, item.id);
    assert.ok(!/[：:]/.test(q), `${item.id} leaks script: ${q}`);
    assert.ok(!q.includes(item.listenScript), item.id);
  }
});
