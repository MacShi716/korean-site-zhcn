/**
 * Grammar short-lesson panel: data/grammar/grammar-points.json
 */
(function (global) {
  const STORAGE_KEY = "koreanSite_grammar_ex_v01";
  const PACK_PATH = "data/grammar/grammar-points.json";

  let pack = null;
  let loadPromise = null;
  let ui = null;
  let searchQuery = "";
  let openId = null;
  let unitOpen = false;
  let unitPromise = null;
  let unitUrlUsed = false;

  const UNIT_VERSION = "20261229c";
  const UNIT_TEXT = {
    zh: { title: "表示「因为」的 11 种说法", hint: "-아/어서、-(으)니까、-느라고……一次对比清楚：卡片、对比表、怎么选、11 道练习。", open: "打开对比", loading: "加载中…", error: "没能打开，请刷新后再试。" },
    en: { title: "11 ways to say \"because\"", hint: "-아/어서, -(으)니까, -느라고 and more, side by side: cards, a table, how to choose, 11 drills (Chinese notes).", open: "Open", loading: "Loading…", error: "Could not open this unit. Please refresh." },
    ko: { title: "‘때문에’ 11가지 표현", hint: "-아/어서, -(으)니까, -느라고 등을 한눈에: 카드, 비교표, 고르는 법, 연습 11문제(중국어 설명).", open: "열기", loading: "불러오는 중…", error: "열 수 없습니다. 새로고침 해 주세요." },
  };

  function unitText() {
    const lang = ui && typeof ui.lang === "function" ? ui.lang() : "zh";
    return UNIT_TEXT[lang] || UNIT_TEXT.zh;
  }

  /** Cards, table and drills for the "because" unit are fetched only when the learner opens it. */
  function loadUnit() {
    if (global.__becauseUnit) return Promise.resolve(global.__becauseUnit);
    if (unitPromise) return unitPromise;
    unitPromise = new Promise(function (resolve, reject) {
      if (!document.getElementById("because-unit-css")) {
        const link = document.createElement("link");
        link.id = "because-unit-css";
        link.rel = "stylesheet";
        link.href = ui.siteAsset("because-unit.css?v=" + UNIT_VERSION);
        document.head.appendChild(link);
      }
      const script = document.createElement("script");
      script.src = ui.siteAsset("because-unit.js?v=" + UNIT_VERSION);
      script.onload = function () { resolve(global.__becauseUnit); };
      script.onerror = function () { unitPromise = null; reject(new Error("because unit load failed")); };
      document.head.appendChild(script);
    });
    return unitPromise;
  }

  /** Bring the panel top into view below the sticky app header. */
  function scrollPanelTop(root) {
    try {
      const header = document.querySelector(".app-header");
      const offset = header ? header.getBoundingClientRect().height : 0;
      const top = root.getBoundingClientRect().top + (window.pageYOffset || 0) - offset - 8;
      window.scrollTo(0, Math.max(0, top));
    } catch (e) { /* non-browser */ }
  }

  function openUnit(root, data) {
    unitOpen = true;
    const txt = unitText();
    const entry = root.querySelector("#open-because");
    if (entry) { entry.disabled = true; entry.textContent = txt.loading; }
    return loadUnit().then(function (unit) {
      return unit.render(root, Object.assign({}, ui, {
        onBack: function () { unitOpen = false; paint(root, data); scrollPanelTop(root); },
      }));
    }).then(function () {
      scrollPanelTop(root);
    }).catch(function () {
      unitOpen = false;
      paint(root, data);
      ui.toast(txt.error);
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(row));
    } catch (e) { /* ignore */ }
  }

  function recordAnswer(pointId, exId, ok) {
    const all = readProgress();
    if (!all[pointId]) all[pointId] = {};
    all[pointId][exId] = { ok: !!ok, at: new Date().toISOString() };
    writeProgress(all);
  }

  /** Spaces and end punctuation are not part of the answer (물 좀 주세요. == 물좀주세요). */
  function normalizeFill(s) {
    return String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, "").replace(/[.。!！?？~～]+$/g, "");
  }

  function fillMatches(ex, val) {
    const accept = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
    const v = normalizeFill(val);
    return !!v && accept.some(function (a) { return normalizeFill(a) === v; });
  }

  function notifyAnswer(point, ex, ok, picked) {
    if (!ui || typeof ui.onAnswer !== "function") return;
    const prompt = ex.type === "choice"
      ? { kind: "mcq", q: ex.promptZh, options: (ex.options || []).slice(), answerIndex: ex.answerIndex, hint: point.pattern }
      : { kind: "fill", q: ex.promptZh, accept: (ex.accept && ex.accept.length ? ex.accept : [ex.answer]).slice(), hint: point.pattern };
    try {
      ui.onAnswer({ panel: "grammar", itemId: point.id + "/" + ex.id, ok: !!ok, prompt: prompt, answer: picked == null ? null : String(picked) });
    } catch (e) { /* never block grading */ }
  }

  function openPoint(id) {
    openId = id ? String(id) : null;
  }

  function loadPack(siteAsset) {
    if (pack) return Promise.resolve(pack);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(siteAsset(PACK_PATH))
      .then(function (res) {
        if (!res.ok) throw new Error("grammar pack load failed");
        return res.json();
      })
      .then(function (data) {
        pack = data;
        return pack;
      });
    return loadPromise;
  }

  // 语法讲解、例句译文和部分选项是中文教学内容：韩语/英语界面标明是中文，老师能分清。
  function curLang() { return ui && typeof ui.lang === "function" ? ui.lang() : "zh"; }
  function zhNote(text, kind) {
    const v = text == null ? "" : String(text);
    if (!v) return "";
    const lang = curLang();
    if (lang === "zh") return esc0(v);
    const label = lang === "ko" ? (kind === "tr" ? "중국어 번역: " : "중국어 설명: ") : (kind === "tr" ? "Chinese: " : "Chinese note: ");
    return '<span class="muted grammar-zh-label">' + label + '</span><span lang="zh-CN">' + esc0(v) + "</span>";
  }
  function esc0(v) { return ui && ui.esc ? ui.esc(v) : String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  const OPTION_TR = {
    ko: { "命令别人做事": "다른 사람에게 시키는 명령", "只表命令": "명령만 나타냄", "只表过去": "과거만 나타냄", "终点": "도착점", "只表尊敬": "높임만 나타냄", "提出建议": "제안하기", "宾语": "목적어", "（可省略）": "(생략 가능)", "提供背景后再说": "배경을 먼저 말한 뒤 이어 말하기", "意外导致的不好结果": "예상 밖의 나쁜 결과", "无任何转折": "전환 없음", "委婉转折": "완곡한 전환", "强硬命令": "강한 명령", "表示将来的计划": "앞으로의 계획", "主语": "주어", "起点": "출발점", "纯叙述过去": "과거 사실 서술" },
    en: { "命令别人做事": "telling someone to do something", "只表命令": "command only", "只表过去": "past only", "终点": "end point", "只表尊敬": "honorific only", "提出建议": "making a suggestion", "宾语": "object", "（可省略）": "(can be omitted)", "提供背景后再说": "give background first", "意外导致的不好结果": "unexpected bad result", "无任何转折": "no contrast", "委婉转折": "soft contrast", "强硬命令": "strong command", "表示将来的计划": "future plan", "主语": "subject", "起点": "starting point", "纯叙述过去": "plain past narration" },
  };
  function optionLabel(opt) {
    const pack = OPTION_TR[curLang()];
    return (pack && pack[opt]) || opt;
  }

  function categoryLabel(cat) {
    if (!cat || !ui) return "";
    const lang = ui.lang();
    if (cat.label && cat.label[lang]) return cat.label[lang];
    if (cat.label && cat.label.zh) return cat.label.zh;
    return cat.id || "";
  }

  function patternLabel(p) {
    const lang = curLang();
    if (lang !== "zh" && /[\u4e00-\u9fff]/.test(p.pattern || "") && p.title && p.title[lang]) return p.title[lang];
    return p.pattern;
  }

  function pointTitle(p) {
    if (!p || !ui) return p && p.pattern ? p.pattern : "";
    const lang = ui.lang();
    if (p.title && p.title[lang]) return p.title[lang];
    if (p.title && p.title.zh) return p.title.zh;
    return p.pattern;
  }

  function topikBandLabel(band) {
    if (!ui) return band || "";
    if (band === "II") return ui.t("grammarTopikII");
    return ui.t("grammarTopikI");
  }

  function matchesSearch(point, q) {
    if (!q) return true;
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    const bits = [
      point.pattern,
      point.title && point.title.zh,
      point.title && point.title.ko,
      point.title && point.title.en,
      point.distinctionZh,
      point.conjugation && point.conjugation.zh,
    ];
    if (Array.isArray(point.explanationZh)) bits.push(point.explanationZh.join(" "));
    if (Array.isArray(point.examples)) {
      point.examples.forEach(function (ex) {
        bits.push(ex.ko, ex.zh);
      });
    }
    return bits.join(" ").toLowerCase().indexOf(needle) >= 0;
  }

  function usesKrdictExamples(points) {
    return (points || []).some(function (p) {
      return (p.examples || []).some(function (ex) { return ex.exampleSource === "krdict"; });
    });
  }

  function renderExamples(examples) {
    const esc = ui.esc;
    const gloss = ui.glossSpeakBtnHTML;
    return "<ul class=\"grammar-example-list\">"
      + (examples || []).map(function (ex) {
        const src = ex.exampleSource === "krdict"
          ? " <span class=\"muted\">(" + esc(ui.t("grammarKrdictEx")) + ")</span>"
          : "";
        return "<li><div class=\"grammar-example-ko\"><span class=\"ko-speak-row\">"
          + esc(ex.ko) + gloss(ex.ko) + "</span></div>"
          + "<div class=\"muted\" style=\"margin-top:6px\">" + zhNote(ex.zh, "tr") + src + "</div></li>";
      }).join("")
      + "</ul>";
  }

  function renderExercise(point, ex, progress) {
    const esc = ui.esc;
    const done = progress[point.id] && progress[point.id][ex.id];
    const cls = done ? (done.ok ? " done-ok" : " done-bad") : "";
    let body = "";
    if (ex.type === "choice") {
      body = "<div class=\"grammar-ex-options\">"
        + (ex.options || []).map(function (opt, i) {
          return "<button type=\"button\" class=\"btn secondary grammar-ex-choice\" data-pid=\"" + esc(point.id)
            + "\" data-eid=\"" + esc(ex.id) + "\" data-idx=\"" + i + "\">" + esc(optionLabel(opt)) + "</button>";
        }).join("")
        + "</div>";
    } else if (ex.type === "fill") {
      body = "<div class=\"field\" style=\"margin-top:8px\"><input type=\"text\" class=\"grammar-ex-fill\" data-pid=\""
        + esc(point.id) + "\" data-eid=\"" + esc(ex.id) + "\" placeholder=\"" + esc(ui.t("grammarFillPlaceholder"))
        + "\" /></div><button type=\"button\" class=\"btn grammar-ex-check\" data-pid=\"" + esc(point.id)
        + "\" data-eid=\"" + esc(ex.id) + "\">" + esc(ui.t("grammarExCheck")) + "</button>";
    } else {
      body = "";
    }
    const status = done
      ? "<p class=\"muted\" style=\"margin-top:8px\">" + esc(done.ok ? ui.t("grammarExCorrect") : ui.t("grammarExWrong")) + "</p>"
      : "";
    return "<div class=\"grammar-exercise" + cls + "\" data-ex-id=\"" + esc(ex.id) + "\">"
      + "<div><strong>" + esc(ui.t("grammarPractice")) + "</strong> · <span class=\"muted\">" + zhNote(ex.promptZh) + "</span></div>"
      + body + status + "</div>";
  }

  /** Re-draw only the answered exercise: the rest of the panel (open cards, other inputs, scroll) stays as it is. */
  function refreshExercise(root, data, point, ex) {
    const holder = root.querySelector(".grammar-point-card[data-point-id=\"" + cssEsc(point.id) + "\"] .grammar-exercise[data-ex-id=\"" + cssEsc(ex.id) + "\"]");
    if (!holder) { paint(root, data); return; }
    const tmp = document.createElement("div");
    tmp.innerHTML = renderExercise(point, ex, readProgress());
    const next = tmp.firstElementChild;
    if (!next) { paint(root, data); return; }
    holder.replaceWith(next);
    bindExercises(next, root, data);
  }

  function cssEsc(v) {
    return String(v).replace(/["\\]/g, "\\$&");
  }

  function bindExercises(scope, root, data) {
    scope.querySelectorAll(".grammar-ex-choice").forEach(function (btn) {
      btn.onclick = function () {
        const pid = btn.getAttribute("data-pid");
        const eid = btn.getAttribute("data-eid");
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        const point = data.points.find(function (p) { return p.id === pid; });
        const ex = point && (point.exercises || []).find(function (e) { return e.id === eid; });
        if (!ex || ex.type !== "choice") return;
        const ok = idx === ex.answerIndex;
        recordAnswer(pid, eid, ok);
        notifyAnswer(point, ex, ok, ex.options && ex.options[idx]);
        ui.toast(ok ? ui.t("grammarExCorrect") : ui.t("grammarExWrong"));
        refreshExercise(root, data, point, ex);
      };
    });
    scope.querySelectorAll(".grammar-ex-check").forEach(function (btn) {
      btn.onclick = function () {
        const pid = btn.getAttribute("data-pid");
        const eid = btn.getAttribute("data-eid");
        const point = data.points.find(function (p) { return p.id === pid; });
        const ex = point && (point.exercises || []).find(function (e) { return e.id === eid; });
        const input = root.querySelector(".grammar-ex-fill[data-pid=\"" + cssEsc(pid) + "\"][data-eid=\"" + cssEsc(eid) + "\"]");
        if (!ex || ex.type !== "fill" || !input) return;
        const val = String(input.value || "").trim();
        const ok = fillMatches(ex, val);
        recordAnswer(pid, eid, ok);
        notifyAnswer(point, ex, ok, val);
        ui.toast(ok ? ui.t("grammarExCorrect") : ui.t("grammarExWrong"));
        refreshExercise(root, data, point, ex);
      };
    });
  }

  function bindInteractions(root, data) {
    root.querySelectorAll("details.grammar-point-card").forEach(function (det) {
      det.addEventListener("toggle", function () {
        if (det.open) {
          openId = det.getAttribute("data-point-id");
          if (typeof ui.onOpenPoint === "function") ui.onOpenPoint(openId);
        }
      });
    });
    const searchEl = root.querySelector("#grammar-search-input");
    if (searchEl) {
      searchEl.value = searchQuery;
      searchEl.oninput = function () {
        searchQuery = searchEl.value || "";
        paint(root, data);
      };
    }
    bindExercises(root, root, data);
    const becauseBtn = root.querySelector("#open-because");
    if (becauseBtn) becauseBtn.onclick = function () { openUnit(root, data); };
    const practiceBtn = root.querySelector("#goto-grammar-ex");
    if (practiceBtn) practiceBtn.onclick = ui.onOpenPractice;
    root.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.onclick = function () { ui.showPanel(btn.getAttribute("data-jump")); };
    });
    if (openId) {
      const det = root.querySelector("details[data-point-id=\"" + openId + "\"]");
      if (det) det.open = true;
    }
  }

  function groupPoints(data) {
    const cats = (data.categories || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    const byCat = {};
    cats.forEach(function (c) { byCat[c.id] = []; });
    (data.points || []).slice().sort(function (a, b) {
      return (a.sort || 0) - (b.sort || 0) || String(a.pattern).localeCompare(b.pattern, "ko");
    }).forEach(function (p) {
      if (!matchesSearch(p, searchQuery)) return;
      const list = byCat[p.category] || (byCat[p.category] = []);
      list.push(p);
    });
    return { cats: cats, byCat: byCat };
  }

  function paint(el, data) {
    const esc = ui.esc;
    const progress = readProgress();
    const grouped = groupPoints(data);
  const anyKrdict = usesKrdictExamples(data.points);
    let html = "<div class=\"card\"><h2>" + esc(ui.t("grammarShortTitle")) + "</h2>"
      + "<p class=\"muted\">" + esc(ui.t("grammarShortHint")) + "</p>"
      + "<div class=\"grammar-toolbar\">"
      + "<input id=\"grammar-search-input\" class=\"grammar-search\" type=\"search\" autocomplete=\"off\""
      + " placeholder=\"" + esc(ui.t("grammarSearchPlaceholder")) + "\" />"
      + "<button type=\"button\" class=\"btn secondary\" id=\"goto-grammar-ex\">"
      + esc(ui.t("nav_practice")) + " · " + esc(ui.t("nav_grammar")) + "</button>"
      + "<button type=\"button\" class=\"btn ghost\" data-jump=\"materials\">"
      + esc(ui.t("nav_materials")) + "</button>"
      + "</div>";
    if (anyKrdict) {
      html += "<p class=\"dict-credit muted\">" + esc(ui.t("grammarKrdictNote")) + "</p>";
    }
    html += "<p class=\"muted\">" + esc(ui.tf("grammarPointCount", { n: (data.points || []).length })) + "</p></div>";
    const ut = unitText();
    html += "<div class=\"card because-entry\"><div class=\"because-entry-text\"><strong>" + esc(ut.title) + "</strong>"
      + "<p class=\"muted\">" + esc(ut.hint) + "</p></div>"
      + "<button type=\"button\" class=\"btn\" id=\"open-because\">" + esc(ut.open) + "</button></div>";

    let shown = 0;
    grouped.cats.forEach(function (cat) {
      const list = grouped.byCat[cat.id] || [];
      if (!list.length) return;
      shown += list.length;
      html += "<h3 class=\"grammar-group-title\">" + esc(categoryLabel(cat))
        + " <span class=\"badge\">" + esc(topikBandLabel(cat.topikBand || "I")) + "</span></h3>";
      list.forEach(function (p) {
        const exHtml = (p.exercises || []).map(function (ex) {
          return renderExercise(p, ex, progress);
        }).join("");
        const explain = (p.explanationZh || []).map(function (line) {
          return "<p>" + zhNote(line) + "</p>";
        }).join("");
        html += "<details class=\"card grammar-point-card\" data-point-id=\"" + esc(p.id) + "\""
          + (openId === p.id ? " open" : "") + ">"
          + "<summary><span class=\"grammar-pattern\">" + esc(patternLabel(p)) + "</span>"
          + ui.glossSpeakBtnHTML(p.pattern)
          + " <span class=\"muted\">" + esc(pointTitle(p)) + "</span>"
          + " <span class=\"badge diff\">" + esc(topikBandLabel(p.topikBand)) + "</span></summary>"
          + "<div class=\"grammar-body\">"
          + "<div class=\"grammar-explain\"><strong>" + esc(ui.t("grammarExplain")) + "</strong>" + explain + "</div>"
          + "<div style=\"margin-top:12px\"><strong>" + esc(ui.t("grammarConjugation")) + "</strong>"
          + "<p class=\"muted\">" + zhNote(p.conjugation && p.conjugation.zh ? p.conjugation.zh : "") + "</p></div>"
          + "<div style=\"margin-top:12px\"><strong>" + esc(ui.t("grammarDistinction")) + "</strong>"
          + "<p class=\"muted\">" + zhNote(p.distinctionZh || "") + "</p></div>"
          + "<div style=\"margin-top:12px\"><strong>" + esc(ui.t("grammarExamples")) + "</strong>"
          + renderExamples(p.examples) + "</div>"
          + exHtml
          + "</div></details>";
      });
    });

    if (!shown) {
      html += "<div class=\"card empty\"><p class=\"muted\">" + esc(ui.t("grammarNoResults")) + "</p></div>";
    }

    el.innerHTML = html;
    bindInteractions(el, data);
  }

  function renderPanel(el, hooks) {
    ui = hooks;
    el.innerHTML = "<div class=\"card\"><p class=\"muted\">" + hooks.esc(hooks.t("grammarLoading")) + "</p></div>";
    return loadPack(hooks.siteAsset).then(function (data) {
      let wantUnit = unitOpen;
      if (!unitUrlUsed) {
        unitUrlUsed = true;
        try { wantUnit = wantUnit || new URLSearchParams(location.search).get("unit") === "because"; } catch (e) { /* no location */ }
      }
      if (wantUnit) return openUnit(el, data);
      paint(el, data);
    }).catch(function () {
      el.innerHTML = "<div class=\"card\"><p class=\"muted\">" + hooks.esc(hooks.t("grammarLoadError")) + "</p></div>";
    });
  }

  function validatePoint(point) {
    const errors = [];
    if (!point || typeof point !== "object") errors.push("point missing");
    else {
      if (!point.id) errors.push("id");
      if (!point.pattern) errors.push("pattern");
      if (!point.category) errors.push("category");
      if (!Array.isArray(point.explanationZh) || point.explanationZh.length < 3) errors.push("explanationZh");
      if (!Array.isArray(point.examples) || point.examples.length < 3) errors.push("examples");
      else {
        point.examples.forEach(function (ex, i) {
          if (!ex.ko || !ex.zh) errors.push("example." + i);
        });
      }
      if (!Array.isArray(point.exercises) || point.exercises.length < 2) errors.push("exercises");
      else {
        point.exercises.forEach(function (ex, i) {
          if (ex.type === "fill") {
            const acc = ex.accept && ex.accept.length ? ex.accept : [ex.answer];
            if (!acc.includes(ex.answer)) errors.push("fill.accept." + i);
          }
        });
      }
    }
    return errors;
  }

  global.__grammarPanelClient = {
    loadPack: loadPack,
    renderPanel: renderPanel,
    validatePoint: validatePoint,
    fillMatches: fillMatches,
    normalizeFill: normalizeFill,
    openPoint: openPoint,
    getOpenId: function () { return openId; },
    getPack: function () { return pack; },
    STORAGE_KEY: STORAGE_KEY,
  };
})(typeof window !== "undefined" ? window : globalThis);