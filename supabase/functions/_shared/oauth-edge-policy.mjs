/**
 * Canonical OAuth edge policy (Node + Deno). Imported by oauth-policy.ts and tests.
 */

const PREVIEW_VERCEL = "https://korean-site-zhcn.vercel.app/auth/preview.html";
const PREVIEW_PAGES = "https://macshi716.github.io/korean-site-zhcn/auth/preview.html";
const PREVIEW_PATH = "/auth/preview.html";

export const OAUTH_CSRF_COOKIE = "ks_oauth_csrf";
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;

export function localRedirectsAllowed(env = {}) {
  return env.ALLOW_LOCAL_REDIRECTS === "true" || env.ALLOW_LOCAL_REDIRECTS === true;
}

function exactPreviewMatch(url, env) {
  if (url.username || url.password) return false;
  if (url.hash) return false;
  const target = `${url.origin}${url.pathname}`;
  if (target === PREVIEW_VERCEL || target === PREVIEW_PAGES) return true;
  if (
    localRedirectsAllowed(env)
    && url.protocol === "http:"
    && (url.hostname === "127.0.0.1" || url.hostname === "localhost")
    && url.pathname === PREVIEW_PATH
  ) {
    return true;
  }
  return false;
}

function allowedSearch(url) {
  const keys = [...url.searchParams.keys()];
  if (keys.length === 0) return true;
  if (keys.length === 1 && keys[0] === "auth_nonce" && url.searchParams.get("auth_nonce")) return true;
  return false;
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
  if (!exactPreviewMatch(url, env) || !allowedSearch(url)) throw new Error("redirect_not_allowed");
  return `${url.origin}${url.pathname}${url.search}`;
}

function b64urlEncode(bytes) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlDecode(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function hmacSha256B64url(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return b64urlEncode(sig);
}

async function timingSafeEqualB64(a, b) {
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  if (left.length !== right.length) return false;
  if (typeof crypto.subtle?.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(left, right);
  }
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}

export async function signOAuthState({ redirectTo, nonce, issuedAtMs }, secret) {
  if (!secret) throw new Error("missing_state_secret");
  const payload = { r: redirectTo, n: nonce, t: issuedAtMs };
  const body = b64urlEncode(encUtf8(JSON.stringify(payload)));
  const sig = await hmacSha256B64url(secret, body);
  return `v1.${body}.${sig}`;
}

function encUtf8(text) {
  return new TextEncoder().encode(text);
}

export async function verifyOAuthState(stateRaw, secret, cookieNonce, env = {}, nowMs = Date.now()) {
  if (!secret) throw new Error("missing_state_secret");
  const parts = String(stateRaw || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") throw new Error("bad_state");
  const body = parts[1];
  const sig = parts[2];
  const expected = await hmacSha256B64url(secret, body);
  if (!(await timingSafeEqualB64(sig, expected))) throw new Error("bad_state_signature");
  const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(body)));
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