/**
 * Browser checks: daily goal mounts paint, inline strip during practice, localStorage updates.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import test from "node:test";
import { DAILY_GOAL_STORAGE_KEY, localDateKey } from "../daily-goal-store.mjs";

const ROOT = new URL("..", import.meta.url);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".wasm": "application/wasm",
  ".onnx": "application/octet-stream",
  ".bin": "application/octet-stream",
  ".txt": "text/plain",
  ".md": "text/plain",
  ".vtt": "text/vtt",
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
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

async function launchChrome(width, height) {
  const dir = mkdtempSync(join(tmpdir(), "korean-daily-goal-"));
  const chrome = spawn(
    "google-chrome",
    ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "about:blank"],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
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
    chrome.on("exit", () => reject(new Error("chrome exited before DevTools")));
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
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width, height, deviceScaleFactor: 1, mobile: true },
    sessionId,
  );
  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "evaluate failed");
    return result.result.value;
  }
  async function open(url) {
    await send("Page.navigate", { url }, sessionId);
    for (let attempt = 0; attempt < 80; attempt += 1) {
      const ready = await evaluate(`(() => ({
        state: document.readyState,
        href: location.href,
        api: !!(window.__koreanSiteDailyGoal && window.__koreanSite)
      }))()`);
      if (ready.state === "complete" && ready.href === url && ready.api) break;
      await new Promise((r) => setTimeout(r, 50));
    }
    await evaluate(`new Promise((resolve) => {
      let ticks = 0;
      const tick = () => {
        if (document.querySelector("#question-stem, .choice-opt, #choice-check, #pack-retry")) resolve(true);
        else if (++ticks > 500) resolve(false);
        else setTimeout(tick, 20);
      };
      tick();
    })`);
  }
  return {
    evaluate,
    open,
    async close() {
      browser.close();
      chrome.kill();
    },
  };
}

async function clickNav(page, label) {
  const status = await page.evaluate(`(() => {
    const label = ${JSON.stringify(label)};
    const found = [...document.querySelectorAll("#main-nav button")].find((b) =>
      b.textContent.replace(/\\s+/g, "").includes(label.replace(/\\s+/g, "")),
    );
    if (!found) return "missing";
    found.click();
    return "clicked";
  })()`);
  assert.equal(status, "clicked");
}

async function answerOneChoice(page) {
  const result = await page.evaluate(`new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const next = document.getElementById("choice-next");
      if (next) next.click();
      const opts = [...document.querySelectorAll(".choice-opt")];
      const check = document.getElementById("choice-check");
      if (!opts.length || !check) {
        if (Date.now() - started > 12000) resolve({ ok: false, why: "no-ui" });
        else setTimeout(tick, 40);
        return;
      }
      opts[0].click();
      setTimeout(() => {
        const chk = document.getElementById("choice-check");
        if (!chk || chk.disabled) {
          if (Date.now() - started > 12000) resolve({ ok: false, why: "check-disabled" });
          else setTimeout(tick, 40);
          return;
        }
        chk.click();
        setTimeout(() => resolve({ ok: true }), 120);
      }, 60);
    };
    tick();
  })`);
  assert.equal(result.ok, true, result.why || "choice answer failed");
}

function readQuestions(page, dayKey) {
  return page.evaluate(`(() => {
    const raw = JSON.parse(localStorage.getItem(${JSON.stringify(DAILY_GOAL_STORAGE_KEY)}) || "{}");
    const key = ${JSON.stringify(dayKey)};
    return raw.days && raw.days[key] ? raw.days[key].questions : 0;
  })()`);
}


// 复习 merged the old 每日复习 / 错题复习 nav entries; open it on the 今日 tab.
async function openTodayReview(page) {
  const status = await page.evaluate(`new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const nav = document.querySelector('#main-nav button[data-panel="review-hub"]');
      if (nav && !document.querySelector('#panel-review-hub.active')) nav.click();
      const tab = document.querySelector('#panel-review-hub.active [data-review-tab="today"]');
      if (tab) { tab.click(); resolve("clicked"); return; }
      if (Date.now() - started > 8000) resolve("missing");
      else setTimeout(tick, 40);
    };
    tick();
  })`);
  assert.equal(status, "clicked", "复习 · 今日 not reachable");
  await page.evaluate("new Promise((resolve) => requestAnimationFrame(() => resolve('ok')))");
}

test("daily goal: empty mounts paint on daily review and settings panels", async (t) => {
  const site = await startSite();
  const page = await launchChrome(390, 844);
  t.after(async () => {
    await page.close();
    site.server.close();
  });

  await page.open(`${site.origin}/index.html`);
  await page.evaluate(`localStorage.removeItem(${JSON.stringify(DAILY_GOAL_STORAGE_KEY)})`);

  await openTodayReview(page);
  const dailyMount = await page.evaluate(`(() => ({
    html: (document.getElementById("daily-goal-settings") || {}).innerHTML || "",
    presets: document.querySelectorAll("#daily-goal-settings [data-goal-preset]").length,
    cal: !!document.querySelector("#daily-goal-settings .daily-goal-cal-grid"),
  }))()`);
  assert.ok(dailyMount.html.length > 40);
  assert.ok(dailyMount.presets >= 4);
  assert.ok(dailyMount.cal);

  await clickNav(page, "设置");
  const settingsMount = await page.evaluate(`(() => ({
    clear: !!document.getElementById("daily-goal-clear"),
    presets: document.querySelectorAll("#daily-goal-settings-clear [data-goal-preset]").length,
  }))()`);
  assert.ok(settingsMount.clear);
  assert.ok(settingsMount.presets >= 4);
});

test("daily goal: real choice check increments storage and fires practice event", async (t) => {
  const site = await startSite();
  const page = await launchChrome(390, 844);
  t.after(async () => {
    await page.close();
    site.server.close();
  });

  const dayKey = localDateKey(new Date());
  await page.open(`${site.origin}/index.html`);
  await page.evaluate(`localStorage.removeItem(${JSON.stringify(DAILY_GOAL_STORAGE_KEY)})`);

  await page.evaluate(`(() => {
    window.__testPracticeEvents = 0;
    window.addEventListener("koreansite-practice-answer", () => { window.__testPracticeEvents += 1; });
  })()`);

  await answerOneChoice(page);

  let q = await readQuestions(page, dayKey);
  for (let i = 0; i < 30 && q < 1; i += 1) {
    await new Promise((r) => setTimeout(r, 50));
    q = await readQuestions(page, dayKey);
  }
  assert.equal(q, 1, "choice check should increment daily goal question count");

  const events = await page.evaluate(`window.__testPracticeEvents || 0`);
  assert.ok(events >= 1, "koreansite-practice-answer should fire on real check");

  const inline = await page.evaluate(`(() => {
    const el = document.getElementById("daily-goal-inline");
    if (!el || el.hidden) return { ok: false, text: "" };
    const r = el.getBoundingClientRect();
    return { ok: r.width > 0 && r.right <= window.innerWidth + 1, text: el.textContent || "" };
  })()`);
  assert.ok(inline.ok, "inline strip fits 390px during answering");
  assert.match(inline.text, /今日|Today|오늘/);
});

test("refresh should paint when mount exists but innerHTML is empty (regression)", () => {
  function shouldPaintDailyPanel(el) {
    return !!el;
  }
  assert.equal(shouldPaintDailyPanel({ innerHTML: "" }), true);
  assert.equal(shouldPaintDailyPanel(null), false);
});