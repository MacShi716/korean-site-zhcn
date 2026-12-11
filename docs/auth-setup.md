# 账号与登录配置指南

面向维护者 **Malcoam**。仓库里的 `auth/public-config.js` 只放 **Supabase URL** 和 **publishable key**；App Secret、SMTP 密码、短信密钥、OAuth Secret 一律写在 Supabase Dashboard 或 Edge Function 环境变量中，不要提交到 Git。

项目 ref：`fehowefhgzjmdlpaoqig`（认证服务 URL：`https://fehowefhgzjmdlpaoqig.supabase.co`）。

## 1. 先改 Supabase Redirect URLs

在 [Supabase Dashboard](https://supabase.com/dashboard) → 项目 → **Authentication** → **URL Configuration** → **Redirect URLs**，加入（每条一行）：

| 用途 | URL |
|------|-----|
| Vercel 登录回跳 | `https://korean-site-zhcn.vercel.app/auth/preview.html` |
| Vercel 找回密码 | `https://korean-site-zhcn.vercel.app/auth/forgot.html` |
| Vercel 重置落地 | `https://korean-site-zhcn.vercel.app/auth/recovery.html` |
| GitHub Pages 登录 | `https://macshi716.github.io/korean-site-zhcn/auth/preview.html` |
| GitHub Pages 找回 | `https://macshi716.github.io/korean-site-zhcn/auth/forgot.html` |
| GitHub Pages 重置 | `https://macshi716.github.io/korean-site-zhcn/auth/recovery.html` |

本地预览（可选，需 Edge Function 设 `ALLOW_LOCAL_REDIRECTS=true`）：`http://127.0.0.1:8765/auth/preview.html`、`/auth/forgot.html`、`/auth/recovery.html`

**Site URL** 可先设主站之一（例如 Vercel 首页或 `.../auth/preview.html`），与上面 Redirect 保持一致即可。

注册、重置、Kakao 与微信/QQ 回跳会在 URL 上附带 `?auth_nonce=…`（仅存于当前标签页的 `sessionStorage`）。若 Dashboard 对 Redirect URL 做**精确匹配**而不含查询串，请改用通配符（例如 `https://korean-site-zhcn.vercel.app/auth/preview.html*`）或按 Supabase 文档允许 query 的规则逐条核对。

## 2. 邮箱与找回密码（自定义 SMTP）

### 现状（2026-12-11 已完成）

- 邮箱密码注册/登录可用；Supabase Auth 已开启 Cloudflare Turnstile 强制验证，前端 `captcha.enforced: true`。
- 自定义 SMTP 已启用：Gmail `smtp.gmail.com:465`，密码为 Google 应用专用密码，只保存在 Supabase Auth 设置里，不进仓库。
- Confirm email 已打开（公开 Auth settings 返回 `mailer_autoconfirm: false`），注册要点确认信完成验证。
- Site URL 为 `https://korean-site-zhcn.vercel.app`；已实测发出重置邮件，跳转链接指向 `https://korean-site-zhcn.vercel.app/auth/recovery.html`。
- `api/sql/remove-autoconfirm-when-smtp-ready.sql` 已执行，`internal_auth.autoconfirm_email_user` 触发器与 `internal_auth` schema 均已删除（核对结果 `user_triggers=0`、`internal_auth_schema=0`）。
- `auth/public-config.js` 已改为 `customSmtpConfigured: true`：登录页显示「忘记密码？」，`auth/forgot.html` 显示发送重置邮件的表单。

### 已完成的步骤（换 SMTP 服务商时照此重做）

1. ~~准备发信账号~~：当前用 Gmail 应用专用密码；以后可换成自有域名 + Resend 等服务商。
2. ~~Supabase Dashboard → **Authentication** → **SMTP Settings** 启用 Custom SMTP 并填写 Host / Port / User / Password / Sender email~~（2026-12-11 通过 Management API 完成）。
3. ~~打开 **Confirm email**（`mailer_autoconfirm` 为 **false**）~~。
4. ~~仓库中把 `auth/public-config.js` 的 `customSmtpConfigured` 改为 `true` 并部署静态站~~。
5. ~~在 SQL Editor 手动执行 `api/sql/remove-autoconfirm-when-smtp-ready.sql`，删除自动确认触发器~~（故意不在 `supabase/migrations/`，避免 `supabase db push` 误执行）。

注意：Gmail 个人账号每天约 500 封的发信上限；量大时改用专业发信服务商。

### 用户流程

1. 登录页 →「忘记密码？」→ `auth/forgot.html` 提交邮箱。
2. 邮件中的链接 → `auth/recovery.html`，点击「继续」兑换 PKCE / token_hash。
3. 在同一页设置新密码。

## 3. Kakao 登录（Supabase 内置）

1. [Kakao Developers](https://developers.kakao.com/) 创建应用。
2. **플랫폼** 里添加 Web 域名：`korean-site-zhcn.vercel.app`、`macshi716.github.io`（以及本地调试域名若需要）。
3. **Redirect URI** 填 Supabase 提供的 Kakao 回调（Dashboard → Authentication → Providers → Kakao 页面上的 Callback URL，一般为  
   `https://fehowefhgzjmdlpaoqig.supabase.co/auth/v1/callback`）。
4. 在 Supabase 启用 **Kakao**，填入 REST API Key（及 Client Secret，若控制台要求）。
5. 仓库 `auth/public-config.js` → `social.kakao.configured: true`。

前端使用 `signInWithOAuth({ provider: 'kakao' })`，回跳到 `auth/preview.html`。

## 4. 短信 OTP（+86 / +82）

1. Supabase Dashboard → **Authentication** → **Phone**，选择 **Twilio**、**Vonage**、**MessageBird** 或 **TextLocal** 之一并按文档填入 Account SID / Auth Token 等（仅保存在 Dashboard）。
2. 在服务商控制台开通对中国大陆（+86）与韩国（+82）的发送能力：
   - **Twilio**：需购买可控号码；中国往往不是默认开通，韩国相对常见，以 Twilio 控制台国家能力为准。
   - **Vonage**：需申请中国/韩国 sender 与合规模板；韩国一般比中国容易落地。
   - 具体能否发到两国号码以你签约的套餐为准，部署前用真实号码各测一条。
3. **在打开短信登录之前必须先开 CAPTCHA**。推荐 **Cloudflare Turnstile**，也支持 **hCaptcha**。在 Dashboard 开启 CAPTCHA 后，**邮箱注册、邮箱登录与找回密码** 也会要求验证码，不只短信。按下面「CAPTCHA 接入顺序」做，顺序不能反。
4. 前端已接入：配置 `captcha` 后，`signUp`、`signInWithPassword`、`resetPasswordForEmail`、`signInWithOtp`（短信）都会带 `options.captchaToken`；未配置时不加载任何第三方脚本、请求与之前完全一样。
5. 同时配置 **Rate limits**。若只开短信、不接 CAPTCHA，攻击者可刷接口耗尽 **整项目默认约 30 条/小时** 的短信额度并产生费用。
6. 上述 CAPTCHA 与限流都就绪后，再把 `auth/public-config.js` → `smsProviderConfigured: true`。

### CAPTCHA 接入顺序（先前端、后 Dashboard）

> 反过来做（先在 Dashboard 开 CAPTCHA）会让注册、登录、找回密码、短信**全部失败**，因为前端还没送 token。

1. **拿密钥**（二选一，推荐 Turnstile）：
   - Turnstile：Cloudflare Dashboard → **Turnstile** → **Add widget**。Hostname 填 `korean-site-zhcn.vercel.app` 和 `macshi716.github.io`（本地测可加 `localhost`），Widget mode 选 **Managed**。得到 **Site Key**（公开）和 **Secret Key**（保密）。
   - hCaptcha：hcaptcha.com 控制台 → **Sites** → **New Site**，Hostnames 同上。Site Key 在站点设置里，**Secret Key** 在账号 Settings 里。
2. **配置 site key**：`auth/public-config.js` 里填
   ```js
   captcha: { provider: "turnstile", siteKey: "<Site Key>" },   // 或 provider: "hcaptcha"
   ```
   这里只放 **Site Key**。**Secret Key 绝不进仓库**。
3. **部署**：合并到 `main`，Vercel 与 GitHub Pages 发布。
4. **真实页面测试**（此时 Dashboard 仍未开 CAPTCHA，服务端会忽略 token，所以流程不受影响）：打开 `/auth/preview.html` 与 `/auth/forgot.html`，确认「人机验证」卡片出现、能通过验证；点登录/注册/找回密码后组件会自动重置；浏览器控制台无报错。不登录仍可从首页继续学习。
5. **最后才开 Dashboard**：Supabase Dashboard → **Authentication** → **Bot and Abuse Protection**（旧版在 Settings → Auth → Bot and Abuse Protection）→ **Enable CAPTCHA protection**，Provider 选与第 2 步一致，粘贴 **Secret Key**，保存。
6. 开完后再在真实页面各测一次：邮箱注册、邮箱登录、找回密码（以及已开通的短信）。若出现「人机验证没有通过或已过期」，先核对 provider 是否一致、Hostname 是否包含当前域名。
7. **回滚**：先在 Dashboard 关 CAPTCHA，再把 `captcha.provider` 清空并部署。

行为说明：未完成验证就点按钮，不会发请求，页面提示「请先完成下面的人机验证」；token 用过一次或过期都会自动重置组件；`/auth/recovery.html`（设置新密码）不需要也不加载 CAPTCHA；本地模拟（`?harness=1`）不加载 CAPTCHA。开启 CAPTCHA 后，注册成功但没拿到会话时不会再自动用同一密码补登录（token 只能用一次），会提示用户去登录。

前端：`signInWithOtp` + `verifyOtp`（type `sms`）。登录页对「发送验证码」有 **60 秒** 重发倒计时；不接受 `000000` 演示码。

### 邮箱 OTP 与密码策略（Dashboard）

| 项 | 建议 |
|----|------|
| Email OTP / Magic Link 有效期 | 约 **15 分钟**（Authentication → Email → OTP expiry，按界面字段调整） |
| 最短密码 | **至少 8 位**（Authentication → Password） |
| 泄露密码检测 | 需要 Supabase **Pro** 方案；免费档无法在 Dashboard 开启 HaveIBeenPwned 类检测 |

邮件链接带有 `auth_nonce`：须在与注册/重置 **同一标签页** 打开（nonce 存在 `sessionStorage`），且兑换前页面会提示确认账号，避免他人转发 `token_hash` 链接造成「登进别人的号」。

## 5. 微信登录（Edge Function 中转）

微信 **不是** Supabase 内置 Provider。仓库提供 Edge Function `oauth-wechat`：

1. 在 SQL Editor **先执行** `api/sql/oauth-provider-identity.sql`（OAuth 用户映射表，仅 service_role 可写），以及 `api/sql/reject-oauth-synthetic-email.sql`（禁止普通用户占用 `users.oauth.korean-site.local`；微信/QQ 中转在 `createUser` 前调用 `grant_oauth_signup_allow` 写入短时效许可，因 GoTrue 初次 INSERT 时 `app_metadata.provider` 仍为 `email`）。
2. [微信开放平台](https://open.weixin.qq.com/) → **网站应用**，拿到 **AppID**、**AppSecret**。
3. **授权回调域** 填：`fehowefhgzjmdlpaoqig.supabase.co`（OAuth 回调落在  
   `https://fehowefhgzjmdlpaoqig.supabase.co/functions/v1/oauth-wechat/callback`）。
4. 部署函数后，在 Supabase → **Edge Functions** → Secrets 设置（不要进仓库）：
   - `WECHAT_APP_ID`
   - `WECHAT_APP_SECRET`
   - `OAUTH_STATE_HMAC_KEY`（随机长字符串，用于签名 OAuth `state` 并绑定 CSRF cookie）
   - 可选：`ALLOW_LOCAL_REDIRECTS=true`（仅本地调试，允许 `http://127.0.0.1` / `localhost` 回跳；生产默认关闭）
   - （`SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY` 一般由平台注入）
5. `auth/public-config.js` → `social.wechat.configured: true`。

会话方式：回调里用 **service role** 调用 `admin.generateLink`（magiclink）生成一次性 `token_hash`，放在回跳 URL 的 **fragment**（`#token_hash=…&type=…`）里，由 `preview.html` 兑换后立刻 `replaceState` 清掉。微信 **unionid** 与 **openid** 在映射表里分 `subject_type` 存储；若先前只有 openid，之后拿到 unionid 会关联到同一 `user_id`，不会新建第二个账号。

## 6. QQ 登录（Edge Function 中转）

1. 确认已执行 `api/sql/oauth-provider-identity.sql`（与微信共用映射表）。
2. [QQ 互联](https://connect.qq.com/) 创建 **网站应用**，记下 **AppID**、**AppKey**。
3. **网站回调地址**：  
   `https://fehowefhgzjmdlpaoqig.supabase.co/functions/v1/oauth-qq/callback`
4. Edge Function Secrets：
   - `QQ_APP_ID`
   - `QQ_APP_SECRET`（即 AppKey）
   - `OAUTH_STATE_HMAC_KEY`（与微信函数共用同一密钥即可）
   - 可选：`ALLOW_LOCAL_REDIRECTS=true`（同上）
5. `auth/public-config.js` → `social.qq.configured: true`。

部署命令示例（在已安装 Supabase CLI 的机器上，且已 `supabase link`）：

```bash
supabase functions deploy oauth-wechat --no-verify-jwt
supabase functions deploy oauth-qq --no-verify-jwt
```

`--no-verify-jwt` 因为浏览器通过公开 `/start` 跳转，不携带用户 JWT；回调由微信/QQ 服务器访问。Secret 仅存在 Supabase。

## 7. 前端开关一览

| 字段 | 为 `true` 时 |
|------|----------------|
| `customSmtpConfigured` | 显示找回密码入口与发送按钮 |
| `smsProviderConfigured` | 显示 +86/+82 短信登录 |
| `social.kakao.configured` | 显示 Kakao |
| `social.wechat.configured` | 显示微信 |
| `social.qq.configured` | 显示 QQ |
| `captcha.provider` + `captcha.siteKey` | 加载 Turnstile / hCaptcha 组件，所有登录、注册、找回密码、短信请求带 `captchaToken` |

**默认均为 `false`（`captcha` 为空字符串，即关闭）**，合并后主站外观与现在一致。

浏览器端使用仓库自托管的 `@supabase/supabase-js` **2.119.2**（`auth/vendor/supabase-js.bundle.js`，esbuild 单文件打包；通过静态 `import` 加载，**不能**再套 SRI）。Edge Functions 使用 `npm:@supabase/supabase-js@2.119.2`，与前端版本一致。

重建 bundle（esbuild **0.28.2**、`@supabase/supabase-js@2.119.2`，入口 `export * from "@supabase/supabase-js"`）：

```bash
./scripts/rebuild-supabase-bundle.sh
```

产物 sha256 应为 `9bef7111b43550b7248b408c0ab8f1253dc24abfb4d15f3438b8346c4e2eb6e9`（`auth/tests/supabase-vendor-bundle.test.js` 会校验）。

## 8. 学习记录与云同步

`cloudSyncConsent` 保持 `false`。学习记录只存浏览器本地；不登录也可练习。

## 9. 部署 Edge Functions 前检查

- [ ] Redirect URLs 已含两个站点的 preview / forgot / recovery，且与 `?auth_nonce=` 回跳规则一致（必要时用 `*` 通配）
- [x] SMTP 测通后再改 `customSmtpConfigured` 并删 autoconfirm 触发器（2026-12-11 完成）
- [ ] Kakao / 短信 / 微信 / QQ 的凭据只在 Dashboard 或 Function Secrets
- [ ] 已执行 `api/sql/oauth-provider-identity.sql` 与 `api/sql/reject-oauth-synthetic-email.sql`
- [ ] 已设置 `OAUTH_STATE_HMAC_KEY`
- [ ] 微信/QQ 回调域与互联平台登记一致
- [ ] 集成时核对微信/QQ token 交换：部分文档写成 GET，本仓库 Edge Function 对 token 端点使用 **POST form**；以 `supabase/functions/oauth-wechat` / `oauth-qq` 源码为准联调
- [x] CAPTCHA：先填 `captcha.siteKey` 并部署、真实页面测通，**最后**才在 Dashboard 开 CAPTCHA 并填 Secret Key（2026-12-11 已开启强制验证；无 token / 假 token 请求已确认被拒，真人通过验证仍待在正式站实测）

## 已知限制

- 已改用 Gmail SMTP 发信；Gmail 个人账号有每日发信上限（约 500 封），量大时需换专业发信服务商。
- 微信网站应用需开放平台审核；QQ 互联需应用审核。
- **备案**：微信开放平台与 QQ 互联通常要求网站域名与 OAuth 回调域已完成 **ICP 备案**。当前回调落在 `*.supabase.co`，不一定能通过审核；若被拒，可考虑为 Edge Functions 配置 **自定义域名**（或在 Supabase 项目上使用自定义 Auth/API 域名），并把备案过的域名登记为回调域。
- OAuth 中转用户邮箱为合成地址（`wechat+…@users.oauth.korean-site.local`），用户平时用第三方按钮登录，不依赖该邮箱收信；外部 id 与 `auth.users` 的对应关系保存在 `oauth_provider_identity` 表。
- Edge Function 对外错误只返回通用码（如 `oauth_failed`），细节仅在服务端日志。
- 短信到中国的合规与费率因服务商而异，需你方账号自行确认。