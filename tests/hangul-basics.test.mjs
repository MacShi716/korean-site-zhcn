/**
 * Hangul basics panel — data, HTML safety, i18n, and deep-link smoke.
 */
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import {
  validateHangulBasicsData,
  buildSyllableGrid,
  jamoToSyllable,
  flattenItems,
  makeListenQuestion,
  makeReadQuestion,
  listenAudioForItem,
  listenItemKind,
  uniqueListenPool,
  buildLetterCardHTML,
  htmlHasNestedButtons,
  HANGUL_ROMA_STORAGE_KEY,
  HANGUL_PROGRESS_STORAGE_KEY,
} from "../hangul-basics-core.mjs";
import { readHomeSource, readHomeScript } from "./home-source.mjs";

const ROOT = new URL("..", import.meta.url);
const DATA_PATH = new URL("../data/hangul-basics/hangul-basics-data.json", import.meta.url);
const DATA = JSON.parse(readFileSync(DATA_PATH, "utf8"));
const INDEX_HTML = readHomeSource();
const ATTRIBUTION = readFileSync(new URL("../data/hangul-basics/ATTRIBUTION.json", import.meta.url), "utf8");

const HANGUL_I18N_KEYS = [
  "nav_hangul_basics",
  "hangulTitle",
  "hangulHint",
  "hangulTabLearn",
  "hangulTabPractice",
  "hangulRomaToggle",
  "hangulTableTitle",
  "hangulExListen",
  "hangulExRead",
  "hangulExListenNote",
];

const STUB_DEPS = {
  esc: (s) => String(s ?? ""),
  glossSpeakBtnHTML: (ko) => (ko ? ` <button type="button" class="chip gloss-speak" data-ko="${ko}">🔊</button>` : ""),
  romanizeHangul: (x) => x,
  uiLang: () => "zh",
};

test("hangul basics JSON validates structurally", () => {
  validateHangulBasicsData(DATA);
  assert.equal(DATA.sections.length, 6);
  const flat = flattenItems(DATA);
  assert.ok(flat.length >= 40);
  for (const sec of DATA.sections) {
    assert.ok(sec.titleZh && sec.titleEn && sec.titleKo);
  }
  const eu = flat.find((it) => it.char === "ㅡ");
  assert.equal(eu.example.ko, "음악");
  assert.match(eu.example.zh, /音乐/);
  const yae = flat.find((it) => it.char === "ㅒ");
  assert.match(yae.example.zh, /이야기/);
});

test("jamoToSyllable and syllable grid", () => {
  assert.equal(jamoToSyllable("ㄱ", "ㅏ"), "가");
  const grid = buildSyllableGrid(DATA);
  assert.equal(grid.length, DATA.syllableTable.consonants.length);
  for (const row of grid) {
    assert.equal(row.cells.length, DATA.syllableTable.vowels.length);
  }
});

const VOWEL_JAMO = new Set("ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ");
const CONS_JAMO = new Set("ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅈㅉㅊㅋㅌㅍㅎ");

test("listen audio uses syllables not raw jamo when possible", () => {
  const flat = flattenItems(DATA);
  const vowel = flat.find((it) => it.char === "ㅏ" && it.sectionId === "vowels-basic");
  assert.equal(listenAudioForItem({ ...vowel, listenKind: "vowel" }), "아");
  const cons = flat.find((it) => it.char === "ㄱ" && it.sectionId === "consonants-basic");
  assert.equal(listenAudioForItem({ ...cons, listenKind: "consonant" }), "가");
});

test("listen quiz pools vowels/consonants separately and excludes batchim and ㅇ", () => {
  const flat = flattenItems(DATA);
  const pool = uniqueListenPool(flat);
  assert.equal(pool.some((it) => it.sectionId === "batchim"), false);
  assert.equal(pool.some((it) => it.char === "ㅇ"), false);
  assert.equal(new Set(pool.map((it) => it.char)).size, pool.length);
  for (let i = 0; i < 40; i++) {
    const q = makeListenQuestion(flat);
    assert.ok(q);
    assert.equal(new Set(q.options).size, 4);
    for (const ch of q.options) {
      if (q.listenKind === "vowel") assert.ok(VOWEL_JAMO.has(ch), ch);
      else assert.ok(CONS_JAMO.has(ch), ch);
    }
    const correctItem = pool.find((it) => it.char === q.correctChar);
    assert.equal(correctItem?.listenKind, q.listenKind);
  }
});

test("exercise generators produce valid options", () => {
  const flat = flattenItems(DATA);
  for (let i = 0; i < 15; i++) {
    const listen = makeListenQuestion(flat);
    assert.equal(listen.options.length, 4);
    assert.ok(listen.options.includes(listen.correctChar));
    const read = makeReadQuestion(DATA);
    assert.equal(read.options.length, 4);
    assert.ok(read.options.includes(read.correctSyllable));
  }
});

test("letter card HTML has no nested buttons", () => {
  const sample = DATA.sections[0].items[0];
  const html = buildLetterCardHTML(STUB_DEPS, sample);
  assert.match(html, /^<div class="hangul-letter-card"/);
  assert.equal(htmlHasNestedButtons(html), false);
  const gridHtml = DATA.sections.flatMap((sec) => sec.items.map((it) => buildLetterCardHTML(STUB_DEPS, it))).join("");
  assert.equal(htmlHasNestedButtons(gridHtml), false);
});

