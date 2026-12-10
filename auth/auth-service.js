import {
  assessPublicConfig,
  describeEmailPolicy,
  isOAuthReservedEmailDomain,
  normalizeEmail,
  passwordIssue,
} from "./config.js";
import { mapAuthError } from "./errors.js";
import { userMessage, socialBlockedMessage } from "./messages.js";
import { clearLinkNonce, clearPendingOtp, readLinkNonce, redirectWithLinkNonce } from "./link-nonce.js";
import { addressWithoutAuthParams, authPageUrl, readAuthParams } from "./paths.js";
import { cloudSyncStatus } from "./privacy.js";
import { NO_CAPTCHA } from "./captcha.js";
import { isRejectedDemoCode, normalizePhone } from "./phone.js";

const EMAIL_OTP_TYPES = new Set(["signup", "magiclink", "recovery", "email"]);
const BUILTIN_SOCIAL = new Set(["kakao"]);
const EDGE_SOCIAL = new Set(["wechat", "qq"]);

function edgeOAuthStartUrl(config, provider, redirectTo) {
  const base = String(config?.supabaseUrl || "").replace(/\/$/, "");
  if (!base) return "";
  try {
    const url = new URL(`/functions/v1/oauth-${provider}/start`, base);
    url.searchParams.set("redirect_to", redirectTo);
    return url.toString();
  } catch {
    return "";
  }
}

function publicUser(user) {
  if (!user || typeof user !== "object") return null;
  return { id: user.id || null, email: user.email || null };
}

function blocked(code, extra = {}) {
  return {
    ok: false,
    status: "blocked",
    code,
    message: extra.message || userMessage(code),
    signedIn: false,
    ...extra,
    ok: false,
    signedIn: false,
  };
}

