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

  function categoryLabel(cat) {
    if (!cat || !ui) return "";
    const lang = ui.lang();
    if (cat.label && cat.label[lang]) return cat.label[lang];
    if (cat.label && cat.label.zh) return cat.label.zh;
    return cat.id || "";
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
          + "<div class=\"muted\" style=\"margin-top:6px\">" + esc(ex.zh) + src + "</div></li>";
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
            + "\" data-eid=\"" + esc(ex.id) + "\" data-idx=\"" + i + "\">" + esc(opt) + "</button>";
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
      + "<div><strong>" + esc(ui.t("grammarPractice")) + "</strong> · <span class=\"muted\">" + esc(ex.promptZh) + "</span></div>"
      + body + status + "</div>";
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
    root.querySelectorAll(".grammar-ex-choice").forEach(function (btn) {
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
        paint(root, data);
      };
    });
    root.querySelectorAll(".grammar-ex-check").forEach(function (btn) {
      btn.onclick = function () {
        const pid = btn.getAttribute("data-pid");
        const eid = btn.getAttribute("data-eid");
        const point = data.points.find(function (p) { return p.id === pid; });
        const ex = point && (point.exercises || []).find(function (e) { return e.id === eid; });
        const input = root.querySelector(".grammar-ex-fill[data-pid=\"" + pid + "\"][data-eid=\"" + eid + "\"]");
        if (!ex || ex.type !== "fill" || !input) return;
        const val = String(input.value || "").trim();
        const ok = fillMatches(ex, val);
        recordAnswer(pid, eid, ok);
        notifyAnswer(point, ex, ok, val);
        ui.toast(ok ? ui.t("grammarExCorrect") : ui.t("grammarExWrong"));
        paint(root, data);
      };
    });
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
          return "<p>" + esc(line) + "</p>";
        }).join("");
        html += "<details class=\"card grammar-point-card\" data-point-id=\"" + esc(p.id) + "\""
          + (openId === p.id ? " open" : "") + ">"
          + "<summary><span class=\"grammar-pattern\">" + esc(p.pattern) + "</span>"
          + ui.glossSpeakBtnHTML(p.pattern)
          + " <span class=\"muted\">" + esc(pointTitle(p)) + "</span>"
          + " <span class=\"badge diff\">" + esc(topikBandLabel(p.topikBand)) + "</span></summary>"
          + "<div class=\"grammar-body\">"
          + "<div class=\"grammar-explain\"><strong>" + esc(ui.t("grammarExplain")) + "</strong>" + explain + "</div>"
          + "<div style=\"margin-top:12px\"><strong>" + esc(ui.t("grammarConjugation")) + "</strong>"
          + "<p class=\"muted\">" + esc(p.conjugation && p.conjugation.zh ? p.conjugation.zh : "") + "</p></div>"
          + "<div style=\"margin-top:12px\"><strong>" + esc(ui.t("grammarDistinction")) + "</strong>"
          + "<p class=\"muted\">" + esc(p.distinctionZh || "") + "</p></div>"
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