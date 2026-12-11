# 中国大陆（无 VPN）访问风险清单

2026-12-10 用 WebKit（iPhone 13 模拟）跑 16 个页面记录到的外部请求。本机无法在大陆网络实测，以下为风险判断。

| 外部资源 | 用在哪 | 大陆风险 | 处理 |
| --- | --- | --- | --- |
| `*.vercel.app`（站点本身） | 全站 | 高：vercel.app 域名在大陆常被 DNS 污染 | 需自定义域名（最好再加国内可达的 CDN/托管），要花钱/备案，待主人决定 |
| `fehowefhgzjmdlpaoqig.supabase.co` | 登录/注册/同步 | 中：可能慢或不稳 | 无法自托管；游客模式不依赖它，学习功能照常 |
| `challenges.cloudflare.com`（Turnstile） | 登录/注册页 | 中：可能慢 | 2026-12-11 起 Supabase 已强制验证码：Turnstile 加载失败时无法注册/登录/找回密码（游客模式不受影响） |
| `www.museum.go.kr` | 3D 页博物馆视频 | 低~中：韩国官方站，可能慢 | 版权内容，不自托管；加载失败不影响其他功能 |

没有用 Google Fonts、Google CDN、jsDelivr、unpkg 等；three.js 已本地化。
默认 Supertonic 语音模型（voices/supertonic，约 152 MB）首次朗读时才下载，弱网下耗流量，下载前先用设备语音朗读。
