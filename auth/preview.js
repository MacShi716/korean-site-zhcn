import { createAuthService } from "./auth-service.js";
import { createBrowserAuthClient } from "./supabase-client.js";
import { createMemoryAuthClient } from "./local-harness.js";
import { hrefWithPendingOtp, readPendingOtp, stashOtpFromAddressBar } from "./link-nonce.js";
import { addressWithoutAuthParams, authPageUrl, homePagePath, localHarnessAllowed } from "./paths.js";
import { userMessage } from "./messages.js";
import { fetchAuthSettings } from "./config.js";
import { publicConfig } from "./public-config.js";
import { loginPageView, pendingLoginEmailKey, readRegisteredFlag, registeredLoginPath } from "./login-view.js";
import { buildAuthUiModel } from "./ui-availability.js";
import { COUNTRY_CODES } from "./phone.js";
import { createCaptchaController } from "./captcha.js";

const root = document.querySelector("#auth-app");
const flow = document.body.dataset.authFlow === "recovery"
  ? "recovery"
  : (document.body.dataset.authFlow === "forgot" ? "forgot" : "signup");
const harnessOn = localHarnessAllowed(window.location);

const harnessConfig = {
  supabaseUrl: "https://local-harness.supabase.co",
  publishableKey: "sb_publishable_local_harness_only",
  customSmtpConfigured: true,
  smsProviderConfigured: false,
  social: {
    wechat: { configured: false },
    qq: { configured: false },
    kakao: { configured: false },
  },
  cloudSyncConsent: false,
};

const memory = harnessOn ? createMemoryAuthClient() : null;
const activeConfig = harnessOn ? harnessConfig : publicConfig;
let mailerAutoconfirm;
let smsCooldownUntil = 0;
let smsCooldownTimer = null;
const SMS_RESEND_COOLDOWN_MS = 60_000;

function paintSmsCooldown() {
  const waitMs = smsCooldownUntil - Date.now();
  if (waitMs <= 0) {
    smsRequestButton.disabled = false;
    smsRequestButton.textContent = "发送验证码";
    if (smsCooldownTimer) {
      clearInterval(smsCooldownTimer);
      smsCooldownTimer = null;
    }
    return;
  }
  smsRequestButton.disabled = true;
  smsRequestButton.textContent = `重新发送 (${Math.ceil(waitMs / 1000)}s)`;
}

function startSmsCooldown() {
  smsCooldownUntil = Date.now() + SMS_RESEND_COOLDOWN_MS;
  paintSmsCooldown();
  if (!smsCooldownTimer) {
    smsCooldownTimer = setInterval(paintSmsCooldown, 1000);
  }
}
// Real pages only: the local harness never loads a third-party CAPTCHA script.
const captcha = harnessOn ? createCaptchaController(null) : createCaptchaController(activeConfig);
let service = createAuthService({
  config: activeConfig,
  captcha,
  client: memory ? memory.client : null,
  location: window.location,
  loadAuthSettings: harnessOn ? async () => ({ mailerAutoconfirm: false }) : () => fetchAuthSettings(activeConfig),
});

function h(tag, props, children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (key === "className") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value !== null && value !== undefined) node.setAttribute(key, String(value));
  }
  for (const child of children || []) node.append(child);
  return node;
}

const status = h("p", { id: "auth-status", role: "status", "aria-live": "polite", text: "正在打开账号登录。" });
const STATUS_READY = "可以登录或注册；不登录也能正常学习。";
const STATUS_UNAVAILABLE = "登录暂未开放，不登录也能正常学习。";
const blockers = h("ul", { id: "auth-blockers" });
const callbackBox = h("div", { id: "auth-callback", className: "card", hidden: "hidden" });
const callbackText = h("p", { id: "auth-callback-text", text: "" });
const callbackButton = h("button", { id: "auth-callback-go", type: "button", text: "这是我点开的邮件链接，继续" });
callbackBox.append(
  h("h2", { text: "邮件链接还没有兑换" }),
  callbackText,
  h("div", { className: "actions" }, [callbackButton]),
);

