/**
 * Grammar short-lesson panel: data shape, examples, render without console errors.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";

const ROOT = new URL("..", import.meta.url);
const MANIFEST = JSON.parse(readFileSync(new URL("../data/grammar/manifest.json", import.meta.url), "utf8"));
const PACK = JSON.parse(readFileSync(new URL("../data/grammar/grammar-points.json", import.meta.url), "utf8"));

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".vtt": "text/vtt",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".mjs": "text/javascript",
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
  const dir = mkdtempSync(join(tmpdir(), "grammar-panel-"));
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
    const timer = setTimeout(() => reject(new Error("chrome timeout")), 15000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timer); resolve(match[1]); }
    };
    chrome.stderr.on("data", onData);
    chrome.on("exit", () => reject(new Error("chrome exited")));
  });
  const version = await (await fetch(wsUrl.replace(/^ws/, "http").replace(/\/devtools\/browser.*$/, "/json/version"))).json();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => browser.addEventListener("open", resolve, { once: true }));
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
  await send("Log.enable", {}, sessionId);
  const consoleErrors = [];
  browser.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === "Log.entryAdded" && msg.params && msg.params.entry && msg.params.entry.level === "error") {
      consoleErrors.push(msg.params.entry.text || "");
    }
  });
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
  return {
    open,
    evaluate,
    consoleErrors,
    close() {
      browser.close();
      chrome.kill("SIGKILL");
    },
  };
}

test("manifest matches grammar pack", () => {
  assert.equal(PACK.schemaVersion, "1.0");
  assert.equal(PACK.points.length, MANIFEST.pointCount);
  assert.ok(PACK.points.length >= 60 && PACK.points.length <= 80);
  assert.ok(PACK.categories && PACK.categories.length >= 5);
});

test("each grammar point has explanation, examples, and exercises", async () => {
  await import("../grammar-client.js");
  const validate = globalThis.__grammarPanelClient.validatePoint;
  for (const point of PACK.points) {
    const errs = validate(point);
    assert.deepEqual(errs, [], `${point.id}: ${errs.join(",")}`);
    assert.ok(point.title && point.title.zh && point.title.ko && point.title.en, point.id);
    assert.ok(point.conjugation && point.conjugation.zh, point.id);
    assert.ok(point.distinctionZh, point.id);
    for (const ex of point.exercises) {
      assert.ok(ex.type === "choice" || ex.type === "fill", point.id);
      assert.ok(ex.promptZh, point.id);
      if (ex.type === "choice") {
        assert.ok(Array.isArray(ex.options) && ex.options.length >= 2, point.id);
        assert.ok(typeof ex.answerIndex === "number", point.id);
      }
      if (ex.type === "fill") {
        assert.ok(ex.answer, point.id);
      }
    }
  }
});

test("grammar panel renders with speak controls and no console errors", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });
  await chrome.open(`${site.origin}/index.html?panel=grammar`);
  await chrome.evaluate(`new Promise((resolve, reject) => {
    let n = 0;
    (function wait() {
      const cards = document.querySelectorAll("#panel-grammar .grammar-point-card");
      if (cards.length >= 10) return resolve(cards.length);
      if (++n > 160) return reject(new Error("grammar panel timeout"));
      requestAnimationFrame(wait);
    })();
  })`);
  const audit = await chrome.evaluate(`(() => {
    const root = document.getElementById("panel-grammar");
    const cards = root.querySelectorAll(".grammar-point-card");
    const examples = root.querySelectorAll(".grammar-example-ko");
    const speaks = root.querySelectorAll(".grammar-example-ko .gloss-speak");
    const firstKo = examples[0] && getComputedStyle(examples[0]).fontSize;
    return { cards: cards.length, examples: examples.length, speaks: speaks.length, firstKo };
  })()`);
  assert.ok(audit.cards >= 40);
  assert.ok(audit.examples >= audit.cards * 3);
  assert.equal(audit.speaks, audit.examples);
  assert.ok(parseFloat(audit.firstKo) >= 20, `example font too small: ${audit.firstKo}`);
  const noise = chrome.consoleErrors.filter((line) => !/favicon|manifest|MIME type|module script/i.test(line));
  assert.deepEqual(noise, []);
});
test("answering a grammar exercise redraws only that exercise and still feeds 错题", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome();
  t.after(() => { chrome.close(); site.server.close(); });
  await chrome.open(`${site.origin}/index.html?panel=grammar`);
  await chrome.evaluate(`localStorage.removeItem("korean_site_review_v1"); new Promise((resolve, reject) => {
    let n = 0;
    (function wait() {
      if (document.querySelector('#panel-grammar .grammar-ex-choice[data-eid="gp01-ex1"]')) return resolve(true);
      if (++n > 400) return reject(new Error("grammar panel timeout"));
      setTimeout(wait, 25);
    })();
  })`);
  const result = await chrome.evaluate(`(() => {
    const root = document.getElementById("panel-grammar");
    const card = root.querySelector('details[data-point-id="gp01"]');
    card.open = true;
    const search = root.querySelector("#grammar-search-input");
    const otherCard = root.querySelector('details[data-point-id]:not([data-point-id="gp01"])');
    const otherFill = root.querySelector('.grammar-ex-fill:not([data-pid="gp01"])');
    otherFill.value = "draft";
    const sibling = card.querySelector('.grammar-exercise[data-ex-id="gp01-ex2"]');
    let added = 0;
    const count = (list) => list.forEach((m) => m.addedNodes.forEach((node) => { if (node.nodeType === 1) added += 1 + node.querySelectorAll("*").length; }));
    const mo = new MutationObserver(count);
    mo.observe(root, { childList: true, subtree: true });
    const t0 = performance.now();
    card.querySelector('.grammar-ex-choice[data-eid="gp01-ex1"][data-idx="0"]').click();
    const choiceMs = performance.now() - t0;
    const fill = card.querySelector('.grammar-ex-fill[data-eid="gp01-ex3"]');
    fill.value = "가";
    card.querySelector('.grammar-ex-check[data-eid="gp01-ex3"]').click();
    count(mo.takeRecords());
    mo.disconnect();
    const ex1 = card.querySelector('.grammar-exercise[data-ex-id="gp01-ex1"]');
    const ex3 = card.querySelector('.grammar-exercise[data-ex-id="gp01-ex3"]');
    const store = JSON.parse(localStorage.getItem("korean_site_review_v1") || "{}");
    const items = Object.values(store.items || {});
    const progress = JSON.parse(localStorage.getItem("koreanSite_grammar_ex_v01") || "null");
    return {
      sameSearch: root.querySelector("#grammar-search-input") === search,
      sameOther: root.querySelector('details[data-point-id="' + otherCard.dataset.pointId + '"]') === otherCard,
      sameSibling: card.querySelector('.grammar-exercise[data-ex-id="gp01-ex2"]') === sibling,
      draftKept: otherFill.isConnected && otherFill.value === "draft",
      stillOpen: card.open,
      ex1Bad: ex1.classList.contains("done-bad"),
      ex3Ok: ex3.classList.contains("done-ok"),
      added,
      totalNodes: root.querySelectorAll("*").length,
      choiceMs,
      // Since 1212 correct answers also join spaced repetition; only wrong rows count as 错题 here.
      mistakes: items.filter((it) => it.lastResult !== "ok").map((it) => ({ id: it.itemId || it.id, panel: it.panel, kind: it.prompt && it.prompt.kind })),
      progress,
    };
  })()`);
  t.diagnostic(`nodes added for two answers: ${result.added} of ${result.totalNodes}; choice click ${result.choiceMs.toFixed(1)} ms`);
  assert.equal(result.sameSearch, true, "search box kept");
  assert.equal(result.sameOther, true, "other cards kept");
  assert.equal(result.sameSibling, true, "unanswered sibling exercise kept");
  assert.equal(result.draftKept, true, "typed text in another exercise kept");
  assert.equal(result.stillOpen, true);
  assert.equal(result.ex1Bad, true);
  assert.equal(result.ex3Ok, true);
  assert.ok(result.added < 40, `only the two exercises are redrawn (added ${result.added})`);
  assert.equal(result.mistakes.length, 1, "one 错题 entry for the wrong choice");
  assert.match(JSON.stringify(result.mistakes[0]), /gp01\/gp01-ex1/);
  assert.equal(result.mistakes[0].kind, "mcq");
});
