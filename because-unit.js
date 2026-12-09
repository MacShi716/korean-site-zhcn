/**
 * Grammar unit: "11 ways to say because" (表示「因为」的 11 种说法).
 * Loaded lazily from grammar-client.js the first time the learner opens it.
 * Data: data/grammar/because-11.json. Progress is stored on this device only.
 */
(function (global) {
  const STORAGE_KEY = "koreanSite_because11_v1";
  const PACK_PATH = "data/grammar/because-11.json";
  const ITEM_PREFIX = "because-11/";
  const TABS = [
    { id: "flow", label: "怎么选" },
    { id: "cards", label: "11 张卡片" },
    { id: "table", label: "对比表" },
    { id: "drill", label: "练习" },
  ];

  let pack = null;
  let loadPromise = null;
  let tab = "flow";
  let retry = {};

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }

  function readProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const row = JSON.parse(raw);
      return row && typeof row === "object" ? row : {};
    } catch (e) {
      return {};
    }
  }

  function writeProgress(row) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(row)); } catch (e) { /* private mode */ }
  }

  function normalizeFill(s) {
    return String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, "").replace(/[.。!！?？~～]+$/g, "");
  }

  function fillMatches(ex, val) {
    const accept = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
    const v = normalizeFill(val);
    return !!v && accept.some(function (a) { return normalizeFill(a) === v; });
  }

  function loadPack(siteAsset) {
    if (pack) return Promise.resolve(pack);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(siteAsset(PACK_PATH))
      .then(function (res) {
        if (!res.ok) throw new Error("because pack load failed");
        return res.json();
      })
      .then(function (data) { pack = data; return pack; })
      .catch(function (err) { loadPromise = null; throw err; });
    return loadPromise;
  }

  function validatePack(data) {
    const errors = [];
    if (!data || !Array.isArray(data.patterns) || data.patterns.length !== 11) errors.push("patterns");
    else {
      data.patterns.forEach(function (p) {
        ["id", "pattern", "form", "meaningZh", "past", "command", "subject", "register"].forEach(function (k) {
          if (!p[k]) errors.push(p.id + "." + k);
        });
        if (!p.example || !p.example.ko || !p.example.zh) errors.push(p.id + ".example");
      });
    }
    if (!data || !Array.isArray(data.flow) || data.flow.length < 5) errors.push("flow");
    if (!data || !Array.isArray(data.exercises) || data.exercises.length < 8 || data.exercises.length > 12) errors.push("exercises");
    else {
      data.exercises.forEach(function (ex) {
        if (!ex.id || !ex.promptZh || !ex.explainZh) errors.push((ex.id || "?") + ".text");
        if (ex.type === "choice") {
          if (!Array.isArray(ex.options) || ex.options.length < 3 || typeof ex.answerIndex !== "number" || !ex.options[ex.answerIndex]) errors.push(ex.id + ".choice");
        } else if (ex.type === "fill") {
          const acc = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
          if (!ex.answer || acc.indexOf(ex.answer) < 0) errors.push(ex.id + ".fill");
        } else errors.push(ex.id + ".type");
      });
    }
    if (!data || !Array.isArray(data.sources) || data.sources.length < 3) errors.push("sources");
    return errors;
  }

  function koRow(ui, ko) {
    return "<span class=\"ko-speak-row\">" + esc(ko) + (ui.glossSpeakBtnHTML ? ui.glossSpeakBtnHTML(ko) : "") + "</span>";
  }

  function flowHTML(data) {
    return "<div class=\"card bu-card\"><h3>" + esc(data.flowTitle || "怎么选") + "</h3>"
      + "<p class=\"muted\">从上往下问，答「是」就停在那一条。</p>"
      + "<ol class=\"bu-flow\">"
      + data.flow.map(function (step) {
        return "<li><div class=\"bu-flow-q\">" + esc(step.q) + "</div>"
          + "<div class=\"bu-flow-a\"><span class=\"bu-arrow\" aria-hidden=\"true\">→</span> <strong>" + esc(step.a) + "</strong></div>"
          + (step.noteZh ? "<div class=\"muted bu-flow-n\">" + esc(step.noteZh) + "</div>" : "")
          + "</li>";
      }).join("")
      + "</ol></div>";
  }

  function cardsHTML(ui, data) {
    return data.patterns.map(function (p) {
      return "<div class=\"card bu-card bu-pattern\" id=\"bu-card-" + esc(p.id) + "\">"
        + "<div class=\"bu-pattern-head\"><span class=\"bu-pattern-name\">" + esc(p.pattern) + "</span>"
        + "<span class=\"badge\">" + esc(p.register.split("，")[0].split("；")[0]) + "</span></div>"
        + "<p class=\"bu-meaning\">" + esc(p.meaningZh) + "</p>"
        + "<dl class=\"bu-rules\">"
        + "<dt>接续</dt><dd>" + esc(p.form) + "</dd>"
        + "<dt>过去时</dt><dd>" + esc(p.past) + "</dd>"
        + "<dt>后句</dt><dd>" + esc(p.command) + "</dd>"
        + "<dt>词类 / 主语</dt><dd>" + esc(p.subject) + "</dd>"
        + "<dt>语体</dt><dd>" + esc(p.register) + "</dd>"
        + "</dl>"
        + "<div class=\"bu-example\"><div class=\"bu-example-ko\">" + koRow(ui, p.example.ko) + "</div>"
        + "<div class=\"muted\">" + esc(p.example.zh) + "</div></div>"
        + (p.tipZh ? "<p class=\"muted bu-tip\">" + esc(p.tipZh) + "</p>" : "")
        + "</div>";
    }).join("");
  }

  function tableHTML(data) {
    const cols = [
      ["pattern", "说法"],
      ["meaningZh", "意思和口气"],
      ["past", "过去时"],
      ["command", "后句接命令 / 劝诱"],
      ["subject", "词类 / 主语"],
      ["register", "语体"],
    ];
    return "<div class=\"card bu-card\"><h3>对比表</h3>"
      + "<p class=\"muted\">窄屏幕上每行会变成一张小卡片。</p>"
      + "<table class=\"bu-table\"><thead><tr>"
      + cols.map(function (c) { return "<th scope=\"col\">" + esc(c[1]) + "</th>"; }).join("")
      + "</tr></thead><tbody>"
      + data.patterns.map(function (p) {
        return "<tr>" + cols.map(function (c, i) {
          const v = c[0] === "pattern" ? p.pattern : p[c[0]];
          return (i === 0 ? "<th scope=\"row\" class=\"bu-cell-name\">" : "<td data-label=\"" + esc(c[1]) + "\">") + esc(v) + (i === 0 ? "</th>" : "</td>");
        }).join("") + "</tr>";
      }).join("")
      + "</tbody></table></div>";
  }

  function exerciseHTML(ex, progress) {
    const done = !retry[ex.id] && progress[ITEM_PREFIX + ex.id];
    const cls = done ? (done.ok ? " done-ok" : " done-bad") : "";
    let body;
    if (ex.type === "choice") {
      body = "<div class=\"bu-options\">" + ex.options.map(function (opt, i) {
        const picked = done && done.pick === i ? " picked" : "";
        const right = done && i === ex.answerIndex ? " right" : "";
        return "<button type=\"button\" class=\"btn secondary bu-choice" + picked + right + "\" data-eid=\"" + esc(ex.id) + "\" data-idx=\"" + i + "\""
          + (done ? " disabled" : "") + ">" + esc(opt) + "</button>";
      }).join("") + "</div>";
    } else {
      body = "<div class=\"bu-fill-row\"><input type=\"text\" class=\"bu-fill\" data-eid=\"" + esc(ex.id) + "\" placeholder=\"你的答案\" autocomplete=\"off\""
        + (done ? " disabled value=\"" + esc(done.text || "") + "\"" : "") + " />"
        + "<button type=\"button\" class=\"btn bu-check\" data-eid=\"" + esc(ex.id) + "\"" + (done ? " disabled" : "") + ">检查</button></div>";
    }
    const feedback = done
      ? "<div class=\"bu-feedback\"><strong>" + (done.ok ? "答对了" : "再看一下") + "</strong>"
        + (done.ok ? "" : "：正确答案 " + esc(ex.type === "choice" ? ex.options[ex.answerIndex] : ex.answer))
        + "<p class=\"muted\">" + esc(ex.explainZh) + "</p>"
        + "<button type=\"button\" class=\"btn ghost bu-redo\" data-eid=\"" + esc(ex.id) + "\">再做一次</button></div>"
      : "";
    return "<div class=\"bu-exercise" + cls + "\" data-ex-id=\"" + esc(ex.id) + "\">"
      + "<div class=\"bu-q\"><span class=\"badge\">" + esc(ex.id.replace(/^q0?/, "")) + "</span> " + esc(ex.promptZh) + "</div>"
      + body + feedback + "</div>";
  }

  function drillSummary(data, progress) {
    let done = 0;
    let ok = 0;
    data.exercises.forEach(function (ex) {
      const row = progress[ITEM_PREFIX + ex.id];
      if (row) { done += 1; if (row.ok) ok += 1; }
    });
    return { done: done, ok: ok, total: data.exercises.length };
  }

  function drillHTML(data, progress) {
    const s = drillSummary(data, progress);
    return "<div class=\"card bu-card\"><h3>练习</h3>"
      + "<p class=\"muted\" id=\"bu-drill-summary\">" + esc("已做 " + s.done + " / " + s.total + "，答对 " + s.ok + "。答错的会进「复习」的错题里。") + "</p>"
      + "<button type=\"button\" class=\"btn ghost\" id=\"bu-reset\">全部重做</button></div>"
      + data.exercises.map(function (ex) { return exerciseHTML(ex, progress); }).join("");
  }

  function sourcesHTML(data) {
    return "<details class=\"card bu-card bu-sources\"><summary>核对用的来源（" + data.sources.length + "）</summary>"
      + "<p class=\"muted\">" + esc(data.originalNote || "") + "</p><ul>"
      + data.sources.map(function (s) {
        return "<li><a href=\"" + esc(s.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(s.name) + "</a></li>";
      }).join("")
      + "</ul></details>";
  }

  function notify(ui, ex, ok, picked) {
    if (!ui || typeof ui.onAnswer !== "function") return;
    const hint = pack.title;
    const prompt = ex.type === "choice"
      ? { kind: "mcq", q: ex.promptZh, options: ex.options.slice(), answerIndex: ex.answerIndex, hint: hint }
      : { kind: "fill", q: ex.promptZh, accept: (ex.accept && ex.accept.length ? ex.accept : [ex.answer]).slice(), hint: hint };
    try {
      ui.onAnswer({ panel: "grammar", itemId: ITEM_PREFIX + ex.id, ok: !!ok, prompt: prompt, answer: picked == null ? null : String(picked) });
    } catch (e) { /* never block grading */ }
  }

  function answer(ui, root, ex, ok, extra) {
    const all = readProgress();
    all[ITEM_PREFIX + ex.id] = Object.assign({ ok: !!ok, at: new Date().toISOString() }, extra);
    writeProgress(all);
    delete retry[ex.id];
    notify(ui, ex, ok, extra.pick != null ? ex.options[extra.pick] : extra.text);
    // Repaint only this question so the page does not jump.
    const node = root.querySelector(".bu-exercise[data-ex-id=\"" + ex.id + "\"]");
    if (node) {
      const holder = document.createElement("div");
      holder.innerHTML = exerciseHTML(ex, all);
      node.replaceWith(holder.firstChild);
      bindDrill(ui, root);
      const fresh = root.querySelector(".bu-exercise[data-ex-id=\"" + ex.id + "\"] .bu-redo");
      if (fresh && fresh.focus) fresh.focus({ preventScroll: true });
    }
    const s = drillSummary(pack, all);
    const el = root.querySelector("#bu-drill-summary");
    if (el) el.textContent = "已做 " + s.done + " / " + s.total + "，答对 " + s.ok + "。答错的会进「复习」的错题里。";
  }

  function findEx(id) {
    return pack.exercises.find(function (e) { return e.id === id; });
  }

  function bindDrill(ui, root) {
    root.querySelectorAll(".bu-choice").forEach(function (btn) {
      btn.onclick = function () {
        const ex = findEx(btn.getAttribute("data-eid"));
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        if (!ex || ex.type !== "choice") return;
        answer(ui, root, ex, idx === ex.answerIndex, { pick: idx });
      };
    });
    root.querySelectorAll(".bu-check").forEach(function (btn) {
      btn.onclick = function () {
        const ex = findEx(btn.getAttribute("data-eid"));
        const input = root.querySelector(".bu-fill[data-eid=\"" + btn.getAttribute("data-eid") + "\"]");
        if (!ex || !input) return;
        const val = String(input.value || "").trim();
        if (!val) { input.focus(); return; }
        answer(ui, root, ex, fillMatches(ex, val), { text: val });
      };
    });
    root.querySelectorAll(".bu-fill").forEach(function (input) {
      input.onkeydown = function (e) {
        if (e.key === "Enter") {
          const b = root.querySelector(".bu-check[data-eid=\"" + input.getAttribute("data-eid") + "\"]");
          if (b) b.click();
        }
      };
    });
    root.querySelectorAll(".bu-redo").forEach(function (btn) {
      btn.onclick = function () {
        const id = btn.getAttribute("data-eid");
        retry[id] = true;
        const ex = findEx(id);
        const node = root.querySelector(".bu-exercise[data-ex-id=\"" + id + "\"]");
        if (ex && node) {
          const holder = document.createElement("div");
          holder.innerHTML = exerciseHTML(ex, readProgress());
          node.replaceWith(holder.firstChild);
          bindDrill(ui, root);
        }
      };
    });
    const reset = root.querySelector("#bu-reset");
    if (reset) reset.onclick = function () {
      const all = readProgress();
      pack.exercises.forEach(function (ex) { delete all[ITEM_PREFIX + ex.id]; });
      writeProgress(all);
      retry = {};
      paintTab(ui, root);
    };
  }

  function paintTab(ui, root) {
    const body = root.querySelector("#bu-body");
    if (!body) return;
    const progress = readProgress();
    let html = "";
    if (tab === "flow") html = flowHTML(pack);
    else if (tab === "cards") html = cardsHTML(ui, pack);
    else if (tab === "table") html = tableHTML(pack);
    else html = drillHTML(pack, progress);
    body.innerHTML = html;
    root.querySelectorAll(".bu-tab").forEach(function (b) {
      const on = b.getAttribute("data-tab") === tab;
      b.classList.toggle("active", on);
      b.classList.toggle("secondary", !on); // same active/secondary pairing as the practice mode tabs
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (tab === "drill") bindDrill(ui, root);
  }

  function render(root, ui) {
    return loadPack(ui.siteAsset).then(function (data) {
      const errs = validatePack(data);
      if (errs.length) throw new Error("because pack invalid: " + errs.join(","));
      root.innerHTML = "<div class=\"bu-root\">"
        + "<div class=\"card bu-card bu-head\">"
        + "<button type=\"button\" class=\"btn ghost bu-back\" id=\"bu-back\">← 语法</button>"
        + "<h2>" + esc(data.title) + "</h2>"
        + "<p class=\"muted\">" + esc(data.introZh) + "</p>"
        + "<div class=\"bu-tabs\" role=\"tablist\">"
        + TABS.map(function (t) {
          return "<button type=\"button\" role=\"tab\" class=\"btn secondary bu-tab\" data-tab=\"" + t.id + "\">" + esc(t.label) + "</button>";
        }).join("")
        + "</div></div>"
        + "<div id=\"bu-body\"></div>"
        + sourcesHTML(data)
        + "</div>";
      root.querySelector("#bu-back").onclick = function () { if (typeof ui.onBack === "function") ui.onBack(); };
      root.querySelectorAll(".bu-tab").forEach(function (b) {
        b.onclick = function () { tab = b.getAttribute("data-tab"); paintTab(ui, root); };
      });
      paintTab(ui, root);
    });
  }

  global.__becauseUnit = {
    render: render,
    loadPack: loadPack,
    validatePack: validatePack,
    fillMatches: fillMatches,
    normalizeFill: normalizeFill,
    STORAGE_KEY: STORAGE_KEY,
    ITEM_PREFIX: ITEM_PREFIX,
    setTab: function (id) { if (TABS.some(function (t) { return t.id === id; })) tab = id; },
  };
})(typeof window !== "undefined" ? window : globalThis);