const email = h("input", { id: "auth-email", type: "email", autocomplete: "username", required: "required" });
const password = h("input", { id: "auth-password", type: "password", autocomplete: "current-password" });
const newPassword = h("input", { id: "auth-new-password", type: "password", autocomplete: "new-password" });
const resetEmail = h("input", { id: "auth-reset-email", type: "email", autocomplete: "username" });
const phoneCc = h("select", { id: "auth-phone-cc" });
const phoneNumber = h("input", { id: "auth-phone", type: "tel", autocomplete: "tel" });
const phoneCode = h("input", { id: "auth-sms-code", type: "text", inputmode: "numeric", autocomplete: "one-time-code" });

for (const item of COUNTRY_CODES.filter((row) => row.cc === "+86" || row.cc === "+82")) {
  phoneCc.append(h("option", { value: item.cc, text: `${item.label} ${item.cc}` }));
}

const forgotNote = h("p", { id: "auth-forgot-unavailable", className: "muted", hidden: "hidden" });
const forgotLink = h("p", { id: "auth-forgot-link", hidden: "hidden" });
const footerExtra = h("div", { id: "auth-footer-notes" });

function uiModel() {
  return buildAuthUiModel(activeConfig, { harnessOn, flow, mailerAutoconfirm });
}

function paintAvailability() {
  const model = uiModel();
  blockers.replaceChildren();
  for (const line of model.availabilityBullets) {
    blockers.append(h("li", { text: line }));
  }
  footerExtra.replaceChildren();
  for (const line of model.footerNotes) {
    footerExtra.append(h("p", { className: "muted", text: line }));
  }
  forgotNote.hidden = model.showForgotUnavailable ? null : "hidden";
  forgotNote.textContent = model.forgotBlockedMessage || "";
  forgotLink.hidden = model.showForgotLink ? null : "hidden";
  if (model.showForgotLink) {
    forgotLink.replaceChildren(
      h("a", { href: authPageUrl(window.location, "forgot"), text: "忘记密码？发送重置邮件" }),
    );
  }
  credentialsForm.hidden = model.showCredentials ? null : "hidden";
  forgotForm.hidden = model.showForgotForm ? null : "hidden";
  // 没有有效的重置会话时不显示「保存新密码」，只给提示和重新申请入口
  const recoveryOpen = model.showRecoveryPassword && recoveryReadyUi;
  recoveryForm.hidden = recoveryOpen ? null : "hidden";
  recoveryMissing.hidden = model.showRecoveryPassword && !recoveryOpen && !paramsNeedAttention() ? null : "hidden";
  mountOptionalBlock(smsCard, model.showSmsBlock);
  mountOptionalBlock(socialCard, model.showSocialBlock);
  resetButton.hidden = model.showForgotForm || harnessOn ? null : "hidden";
  if (!model.passwordResetReady && !harnessOn) {
    resetButton.hidden = "hidden";
  }
}

function mountOptionalBlock(node, show) {
  if (show) {
    if (!node.isConnected) {
      root.insertBefore(node, bottomActions);
    }
    node.hidden = null;
    return;
  }
  if (node.isConnected) node.remove();
}

function readPendingEmail() {
  try {
    return sessionStorage.getItem(pendingLoginEmailKey()) || "";
  } catch {
    return "";
  }
}

function writePendingEmail(value) {
  try {
    if (value) sessionStorage.setItem(pendingLoginEmailKey(), value);
    else sessionStorage.removeItem(pendingLoginEmailKey());
  } catch {
    /* private mode */
  }
}

function replaceAddress(href) {
  const url = new URL(href);
  url.searchParams.delete("email");
  url.searchParams.delete("password");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
}

