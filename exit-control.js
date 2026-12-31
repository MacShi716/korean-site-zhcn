/* 全站退出：页头「退出」、Esc、弹窗 / 学习模式 / 子页面分层离开。
 * 不清除学习记录，不退出账号。顶层页关不掉标签时显示已退出，并可重新进入。 */
(function (global) {
  "use strict";

  var LABELS = {
    zh: {
      exit: "退出",
      reenter: "重新进入",
      exitedTitle: "已退出",
      exitedBody: "学习记录还在本机，账号没有退出。可以重新进入继续学习。",
      overlay: "已退出当前窗口",
      mode: "已退出当前学习",
      panel: "已回到练习首页",
      page: "已离开当前页面",
      menu: "已关闭菜单",
      site: "已退出本站",
      stay: "浏览器不能关闭此页，已停在退出状态"
    },
    ko: {
      exit: "나가기",
      reenter: "다시 들어가기",
      exitedTitle: "나갔습니다",
      exitedBody: "학습 기록은 이 기기에 남아 있고, 계정은 그대로입니다. 다시 들어가 이어서 공부할 수 있어요.",
      overlay: "창을 닫았습니다",
      mode: "학습을 나갔습니다",
      panel: "연습 첫 화면으로 돌아갔습니다",
      page: "이 페이지를 나갔습니다",
      menu: "메뉴를 닫았습니다",
      site: "사이트에서 나갔습니다",
      stay: "브라우저가 이 페이지를 닫지 못해 나간 상태로 둡니다"
    },
    en: {
      exit: "Exit",
      reenter: "Enter again",
      exitedTitle: "Exited",
      exitedBody: "Learning records stay on this device, and you are still signed in. Enter again to keep studying.",
      overlay: "Closed this window",
      mode: "Left this exercise",
      panel: "Back to practice",
      page: "Left this page",
      menu: "Closed the menu",
      site: "Left this site",
      stay: "This tab could not be closed, so the site is now in the exited state"
    }
  };

  var liveTimer = 0;
  var wired = false;

  function langOf(doc) {
    var l = String((doc.documentElement && doc.documentElement.lang) || "zh").toLowerCase();
    if (l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("en") === 0) return "en";
    return "zh";
  }
  function t(key) {
    var pack = LABELS[langOf(document)] || LABELS.zh;
    return pack[key] || LABELS.zh[key] || key;
  }
  function visible(el) {
    if (!el || el.hidden) return false;
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return false;
    var st = global.getComputedStyle ? global.getComputedStyle(el) : null;
    if (st && (st.display === "none" || st.visibility === "hidden")) return false;
    return true;
  }
  function clickIf(sel) {
    var el = document.querySelector(sel);
    if (!el || el.disabled) return false;
    el.click();
    return true;
  }
  function feedback(msg) {
    var toast = document.getElementById("toast");
    if (toast) {
      toast.textContent = msg;
      toast.classList.add("show");
      global.clearTimeout(liveTimer);
      liveTimer = global.setTimeout(function () { toast.classList.remove("show"); }, 1800);
    }
    var live = document.getElementById("site-exit-live");
    if (!live) {
      live = document.createElement("div");
      live.id = "site-exit-live";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      document.body.appendChild(live);
    }
    live.textContent = msg;
    live.classList.add("show");
    global.clearTimeout(liveTimer);
    liveTimer = global.setTimeout(function () {
      live.classList.remove("show");
      if (toast) toast.classList.remove("show");
    }, 1800);
    var btn = document.getElementById("site-exit-btn");
    if (btn) {
      btn.setAttribute("data-exit-flash", "1");
      global.setTimeout(function () { btn.removeAttribute("data-exit-flash"); }, 240);
    }
  }
  function paintButton() {
    var btn = document.getElementById("site-exit-btn");
    if (!btn) return;
    btn.textContent = t("exit");
    btn.setAttribute("aria-label", t("exit"));
    btn.title = t("exit") + " (Esc)";
  }
  function ensureButton() {
    if (document.getElementById("site-exit-btn")) {
      paintButton();
      return;
    }
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "site-exit-btn";
    btn.id = "site-exit-btn";
    var host = document.querySelector(".header-actions")
      || document.querySelector(".auth-topbar")
      || document.querySelector(".site-exit-404")
      || document.body;
    if (host.classList && host.classList.contains("header-actions")) host.insertBefore(btn, host.firstChild);
    else host.appendChild(btn);
    paintButton();
  }
  function homeHref() {
    var path = location.pathname || "/";
    if (/\/auth\//.test(path)) return "../index.html";
    var home = document.getElementById("home");
    if (home && home.getAttribute("href")) return home.getAttribute("href");
    return "index.html";
  }
  function pageKind() {
    var path = location.pathname || "";
    if (document.getElementById("panel-practice")) return "home";
    if (/translate\.html$/i.test(path) || document.getElementById("panel-translate")) return "translate";
    if (/nebula\.html$/i.test(path) || document.getElementById("panel-nebula")) return "nebula";
    if (/\/auth\//.test(path) || document.body.classList.contains("auth-page")) return "auth";
    if (document.getElementById("home") && document.getElementById("t")) return "notfound";
    return "other";
  }
  function closeDrawer() {
    if (!document.body.classList.contains("nav-open")) return false;
    document.body.classList.remove("nav-open");
    var toggle = document.getElementById("nav-toggle");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      try { toggle.focus(); } catch (e) { /* ignore */ }
    }
    return true;
  }
  function closeTopOverlay() {
    if (visible(document.getElementById("sc-overlay"))) {
      return clickIf("#sc-ov-close") || clickIf("#sc-overlay .sc-ov-close");
    }
    var seoul = document.getElementById("seoul3d-overlay");
    if (seoul && !seoul.hidden) {
      return clickIf("#seoul3d-card-close");
    }
    if (document.getElementById("placement-modal")) {
      return clickIf("#placement-close");
    }
    var gate = document.getElementById("auth-gate");
    if (gate && !gate.hidden && gate.innerHTML) {
      return clickIf("#auth-gate .auth-close") || clickIf("#auth-gate [data-exit]");
    }
    var dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
    for (var i = dialogs.length - 1; i >= 0; i--) {
      var d = dialogs[i];
      if (!visible(d) || d.id === "auth-gate" || d.id === "site-exited") continue;
      var closer = d.querySelector("[data-exit], .site-exit-dialog-btn, #placement-close, #sc-ov-close, #seoul3d-card-close, .auth-close");
      if (closer) { closer.click(); return true; }
    }
    return false;
  }
  function currentPanel() {
    var ks = global.__koreanSite;
    if (ks && typeof ks.getCurrentPanel === "function") return ks.getCurrentPanel() || "";
    var active = document.querySelector(".panel.active");
    return active && active.getAttribute("data-panel") ? active.getAttribute("data-panel") : "";
  }
  function exitLearningMode() {
    if (clickIf("#vp-exit") || clickIf("#ov-exit") || clickIf("#q-exit")) return true;
    var panel = currentPanel();
    var ks = global.__koreanSite;
    if ((!panel || panel === "practice") && ks && typeof ks.endSession === "function") {
      var session = ks.session;
      var quiz = typeof ks.getQuiz === "function" ? ks.getQuiz() : null;
      if ((session && session.phase) || quiz) {
        ks.endSession();
        return true;
      }
    } else if ((!panel || panel === "practice") && clickIf("#session-end")) {
      return true;
    }
    if (!panel || panel === "topik-mock") {
      var topik = global.__topikMock;
      if (topik && typeof topik.exitExam === "function" && topik.exitExam()) return true;
    }
    return false;
  }
  function leaveSubpage() {
    var kind = pageKind();
    if (kind === "home") {
      var ks = global.__koreanSite;
      var panel = currentPanel();
      if (panel && panel !== "practice" && ks && typeof ks.showPanel === "function") {
        ks.showPanel("practice");
        return true;
      }
      return false;
    }
    if (kind === "translate" || kind === "nebula" || kind === "auth" || kind === "notfound" || kind === "other") {
      location.assign(homeHref());
      return true;
    }
    return false;
  }
  function showExitedState() {
    var wrap = document.getElementById("site-exited");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "site-exited";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-labelledby", "site-exited-title");
      wrap.innerHTML = '<div class="site-exited-card">'
        + '<h2 id="site-exited-title"></h2>'
        + '<p id="site-exited-body"></p>'
        + '<button type="button" id="site-reenter-btn"></button>'
        + "</div>";
      document.body.appendChild(wrap);
      wrap.querySelector("#site-reenter-btn").onclick = reenterSite;
    }
    wrap.hidden = false;
    wrap.querySelector("#site-exited-title").textContent = t("exitedTitle");
    wrap.querySelector("#site-exited-body").textContent = t("exitedBody");
    wrap.querySelector("#site-reenter-btn").textContent = t("reenter");
    document.body.classList.add("site-exited-lock");
    try { wrap.querySelector("#site-reenter-btn").focus(); } catch (e) { /* ignore */ }
    feedback(t("stay"));
  }
  function reenterSite() {
    var wrap = document.getElementById("site-exited");
    if (wrap) wrap.hidden = true;
    document.body.classList.remove("site-exited-lock");
    feedback(t("reenter"));
    var main = document.getElementById("main-content") || document.querySelector("main");
    if (main && main.focus) try { main.focus(); } catch (e) { /* ignore */ }
  }
  function leaveTopLevel() {
    feedback(t("site"));
    var closed = false;
    try { global.close(); } catch (e) { /* ignore */ }
    try { closed = !!global.closed; } catch (e2) { closed = false; }
    if (closed) return;
    global.setTimeout(function () {
      var stillOpen = true;
      try { stillOpen = !global.closed; } catch (e3) { stillOpen = true; }
      if (stillOpen) showExitedState();
    }, 80);
  }
  function isExited() {
    var wrap = document.getElementById("site-exited");
    return !!(wrap && !wrap.hidden);
  }
  function exitNow() {
    if (isExited()) {
      feedback(t("exitedTitle"));
      return "exited";
    }
    if (closeTopOverlay()) {
      feedback(t("overlay"));
      return "overlay";
    }
    if (closeDrawer()) {
      feedback(t("menu"));
      return "menu";
    }
    if (exitLearningMode()) {
      feedback(t("mode"));
      return "mode";
    }
    if (leaveSubpage()) {
      feedback(pageKind() === "home" ? t("panel") : t("page"));
      return "page";
    }
    leaveTopLevel();
    return "site";
  }
  function onKey(ev) {
    if (ev.defaultPrevented) return;
    if (ev.key !== "Escape" && ev.key !== "Esc") return;
    if (ev.isComposing) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    exitNow();
  }
  function onClick(ev) {
    var btn = ev.target && ev.target.closest && ev.target.closest("#site-exit-btn");
    if (!btn) return;
    ev.preventDefault();
    exitNow();
  }
  function boot() {
    if (!document.body) return;
    ensureButton();
    paintButton();
    if (wired) return;
    wired = true;
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey, true);
    if (typeof MutationObserver === "function") {
      new MutationObserver(paintButton).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
  }

  global.KoreanSiteExit = {
    exitNow: exitNow,
    reenterSite: reenterSite,
    labels: LABELS
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : globalThis);
