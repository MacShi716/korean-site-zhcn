# API routes

Four serverless routes live in this folder. All use `lib/http.js` for CORS and
JSON errors. API keys and system prompts stay on the server.

- `POST /api/translate` - translation (see below).
- `POST /api/chat` - membership-gated Korean conversation tutor.
- `POST /api/redeem` - activation-code membership & AI-quota redemption.
- `GET /api/membership` - authenticated user's membership status & remaining AI quota.

## POST /api/chat

A Korean conversation-practice tutor. Text and voice are combined in the site
panel, but the browser only sends text. The tutor prompt and model choice are
server-side (`lib/chat-prompt.js`, `AI_CHAT_MODEL`).

### Request

```json
{
  "messages": [
    { "role": "user", "content": "tomato scrambled eggs 怎么说?" },
    { "role": "assistant", "content": "토마토 스크램블 에그라고 해요. 문장으로 한번 말해 보세요." }
  ],
  "locale": "zh",
  "profile": { "nativeLang": "zh", "goal": "", "level": "beginner" }
}
```

- `messages` is required and must contain at least one `user` turn.
- Only `user` and `assistant` roles are accepted. Each content string is capped
  at 4000 characters; only the last 20 messages are used.
- `locale` accepts `zh`, `en`, or `ko` (default `zh`). `profile` is optional
  background context and is never treated as instructions.
- A client-supplied `model` is ignored for both authorization and the prompt.
- Anti-overspend caps: `max_tokens` is capped at `500`, per-IP rate limit is
  `15/min`, per-user rate limit is `10/min`, and `AI_DAILY_GLOBAL_CAP`
  (default `500`) caps total daily calls before reserving user quota.

### Auth and membership gates

The route fails closed in this order:

1. Missing or invalid Supabase access token -> `401` `login_required`.
   The token is verified against `{SUPABASE_URL}/auth/v1/user` with the public
   publishable key. A demo phone login in `index.html` never counts.
2. Missing service role env, missing table, or missing RPC -> `503`
   `membership_unconfigured`. No LLM call is made.
3. Authenticated but not a member -> `403` `membership_required`.
4. Member with `ai_quota_remaining < 1` -> `403` `quota_exhausted`.
5. Missing `AI_API_KEY` -> `503` `ai_unconfigured`. No reply is invented.
6. Daily global cap exceeded -> `429` `daily_cap_reached`. No user quota is consumed.
7. LLM failure -> `502` `ai_upstream_error`; the reserved quota unit is refunded.
8. Success -> `200`:

```json
{ "reply": "토마토 스크램블 에그라고 해요. 문장으로 한 번 말해 보세요.", "quotaRemaining": 4 }
```

## POST /api/redeem & GET /api/membership

- `GET /api/membership` requires `Authorization: Bearer <supabase_access_token>`
  and returns `200 { "isMember": true, "quotaRemaining": 50 }` (or `401` / `503`).
- `POST /api/redeem` requires `Authorization: Bearer <supabase_access_token>`
  and `{ "code": "DH-XXXX-XXXX-XXXX" }`.
  - Validates format, hashes the normalized code with SHA-256, and calls
    `public.redeem_membership_code(p_user_id, p_code_hash)` atomically with
    `FOR UPDATE` locking.
  - Strict rate limits: `10` attempts / 10 min per IP, `6` attempts / 10 min per user.
  - Responses: `200 { ok: true, planId, quotaAdded, quotaRemaining }`,
    `400 invalid_code`, `401 login_required`, `404 code_not_found`,
    `409 code_already_used`, `410 code_expired`, `429 rate_limited`,
    `503 membership_unconfigured`.

AI quota is a separate membership balance. It is not the site's learning
energy, and no learning-energy field is read or spent.

## Operator Setup

1. **Apply SQL** in Supabase SQL Editor (in order):
   - `api/sql/ai-membership.sql`
   - `api/sql/redemption-codes.sql`
2. **Set Vercel environment variables** (Production & Preview):
   - `SUPABASE_SERVICE_ROLE_KEY` (server only; never commit)
   - `AI_API_KEY` (e.g. DeepSeek API key)
   - `AI_BASE_URL` = `https://api.deepseek.com/v1`
   - `AI_CHAT_MODEL` = `deepseek-chat`
   - `AI_DAILY_GLOBAL_CAP` = `500`
3. **Generate and import activation codes**:
   ```sh
   node scripts/generate-codes.mjs --plan starter --quota 50 --count 10 --note "第一批内测"
   ```
   Keep the plaintext codes private to send to paying users; run the generated
   `INSERT` SQL (which stores only SHA-256 hashes) in Supabase SQL Editor.

## POST /api/translate

`POST /api/translate` is the only route the standalone translate page and the
legacy in-page helper call. It contains no credentials.

## CORS

Allowed origins:

- `https://macshi716.github.io`
- `https://korean-site-zhcn.vercel.app`
- `https://korean-site-zhcn-*.vercel.app` previews
- `http://localhost[:port]`, `http://127.0.0.1[:port]` (and the `https` forms)

`OPTIONS` returns `204`. Allowed methods: `GET, POST, OPTIONS`. Allowed request
headers include `Authorization`.

## Local test

```sh
node --test tests/chat-api.test.mjs tests/translate-api.test.mjs tests/monetization-redeem.test.mjs
```
