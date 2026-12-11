import assert from "node:assert/strict";
import test from "node:test";
import { buildAuthUiModel } from "../ui-availability.js";
import { publicConfig } from "../public-config.js";

function cfg(overrides = {}) {
  return {
    supabaseUrl: "https://exampleproject.supabase.co",
    supabasePublishableKey: "sb_publishable_test_only",
    customSmtpConfigured: false,
    smsProviderConfigured: false,
    social: {
      wechat: { configured: false },
      qq: { configured: false },
      kakao: { configured: false },
    },
    cloudSyncConsent: false,
    ...overrides,
  };
}

test("committed public config shows password reset but hides other optional entry points", () => {
  const model = buildAuthUiModel(publicConfig, { flow: "signup", mailerAutoconfirm: false });
  assert.equal(model.passwordResetReady, true);
  assert.equal(model.showForgotLink, true);
  assert.equal(model.showForgotForm, false);
  assert.equal(model.showSmsBlock, false);
  assert.equal(model.showSocialBlock, false);
  assert.equal(model.showKakaoButton, false);
  assert.equal(model.showWechatButton, false);
  assert.equal(model.showQqButton, false);
  assert.equal(model.forgotBlockedMessage, "");
  assert.ok(model.availabilityBullets.includes("确认信和找回密码邮件可以发到你的邮箱。"));
  assert.equal(/SMTP|public-config|customSmtpConfigured/.test(JSON.stringify(model)), false);
  assert.deepEqual(model.footerNotes, []);
  const forgot = buildAuthUiModel(publicConfig, { flow: "forgot", mailerAutoconfirm: false });
  assert.equal(forgot.showForgotForm, true);
  assert.equal(forgot.showForgotUnavailable, false);
});

test("SMTP flag off still hides password reset with the honest message", () => {
  const model = buildAuthUiModel(cfg(), { flow: "signup", mailerAutoconfirm: false });
  assert.equal(model.showForgotLink, false);
  assert.equal(model.showForgotForm, false);
  assert.match(model.forgotBlockedMessage, /暂时不能通过邮件找回密码/);
});

test("flags on expose matching blocks on login page", () => {
  const model = buildAuthUiModel(cfg({
    customSmtpConfigured: true,
    smsProviderConfigured: true,
    social: { kakao: { configured: true }, wechat: { configured: true }, qq: { configured: true } },
  }), { flow: "signup", mailerAutoconfirm: false });
  assert.equal(model.passwordResetReady, true);
  assert.equal(model.showForgotLink, true);
  assert.equal(model.showSmsBlock, true);
  assert.equal(model.showSocialBlock, true);
  assert.equal(model.showKakaoButton, true);
  assert.equal(model.showWechatButton, true);
  assert.equal(model.showQqButton, true);
});

test("forgot page shows form only when SMTP flag is on", () => {
  const off = buildAuthUiModel(cfg(), { flow: "forgot", mailerAutoconfirm: false });
  assert.equal(off.showForgotForm, false);
  assert.equal(off.showForgotUnavailable, true);
  const on = buildAuthUiModel(cfg({ customSmtpConfigured: true }), { flow: "forgot", mailerAutoconfirm: true });
  assert.equal(on.showForgotForm, true);
  assert.equal(on.showForgotUnavailable, false);
});

test("recovery page focuses on new password, not forgot form", () => {
  const model = buildAuthUiModel(cfg({ customSmtpConfigured: true }), { flow: "recovery" });
  assert.equal(model.showRecoveryPassword, true);
  assert.equal(model.showForgotForm, false);
  assert.equal(model.showCredentials, false);
});