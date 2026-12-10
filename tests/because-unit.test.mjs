/**
 * Grammar unit "表示「因为」的 11 种说法": data quality, lazy loading, drills -> mistake review,
 * and no horizontal overflow at 375px. Throwaway browser profile, no real learner record.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const ROOT = new URL("..", import.meta.url);
const PACK = JSON.parse(readFileSync(new URL("../data/grammar/because-11.json", import.meta.url), "utf8"));
const INDEX = readHomeSource();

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

async function launchChrome(width = 1280, height = 900) {
  const dir = mkdtempSync(join(tmpdir(), "korean-because-"));
  const chrome = spawn("google-chrome", [
    "--headless=new",
    `--window-size=${width},${height}`,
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
    emulate: (width, height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, sessionId),
    consoleErrors,
    close() {
      browser.close();
      chrome.kill("SIGKILL");
      try { rmSync(dir, { recursive: true, force: true }); } catch { /* best effort */ }
    },
  };
}


const EXPECTED = ["-아/어서", "-(으)니까", "-기 때문에", "-느라고", "-는 바람에", "탓에", "덕분에", "-길래", "-기에", "-(으)므로", "-고 해서"];

test("pack: 11 patterns with every rule field, original examples, 8-12 drills", async () => {
  await import("../because-unit.js");
  const api = globalThis.__becauseUnit;
  assert.deepEqual(api.validatePack(PACK), []);
  assert.deepEqual(PACK.patterns.map((p) => p.pattern), EXPECTED);
  assert.equal(new Set(PACK.patterns.map((p) => p.id)).size, 11);
  assert.ok(PACK.exercises.length >= 8 && PACK.exercises.length <= 12);
  assert.ok(PACK.sources.length >= 5);
  for (const s of PACK.sources) assert.match(s.url, /^https:\/\//);
  // Official sources must be among them (国立国语院).
  assert.ok(PACK.sources.filter((s) => /korean\.go\.kr/.test(s.url)).length >= 3);
});

test("pack: no borrowed structure names, no TOPIK past-paper wording, no duplicate sentences", () => {
  const text = JSON.stringify(PACK);
  for (const banned of ["地基", "情绪", "视角", "甩锅", "送花", "顾此失彼", "跟我学韩语", "抖音", "기출"]) {
    assert.equal(text.includes(banned), false, `banned wording: ${banned}`);
  }
  const sentences = PACK.patterns.map((p) => p.example.ko);
  assert.equal(new Set(sentences).size, sentences.length);
  // Each card's example really uses its own pattern (loose stem check).
  const stems = { aseo: /[가-힣]서 /, nikka: /니까/, gitte: /기 때문에/, neurago: /느라고/, baram: /는 바람에/, tase: /탓에/, deokbun: /덕분에/, gillae: /길래/, gie: /기에/, meuro: /므로/, gohaeseo: /고 해서/ };
  for (const p of PACK.patterns) assert.match(p.example.ko, stems[p.id], p.id);
});

test("pack: facts that must stay hedged are not written as absolutes", () => {
  const by = Object.fromEntries(PACK.patterns.map((p) => [p.id, p]));
  assert.match(by.aseo.past, /一般不/);
  assert.match(by.aseo.command, /不能/);
  assert.match(by.nikka.past, /可以/);
  assert.match(by.nikka.command, /可以/);
  assert.match(by.gitte.command, /一般/);
  assert.match(by.meuro.command, /一般/);
  assert.match(by.gohaeseo.past, /不展开/);
  assert.match(by.gohaeseo.command, /不展开/);
  assert.match(by.gillae.register, /口语/);
  assert.match(by.gie.register, /书面/);
});

test("drills: choices unique, answers spread, fills accept the canonical answer", () => {
  const positions = [];
  for (const ex of PACK.exercises) {
    assert.ok(ex.explainZh && ex.explainZh.length > 8, ex.id);
    if (ex.type === "choice") {
      assert.equal(new Set(ex.options).size, ex.options.length, `${ex.id}: duplicate options`);
      assert.ok(ex.options[ex.answerIndex], ex.id);
      positions.push(ex.answerIndex);
    } else {
      assert.equal(ex.type, "fill");
      assert.ok(ex.accept.includes(ex.answer), ex.id);
      assert.ok(ex.accept.length <= 2, ex.id);
    }
  }
  assert.ok(positions.filter((i) => i === 0).length < positions.length * 0.6);
  assert.ok(new Set(positions).size >= 3);
});

test("first screen stays light: the unit is not loaded by index.html", () => {
  assert.equal(INDEX.includes("because-unit"), false);
  assert.equal(INDEX.includes("because-11"), false);
  assert.ok(statSync(new URL("../grammar-client.js", import.meta.url)).size < 20 * 1024, "grammar-client.js grew too much");
  assert.ok(statSync(new URL("../grammar-panel.css", import.meta.url)).size < 6 * 1024, "grammar-panel.css grew too much");
});

async function waitFor(chrome, expr, label) {
  return chrome.evaluate(`new Promise((resolve, reject) => {
    let n = 0;
    (function wait() {
      const v = (function () { return ${expr}; })();
      if (v) return resolve(v);
      if (++n > 200) return reject(new Error(${JSON.stringify("timeout: " + "LABEL")}));
      setTimeout(wait, 40);
    })();
  })`.replace("LABEL", label));
}

test("browser: one click from the grammar page, lazy load, cards, table, drills, mistake review, 375px", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome(1280, 900);
  t.after(() => { chrome.close(); site.server.close(); });
  await chrome.emulate(375, 800);
  await chrome.open(`${site.origin}/index.html?panel=grammar`);
  await waitFor(chrome, `document.querySelector("#panel-grammar #open-because")`, "entry button");

  // Nothing of the unit was fetched yet.
  const before = await chrome.evaluate(`performance.getEntriesByType("resource").map((r) => r.name).filter((n) => /because-/.test(n)).length`);
  assert.equal(before, 0, "unit assets must be lazy");

  await chrome.evaluate(`document.querySelector("#open-because").click()`);
  await waitFor(chrome, `document.querySelectorAll("#panel-grammar .bu-tab").length === 4`, "tabs");
  const after = await chrome.evaluate(`performance.getEntriesByType("resource").map((r) => r.name).filter((n) => /because-/.test(n)).length`);
  assert.ok(after >= 3, "css + js + json fetched on open");

  // The sticky app header must not cover the unit's title and back button.
  const covered = await chrome.evaluate(`(() => {
    const h = document.querySelector(".app-header").getBoundingClientRect().bottom;
    const b = document.querySelector("#bu-back").getBoundingClientRect().top;
    return { header: h, back: b };
  })()`);
  assert.ok(covered.back >= covered.header - 1, `back button hidden under header: ${JSON.stringify(covered)}`);

  // Active tab uses the site's active/secondary pairing (no secondary on the active one).
  assert.equal(await chrome.evaluate(`(() => { const a = document.querySelector('.bu-tab.active'); return a && a.dataset.tab + ':' + a.classList.contains("secondary"); })()`), "flow:false");

  // Default tab is the chooser; cards tab shows 11 cards.
  assert.ok(await chrome.evaluate(`document.querySelectorAll("#panel-grammar .bu-flow li").length >= 5`));
  await chrome.evaluate(`document.querySelector('.bu-tab[data-tab="cards"]').click()`);
  const cards = await chrome.evaluate(`({ cards: document.querySelectorAll("#panel-grammar .bu-pattern").length, speak: document.querySelectorAll("#panel-grammar .bu-example-ko .gloss-speak").length })`);
  assert.equal(cards.cards, 11);
  assert.equal(cards.speak, 11);

  const overflow = async (label) => {
    const o = await chrome.evaluate(`({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, bw: document.body.scrollWidth })`);
    assert.equal(o.iw, 375, `viewport must be 375 (${o.iw})`);
    assert.ok(o.sw <= o.iw, `${label}: horizontal overflow ${o.sw} > ${o.iw}`);
    assert.ok(o.bw <= o.iw, `${label}: body overflow ${o.bw} > ${o.iw}`);
  };
  await overflow("cards");
  await chrome.evaluate(`document.querySelector('.bu-tab[data-tab="table"]').click()`);
  assert.equal(await chrome.evaluate(`document.querySelectorAll("#panel-grammar .bu-table tbody tr").length`), 11);
  await overflow("table");

  // Drill: wrong answer is graded in place and lands in 复习 -> 错题; right answer is recorded as correct.
  await chrome.evaluate(`document.querySelector('.bu-tab[data-tab="drill"]').click()`);
  assert.equal(await chrome.evaluate(`document.querySelectorAll("#panel-grammar .bu-exercise").length`), PACK.exercises.length);
  await overflow("drill");
  await waitFor(chrome, `window.__mistakeReview`, "review api");
  const q1 = PACK.exercises[0];
  const wrongIdx = (q1.answerIndex + 1) % q1.options.length;
  await chrome.evaluate(`window.scrollTo(0, 0); document.querySelector('.bu-choice[data-eid="q01"][data-idx="${wrongIdx}"]').click()`);
  const scrollY = await chrome.evaluate(`window.scrollY`);
  assert.equal(scrollY, 0, "answering must not jump the page");
  assert.ok(await chrome.evaluate(`document.querySelector('.bu-exercise[data-ex-id="q01"].done-bad .bu-feedback')`));
  const stored = await chrome.evaluate(`JSON.parse(localStorage.getItem("korean_site_review_v1") || "{}")`);
  const keys = Object.keys(stored.items || {});
  assert.ok(keys.some((k) => k === "grammar\u0000because-11/q01"), `mistake not stored: ${keys.join("|")}`);
  assert.equal(await chrome.evaluate(`!!localStorage.getItem("koreanSite_because11_v1")`), true);

  // Fill question: correct answer accepted with free spacing.
  const fill = PACK.exercises.find((e) => e.type === "fill");
  await chrome.evaluate(`(() => { const i = document.querySelector('.bu-fill[data-eid="${fill.id}"]'); i.value = ${JSON.stringify(" " + fill.answer.split("").join(" ") + " ")}; document.querySelector('.bu-check[data-eid="${fill.id}"]').click(); })()`);
  assert.ok(await chrome.evaluate(`document.querySelector('.bu-exercise[data-ex-id="${fill.id}"].done-ok')`), "fill with odd spacing should be accepted");

  // Retry the wrong one correctly: the stored mistake gets a correct mark.
  await chrome.evaluate(`document.querySelector('.bu-exercise[data-ex-id="q01"] .bu-redo').click()`);
  await chrome.evaluate(`document.querySelector('.bu-choice[data-eid="q01"][data-idx="${q1.answerIndex}"]').click()`);
  assert.ok(await chrome.evaluate(`document.querySelector('.bu-exercise[data-ex-id="q01"].done-ok')`));

  // Back returns to the grammar list, 50 point cards still there.
  await chrome.evaluate(`document.querySelector("#bu-back").click()`);
  await waitFor(chrome, `document.querySelectorAll("#panel-grammar .grammar-point-card").length >= 40`, "grammar list");
  await overflow("grammar list");

  const noise = chrome.consoleErrors.filter((line) => !/favicon|manifest|MIME type|module script/i.test(line));
  assert.deepEqual(noise, []);
});

test("browser: ?panel=grammar&unit=because opens the unit directly", async (t) => {
  const site = await startSite();
  const chrome = await launchChrome(1280, 900);
  t.after(() => { chrome.close(); site.server.close(); });
  await chrome.open(`${site.origin}/index.html?panel=grammar&unit=because`);
  await waitFor(chrome, `document.querySelectorAll("#panel-grammar .bu-tab").length === 4`, "direct open");
  const noise = chrome.consoleErrors.filter((line) => !/favicon|manifest|MIME type|module script/i.test(line));
  assert.deepEqual(noise, []);
});
