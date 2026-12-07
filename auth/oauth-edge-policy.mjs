/**
 * OAuth edge policy (Node-testable). Keep behavior aligned with
 * supabase/functions/_shared/oauth-policy.ts used in production.
 */

import { createHmac, timingSafeEqual } from "node:crypto";

const PRODUCTION_PREFIXES = [
  "https://korean-site-zhcn.vercel.app/",
  "https://macshi716.github.io/korean-site-zhcn/",
];

const LOCAL_PREFIXES = [
  "http://127.0.0.1:",
  "http://localhost:",
];

export const OAUTH_CSRF_COOKIE = "ks_oauth_csrf";
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;

export function allowedRedirectPrefixes(env = {}) {
  const prefixes = [...PRODUCTION_PREFIXES];
  const allowLocal = env.ALLOW_LOCAL_REDIRECTS === "true" || env.ALLOW_LOCAL_REDIRECTS === true;
  if (allowLocal) prefixes.push(...LOCAL_PREFIXES);
  return prefixes;
}

export function validateRedirectTo(raw, env = {}) {
  const value = String(raw || "").trim();
  if (!value) throw new Error("missing_redirect_to");
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("bad_redirect_to");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("bad_redirect_to");
  if (url.protocol === "http:" && !allowedRedirectPrefixes(env).some((p) => p.startsWith("http://"))) {
    throw new Error("redirect_not_allowed");
  }
  const href = url.toString();
  const allowed = allowedRedirectPrefixes(env).some((prefix) => href.startsWith(prefix));
  if (!allowed) throw new Error("redirect_not_allowed");
  return href;
}

function b64urlEncode(buffer) {
  return Buffer.from(buffer).toString("base64url");
}

function b64urlDecode(value) {
  return Buffer.from(value, "base64url");
}

export function signOAuthState({ redirectTo, nonce, issuedAtMs }, secret) {
  if (!secret) throw new Error("missing_state_secret");
  const payload = {
    r: redirectTo,
    n: nonce,
    t: issuedAtMs,
  };
  const body = b64urlEncode(JSON.stringify(payload));
  const sig = b64urlEncode(createHmac("sha256", secret).update(body).digest());
  return `v1.${body}.${sig}`;
}

export function verifyOAuthState(stateRaw, secret, cookieNonce, env = {}, nowMs = Date.now()) {
  if (!secret) throw new Error("missing_state_secret");
  const parts = String(stateRaw || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") throw new Error("bad_state");
  const body = parts[1];
  const sig = parts[2];
  const expected = b64urlEncode(createHmac("sha256", secret).update(body).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("bad_state_signature");
  const payload = JSON.parse(b64urlDecode(body).toString("utf8"));
  if (!payload?.r || !payload?.n || typeof payload?.t !== "number") throw new Error("bad_state");
  if (nowMs - payload.t > OAUTH_STATE_MAX_AGE_MS) throw new Error("state_expired");
  if (String(cookieNonce || "") !== String(payload.n)) throw new Error("csrf_mismatch");
  const redirectTo = validateRedirectTo(payload.r, env);
  return { redirectTo, nonce: payload.n };
}

export function csrfCookieHeader(nonce, provider, secure = true) {
  const maxAge = Math.floor(OAUTH_STATE_MAX_AGE_MS / 1000);
  const base = `${OAUTH_CSRF_COOKIE}=${nonce}; HttpOnly; SameSite=Lax; Path=/functions/v1/oauth-${provider}; Max-Age=${maxAge}`;
  return secure ? `${base}; Secure` : base;
}

export function parseCookieHeader(header, name) {
  const raw = String(header || "");
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}