export function createAuthService({ config, client, location, loadAuthSettings, captcha = NO_CAPTCHA }) {
  let recoveryReady = false;
  let settingsCache = null;
  const guard = captcha && captcha.enabled ? captcha : NO_CAPTCHA;

  /**
   * CAPTCHA off: run the request exactly as before (no captchaToken anywhere).
   * CAPTCHA on: require a token, pass it once, then always reset the widget,
   * because Turnstile/hCaptcha tokens are single-use.
   */
  async function withCaptcha(task) {
    if (!guard.enabled) return task(null);
    let token = null;
    try {
      token = await guard.getToken();
    } catch {
      token = null;
    }
    // Not enforced yet: Supabase does not check tokens, so a blocked widget must not lock learners out.
    if (!token && guard.enforced === false) return task(null);
    if (!token) return blocked("captcha_required");
    try {
      return await task(token);
    } finally {
      try { guard.reset(); } catch { /* ignore */ }
    }
  }

  async function currentSettings() {
    if (settingsCache) return settingsCache;
    if (typeof loadAuthSettings === "function") {
      settingsCache = await loadAuthSettings();
    } else     if (typeof config?.mailerAutoconfirm === "boolean") {
      settingsCache = { mailerAutoconfirm: config.mailerAutoconfirm };
    } else {
      settingsCache = { mailerAutoconfirm: false, unspecified: true };
    }
    return settingsCache;
  }

  function emailPolicyFrom(settings) {
    return describeEmailPolicy({
      customSmtpConfigured: config?.customSmtpConfigured,
      mailerAutoconfirm: settings?.mailerAutoconfirm,
    });
  }

  function gate() {
    const verdict = assessPublicConfig(config);
    if (verdict.ok) return null;
    const first = verdict.blockers[0]?.code || "missing_url";
    return blocked(first, {
      blockers: verdict.blockers.map((item) => item.code),
      message: verdict.blockers.map((item) => userMessage(item.code)).join(" "),
    });
  }

  function requireClient() {
    const stopped = gate();
    if (stopped) return stopped;
    if (!client?.auth) return blocked("auth_client_missing");
    return null;
  }

  function redirectFor(page, { bindLinkNonce = false } = {}) {
    const url = authPageUrl(location, page);
    if (!url) return blocked("bad_url", { message: "无法计算这个页面的回跳地址。没有提交。" });
    if (bindLinkNonce) return redirectWithLinkNonce(url);
    return url;
  }

  function viewFromSession(session, status) {
    const user = publicUser(session?.user);
    if (!user?.id) return blocked("auth_request_failed");
    return {
      ok: true,
      status,
      signedIn: true,
      mode: "email",
      user,
      recovery: recoveryReady,
      cloudSync: cloudSyncStatus(config),
      message: userMessage(status === "recovery_ready" ? "recovery_ready" : "signed_in"),
    };
  }

  /**
   * An existing account whose password matched a second registration attempt.
   * A brand-new signup does not use this. It signs out and returns `registered`.
   */
  function signedInAfterExistingAccount(session, policy) {
    recoveryReady = false;
    const signed = viewFromSession(session, "signed_in");
    if (!signed.signedIn) return signed;
    signed.emailPolicy = policy.mode;
    signed.message = policy.publicMail
      ? userMessage("signed_in")
      : userMessage("signed_in_autoconfirm");
    return signed;
  }

  /**
   * Signup that produced a session must not keep it. Sign out on this browser,
   * then tell the page to show the login form with the email still in memory.
   */
  async function registeredThenSignedOut(session, policy, fallbackEmail) {
    const user = publicUser(session?.user);
    const email = user?.email || fallbackEmail || null;
    let signOutError = null;
    try {
      const result = await client.auth.signOut({ scope: "local" });
      signOutError = result?.error || null;
    } catch (error) {
      signOutError = error;
    }
    if (signOutError) {
      const mapped = mapAuthError(signOutError);
      return {
        ...mapped,
        signedIn: true,
        user: user || null,
        emailPolicy: policy.mode,
        message: mapped.message,
      };
    }
    recoveryReady = false;
    return {
      ok: true,
      status: "registered",
      signedIn: false,
      mode: "login",
      user: email ? { id: null, email } : null,
      registeredEmail: email,
      emailPolicy: policy.mode,
      cloudSync: cloudSyncStatus(config),
      message: policy.publicMail
        ? userMessage("registered_sign_in")
        : userMessage("registered_autoconfirm_sign_in"),
    };
  }

  /**
   * When signUp returns no session, try the same credentials once. A confirmed
   * account with the right password signs in here. A wrong password must not
   * reveal whether the account exists, so the caller falls back to the same
   * non-enumerating confirmation copy for either case.
   */
  async function tryPasswordLogin(normalizedEmail, password) {
    // The CAPTCHA token was already spent on signUp; a second call would fail.
    if (guard.enabled) return null;
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) return null;
      const session = data?.session || null;
      if (!session || !publicUser(session.user)?.id) return null;
      return session;
    } catch {
      return null;
    }
  }

  function registrationWithoutSession(policy, accountMayAlreadyExist) {
    return {
      ok: true,
      status: "confirmation_required",
      signedIn: false,
      mode: "email",
      user: null,
      accountMayAlreadyExist: accountMayAlreadyExist === true,
      cloudSync: cloudSyncStatus(config),
      emailPolicy: policy.mode,
      message: userMessage(policy.mode === "builtin_admin_only" ? "builtin_admin_only" : "confirmation_required"),
    };
  }

  return {
    availability() {
      const verdict = assessPublicConfig(config);
      const emailPolicy = emailPolicyFrom(settingsCache || { mailerAutoconfirm: config?.mailerAutoconfirm });
      return {
        emailPasswordLogin: verdict.ok,
        emailDelivery: verdict.emailDeliveryReady,
        emailPolicy: emailPolicy.mode,
        phoneSms: verdict.smsReady,
        kakao: verdict.kakaoReady,
        wechat: verdict.wechatReady,
        qq: verdict.qqReady,
        passwordReset: verdict.emailDeliveryReady,
        guest: true,
        cloudSync: verdict.cloudSync,
        blockers: verdict.blockers.map((item) => item.code),
        flowType: "pkce",
        autoOpenLogin: false,
      };
    },

    async refreshEmailPolicy() {
      const settings = await currentSettings();
      return emailPolicyFrom(settings);
    },

    continueAsGuest() {
      recoveryReady = false;
      return {
        ok: true,
        status: "guest",
        signedIn: false,
        mode: "guest",
        user: null,
        cloudSync: cloudSyncStatus(config),
        message: userMessage("guest"),
      };
    },

    attachListener(handler) {
      const stopped = requireClient();
      if (stopped) return { unsubscribe() {} };
      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") recoveryReady = true;
        if (event === "SIGNED_OUT") recoveryReady = false;
        handler({
          event,
          recovery: recoveryReady,
          user: publicUser(session?.user),
        });
      });
      return data?.subscription || { unsubscribe() {} };
    },

    async restoreSession() {
      const stopped = requireClient();
      if (stopped) return { ...stopped, mode: "guest" };
      try {
        const { data, error } = await client.auth.getUser();
        if (error && mapAuthError(error).code === "network_error") {
          return { ...mapAuthError(error), mode: "unknown" };
        }
        const user = publicUser(data?.user);
        if (error || !user?.id) {
          return { ok: true, status: "guest", signedIn: false, mode: "guest", user: null, message: userMessage("guest") };
        }
        return {
          ok: true,
          status: recoveryReady ? "recovery_ready" : "signed_in",
          signedIn: true,
          mode: "email",
          user,
          recovery: recoveryReady,
          cloudSync: cloudSyncStatus(config),
          message: userMessage(recoveryReady ? "recovery_ready" : "signed_in"),
        };
      } catch (error) {
        return { ...mapAuthError(error), mode: "unknown" };
      }
    },

    async registerWithEmail({ email, password }) {
      const raw = String(email || "").trim().toLowerCase();
      if (isOAuthReservedEmailDomain(raw)) return blocked("oauth_reserved_email");
      const normalized = normalizeEmail(email);
      if (!normalized) return blocked("email_invalid");
      const passwordCode = passwordIssue(password);
      if (passwordCode) return blocked(passwordCode);
      const stopped = requireClient();
      if (stopped) return stopped;
      const policy = emailPolicyFrom(await currentSettings());
      const redirectTo = redirectFor("preview", { bindLinkNonce: true });
      if (typeof redirectTo !== "string") return redirectTo;
      const result = await withCaptcha((captchaToken) => client.auth.signUp({
        email: normalized,
        password,
        options: captchaToken ? { emailRedirectTo: redirectTo, captchaToken } : { emailRedirectTo: redirectTo },
      }));
      if (result?.status === "blocked") return result;
      const { data, error } = result;
      if (error) {
        const mapped = mapAuthError(error);
        if (mapped.code === "user_already_exists" || mapped.code === "email_exists") {
          const existingSession = await tryPasswordLogin(normalized, password);
          if (existingSession) return signedInAfterExistingAccount(existingSession, policy);
          return registrationWithoutSession(policy, true);
        }
        return mapped;
      }
      const session = data?.session || null;
      if (session) {
        const sessionUser = publicUser(session.user || (data?.user ? { id: data.user.id, email: data.user.email } : null));
        if (sessionUser?.id) return registeredThenSignedOut({ user: sessionUser }, policy, normalized);
      }
      const identities = data?.user?.identities;
      const accountMayAlreadyExist = Array.isArray(identities) && identities.length === 0;
      const loginSession = await tryPasswordLogin(normalized, password);
      if (loginSession) return registeredThenSignedOut(loginSession, policy, normalized);
      return registrationWithoutSession(policy, accountMayAlreadyExist);
    },

    async signInWithEmail({ email, password }) {
      const normalized = normalizeEmail(email);
      if (!normalized) return blocked("email_invalid");
      if (typeof password !== "string" || password.length === 0) return blocked("password_required");
      const stopped = requireClient();
      if (stopped) return stopped;
      const result = await withCaptcha((captchaToken) => client.auth.signInWithPassword(
        captchaToken ? { email: normalized, password, options: { captchaToken } } : { email: normalized, password },
      ));
      if (result?.status === "blocked") return result;
      const { data, error } = result;
      if (error) return mapAuthError(error);
      if (!data?.session) return blocked("email_not_confirmed");
      recoveryReady = false;
      return viewFromSession(data.session, "signed_in");
    },

    async signOut() {
      const stopped = requireClient();
      if (stopped) return stopped;
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) return mapAuthError(error);
      recoveryReady = false;
      return { ok: true, status: "signed_out", signedIn: false, mode: "guest", user: null, message: userMessage("signed_out") };
    },

    async requestPasswordReset({ email }) {
      const normalized = normalizeEmail(email);
      if (!normalized) return blocked("email_invalid");
      const stopped = requireClient();
      if (stopped) return stopped;
      const policy = emailPolicyFrom(await currentSettings());
      const redirectTo = redirectFor("recovery", { bindLinkNonce: true });
      if (typeof redirectTo !== "string") return redirectTo;
      const result = await withCaptcha((captchaToken) => client.auth.resetPasswordForEmail(
        normalized,
        captchaToken ? { redirectTo, captchaToken } : { redirectTo },
      ));
      if (result?.status === "blocked") return result;
      const { error } = result;
      if (error) return mapAuthError(error);
      const messageKey = policy.mode === "builtin_admin_only"
        ? "reset_builtin_admin"
        : (policy.mode === "autoconfirm_without_smtp" ? "reset_pending_smtp" : "reset_requested");
      return {
        ok: true,
        status: "reset_requested",
        signedIn: false,
        emailPolicy: policy.mode,
        message: userMessage(messageKey),
      };
    },

    async completePasswordReset({ password }) {
      if (!recoveryReady) return blocked("recovery_session_missing");
      const passwordCode = passwordIssue(password);
      if (passwordCode) return blocked(passwordCode);
      const stopped = requireClient();
      if (stopped) return stopped;
      const { data, error } = await client.auth.updateUser({ password });
      if (error) return mapAuthError(error);
      const { error: signOutError } = await client.auth.signOut({ scope: "others" });
      if (signOutError) {
        /* Password already changed; do not block the user if other sessions fail to revoke. */
      }
      recoveryReady = false;
      return {
        ok: true,
        status: "password_updated",
        signedIn: Boolean(publicUser(data?.user)?.id),
        mode: "email",
        user: publicUser(data?.user),
        cloudSync: cloudSyncStatus(config),
        message: userMessage("password_updated"),
      };
    },

    /**
     * Redeem a PKCE code or a token_hash in the browser.
     * The page calls this from a button so a mail scanner's GET does not consume the link.
     */
    async consumeEmailLink({ href, flow }) {
      const params = readAuthParams(href);
      const clearAddressBar = Boolean(params.code || params.tokenHash || params.error || params.errorCode || params.hasImplicitAccessToken);
      const clearedPath = addressWithoutAuthParams(href);
      if (params.hasImplicitAccessToken && !params.code && !params.tokenHash) {
        return { ...blocked("implicit_token_rejected"), clearAddressBar, clearedPath };
      }
      if (params.error || params.errorCode) {
        clearPendingOtp();
        const mapped = mapAuthError({ code: params.errorCode || params.error });
        return { ...mapped, clearAddressBar, clearedPath };
      }
      if (!params.code && !params.tokenHash) {
        return { ok: true, status: "no_callback", signedIn: false, clearAddressBar: false, message: userMessage("no_callback") };
      }
      const stopped = requireClient();
      if (stopped) return { ...stopped, clearAddressBar, clearedPath };
      if (params.tokenHash) {
        if (!EMAIL_OTP_TYPES.has(params.type)) {
          clearPendingOtp();
          return { ...blocked("invalid_callback"), clearAddressBar, clearedPath };
        }
        const expectedNonce = readLinkNonce();
        if (!expectedNonce || expectedNonce !== params.authNonce) {
          clearPendingOtp();
          return { ...blocked("link_nonce_mismatch"), clearAddressBar, clearedPath };
        }
        const { data, error } = await client.auth.verifyOtp({ token_hash: params.tokenHash, type: params.type });
        clearPendingOtp();
        if (error) return { ...mapAuthError(error), clearAddressBar, clearedPath };
        if (!data?.session?.user) return { ...blocked("auth_request_failed"), clearAddressBar, clearedPath };
        clearLinkNonce();
        recoveryReady = params.type === "recovery";
        const status = recoveryReady ? "recovery_ready" : "signed_in";
        return { ...viewFromSession(data.session, status), clearAddressBar, clearedPath };
      }
      const exchangeOptions = params.flowId ? { flowId: params.flowId } : undefined;
      const { data, error } = exchangeOptions
        ? await client.auth.exchangeCodeForSession(params.code, exchangeOptions)
        : await client.auth.exchangeCodeForSession(params.code);
      clearPendingOtp();
      if (error) return { ...mapAuthError(error), clearAddressBar, clearedPath };
      recoveryReady = flow === "recovery" || params.type === "recovery";
      const session = data?.session || null;
      if (!session?.user) return { ...blocked("auth_request_failed"), clearAddressBar, clearedPath };
      clearLinkNonce();
      const status = recoveryReady ? "recovery_ready" : "signed_in";
      return { ...viewFromSession(session, status), clearAddressBar, clearedPath };
    },

    async requestPhoneCode({ cc, phone }) {
      const normalized = normalizePhone(cc, phone);
      if (!normalized.ok) return blocked("phone_invalid");
      const stopped = requireClient();
      if (stopped) return stopped;
      const verdict = assessPublicConfig(config);
      if (!verdict.smsReady) return blocked("sms_provider_not_configured");
      const result = await withCaptcha((captchaToken) => client.auth.signInWithOtp({
        phone: normalized.e164,
        options: captchaToken ? { shouldCreateUser: true, captchaToken } : { shouldCreateUser: true },
      }));
      if (result?.status === "blocked") return result;
      const { error } = result;
      if (error) return mapAuthError(error);
      return {
        ok: true,
        status: "sms_requested",
        signedIn: false,
        message: "如果短信服务商接受这个号码，验证码会由短信商发出。这不是演示码。",
      };
    },

    async signInWithPhoneCode({ cc, phone, code }) {
      if (isRejectedDemoCode(code)) return blocked("demo_code_rejected");
      const normalized = normalizePhone(cc, phone);
      if (!normalized.ok) return blocked("phone_invalid");
      const token = String(code || "").trim();
      if (!/^\d{6,10}$/.test(token)) return blocked("invalid_callback", { message: "请填写短信服务商发来的验证码。000000 不会被接受。" });
      const stopped = requireClient();
      if (stopped) return stopped;
      const verdict = assessPublicConfig(config);
      if (!verdict.smsReady) return blocked("sms_provider_not_configured");
      const { data, error } = await client.auth.verifyOtp({ phone: normalized.e164, token, type: "sms" });
      if (error) return mapAuthError(error);
      const session = data?.session || null;
      if (!session?.user) return blocked("auth_request_failed");
      recoveryReady = false;
      return viewFromSession(session, "signed_in");
    },

    async signInWithSocial(provider) {
      if (!BUILTIN_SOCIAL.has(provider) && !EDGE_SOCIAL.has(provider)) {
        return blocked("oauth_provider_not_supported", { message: socialBlockedMessage(provider) });
      }
      const stopped = requireClient();
      if (stopped) return { ...stopped, message: socialBlockedMessage(provider) };
      const verdict = assessPublicConfig(config);
      if (provider === "kakao") {
        if (!verdict.kakaoReady) {
          return blocked("provider_disabled", { message: socialBlockedMessage("kakao") });
        }
        const redirectTo = redirectFor("preview", { bindLinkNonce: true });
        if (typeof redirectTo !== "string") return redirectTo;
        const { data, error } = await client.auth.signInWithOAuth({
          provider: "kakao",
          options: { redirectTo, skipBrowserRedirect: false },
        });
        if (error) return mapAuthError(error);
        return {
          ok: true,
          status: "oauth_redirect",
          signedIn: false,
          provider: "kakao",
          url: data?.url || null,
          message: "正在转到 Kakao。完成前还没有登录。",
        };
      }
      if (EDGE_SOCIAL.has(provider)) {
        const ready = provider === "wechat" ? verdict.wechatReady : verdict.qqReady;
        if (!ready) {
          return blocked("provider_disabled", { message: socialBlockedMessage(provider) });
        }
        const redirectTo = redirectFor("preview", { bindLinkNonce: true });
        if (typeof redirectTo !== "string") return redirectTo;
        const url = edgeOAuthStartUrl(config, provider, redirectTo);
        if (!url) return blocked("bad_url", { message: "无法计算 OAuth 起始地址。没有跳转。" });
        return {
          ok: true,
          status: "oauth_redirect",
          signedIn: false,
          provider,
          url,
          message: provider === "wechat"
            ? "正在转到微信开放平台。完成前还没有登录。"
            : "正在转到 QQ 互联。完成前还没有登录。",
        };
      }
      return blocked("oauth_provider_not_supported", { message: socialBlockedMessage(provider) });
    },

    markRecoveryForLocalHarness() {
      recoveryReady = true;
    },
  };
}