test("index.html wires panel, deep link, and hanja-roots coexistence", () => {
  assert.match(INDEX_HTML, /id="panel-hangul-basics"/);
  assert.match(INDEX_HTML, /data-panel="hangul-basics"/);
  assert.match(INDEX_HTML, /'hangul-basics':1/);
  assert.match(INDEX_HTML, /'hanja-roots':1/);
  assert.match(INDEX_HTML, /installKoSpeakDelegation/);
  assert.doesNotMatch(INDEX_HTML, /bindGlossSpeak/);
});

test("hangul i18n keys exist in zh, en, and ko packs", () => {
  for (const lang of ["zh", "en", "ko"]) {
    // 英文/韩文文案拆到了 i18n-en.js / i18n-ko.js（window.__I18N_EN = {...}），按需加载
    const blockRe = lang !== "zh" ? new RegExp(`window\\.__I18N_${lang.toUpperCase()} = \\{[\\s\\S]*?\\n\\};`) : new RegExp(`\\b${lang}:\\s*\\{[\\s\\S]*?\\n\\s*\\},`, "m");
    const block = INDEX_HTML.match(blockRe);
    assert.ok(block, "I18N block for " + lang);
    for (const key of HANGUL_I18N_KEYS) {
      assert.match(block[0], new RegExp(`\\b${key}:\\s*["\`]`), key + " in " + lang);
    }
  }
});

test("ATTRIBUTION mentions 국립국어원 and CC BY-SA", () => {
  assert.match(ATTRIBUTION, /국립국어원/);
  assert.doesNotMatch(ATTRIBUTION, /국립국원/);
  assert.match(ATTRIBUTION, /CC BY-SA 2\.0 KR/);
  assert.ok(ATTRIBUTION.endsWith("\n"));
});

test("localStorage keys are namespaced", () => {
  assert.match(HANGUL_ROMA_STORAGE_KEY, /^koreanSite_hangul_basics_/);
  assert.match(HANGUL_PROGRESS_STORAGE_KEY, /^koreanSite_hangul_basics_/);
});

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
  const dir = mkdtempSync(join(tmpdir(), "hangul-panel-"));
  const chrome = spawn(
    "google-chrome",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "about:blank"],
    { detached: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome timeout")), 15000);
    const onData = (chunk) => {
      buf += chunk.toString();
      const match = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    };
    chrome.stderr.on("data", onData);
    chrome.stdout.on("data", onData);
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
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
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
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
  return {
    evaluate,
    userDataDir: dir,
    async open(url) {
      await send("Page.navigate", { url }, sessionId);
      for (let i = 0; i < 80; i++) {
        const ready = await evaluate("document.readyState");
        if (ready === "complete") break;
        await new Promise((r) => setTimeout(r, 50));
      }
      await evaluate(`new Promise((resolve, reject) => {
        let n = 0;
        (function tick() {
          if (window.__koreanSite && window.__hangulBasicsInit) return resolve(true);
          if (++n > 200) return reject(new Error('site boot timeout'));
          setTimeout(tick, 50);
        })();
      })`);
      await evaluate(`new Promise((resolve, reject) => {
        let n = 0;
        (function tick() {
          const active = document.querySelector('#panel-hangul-basics.active');
          const cards = document.querySelectorAll('#panel-hangul-basics .hangul-letter-card');
          if (active && cards.length >= 10) return resolve(cards.length);
          if (++n > 200) return reject(new Error('hangul cards timeout'));
          setTimeout(tick, 50);
        })();
      })`);
    },
    async close() {
      try {
        browser.close();
      } catch {
        /* noop */
      }
      try {
        if (chrome.pid) process.kill(-chrome.pid, "SIGKILL");
      } catch {
        try {
          chrome.kill("SIGKILL");
        } catch {
          /* noop */
        }
      }
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* best effort */ }
    },
  };
}

test("deep link ?panel=hangul-basics opens panel and nav entry", async () => {
  const { server, origin } = await startSite();
  const page = await launchChrome();
  try {
    await page.open(`${origin}/index.html?panel=hangul-basics`);
    const state = await page.evaluate(`(() => ({
      active: !!document.querySelector('#panel-hangul-basics.active'),
      title: document.querySelector('#panel-hangul-basics h2')?.textContent || '',
      letters: document.querySelectorAll('#panel-hangul-basics .hangul-letter-card').length,
      nav: !!document.querySelector('#main-nav button[data-panel="hangul-basics"], #main-nav [data-panel="hangul-basics"]'),
      nested: (() => {
        const cards = document.querySelectorAll('.hangul-letter-card');
        for (const card of cards) {
          if (card.tagName === 'BUTTON') return true;
          const outerBtn = card.closest('button');
          if (outerBtn) return true;
        }
        return false;
      })(),
    }))()`);
    assert.equal(state.active, true);
    assert.ok(state.title.length > 0);
    assert.ok(state.letters >= 10);
    assert.equal(state.nav, true);
    assert.equal(state.nested, false);
  } finally {
    await page.close();
    server.close();
  }
});