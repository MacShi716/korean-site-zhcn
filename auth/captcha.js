/**
 * Optional CAPTCHA for Supabase Auth (Cloudflare Turnstile first, hCaptcha second).
 *
 * Off by default: with no captcha.provider / captcha.siteKey in public-config.js,
 * nothing third-party is loaded and auth calls carry no captchaToken.
 * Only the public *site key* belongs in the repo; the secret key lives in the
 * Supabase Dashboard (Authentication → Bot and Abuse Protection).
 */

export const CAPTCHA_PROVIDERS = {
  turnstile: {
    label: "Cloudflare Turnstile",
    scriptUrl: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    global: "turnstile",
  },
  hcaptcha: {
    label: "hCaptcha",
    scriptUrl: "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off",
    global: "hcaptcha",
  },
};

const SITE_KEY_RE = /^[A-Za-z0-9_-]{8,128}$/;

/**
 * Returns { provider, siteKey, enforced } when CAPTCHA is configured, otherwise null.
 * enforced:false means Supabase Auth is not checking tokens yet: the widget is shown,
 * but a missing token (widget blocked or slow, e.g. on some networks) does not stop
 * the request. Set enforced:true (the default) once the secret is saved in Supabase.
 */
export function captchaSettings(config) {
  const raw = config && typeof config === "object" ? config.captcha : null;
  if (!raw || typeof raw !== "object") return null;
  const provider = String(raw.provider || "").trim().toLowerCase();
  const siteKey = String(raw.siteKey || "").trim();
  if (!CAPTCHA_PROVIDERS[provider]) return null;
  if (!SITE_KEY_RE.test(siteKey)) return null;
  return { provider, siteKey, enforced: raw.enforced !== false };
}

export function captchaEnabled(config) {
  return captchaSettings(config) !== null;
}

/** A captcha that never asks for anything (used when CAPTCHA is off). */
export const NO_CAPTCHA = Object.freeze({
  enabled: false,
  enforced: false,
  async getToken() { return null; },
  reset() {},
});

/**
 * Browser widget controller. Loads the provider script lazily on mount().
 * getToken() resolves to the current token or null (user has not passed yet / expired).
 * reset() must be called after every auth request: tokens are single-use.
 */
export function createCaptchaController(config, env = {}) {
  const settings = captchaSettings(config);
  if (!settings) return NO_CAPTCHA;
  const win = env.window || globalThis.window;
  const doc = env.document || globalThis.document;
  const meta = CAPTCHA_PROVIDERS[settings.provider];
  let token = null;
  let widgetId = null;
  let scriptPromise = null;
  let onChange = typeof env.onChange === "function" ? env.onChange : () => {};

  function api() {
    return win ? win[meta.global] : null;
  }

  function loadScript() {
    if (api()) return Promise.resolve(api());
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise((resolve, reject) => {
      const s = doc.createElement("script");
      s.src = meta.scriptUrl;
      s.async = true;
      s.defer = true;
      s.dataset.authCaptcha = settings.provider;
      s.onload = () => (api() ? resolve(api()) : reject(new Error("captcha_unavailable")));
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error("captcha_unavailable"));
      };
      doc.head.append(s);
    });
    return scriptPromise;
  }

  function setToken(next, state) {
    token = next || null;
    onChange(state);
  }

  return {
    enabled: true,
    enforced: settings.enforced,
    provider: settings.provider,
    providerLabel: meta.label,
    setOnChange(fn) { onChange = typeof fn === "function" ? fn : () => {}; },
    async mount(container) {
      const lib = await loadScript();
      const opts = {
        sitekey: settings.siteKey,
        callback: (t) => setToken(t, "ready"),
        "expired-callback": () => setToken(null, "expired"),
        "error-callback": () => setToken(null, "error"),
      };
      if (settings.provider === "turnstile") {
        opts.language = "zh-cn";
        opts["timeout-callback"] = () => setToken(null, "expired");
      } else {
        opts.hl = "zh-CN";
      }
      widgetId = lib.render(container, opts);
      return widgetId;
    },
    async getToken() {
      return token;
    },
    reset() {
      token = null;
      const lib = api();
      if (lib && widgetId !== null && typeof lib.reset === "function") {
        try { lib.reset(widgetId); } catch { /* widget gone */ }
      }
      onChange("reset");
    },
  };
}
