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
    { id: "flow", label: "怎么选", key: "flow" },
    { id: "cards", label: "11 张卡片", key: "cards" },
    { id: "table", label: "对比表", key: "table" },
    { id: "drill", label: "练习", key: "drill" },
  ];

  let curUi = null;
  function buLang() { const l = curUi && typeof curUi.lang === "function" ? curUi.lang() : "zh"; return l === "ko" || l === "en" ? l : "zh"; }
  const BU_TEXT = {
    zh: { flow: "怎么选", cards: "11 张卡片", table: "对比表", drill: "练习", flowHint: "从上往下问，答「是」就停在那一条。", connect: "接续", past: "过去时", next: "后句", posSubj: "词类 / 主语", register: "语体", expr: "说法", meaning: "意思和口气", nextCmd: "后句接命令 / 劝诱", tableHint: "窄屏幕上每行会变成一张小卡片。", yourAnswer: "你的答案", check: "检查", correct: "答对了", againLook: "再看一下", answerIs: "：正确答案 ", redo: "再做一次", summary: "已做 {d} / {t}，答对 {o}。答错的会进「复习」的错题里。", reset: "全部重做", sources: "核对用的来源（{n}）", back: "← 语法", howTo: "怎么选" },
    ko: { flow: "고르는 법", cards: "카드 11장", table: "비교표", drill: "연습", flowHint: "위에서부터 차례로 물어보고, '예'가 나오면 그 항목에서 멈추세요. (질문은 중국어)", connect: "접속", past: "과거형", next: "뒤 문장", posSubj: "품사 / 주어", register: "문체", expr: "표현", meaning: "의미와 어감", nextCmd: "뒤 문장의 명령 / 청유", tableHint: "좁은 화면에서는 각 줄이 작은 카드로 바뀝니다.", yourAnswer: "내 답", check: "확인", correct: "정답입니다", againLook: "다시 보세요", answerIs: ": 정답 ", redo: "다시 풀기", summary: "{t}문제 중 {d}문제 풀었고 {o}문제 맞혔습니다. 틀린 문제는 '복습'의 오답에 들어갑니다.", reset: "모두 다시 풀기", sources: "확인에 사용한 출처 ({n})", back: "← 문법", howTo: "고르는 법" },
    en: { flow: "How to choose", cards: "11 cards", table: "Comparison table", drill: "Practice", flowHint: "Ask from top to bottom and stop at the first “yes”. (Questions are in Chinese.)", connect: "Attachment", past: "Past", next: "Following clause", posSubj: "Word class / subject", register: "Register", expr: "Expression", meaning: "Meaning and tone", nextCmd: "Command / suggestion after", tableHint: "On narrow screens each row becomes a small card.", yourAnswer: "Your answer", check: "Check", correct: "Correct", againLook: "Look again", answerIs: ": answer ", redo: "Try again", summary: "Done {d} / {t}, correct {o}. Missed items go to mistakes in Review.", reset: "Redo all", sources: "Sources checked ({n})", back: "← Grammar", howTo: "How to choose" },
  };
  function bt(k, vars) { let v = (BU_TEXT[buLang()] || BU_TEXT.zh)[k] || BU_TEXT.zh[k] || k; Object.keys(vars || {}).forEach(function (x) { v = v.split("{" + x + "}").join(String(vars[x])); }); return v; }
  const OPT_TR = {
    ko: { "왔어서 → 와서（-아/어서 前面一般不加过去时）": "왔어서 → 와서 (-아/어서 앞에는 보통 과거 시제를 넣지 않음)", "没有问题": "문제없음" },
    en: { "왔어서 → 와서（-아/어서 前面一般不加过去时）": "왔어서 → 와서 (-아/어서 usually has no past tense before it)", "没有问题": "No problem" },
  };
  function optLabel(opt) { const pack = OPT_TR[buLang()]; return (pack && pack[opt]) || opt; }
  function sourceName(name) {
    if (buLang() === "zh") return name;
    return String(name).replace(/国立国语院/g, "국립국어원").replace(/答复，含/g, "답변, 포함: ").replace(/答复/g, "답변").replace(/对比表/g, "비교표").replace(/研究摘要：/g, "연구 초록: ").replace(/回答/g, "대답").replace(/时的当然感/g, "때의 당연함").replace(/、/g, ", ");
  }

  function zhNote(text, kind) {
    const v = text == null ? "" : String(text);
    if (!v || buLang() === "zh") return esc(v);
    const label = buLang() === "ko" ? (kind === "tr" ? "중국어 번역: " : "중국어: ") : (kind === "tr" ? "Chinese: " : "Chinese: ");
    return '<span class="muted bu-zh-label">' + label + '</span><span lang="zh-CN">' + esc(v) + "</span>";
  }
  const TITLE_TR = { ko: "‘왜냐하면’을 나타내는 11가지 표현", en: "11 ways to say “because”" };
  const FLOW_TITLE_TR = { ko: "‘원인에서 결과로 어떻게 이어지는가’로 고르기", en: "Choose by how the cause leads to the result" };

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
    return "<div class=\"card bu-card\"><h3>" + esc(buLang() === "zh" ? (data.flowTitle || "怎么选") : FLOW_TITLE_TR[buLang()]) + "</h3>"
      + "<p class=\"muted\">" + esc(bt("flowHint")) + "</p>"
      + "<ol class=\"bu-flow\">"
      + data.flow.map(function (step) {
        return "<li><div class=\"bu-flow-q\">" + zhNote(step.q) + "</div>"
          + "<div class=\"bu-flow-a\"><span class=\"bu-arrow\" aria-hidden=\"true\">→</span> <strong>" + esc(step.a) + "</strong></div>"
          + (step.noteZh ? "<div class=\"muted bu-flow-n\">" + zhNote(step.noteZh) + "</div>" : "")
          + "</li>";
      }).join("")
      + "</ol></div>";
  }

  function cardsHTML(ui, data) {
    return data.patterns.map(function (p) {
      return "<div class=\"card bu-card bu-pattern\" id=\"bu-card-" + esc(p.id) + "\">"
        + "<div class=\"bu-pattern-head\"><span class=\"bu-pattern-name\">" + esc(p.pattern) + "</span>"
        + "<span class=\"badge\">" + (buLang() === "zh" ? esc(p.register.split("，")[0].split("；")[0]) : zhNote(p.register.split("，")[0].split("；")[0])) + "</span></div>"
        + "<p class=\"bu-meaning\">" + zhNote(p.meaningZh) + "</p>"
        + "<dl class=\"bu-rules\">"
        + "<dt>" + esc(bt("connect")) + "</dt><dd>" + zhNote(p.form) + "</dd>"
        + "<dt>" + esc(bt("past")) + "</dt><dd>" + zhNote(p.past) + "</dd>"
        + "<dt>" + esc(bt("next")) + "</dt><dd>" + zhNote(p.command) + "</dd>"
        + "<dt>" + esc(bt("posSubj")) + "</dt><dd>" + zhNote(p.subject) + "</dd>"
        + "<dt>" + esc(bt("register")) + "</dt><dd>" + zhNote(p.register) + "</dd>"
        + "</dl>"
        + "<div class=\"bu-example\"><div class=\"bu-example-ko\">" + koRow(ui, p.example.ko) + "</div>"
        + "<div class=\"muted\">" + zhNote(p.example.zh, "tr") + "</div></div>"
        + (p.tipZh ? "<p class=\"muted bu-tip\">" + zhNote(p.tipZh) + "</p>" : "")
        + "</div>";
    }).join("");
  }

  function tableHTML(data) {
    const cols = [
      ["pattern", bt("expr")],
      ["meaningZh", bt("meaning")],
      ["past", bt("past")],
      ["command", bt("nextCmd")],
      ["subject", bt("posSubj")],
      ["register", bt("register")],
    ];
    return "<div class=\"card bu-card\"><h3>" + esc(bt("table")) + "</h3>"
      + "<p class=\"muted\">" + esc(bt("tableHint")) + "</p>"
      + "<table class=\"bu-table\"><thead><tr>"
      + cols.map(function (c) { return "<th scope=\"col\">" + esc(c[1]) + "</th>"; }).join("")
      + "</tr></thead><tbody>"
      + data.patterns.map(function (p) {
        return "<tr>" + cols.map(function (c, i) {
          const v = c[0] === "pattern" ? p.pattern : p[c[0]];
          return (i === 0 ? "<th scope=\"row\" class=\"bu-cell-name\">" : "<td data-label=\"" + esc(c[1]) + "\">") + (c[0] === "pattern" ? esc(v) : zhNote(v)) + (i === 0 ? "</th>" : "</td>");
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
          + (done ? " disabled" : "") + ">" + esc(optLabel(opt)) + "</button>";
      }).join("") + "</div>";
    } else {
      body = "<div class=\"bu-fill-row\"><input type=\"text\" class=\"bu-fill\" data-eid=\"" + esc(ex.id) + "\" placeholder=\"" + esc(bt("yourAnswer")) + "\" autocomplete=\"off\""
        + (done ? " disabled value=\"" + esc(done.text || "") + "\"" : "") + " />"
        + "<button type=\"button\" class=\"btn bu-check\" data-eid=\"" + esc(ex.id) + "\"" + (done ? " disabled" : "") + ">" + esc(bt("check")) + "</button></div>";
    }
    const feedback = done
      ? "<div class=\"bu-feedback\"><strong>" + (done.ok ? esc(bt("correct")) : esc(bt("againLook"))) + "</strong>"
        + (done.ok ? "" : esc(bt("answerIs")) + esc(ex.type === "choice" ? optLabel(ex.options[ex.answerIndex]) : ex.answer))
        + "<p class=\"muted\">" + zhNote(ex.explainZh) + "</p>"
        + "<button type=\"button\" class=\"btn ghost bu-redo\" data-eid=\"" + esc(ex.id) + "\">" + esc(bt("redo")) + "</button></div>"
      : "";
    return "<div class=\"bu-exercise" + cls + "\" data-ex-id=\"" + esc(ex.id) + "\">"
      + "<div class=\"bu-q\"><span class=\"badge\">" + esc(ex.id.replace(/^q0?/, "")) + "</span> " + zhNote(ex.promptZh) + "</div>"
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
    return "<div class=\"card bu-card\"><h3>" + esc(bt("drill")) + "</h3>"
      + "<p class=\"muted\" id=\"bu-drill-summary\">" + esc(bt("summary", { d: s.done, t: s.total, o: s.ok })) + "</p>"
      + "<button type=\"button\" class=\"btn ghost\" id=\"bu-reset\">" + esc(bt("reset")) + "</button></div>"
      + data.exercises.map(function (ex) { return exerciseHTML(ex, progress); }).join("");
  }

  function sourcesHTML(data) {
    return "<details class=\"card bu-card bu-sources\"><summary>" + esc(bt("sources", { n: data.sources.length })) + "</summary>"
      + "<p class=\"muted\">" + zhNote(data.originalNote || "") + "</p><ul>"
      + data.sources.map(function (s) {
        return "<li><a href=\"" + esc(s.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(sourceName(s.name)) + "</a></li>";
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
    if (el) el.textContent = bt("summary", { d: s.done, t: s.total, o: s.ok });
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
    curUi = ui;
    return loadPack(ui.siteAsset).then(function (data) {
      const errs = validatePack(data);
      if (errs.length) throw new Error("because pack invalid: " + errs.join(","));
      root.innerHTML = "<div class=\"bu-root\">"
        + "<div class=\"card bu-card bu-head\">"
        + "<button type=\"button\" class=\"btn ghost bu-back\" id=\"bu-back\">" + esc(bt("back")) + "</button>"
        + "<h2>" + esc(buLang() === "zh" ? data.title : TITLE_TR[buLang()]) + "</h2>"
        + "<p class=\"muted\">" + zhNote(data.introZh) + "</p>"
        + "<div class=\"bu-tabs\" role=\"tablist\">"
        + TABS.map(function (t) {
          return "<button type=\"button\" role=\"tab\" class=\"btn secondary bu-tab\" data-tab=\"" + t.id + "\">" + esc(bt(t.key)) + "</button>";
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
