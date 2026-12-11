# 账号登录

首页的「登录 / 注册」打开 `auth/preview.html`。游客可以直接练习；登录页不会自动打开，也不会读取或上传 `koreanSite_zhcn_draft_v01`。

现在邮箱和密码可以真正注册、登录：Supabase Auth 邮箱提供方已开启，项目 `韩语学习网站`（ref `fehowefhgzjmdlpaoqig`）的公开 URL 和 publishable key 已写在 `auth/public-config.js`。

## 注册确认邮件与找回密码（2026-12-11 起）

自定义 SMTP 已配置（Gmail `smtp.gmail.com:465`，应用专用密码只存在 Supabase Auth 设置里），`customSmtpConfigured` 已改为 `true`。Confirm email 已打开（公开 Auth settings 返回 `mailer_autoconfirm: false`），Site URL 为 `https://korean-site-zhcn.vercel.app`。

之前没有 SMTP 时用来直接确认邮箱的数据库触发器（`internal_auth.autoconfirm_email_user`，见 `api/sql/auth-autoconfirm-email.sql`）已用 `api/sql/remove-autoconfirm-when-smtp-ready.sql` 删除，核对结果 `user_triggers=0`、`internal_auth_schema=0`。现在注册要点确认信，找回密码会真实发信，链接回到 `auth/recovery.html`。

另外，Supabase Auth 已开启 Cloudflare Turnstile 强制验证（`captcha.enforced: true`），注册、登录、找回密码都要先通过人机验证。

## 现在真实可用 / 仍不可用

| 动作 | 现在 |
| --- | --- |
| 游客继续练习 | 可用。不登录、不弹窗、不读取或上传学习记录 |
| 邮箱密码注册 | 可用。需通过人机验证，并点邮箱里的确认信完成验证 |
| 邮箱密码登录 | 可用。会话保存在 `korean-site-auth-session` |
| 刷新后恢复会话 | 首页和登录页都读同一个 `korean-site-auth-session`；登录页用 `getUser()` 核对 |
| 退出 | 登录页用 `scope: 'local'` 退出，只清这个浏览器。学习记录不删 |
| 找回密码 | 可用。登录页显示「忘记密码？」，`auth/forgot.html` 发送重置邮件，链接回到 `auth/recovery.html` 设置新密码 |
| 手机短信 | 没有短信服务商，页面不显示入口。`000000` 不是验证码，任何路径都不接受 |
| 微信 / QQ / Kakao | 没有应用凭据，页面不显示这些按钮 |
| 云同步 | 没有实现。会话不等于云同步，学习记录仍只在本机 |

首页的账号按钮只认真实会话，不认旧的本地手机号演示账号。旧的 `koreanSite_zhcn_draft_v01_accounts` 数据不会被删除，但不能再让任何人登录。AI 导师也只认 `korean-site-auth-session`；会员和 AI 额度仍由服务端校验，购买 / 结账尚未实现。详见 `api/README.md` 与 `api/sql/ai-membership.sql`。

## 公开配置

只把可公开的值写进 `auth/public-config.js`。不要把 `sb_secret_...` 或 `service_role` 交给这个文件；`auth/config.js` 会拒绝它们，不会拿去创建客户端。

`auth/public-config.js` 当前字段：

- `supabaseUrl`: `https://fehowefhgzjmdlpaoqig.supabase.co`
- `supabasePublishableKey`: 只有 publishable key
- `customSmtpConfigured`: `true`（Gmail SMTP，2026-12-11）
- `smsProviderConfigured`: `false`
- `social.wechat/qq/kakao.configured`: `false`
- `cloudSyncConsent`: `false`

## 还需要在 Dashboard 确认的配置

1. Authentication → URL Configuration：
   - Site URL 设成 `https://korean-site-zhcn.vercel.app/auth/preview.html`，避免没带 `redirectTo` 时落到默认的 `localhost:3000`。
   - Redirect URLs 精确加入：
     - `https://korean-site-zhcn.vercel.app/auth/preview.html`
     - `https://korean-site-zhcn.vercel.app/auth/forgot.html`
     - `https://korean-site-zhcn.vercel.app/auth/recovery.html`
     - `https://macshi716.github.io/korean-site-zhcn/auth/preview.html`
     - `https://macshi716.github.io/korean-site-zhcn/auth/forgot.html`
     - `https://macshi716.github.io/korean-site-zhcn/auth/recovery.html`
     - 本地预览再加 `http://127.0.0.1:8765/auth/preview.html`、`/auth/forgot.html`、`/auth/recovery.html`
   - 两个生产域名只有一个 Site URL。漏掉白名单时，Supabase 会静默回到 Site URL。
