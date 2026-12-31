/**
 * Video learning panel: cue list load, gloss toggles, and stream fallback.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { ensureArtifactDir } from "./test-artifacts.mjs";

const ROOT = new URL("..", import.meta.url);
const CUES_PATH = "/data/videos/nmk-18863/nmk-18863-verified-cues.json";

function startSite({ blockCues = false } = {}) {
  const types = {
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
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let path = decodeURIComponent(url.pathname);
    if (path === "/korean-site-zhcn" || path === "/korean-site-zhcn/") path = "/index.html";
    else if (path.startsWith("/korean-site-zhcn/")) path = path.slice("/korean-site-zhcn".length);
    if (path === "/") path = "/index.html";
    if (blockCues && (path === CUES_PATH || path === `/korean-site-zhcn${CUES_PATH}`)) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    try {
      const body = readFileSync(join(ROOT.pathname, path));
      res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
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
  const dir = mkdtempSync(join(tmpdir(), "korean-video-"));
  const chrome = spawn("google-chrome", ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  let buf = "";
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("chrome did not expose DevTools")), 15000);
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
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    browser.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || JSON.stringify(result.exceptionDetails));
    return result.result.value;
  }
  return {
    evaluate,
    async open(url) {
      await send("Page.navigate", { url }, sessionId);
      for (let attempt = 0; attempt < 60; attempt += 1) {
        try {
          const ready = await evaluate("document.readyState");
          if (ready === "complete") break;
        } catch {
          /* context replaced */
        }
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
    },
    async shot(name) {
      const dir = ensureArtifactDir("video-panel");
      const { data } = await send("Page.captureScreenshot", { format: "png" }, sessionId);
      writeFileSync(join(dir, `${name}.png`), Buffer.from(data, "base64"));
    },
    async close() {
      browser.close();
      chrome.kill();
    },
  };
}

async function waitCueRows(page, count = 25, timeoutMs = 10000) {
  return page.evaluate(`new Promise((resolve) => {
    const want = ${count};
    const start = Date.now();
    const tick = () => {
      const n = document.querySelectorAll(".cue-row").length;
      if (n === want) resolve(n);
      else if (Date.now() - start > ${timeoutMs}) resolve(n);
      else setTimeout(tick, 40);
    };
    tick();
  })`);
}