function applyAuthView(view) {
  registerButton.hidden = !view.showRegister;
  loginButton.hidden = !view.showLogin;
  registerAnother.hidden = view.notice !== "registered";
  registeredNote.hidden = view.notice !== "registered";
  signedCard.hidden = view.mode !== "signed-in";
  password.value = "";
  if (view.mode === "signed-in") {
    signedEmail.textContent = view.email || "";
    credentialsTitle.textContent = "邮箱和密码";
    credentialsForm.hidden = flow === "signup" ? null : "hidden";
    return;
  }
  if (view.email) email.value = view.email;
  credentialsTitle.textContent = view.mode === "login" ? "登录" : "邮箱和密码";
}

function show(result) {
  if (result?.status === "recovery_ready") recoveryReadyUi = true;
  if (result?.status === "password_updated" || result?.status === "signed_out") recoveryReadyUi = false;
  let text = result?.message || "没有完成。";
  if (harnessOn && result?.status === "confirmation_required") {
    text = "本地模拟记下了注册。没有发送邮件。确认前还没有登录。";
  }
  if (harnessOn && result?.status === "reset_requested") {
    text = "本地模拟记下了重置请求。没有发送邮件，也不会说明账号是否存在。";
  }
  if (result?.status === "oauth_redirect" && result.url) {
    status.textContent = result.message || "正在跳转…";
    window.location.assign(result.url);
    return;
  }
  const emailText = result?.status === "registered" ? "" : (result?.user?.email ? ` ${result.user.email}` : "");
  status.textContent = `${text}${emailText}`;
  paintAvailability();
  if (result?.status === "registered") {
    const pending = result.registeredEmail || email.value.trim();
    writePendingEmail(pending);
    window.history.replaceState({}, "", registeredLoginPath(window.location.href));
    applyAuthView(loginPageView({ signedIn: false, registered: true, pendingEmail: pending }));
    return;
  }
  if (result?.signedIn) {
    const url = new URL(window.location.href);
    url.searchParams.delete("registered");
    url.searchParams.delete("email");
    url.searchParams.delete("password");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    writePendingEmail("");
    applyAuthView(loginPageView({
      signedIn: true,
      sessionEmail: result.user?.email || "",
    }));
  }
}

async function run(button, task) {
  button.disabled = true;
  try {
    show(await task());
  } catch {
    status.textContent = "这次操作没有完成。没有登录成功。";
  } finally {
    button.disabled = false;
  }
}

function paramsNeedAttention() {
  if (readPendingOtp()) return true;
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  return url.searchParams.has("code")
    || url.searchParams.has("token_hash")
    || url.searchParams.has("error")
    || url.searchParams.has("error_code")
    || hash.has("access_token")
    || hash.has("token_hash")
    || hash.has("error");
}

function scrubOtpFromAddressBar() {
  if (!stashOtpFromAddressBar(window.location.href)) return;
  const next = addressWithoutAuthParams(window.location.href);
  window.history.replaceState({}, "", next);
}

function showCallback() {
  if (flow !== "recovery" && flow !== "signup") {
    callbackBox.hidden = true;
    return;
  }
  if (!paramsNeedAttention()) {
    callbackBox.hidden = true;
    return;
  }
  callbackBox.hidden = false;
  const confirmLine = userMessage("link_confirm_required");
  callbackText.textContent = flow === "recovery"
    ? `${confirmLine} 这是密码重置页。点继续后才会兑换这个重置链接，然后请设置新密码。`
    : `${confirmLine} 点继续后才会兑换邮件里的一次性链接。请在发起请求的同一标签页里打开。`;
}

