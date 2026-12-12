/**
 * 全站交互反馈（第七轮）：答题对错微动效、连击/打卡弹出、统一 Toast、可静音的 Web Audio 柔和提示音。
 * 零依赖、零外链、零音频文件；所有声音由 Web Audio 现场合成。不支持或被拦时静默降级，从不抛错。
 * 非 ESM 代码（app.js、translate.js、各面板）通过 window.koreanSiteFeedback 调用；也可 ESM 导入纯函数做单测。
 */
export const SOUND_KEY = "koreanSite_sound_enabled_v1";
export const FX_CORRECT = "kb-fx-correct";
export const FX_WRONG = "kb-fx-wrong";
export const FX_MS = 700;

export const LABELS = {
  zh: { sound: "音效", on: "开", off: "关", soundOn: "音效已开启", soundOff: "音效已关闭", combo: "🔥 {n} 连击！", checkin: "✅ 今日打卡成功", goal: "🎉 今日目标完成！", step: "📅 今日学习 {d}/{t} 步", allDone: "🎉 今日学习全部完成！", done: "📝 交卷完成，看看结果吧" },
  ko: { sound: "효과음", on: "켜짐", off: "꺼짐", soundOn: "효과음을 켰어요", soundOff: "효과음을 껐어요", combo: "🔥 {n}연속 정답!", checkin: "✅ 오늘 출석 완료", goal: "🎉 오늘 목표 달성!", step: "📅 오늘의 학습 {d}/{t}단계", allDone: "🎉 오늘의 학습을 모두 끝냈어요!", done: "📝 제출 완료! 결과를 확인해 보세요" },
  en: { sound: "Sound", on: "on", off: "off", soundOn: "Sound on", soundOff: "Sound off", combo: "🔥 {n} in a row!", checkin: "✅ Checked in today", goal: "🎉 Daily goal done!", step: "📅 Today: {d}/{t} steps", allDone: "🎉 All of today's steps done!", done: "📝 Submitted. Check your results" }
};

/** 每个音型：[频率 Hz, 起始秒, 时长秒]；波形与音量都很轻柔（0.03~0.07）。 */
export const SOUND_PATTERNS = {
  correct: { type: "triangle", vol: 0.06, notes: [[523.25, 0, 0.13], [659.25, 0.09, 0.18]] },
  wrong: { type: "sine", vol: 0.05, notes: [[233.08, 0, 0.14], [196.0, 0.1, 0.2]] },
  combo: { type: "triangle", vol: 0.055, notes: [[523.25, 0, 0.12], [659.25, 0.07, 0.12], [783.99, 0.14, 0.22]] },
  checkin: { type: "sine", vol: 0.06, notes: [[587.33, 0, 0.14], [739.99, 0.08, 0.14], [880.0, 0.16, 0.26]] },
  tap: { type: "sine", vol: 0.03, notes: [[880.0, 0, 0.06]] },
  toast: { type: "sine", vol: 0.03, notes: [[783.99, 0, 0.07]] }
};

export function readSoundEnabled(storage) {
  try { return !storage || storage.getItem(SOUND_KEY) !== "0"; } catch { return true; }
}
export function writeSoundEnabled(storage, on) {
  try { if (storage) storage.setItem(SOUND_KEY, on ? "1" : "0"); return true; } catch { return false; }
}
/** 3、5、10 连击，之后每 10 连击弹一次。 */
export function isComboMilestone(n) {
  n = Number(n) || 0;
  return n === 3 || n === 5 || (n >= 10 && n % 10 === 0);
}
export function langOf(doc) {
  const l = String((doc && doc.documentElement && doc.documentElement.lang) || "zh").toLowerCase();
  if (l.indexOf("ko") === 0) return "ko";
  if (l.indexOf("en") === 0) return "en";
  return "zh";
}
export function fmt(s, vars) {
  return String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
}
export function label(lang, key, vars) {
  const pack = LABELS[lang] || LABELS.zh;
  return fmt(pack[key] != null ? pack[key] : LABELS.zh[key] || key, vars);
}

