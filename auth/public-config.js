/**
 * Publishable browser config for the existing project 韩语学习网站.
 * This file may contain only the public URL and publishable key.
 */
export const publicConfig = {
  supabaseUrl: "https://fehowefhgzjmdlpaoqig.supabase.co",
  supabasePublishableKey: "sb_publishable_EB24M3cyE7V1bd3R9BSLEg_ONASeRiT",
  // customSmtpConfigured:true since 2026-12-11: Gmail SMTP is set in Supabase Auth,
  // Confirm email is on (mailer_autoconfirm:false) and the autoconfirm trigger is removed.
  customSmtpConfigured: true,
  smsProviderConfigured: false,
  social: {
    wechat: { configured: false },
    qq: { configured: false },
    kakao: { configured: false },
  },
  cloudSyncConsent: false,
  // CAPTCHA is off until provider + siteKey are filled in. Only the public site key
  // goes here; the secret key belongs in Supabase Dashboard → Bot and Abuse Protection.
  // provider: "turnstile" (recommended) or "hcaptcha".
  // Turnstile widget "korean-site-zhcn login" (Cloudflare free plan) for
  // korean-site-zhcn.vercel.app and macshi716.github.io. Public site key only.
  // enforced:true since 2026-12-11: the secret is saved in Supabase Auth (CAPTCHA on, provider turnstile).
  captcha: { provider: "turnstile", siteKey: "0x4AAAAAAGo9RVZ4mqmAnemp", enforced: true },
};