const registerButton = h("button", { id: "auth-register", type: "button", text: "注册" });
const loginButton = h("button", { id: "auth-login", type: "button", className: "secondary", text: "登录" });
const registerAnother = h("button", { id: "auth-show-register", type: "button", className: "secondary", text: "注册另一个邮箱", hidden: "hidden" });
const resetButton = h("button", { id: "auth-reset", type: "button", text: "发送重置邮件" });
const setPasswordButton = h("button", { id: "auth-set-password", type: "button", text: "保存新密码" });
const smsRequestButton = h("button", { id: "auth-sms-request", type: "button", text: "发送验证码" });
const smsLoginButton = h("button", { id: "auth-sms-login", type: "button", className: "secondary", text: "用验证码登录" });
const kakaoButton = h("button", { id: "auth-kakao", type: "button", text: "Kakao 登录" });
const wechatButton = h("button", { id: "auth-wechat", type: "button", text: "微信登录" });
const qqButton = h("button", { id: "auth-qq", type: "button", text: "QQ 登录" });
const guest = h("button", { id: "auth-guest", type: "button", text: "先不登录，继续练习" });
const logout = h("button", { id: "auth-logout", type: "button", className: "secondary", text: "退出此浏览器" });
const bottomActions = h("div", { className: "actions" }, [guest, logout]);
const logoutThenLogin = h("button", { id: "auth-logout-again", type: "button", text: "退出后重新登录" });
const credentialsTitle = h("h2", { id: "auth-credentials-title", text: "邮箱和密码" });
const registeredNote = h("p", {
  id: "auth-registered-note",
  className: "muted",
  hidden: "hidden",
  text: "注册已完成。请在这个登录页填写密码。密码不会自动填上，邮箱也不会写进网址。",
});
const signedEmail = h("p", { id: "auth-signed-email", text: "" });
const signedCard = h("div", { id: "auth-signed-in", className: "card", hidden: "hidden" }, [
  h("h2", { text: "当前已登录" }),
  signedEmail,
  h("p", { className: "muted", text: "学习记录没有上传。要换账号，先退出这个浏览器上的登录，再登录。" }),
  h("div", { className: "actions" }, [logoutThenLogin]),
]);
const credentialsForm = h("form", { id: "auth-credentials", className: "card", onSubmit: (event) => event.preventDefault() }, [
  credentialsTitle,
  registeredNote,
  h("label", { for: "auth-email", text: "邮箱" }),
  email,
  h("label", { for: "auth-password", text: "密码（至少 8 位）" }),
  password,
  forgotLink,
  h("div", { className: "actions" }, [registerButton, loginButton, registerAnother]),
]);
const forgotForm = h("form", { id: "auth-forgot-form", className: "card", onSubmit: (event) => event.preventDefault(), hidden: "hidden" }, [
  h("h2", { text: "发送重置邮件" }),
  h("p", { className: "muted", text: "如果这个邮箱已注册且邮件可以投递，你会收到重置链接。服务不会说明账号是否存在。" }),
  h("label", { for: "auth-reset-email", text: "接收重置邮件的邮箱" }),
  resetEmail,
  h("div", { className: "actions" }, [resetButton]),
  h("p", {}, [h("a", { href: authPageUrl(window.location, "preview"), text: "返回登录" })]),
]);
const recoveryForm = h("form", { id: "auth-recovery-form", className: "card", onSubmit: (event) => event.preventDefault(), hidden: "hidden" }, [
  h("h2", { text: "设置新密码" }),
  h("p", { className: "muted", text: "请从重置邮件进入并完成上方链接兑换后，在这里填写新密码。" }),
  h("label", { for: "auth-new-password", text: "新密码（至少 8 位）" }),
  newPassword,
  h("div", { className: "actions" }, [setPasswordButton]),
]);
let recoveryReadyUi = false;
const recoveryMissing = h("div", { id: "auth-recovery-missing", className: "card", hidden: "hidden" }, [
  h("h2", { text: "重置链接无效或已过期" }),
  h("p", { className: "muted", text: "请从重置邮件里的链接打开这一页。链接只能用一次，过期后需要重新申请。" }),
  h("p", {}, [h("a", { id: "auth-recovery-retry", href: authPageUrl(window.location, "forgot"), text: "重新发送重置邮件" })]),
  h("p", {}, [h("a", { href: authPageUrl(window.location, "preview"), text: "返回登录页" })]),
]);
const smsCard = h("div", { id: "auth-sms-card", className: "card", hidden: "hidden" }, [
  h("h2", { text: "短信验证码登录" }),
  h("p", { className: "muted", text: "验证码会以短信发到你的手机。" }),
  h("label", { for: "auth-phone-cc", text: "区号" }),
  phoneCc,
  h("label", { for: "auth-phone", text: "手机号" }),
  phoneNumber,
  h("label", { for: "auth-sms-code", text: "验证码" }),
  phoneCode,
  h("div", { className: "actions" }, [smsRequestButton, smsLoginButton]),
]);
const socialCard = h("div", { id: "auth-social-card", className: "card", hidden: "hidden" }, [
  h("h2", { text: "其他登录方式" }),
  h("div", { className: "actions" }, [kakaoButton, wechatButton, qqButton]),
]);

