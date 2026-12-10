import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createAuthService } from "../auth-service.js";
import { CAPTCHA_PROVIDERS, NO_CAPTCHA, captchaEnabled, captchaSettings, createCaptchaController } from "../captcha.js";
import { mapAuthError } from "../errors.js";
import { publicConfig } from "../public-config.js";
import { publicConfig as exampleConfig } from "../public-config.example.js";

const here = dirname(fileURLToPath(import.meta.url));
const authDir = dirname(here);
const vercel = { origin: "https://korean-site-zhcn.vercel.app", hostname: "korean-site-zhcn.vercel.app", pathname: "/" };
const TURNSTILE_KEY = "0x4AAAAAAAtestSiteKey";
const HCAPTCHA_KEY = "10000000-ffff-ffff-ffff-000000000001";

function readyConfig(overrides = {}) {
  return {
    supabaseUrl: "https://exampleproject.supabase.co",
    publishableKey: "sb_publishable_test_only",
    customSmtpConfigured: true,
    smsProviderConfigured: true,
    social: { wechat: { configured: false }, qq: { configured: false }, kakao: { configured: false } },
    cloudSyncConsent: false,
    ...overrides,
  };
}

function mockAuth() {
  const calls = [];
  const auth = {};
  for (const name of ["signUp", "signInWithPassword", "resetPasswordForEmail", "signInWithOtp", "getUser", "onAuthStateChange"]) {
    auth[name] = async (...args) => {
      calls.push([name, ...args]);
      if (name === "signUp") return { data: { user: { id: "u1", email: "a@example.com", identities: [{}] }, session: null }, error: null };
      if (name === "signInWithPassword") return { data: { session: { user: { id: "u1", email: "a@example.com" } } }, error: null };
      return { data: {}, error: null };
    };
  }
  return { client: { auth }, calls };
}

function fakeCaptcha(tokens) {
  const queue = [...tokens];
  let current = queue.shift() ?? null;
  const state = { resets: 0 };
  return {
    state,
    enabled: true,
    async getToken() { return current; },
    reset() { state.resets += 1; current = queue.shift() ?? null; },
  };
}

async function runAllFlows(service) {
  return {
    register: await service.registerWithEmail({ email: "a@example.com", password: "correct-horse" }),
    login: await service.signInWithEmail({ email: "a@example.com", password: "correct-horse" }),
    reset: await service.requestPasswordReset({ email: "a@example.com" }),
    sms: await service.requestPhoneCode({ cc: "+86", phone: "13800138000" }),
  };
}

function tokenOf(call) {
  const [name, ...args] = call;
  if (name === "resetPasswordForEmail") return args[1]?.captchaToken;
  return args[0]?.options?.captchaToken;
}

test("committed config has the public Turnstile site key (not enforced yet); example config keeps CAPTCHA off", () => {
  assert.equal(publicConfig.captcha.provider, "turnstile");
  assert.match(publicConfig.captcha.siteKey, /^0x4[A-Za-z0-9_-]{10,}$/, "Turnstile site keys start with 0x4");
  assert.equal(publicConfig.captcha.enforced, false);
  assert.equal(Object.keys(publicConfig.captcha).some((k) => /secret/i.test(k)), false, "no secret in public config");
  assert.deepEqual(exampleConfig.captcha, { provider: "", siteKey: "" });
  assert.equal(captchaEnabled(publicConfig), true);
  assert.equal(captchaEnabled(exampleConfig), false);
  assert.equal(captchaSettings(undefined), null);
  assert.equal(captchaSettings({ captcha: { provider: "recaptcha", siteKey: TURNSTILE_KEY } }), null);
  assert.equal(captchaSettings({ captcha: { provider: "turnstile", siteKey: "" } }), null);
  assert.equal(captchaSettings({ captcha: { provider: "turnstile", siteKey: "bad key with spaces" } }), null);
  assert.deepEqual(captchaSettings({ captcha: { provider: "Turnstile", siteKey: TURNSTILE_KEY } }), { provider: "turnstile", siteKey: TURNSTILE_KEY, enforced: true });
  assert.equal(captchaSettings({ captcha: { provider: "turnstile", siteKey: TURNSTILE_KEY, enforced: false } }).enforced, false);
});

test("CAPTCHA shown but not enforced: a missing token (blocked widget) still sends the request without one", async () => {
  const captcha = Object.assign(fakeCaptcha([]), { enforced: false });
  const mock = mockAuth();
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha });
  const out = await runAllFlows(service);
  assert.equal(out.login.signedIn, true);
  for (const result of Object.values(out)) assert.notEqual(result.code, "captcha_required");
  assert.equal(JSON.stringify(mock.calls).includes("captchaToken"), false);
});

test("CAPTCHA not enforced but passed: the token is still sent", async () => {
  const captcha = Object.assign(fakeCaptcha(["t1", "t2", "t3", "t4"]), { enforced: false });
  const mock = mockAuth();
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha });
  await runAllFlows(service);
  assert.deepEqual(mock.calls.map(tokenOf), ["t1", "t2", "t3", "t4"]);
});