test("video panel cues survive load races, stream errors, header gloss toggles, and failed data", async (t) => {
  const site = await startSite();
  const page = await launchChrome();
  t.after(async () => {
    await page.close();
    site.server.close();
  });

  await t.test("Pages subpath still loads 25 cues", async () => {
    await page.open(`${site.origin}/korean-site-zhcn/index.html?panel=video`);
    assert.equal(await waitCueRows(page), 25);
    const href = await page.evaluate("location.href");
    assert.match(href, /korean-site-zhcn\/index\.html/);
  });

  await t.test("re-rendering during load still ends with 25 cues", async () => {
    await page.open(`${site.origin}/index.html?panel=video`);
    await page.evaluate(`(() => {
      window.__koreanSite.videoStudy.meta = null;
      window.__koreanSite.videoStudy.cues = null;
      window.__koreanSite.renderVideo();
      window.__koreanSite.renderVideo();
      window.__koreanSite.renderVideo();
    })()`);
    assert.equal(await waitCueRows(page), 25);
  });

  await t.test("panel caption toggle hides Chinese lines without using global gloss state", async () => {
    await page.open(`${site.origin}/index.html?panel=video`);
    assert.equal(await waitCueRows(page), 25);
    const hidden = await page.evaluate(`(() => {
      const box = document.getElementById("cap-zh");
      if (box.checked) box.click();
      const nodes = [...document.querySelectorAll("#cue-list [data-lang='zh'], #cue-now [data-lang='zh']")];
      return nodes.length > 0 && nodes.every((node) => node.classList.contains("lang-off"));
    })()`);
    assert.equal(hidden, true);
    assert.equal(await page.evaluate("document.querySelectorAll('.cue-row').length"), 25);
  });

  await t.test("new zh users still see Korean cue lines when global showKO is false", async () => {
    await page.open(`${site.origin}/index.html?panel=video`);
    assert.equal(await waitCueRows(page), 25);
    const visible = await page.evaluate(`(() => {
      const state = window.__koreanSite.getState();
      state.showKO = false;
      window.__koreanSite.setState(state);
      window.__koreanSite.renderVideo();
      const nodes = [...document.querySelectorAll("#cue-list [data-lang='ko']")];
      return nodes.length >= 25 && nodes.every((node) => !node.classList.contains("lang-off"));
    })()`);
    assert.equal(visible, true);
  });

  await t.test("unchecking Korean on the video panel does not change practice gloss settings", async () => {
    await page.open(`${site.origin}/index.html?panel=video`);
    assert.equal(await waitCueRows(page), 25);
    const isolated = await page.evaluate(`(() => {
    const st = window.__koreanSite.getState();
    st.showKO = true;
    st.showZH = true;
    window.__koreanSite.setState(st);
    window.__koreanSite.saveState();
    const cap = document.getElementById("cap-ko");
    if (cap.checked) cap.click();
    return {
      videoKoHidden: [...document.querySelectorAll("#cue-list [data-lang='ko']")].every((node) => node.classList.contains("lang-off")),
      globalShowKo: window.__koreanSite.getState().showKO,
    };
  })()`);
    assert.equal(isolated.videoKoHidden, true);
    assert.equal(isolated.globalShowKo, true);
  });

  await t.test("video stream error still leaves 25 cues and the stream fallback copy", async () => {
    await page.open(`${site.origin}/index.html?panel=video`);
    await page.evaluate(`(() => {
      const st = window.__koreanSite.getState();
      st.uiLang = "zh";
      window.__koreanSite.setState(st);
      window.__koreanSite.saveState();
      const button = document.querySelector('#ui-lang-seg button[data-lang="zh"]');
      if (button) button.click();
      window.__koreanSite.showPanel("video");
    })()`);
    assert.equal(await waitCueRows(page), 25);
    await page.evaluate("document.getElementById('study-video').dispatchEvent(new Event('error'))");
    const panelText = await page.evaluate("document.querySelector('#panel-video').innerText");
    assert.match(panelText, /25 句三语对照和韩语朗读仍可以学习/);
    assert.equal(await page.evaluate("document.querySelectorAll('.cue-row').length"), 25);
    assert.equal(await page.evaluate("document.querySelectorAll('.cue-read').length"), 25);
    await page.shot("video-stream-fallback");
  });

  await t.test("video panel works under zh, ko, and en UI languages", async () => {
    for (const lang of ["zh", "ko", "en"]) {
      await page.open(`${site.origin}/index.html?panel=video`);
      const summary = await page.evaluate(`((uiLang) => {
        const order = { zh: 0, ko: 1, en: 2 };
        const seg = document.getElementById("ui-lang-seg");
        const button = seg?.querySelector('button[data-lang="' + uiLang + '"]');
        if (button) button.click();
        window.__koreanSite.showPanel("video");
        const start = Date.now();
        return new Promise((resolve) => {
          const tick = () => {
            const cues = document.querySelectorAll(".cue-row").length;
            const koLines = [...document.querySelectorAll("#cue-list [data-lang='ko']")];
            const koVisible = koLines.length >= 25 && koLines.every((node) => !node.classList.contains("lang-off"));
            if (cues === 25 && koVisible) {
              resolve({ uiLang: window.__koreanSite.getState().uiLang, cues, koVisible, nav: document.querySelector("#main-nav button.active")?.textContent || "" });
            } else if (Date.now() - start > 8000) {
              resolve({ uiLang: window.__koreanSite.getState().uiLang, cues, koVisible, nav: "" });
            } else setTimeout(tick, 40);
          };
          tick();
        });
      })(${JSON.stringify(lang)})`);
      assert.equal(summary.uiLang, lang);
      assert.equal(summary.cues, 25);
      assert.equal(summary.koVisible, true);
    }
  });

});

test("failed cue JSON shows an honest message instead of the stream fallback", async () => {
  const blocked = await startSite({ blockCues: true });
  const page = await launchChrome();
  try {
    await page.open(`${blocked.origin}/index.html?panel=video`);
    const text = await page.evaluate(`new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        const body = document.querySelector("#panel-video").innerText;
        if (body.includes("未能加载本视频的句子数据")) resolve(body);
        else if (Date.now() - start > 8000) resolve(body);
        else setTimeout(tick, 40);
      };
      tick();
    })`);
    assert.match(text, /未能加载本视频的句子数据/);
    assert.doesNotMatch(text, /25 句三语对照和韩语朗读仍可以学习/);
    assert.equal(await page.evaluate("document.querySelectorAll('.cue-row').length"), 0);
  } finally {
    await page.close();
    blocked.server.close();
  }
});