async function finishSignOut() {
  const currentEmail = signedEmail.textContent || email.value.trim();
  const result = await service.signOut();
  if (result && result.ok && result.status === "signed_out") {
    writePendingEmail(currentEmail);
    replaceAddress(window.location.href);
    applyAuthView(loginPageView({
      signedIn: false,
      registered: readRegisteredFlag(window.location.href),
      pendingEmail: currentEmail,
    }));
  }
  return result;
}

// 密码长度先在本页检查：不够 8 位直接提示，不用先等人机验证
const MIN_PASSWORD_LENGTH = 8;
function passwordTooShort(input) {
  const value = String(input.value || "");
  if (value.length >= MIN_PASSWORD_LENGTH) return false;
  status.textContent = userMessage("password_too_short");
  try { input.focus(); } catch { /* ignore */ }
  return true;
}

registerButton.addEventListener("click", () => {
  if (passwordTooShort(password)) return;
  run(registerButton, () => service.registerWithEmail({
  email: email.value,
  password: password.value,
}));
});
loginButton.addEventListener("click", () => run(loginButton, () => service.signInWithEmail({
  email: email.value,
  password: password.value,
})));
registerAnother.addEventListener("click", () => {
  const url = new URL(window.location.href);
  url.searchParams.delete("registered");
  url.searchParams.delete("email");
  url.searchParams.delete("password");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  applyAuthView(loginPageView({
    signedIn: false,
    registered: false,
    pendingEmail: email.value.trim(),
  }));
  status.textContent = "可以注册另一个邮箱。密码需要重新填写。";
});
resetButton.addEventListener("click", () => run(resetButton, () => service.requestPasswordReset({
  email: resetEmail.value || email.value,
})));
setPasswordButton.addEventListener("click", () => {
  if (passwordTooShort(newPassword)) return;
  run(setPasswordButton, () => service.completePasswordReset({
    password: newPassword.value,
  }));
});
smsRequestButton.addEventListener("click", () => {
  const waitMs = smsCooldownUntil - Date.now();
  if (waitMs > 0) {
    status.textContent = `请稍后再请求验证码。${Math.ceil(waitMs / 1000)} 秒内不能重复发送。`;
    return;
  }
  run(smsRequestButton, async () => {
    const result = await service.requestPhoneCode({
      cc: phoneCc.value,
      phone: phoneNumber.value,
    });
    if (result?.ok && result.status === "sms_requested") startSmsCooldown();
    return result;
  });
});
smsLoginButton.addEventListener("click", () => run(smsLoginButton, () => service.signInWithPhoneCode({
  cc: phoneCc.value,
  phone: phoneNumber.value,
  code: phoneCode.value,
})));
kakaoButton.addEventListener("click", () => run(kakaoButton, () => service.signInWithSocial("kakao")));
wechatButton.addEventListener("click", () => run(wechatButton, () => service.signInWithSocial("wechat")));
qqButton.addEventListener("click", () => run(qqButton, () => service.signInWithSocial("qq")));
// 「先不登录，继续练习」：记成游客后直接回学习首页
guest.addEventListener("click", () => {
  guest.disabled = true;
  const result = service.continueAsGuest();
  status.textContent = result?.message || "正在回到学习首页。";
  window.location.assign(homePagePath(window.location));
});
logout.addEventListener("click", () => run(logout, () => finishSignOut()));
logoutThenLogin.addEventListener("click", () => run(logoutThenLogin, () => finishSignOut()));
callbackButton.addEventListener("click", () => run(callbackButton, async () => {
  const result = await service.consumeEmailLink({ href: hrefWithPendingOtp(window.location.href), flow });
  if (result.clearAddressBar) {
    const next = result.clearedPath || window.location.pathname;
    window.history.replaceState({}, "", next);
  }
  showCallback();
  return result;
}));