2. ~~找回密码：配置自定义 SMTP 并把 `customSmtpConfigured` 改成 `true`~~（2026-12-11 完成，Gmail SMTP）。
3. ~~打开 Confirm email、删除 `autoconfirm_email_user` 触发器~~（2026-12-11 完成）。
4. 手机：在 Twilio、MessageBird、Vonage 或 TextLocal 开通并写入 Dashboard 之后，才把 `smsProviderConfigured` 改成 `true`。官方测试号码是另一套 Dashboard 配置，不能用 `000000` 代替。
5. Kakao / 短信 / 微信 / QQ / SMTP 的逐步说明见仓库根目录 [`docs/auth-setup.md`](../docs/auth-setup.md)。微信与 QQ 使用 Supabase Edge Function 中转，不是内置提供方。

## 本地预览与测试

本地看界面：

```bash
python3 -m http.server 8765
```

打开 `http://127.0.0.1:8765/auth/preview.html`。合成内存账号只在本机 `http://127.0.0.1:8765/auth/preview.html?harness=1` 出现；这个开关在 Vercel、GitHub Pages 和 `localhost` 上无效，也不会发信。

在仓库根目录运行：

```bash
node --test --test-concurrency=1 auth/tests/auth-service.test.js
node --test --test-concurrency=1 tests/*.mjs auth/tests/*.js
```

单元测试使用注入的假客户端和内存账号，不会访问 Supabase，也不会发邮件或短信。页面测试使用临时 Chrome 配置和本机静态服务器。

## 首页怎么读会话

首页是传统脚本，登录模块是 ESM，所以首页只用一个小模块 bootstrap（`auth/site-session.js`）读 `korean-site-auth-session`：

- 已登录：顶部按钮显示打码邮箱，点击进入设置；设置里的账号卡片用同一份真实会话。
- 未登录：按钮显示「登录 / 注册」，点击跳到 `auth/preview.html`。
- 退出在登录页完成；回到首页时会话已清掉，按钮恢复未登录。
- 首页加载时不会设置 `body.auth-locked`，也不会打开旧演示弹窗。旧 `loginWithDemoCode` 只是拒绝路径，不写会话。

学习数据仍然是 `koreanSite_zhcn_draft_v01`。云同步要另一次明确同意，并且先做 RLS，再谈上传。这次没有建表。

## 官方来源（2026-11-20 核对）

- 密码登录与重置：https://supabase.com/docs/guides/auth/passwords
- PKCE（浏览器 `exchangeCodeForSession`）：https://supabase.com/docs/guides/auth/sessions/pkce-flow
- 退出范围：https://supabase.com/docs/guides/auth/signout
- `getUser()` 会向 Auth 服务器核对：https://supabase.com/docs/reference/javascript/auth-getuser
- 重定向白名单：https://supabase.com/docs/guides/auth/redirect-urls
- 默认 SMTP 只发给组织成员、约每小时 2 封：https://supabase.com/docs/guides/auth/auth-smtp
- 速率限制（邮件 2 封/小时）：https://supabase.com/docs/guides/auth/rate-limits
- 邮件模板与浏览器 `verifyOtp({ token_hash })`：https://supabase.com/docs/guides/auth/auth-email-templates
- 免费项目默认 SMTP 不能改模板（2026-06-03）：https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier
- 手机登录与短信商：https://supabase.com/docs/guides/auth/phone-login
- 密码至少建议 8 位：https://supabase.com/docs/guides/auth/password-security
- 可公开 key 与 secret：https://supabase.com/docs/guides/api/api-keys
- 错误码：https://supabase.com/docs/guides/auth/debugging/error-codes
- 区域 Seoul `ap-northeast-2`：https://supabase.com/docs/guides/platform/regions
- 社交列表（有 Kakao，没有微信/QQ）：https://supabase.com/docs/guides/auth/social-sign-in
- Kakao：https://supabase.com/docs/guides/auth/social-sign-in/auth-kakao
- 客户端版本：npm `@supabase/supabase-js@2.119.2`，页面按这个版本从 jsDelivr 加载。

## 仍然存在的限制

1. 发信用的是个人 Gmail，每天约 500 封上限；量大时要换专业发信服务商。
2. 没有短信商。手机登录不可用，`000000` 永远不接受。
3. 没有 Kakao 应用。微信和 QQ 不是内置提供方，也没有凭据。
4. 大陆网络能否访问 `*.supabase.co` 这次没有测。