/** 建一个反馈实例；win/doc/storage 都可注入，方便单测。 */
export function createFeedback(opts = {}) {
  const win = opts.win || (typeof window !== "undefined" ? window : null);
  const doc = opts.doc || (win && win.document) || null;
  const storage = opts.storage !== undefined ? opts.storage : (() => { try { return win && win.localStorage; } catch { return null; } })();
  const state = { enabled: readSoundEnabled(storage), combo: 0, ctx: null, activated: false, played: [], fxDone: typeof WeakSet !== "undefined" ? new WeakSet() : null, toastTimer: 0, burstTimer: 0 };

  function reducedMotion() {
    try { return !!(win && win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch { return false; }
  }
  function lang() { return langOf(doc); }

  // ---------- 声音 ----------
  function audioCtx() {
    if (!win) return null;
    if (state.ctx) return state.ctx;
    const AC = win.AudioContext || win.webkitAudioContext;
    if (typeof AC !== "function") return null;
    // 只在用户真正操作过页面后才建 AudioContext，避免自动播放策略的警告。
    const ua = win.navigator && win.navigator.userActivation;
    if (!state.activated && !(ua && ua.hasBeenActive)) return null;
    try { state.ctx = new AC(); } catch { state.ctx = null; }
    return state.ctx;
  }
  function play(name) {
    const pat = SOUND_PATTERNS[name];
    if (!pat || !state.enabled) return false;
    state.played.push(name);
    if (state.played.length > 30) state.played.shift();
    try {
      const ctx = audioCtx();
      if (!ctx) return false;
      if (ctx.state === "suspended" && ctx.resume) { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch { /* ignore */ } }
      const t0 = ctx.currentTime + 0.01;
      for (const [freq, at, dur] of pat.notes) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = pat.type;
        osc.frequency.setValueAtTime(freq, t0 + at);
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.linearRampToValueAtTime(pat.vol, t0 + at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0 + at); osc.stop(t0 + at + dur + 0.03);
      }
      return true;
    } catch { return false; }
  }
  function setSoundEnabled(on) {
    state.enabled = !!on;
    writeSoundEnabled(storage, state.enabled);
    paintSoundToggles();
    return state.enabled;
  }

  // ---------- 微动效 ----------
  function flash(el, cls) {
    if (!el || !el.classList) return false;
    el.classList.remove(FX_CORRECT, FX_WRONG);
    void el.offsetWidth; // 重触发动画
    el.classList.add(cls);
    if (state.fxDone) state.fxDone.add(el);
    clearTimeout(el._kbFxT);
    const done = () => { el.classList.remove(cls); clearTimeout(el._kbFxT); el.removeEventListener("animationend", done); };
    el.addEventListener("animationend", done);
    el._kbFxT = setTimeout(done, reducedMotion() ? 900 : FX_MS + 200);
    return true;
  }
  function visible(el) { return !!(el && el.isConnected !== false && el.getClientRects && el.getClientRects().length); }
  const AUTO_OK = ".result-ok, .choice.correct, button.correct, .is-correct";
  const AUTO_BAD = ".result-bad, .choice.wrong, button.wrong, .is-wrong";
  function autoTargets() {
    if (!doc) return [];
    const out = [];
    const pick = (sel, cls) => doc.querySelectorAll(sel).forEach((el) => {
      if (state.fxDone && state.fxDone.has(el)) return;
      if (el.closest && el.closest("[hidden], .panel:not(.active), #kb-fx-burst, .toast")) return;
      if (visible(el)) out.push([el, cls]);
    });
    pick(AUTO_OK, FX_CORRECT); pick(AUTO_BAD, FX_WRONG);
    return out;
  }
  function resolveTargets(target, ok) {
    let t = typeof target === "function" ? target() : target;
    if (typeof t === "string") t = doc ? Array.from(doc.querySelectorAll(t)) : [];
    if (t && !Array.isArray(t)) t = [t];
    if (!t || !t.length) return autoTargets();
    return t.filter(Boolean).map((el) => [el, el.matches && el.matches(AUTO_BAD) ? FX_WRONG : el.matches && el.matches(AUTO_OK) ? FX_CORRECT : (ok ? FX_CORRECT : FX_WRONG)]);
  }
  function later(fn) {
    const raf = win && win.requestAnimationFrame ? win.requestAnimationFrame.bind(win) : (f) => setTimeout(f, 16);
    raf(() => raf(() => { try { fn(); } catch { /* ignore */ } }));
  }
  /** 作答反馈：ok 对/错；opts.target 元素/选择器/函数（缺省自动找刚渲染出来的对错标记）；opts.combo=false 不计连击。 */
  function answer(ok, o = {}) {
    ok = !!ok;
    if (o.sound !== false) play(ok ? "correct" : "wrong");
    let milestone = 0;
    if (o.combo !== false) {
      state.combo = ok ? state.combo + 1 : 0;
      if (ok && isComboMilestone(state.combo)) milestone = state.combo;
    }
    later(() => {
      for (const [el, cls] of resolveTargets(o.target, ok)) flash(el, cls);
      if (milestone) { burst(label(lang(), "combo", { n: milestone }), "combo"); setTimeout(() => play("combo"), 180); }
    });
    return { ok, combo: state.combo, milestone };
  }
  function resetCombo() { state.combo = 0; }

  // ---------- 弹出徽章（连击/打卡） ----------
  function burstEl() {
    if (!doc || !doc.body) return null;
    let el = doc.getElementById("kb-fx-burst");
    if (!el) {
      el = doc.createElement("div");
      el.id = "kb-fx-burst";
      el.className = "kb-fx-burst";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("aria-atomic", "true");
      doc.body.appendChild(el);
    }
    return el;
  }
  function burst(text, kind) {
    const el = burstEl();
    if (!el) return null;
    el.textContent = text;
    el.setAttribute("data-kind", kind || "combo");
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(state.burstTimer);
    state.burstTimer = setTimeout(() => el.classList.remove("show"), 1800);
    return el;
  }
  /** 打卡/完成反馈：kind = checkin | goal | step | allDone。 */
  function checkin(kind, vars) {
    const k = LABELS.zh[kind] ? kind : "checkin";
    const el = burst(label(lang(), k, vars), k);
    play("checkin");
    return el;
  }

  // ---------- Toast（单槽位，新消息替换旧消息） ----------
  function toastEl() {
    if (!doc || !doc.body) return null;
    let el = doc.getElementById("toast");
    if (!el) {
      el = doc.createElement("div");
      el.id = "toast";
      el.className = "toast";
      doc.body.appendChild(el);
    }
    if (el.getAttribute("role") !== "status") el.setAttribute("role", "status");
    if (el.getAttribute("aria-live") !== "polite") el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-atomic", "true");
    el.classList.add("kb-toast");
    return el;
  }
  function toast(msg, o = {}) {
    if (typeof o === "number") o = { ms: o };
    const el = toastEl();
    if (!el) return null;
    el.textContent = String(msg == null ? "" : msg);
    el.classList.remove("show", "kb-toast-pop");
    void el.offsetWidth;
    el.classList.add("show", "kb-toast-pop");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove("show", "kb-toast-pop"), o.ms || 2200);
    if (o.sound) play(typeof o.sound === "string" ? o.sound : "toast");
    return el;
  }

  // ---------- 音效开关（侧栏底部，不算菜单项） ----------
  function paintSoundToggles() {
    if (!doc) return;
    const lg = lang();
    doc.querySelectorAll("[data-kb-sound-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", state.enabled ? "true" : "false");
      const txt = label(lg, "sound") + "：" + label(lg, state.enabled ? "on" : "off");
      b.setAttribute("aria-label", txt);
      b.title = txt;
      b.innerHTML = '<span class="ico" aria-hidden="true">' + (state.enabled ? "🔊" : "🔇") + "</span><span>" + txt.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])) + "</span>";
    });
  }
  function mountSoundToggle() {
    if (!doc) return null;
    const nav = doc.getElementById("main-nav");
    if (!nav) return null;
    let b = nav.querySelector("[data-kb-sound-toggle]");
    if (!b) {
      b = doc.createElement("button");
      b.type = "button";
      b.className = "kb-sound-toggle";
      b.setAttribute("data-kb-sound-toggle", "");
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const on = setSoundEnabled(!state.enabled);
        state.activated = true;
        toast(label(lang(), on ? "soundOn" : "soundOff"), { sound: on ? "tap" : false });
      });
      nav.appendChild(b);
    } else if (b !== nav.lastElementChild) nav.appendChild(b);
    paintSoundToggles();
    return b;
  }
  function install() {
    if (!doc) return;
    const markActive = () => { state.activated = true; };
    try {
      doc.addEventListener("pointerdown", markActive, { capture: true, passive: true });
      doc.addEventListener("keydown", markActive, { capture: true, passive: true });
    } catch { /* ignore */ }
    const boot = () => {
      toastEl();
      mountSoundToggle();
      const nav = doc.getElementById("main-nav");
      if (typeof MutationObserver !== "undefined") {
        if (nav) new MutationObserver(() => { if (!nav.querySelector("[data-kb-sound-toggle]") || nav.lastElementChild && !nav.lastElementChild.hasAttribute("data-kb-sound-toggle")) mountSoundToggle(); }).observe(nav, { childList: true });
        new MutationObserver(paintSoundToggles).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
      }
    };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  return {
    answer, resetCombo, burst, checkin, toast, play, flash,
    isSoundEnabled: () => state.enabled, setSoundEnabled, toggleSound: () => setSoundEnabled(!state.enabled),
    mountSoundToggle, install, reducedMotion,
    get combo() { return state.combo; },
    get played() { return state.played.slice(); }
  };
}

if (typeof window !== "undefined" && typeof document !== "undefined" && !window.koreanSiteFeedback) {
  const fb = createFeedback();
  window.koreanSiteFeedback = fb;
  fb.install();
}