const harnessBox = h("div", { id: "auth-harness", className: "card", hidden: harnessOn ? null : "hidden" });
if (harnessOn) {
  const confirmButton = h("button", { id: "auth-harness-confirm", type: "button", className: "secondary", text: "模拟确认邮箱（不发信）" });
  const recoveryButton = h("button", { id: "auth-harness-recovery", type: "button", className: "secondary", text: "模拟打开重置链接（不发信）" });
  confirmButton.addEventListener("click", () => {
    const ok = memory.confirmEmail(email.value.trim().toLowerCase());
    status.textContent = ok
      ? "本地模拟已把这个邮箱标成已确认。没有发送邮件。"
      : "本地模拟里还没有这个邮箱。请先点注册。没有发送邮件。";
  });
  recoveryButton.addEventListener("click", () => {
    const ok = memory.openRecovery((resetEmail.value || email.value).trim().toLowerCase());
    if (ok) {
      service.markRecoveryForLocalHarness();
      recoveryReadyUi = true;
      paintAvailability();
    }
    status.textContent = ok
      ? "本地模拟已建立重置会话。没有发送邮件。现在可以保存新密码。"
      : "本地模拟里还没有这个邮箱。没有发送邮件。";
  });
  harnessBox.append(
    h("h2", { text: "仅本机模拟" }),
    h("p", { className: "muted", text: "这些按钮只在本机 127.0.0.1 且地址带 ?harness=1 时出现。它们使用内存账号，不会访问线上认证服务，也不会发邮件或短信。" }),
    h("div", { className: "actions" }, [confirmButton, recoveryButton]),
  );
}

const pageTitle = flow === "recovery"
  ? "设置新密码"
  : (flow === "forgot" ? "找回密码" : (harnessOn ? "本地模拟登录（不是真实账号）" : "账号登录"));

const banner = h("div", {
  className: harnessOn ? "banner harness" : "banner",
  id: "auth-banner",
});
banner.append(
  h("h1", { text: pageTitle }),
  h("p", { text: harnessOn
    ? "这是内存里的合成账号。没有网络请求，没有真实邮件或短信，不能当成端到端通过。"
    : (flow === "forgot"
      ? "填写注册时用的邮箱，我们会发一封密码重置邮件。"
      : (flow === "recovery"
        ? "从重置邮件打开这一页后，在这里设置新密码。"
        : "这是线上账号登录页。游客可以随时返回继续学习。这里不会读取或上传本机练习记录。")) }),
);

const captchaBox = h("div", { id: "auth-captcha", className: "card", hidden: "hidden" }, []);
const captchaSlot = h("div", { id: "auth-captcha-widget" }, []);

