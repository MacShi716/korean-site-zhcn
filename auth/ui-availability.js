import { assessPublicConfig, describeEmailPolicy } from "./config.js";

function socialConfigured(config, name) {
  return config?.social?.[name]?.configured === true;
}

/**
 * Pure view-model for auth pages. preview.js uses this so tests can assert
 * which blocks and buttons appear without a browser.
 */
export function buildAuthUiModel(config, options = {}) {
  const verdict = assessPublicConfig(config);
  const mailerAutoconfirm = options.mailerAutoconfirm;
  const policy = describeEmailPolicy({
    customSmtpConfigured: config?.customSmtpConfigured,
    mailerAutoconfirm: typeof mailerAutoconfirm === "boolean" ? mailerAutoconfirm : undefined,
  });
  const harnessOn = options.harnessOn === true;
  const flow = options.flow === "recovery" || options.flow === "forgot" ? options.flow : "signup";

  const emailPassword = verdict.ok;
  const passwordResetReady = verdict.emailDeliveryReady;
  const phoneSms = verdict.smsReady;
  const kakao = verdict.kakaoReady;
  const wechat = verdict.ok && socialConfigured(config, "wechat");
  const qq = verdict.ok && socialConfigured(config, "qq");

  const bullets = [];
  if (!emailPassword) {
    bullets.push("登录暂未开放，不登录也能正常学习。");
  } else {
    bullets.push("邮箱和密码可以注册、登录。");
    if (policy.mode === "custom_smtp") {
      bullets.push("确认信和找回密码邮件可以发到你的邮箱。");
    } else {
      bullets.push("当前不要求确认邮件，注册后可直接登录。");
      bullets.push("暂时不能通过邮件找回密码，请记好自己的密码。");
    }
  }
  if (harnessOn) bullets.push("当前是本机模拟，不会真正发信。");
  const missingLogin = [];
  if (!phoneSms) missingLogin.push("手机短信");
  if (!kakao) missingLogin.push("Kakao");
  if (!wechat) missingLogin.push("微信");
  if (!qq) missingLogin.push("QQ");
  if (missingLogin.length) bullets.push(`${missingLogin.join("、")}登录暂未开放。`);
  if (kakao || wechat || qq) {
    const names = [];
    if (kakao) names.push("Kakao");
    if (wechat) names.push("微信");
    if (qq) names.push("QQ");
    bullets.push(`可用的第三方登录：${names.join("、")}。`);
  }
  bullets.push("云同步暂未启用，不会上传学习记录。游客可以随时返回继续练习。");

  // 同样的话已经写在上面的列表里，页脚不再重复
  const footerNotes = [];

  return {
    flow,
    harnessOn,
    emailPassword,
    passwordResetReady,
    phoneSms,
    kakao,
    wechat,
    qq,
    showCredentials: flow === "signup",
    showForgotLink: flow === "signup" && emailPassword && passwordResetReady,
    showForgotForm: flow === "forgot" && emailPassword && passwordResetReady,
    showForgotUnavailable: flow === "forgot" && emailPassword && !passwordResetReady,
    showRecoveryPassword: flow === "recovery",
    showResetOnLogin: false,
    showSmsBlock: flow === "signup" && phoneSms,
    showSocialBlock: flow === "signup" && (kakao || wechat || qq),
    showKakaoButton: kakao,
    showWechatButton: wechat,
    showQqButton: qq,
    availabilityBullets: bullets,
    footerNotes,
    forgotBlockedMessage: passwordResetReady
      ? ""
      : "暂时不能通过邮件找回密码，这里不会发送重置请求。不登录也能正常学习。",
  };
}