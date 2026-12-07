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
    bullets.push("邮箱登录暂时不可用：公开配置不完整，没有登录成功。");
  } else {
    bullets.push("邮箱和密码可以注册、登录。");
    if (policy.mode === "custom_smtp") {
      bullets.push("自定义 SMTP 已启用：确认信和找回密码邮件可以发给普通访客（以服务商实际投递为准）。");
    } else if (policy.mode === "autoconfirm_without_smtp") {
      bullets.push("当前不要求确认邮件：项目在注册时直接确认邮箱。");
      bullets.push("找回密码仍要先配置自有域名与自定义 SMTP，才能把重置邮件送到普通访客。");
    } else {
      bullets.push("当前不要求确认邮件：自定义 SMTP 尚未配置，注册时由服务器直接确认邮箱。");
      bullets.push("找回密码暂时不能送到普通访客邮箱，要等自定义 SMTP 配好。");
    }
  }
  if (harnessOn) bullets.push("当前是本机模拟，不会真正发信。");
  if (!phoneSms) bullets.push("手机短信没有配置，页面不显示短信登录。");
  if (!kakao && !wechat && !qq) {
    bullets.push("微信、QQ 和 Kakao 都没有配置，所以页面不显示这些入口。");
  } else {
    const names = [];
    if (kakao) names.push("Kakao");
    if (wechat) names.push("微信");
    if (qq) names.push("QQ");
    bullets.push(`已配置的第三方登录：${names.join("、")}。`);
  }
  bullets.push("云同步暂未启用，不会上传学习记录。游客可以随时返回继续练习。");

  const footerNotes = [];
  if (!passwordResetReady) {
    footerNotes.push("自定义 SMTP 配置之前，找回密码邮件不能送到普通访客邮箱。");
  }
  const missingSocial = [];
  if (!phoneSms) missingSocial.push("手机短信");
  if (!kakao) missingSocial.push("Kakao");
  if (!wechat) missingSocial.push("微信");
  if (!qq) missingSocial.push("QQ");
  if (missingSocial.length) {
    footerNotes.push(`${missingSocial.join("、")}没有配置，所以不显示这些入口。`);
  }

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
      : "找回密码需要先配置自有域名与自定义 SMTP，并把 public-config.js 里的 customSmtpConfigured 设为 true。配置完成前这里不会提交重置请求。",
  };
}