test("CAPTCHA off: no script is loaded and no call carries captchaToken", async () => {
  let created = 0;
  const doc = { createElement() { created += 1; return {}; }, head: { append() {} } };
  const controller = createCaptchaController({ ...publicConfig, captcha: { provider: "", siteKey: "" } }, { document: doc, window: {} });
  assert.equal(controller, NO_CAPTCHA);
  const mock = mockAuth();
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha: controller });
  const out = await runAllFlows(service);
  assert.equal(created, 0);
  for (const result of Object.values(out)) assert.equal(result.code === "captcha_required", false);
  const names = mock.calls.map((c) => c[0]);
  assert.ok(names.includes("signUp"));
  assert.ok(names.includes("signInWithPassword"));
  assert.ok(names.includes("resetPasswordForEmail"));
  assert.ok(names.includes("signInWithOtp"));
  assert.equal(JSON.stringify(mock.calls).includes("captchaToken"), false);
  // Existing request shapes stay exactly as before.
  const login = mock.calls.filter((c) => c[0] === "signInWithPassword").at(-1);
  assert.deepEqual(login[1], { email: "a@example.com", password: "correct-horse" });
  const otp = mock.calls.find((c) => c[0] === "signInWithOtp");
  assert.deepEqual(otp[1], { phone: "+8613800138000", options: { shouldCreateUser: true } });
  const reset = mock.calls.find((c) => c[0] === "resetPasswordForEmail");
  assert.deepEqual(Object.keys(reset[2]), ["redirectTo"]);
});

test("CAPTCHA on: every call carries a fresh token and the widget resets after each use", async () => {
  const captcha = fakeCaptcha(["t1", "t2", "t3", "t4"]);
  const mock = mockAuth();
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha });
  const out = await runAllFlows(service);
  assert.equal(out.login.signedIn, true);
  assert.equal(out.sms.status, "sms_requested");
  assert.equal(out.reset.status, "reset_requested");
  assert.deepEqual(mock.calls.map((c) => c[0]), ["signUp", "signInWithPassword", "resetPasswordForEmail", "signInWithOtp"]);
  assert.deepEqual(mock.calls.map(tokenOf), ["t1", "t2", "t3", "t4"]);
  assert.equal(captcha.state.resets, 4);
  const signUp = mock.calls[0];
  assert.equal(typeof signUp[1].options.emailRedirectTo, "string");
  assert.equal(mock.calls[3][1].options.shouldCreateUser, true);
  assert.equal(typeof mock.calls[2][2].redirectTo, "string");
});

test("CAPTCHA on without a token: nothing is sent and the learner sees a Chinese hint", async () => {
  const captcha = fakeCaptcha([]);
  const mock = mockAuth();
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha });
  const out = await runAllFlows(service);
  for (const result of Object.values(out)) {
    assert.equal(result.ok, false);
    assert.equal(result.code, "captcha_required");
    assert.match(result.message, /人机验证/);
  }
  assert.equal(mock.calls.length, 0);
  assert.equal(captcha.state.resets, 0);
  assert.equal(service.continueAsGuest().mode, "guest");
});

test("CAPTCHA on: a token is reset even when Auth rejects it", async () => {
  const captcha = fakeCaptcha(["used"]);
  const mock = mockAuth();
  mock.client.auth.signInWithPassword = async (args) => {
    mock.calls.push(["signInWithPassword", args]);
    return { data: {}, error: { code: "captcha_failed" } };
  };
  const service = createAuthService({ config: readyConfig(), client: mock.client, location: vercel, captcha });
  const login = await service.signInWithEmail({ email: "a@example.com", password: "correct-horse" });
  assert.equal(login.code, "captcha_failed");
  assert.match(login.message, /人机验证/);
  assert.equal(captcha.state.resets, 1);
  assert.equal(mapAuthError({ code: "captcha_failed" }).message.includes("人机验证"), true);
});

function fakeBrowser(globalName) {
  const appended = [];
  const renders = [];
  const resets = [];
  const win = {};
  const doc = {
    createElement(tag) { return { tag, dataset: {} }; },
    head: {
      append(node) {
        appended.push(node);
        win[globalName] = {
          render(container, opts) { renders.push({ container, opts }); return "w1"; },
          reset(id) { resets.push(id); },
        };
        node.onload();
      },
    },
  };
  return { win, doc, appended, renders, resets };
}

for (const [provider, siteKey] of [["turnstile", TURNSTILE_KEY], ["hcaptcha", HCAPTCHA_KEY]]) {
  test(`${provider} widget loads lazily, hands out the token once, and resets on expiry`, async () => {
    const meta = CAPTCHA_PROVIDERS[provider];
    const b = fakeBrowser(meta.global);
    const states = [];
    const controller = createCaptchaController({ captcha: { provider, siteKey } }, { window: b.win, document: b.doc, onChange: (s) => states.push(s) });
    assert.equal(controller.enabled, true);
    assert.equal(b.appended.length, 0, "no script before mount");
    await controller.mount({ id: "slot" });
    assert.equal(b.appended.length, 1);
    assert.equal(b.appended[0].src, meta.scriptUrl);
    assert.equal(b.renders[0].opts.sitekey, siteKey);
    assert.equal(await controller.getToken(), null);
    b.renders[0].opts.callback("tok-1");
    assert.equal(await controller.getToken(), "tok-1");
    b.renders[0].opts["expired-callback"]();
    assert.equal(await controller.getToken(), null);
    b.renders[0].opts.callback("tok-2");
    controller.reset();
    assert.equal(await controller.getToken(), null);
    assert.deepEqual(b.resets, ["w1"]);
    assert.deepEqual(states, ["ready", "expired", "ready", "reset"]);
  });
}

test("auth pages reference no CAPTCHA script directly; preview gates it on config", () => {
  for (const page of ["preview.html", "forgot.html", "recovery.html"]) {
    const html = readFileSync(join(authDir, page), "utf8");
    assert.equal(/challenges\.cloudflare\.com|hcaptcha\.com/.test(html), false, page);
  }
  const preview = readFileSync(join(authDir, "preview.js"), "utf8");
  assert.match(preview, /if \(!captcha\.enabled \|\| flow === "recovery"\) return;/);
  assert.match(preview, /harnessOn \? createCaptchaController\(null\)/);
});