function mountCaptcha() {
  if (!captcha.enabled || flow === "recovery") return;
  captchaBox.hidden = false;
  captchaBox.replaceChildren(
    h("h2", { text: "人机验证" }),
    h("p", { className: "muted", text: "登录、注册、发验证码或找回密码前，请先完成这一步。不登录也能继续学习。" }),
    captchaSlot,
  );
  captcha.setOnChange((state) => {
    if (state === "expired") status.textContent = "人机验证已过期，请重新验证一次。";
    else if (state === "error" && captcha.enforced === false) captchaBox.hidden = true;
    else if (state === "error") status.textContent = userMessage("captcha_failed");
  });
  captcha.mount(captchaSlot).catch(() => {
    if (captcha.enforced === false) {
      // Supabase is not checking tokens yet; hide the empty box instead of blocking.
      captchaBox.hidden = true;
      return;
    }
    status.textContent = userMessage("captcha_unavailable");
  });
}

root.append(
  banner,
  status,
  ...(flow === "signup" ? [h("div", { className: "card" }, [
    h("h2", { text: "当前可用性" }),
    blockers,
  ])] : []),
  forgotNote,
  callbackBox,
  signedCard,
  captchaBox,
  credentialsForm,
  forgotForm,
  recoveryForm,
  ...(flow === "recovery" ? [recoveryMissing] : []),
  bottomActions,
  harnessBox,
  h("div", { className: "note" }, [
    h("p", { id: "auth-privacy", text: flow === "signup"
      ? "学习记录只留在本机。这个登录页不会读取或上传，云同步暂未启用。"
      : "学习记录只留在本机。这一页不会读取或上传，云同步暂未启用。" }),
    footerExtra,
    h("p", {}, [h("a", { href: homePagePath(window.location), text: "返回学习首页（游客可继续练习）" })]),
  ]),
);

function showLoggedOutLogin(registered) {
  applyAuthView(loginPageView({
    signedIn: false,
    registered,
    pendingEmail: readPendingEmail(),
  }));
}

function stripSecretsFromAddress() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("email") && !url.searchParams.has("password")) return;
  url.searchParams.delete("email");
  url.searchParams.delete("password");
  window.history.replaceState({}, "", url.pathname + url.search + url.hash);
}

async function boot() {
  const registered = readRegisteredFlag(window.location.href);
  stripSecretsFromAddress();
  scrubOtpFromAddressBar();
  showCallback();
  showLoggedOutLogin(registered);
  if (harnessOn) {
    paintAvailability();
    service.attachListener(() => {});
    show(service.continueAsGuest());
    status.textContent = "本地模拟已就绪。可以注册一个合成邮箱。不会发信，也不会改动本机练习记录。";
    showLoggedOutLogin(registered);
    return;
  }
  const created = await createBrowserAuthClient(activeConfig);
  if (!created.ok) {
    const guestResult = service.continueAsGuest();
    status.textContent = guestResult.message;
    paintAvailability();
    if (!uiModel().emailPassword) status.textContent = STATUS_UNAVAILABLE;
    showLoggedOutLogin(registered);
    return;
  }
  service = createAuthService({
    config: activeConfig,
    captcha,
    client: created.client,
    location: window.location,
    loadAuthSettings: async () => {
      const settings = await fetchAuthSettings(activeConfig);
      mailerAutoconfirm = settings.mailerAutoconfirm;
      return settings;
    },
  });
  settleStatus(null);
  await service.refreshEmailPolicy();
  paintAvailability();
  service.attachListener(async (event) => {
    if (event.event === "PASSWORD_RECOVERY") {
      const restored = await service.restoreSession();
      show(restored);
    }
  });
  const restored = await service.restoreSession();
  if (restored.signedIn || restored.status === "recovery_ready") {
    show(restored);
  } else if (!restored.ok && restored.code) {
    show(restored);
  }
  if (!restored.signedIn) showLoggedOutLogin(registered);
  settleStatus(restored);
}

// 状态行不能一直停在「正在打开」：启动结束后给出明确结果
function settleStatus(restored) {
  if (status.textContent !== "正在打开账号登录。") return;
  if (restored && restored.signedIn) return;
  status.textContent = uiModel().emailPassword ? STATUS_READY : STATUS_UNAVAILABLE;
}

paintAvailability();
mountCaptcha();
boot();