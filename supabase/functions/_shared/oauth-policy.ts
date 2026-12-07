/** Keep in sync with auth/oauth-edge-policy.mjs (Node tests). */

export const OAUTH_CSRF_COOKIE = "ks_oauth_csrf";
export const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;

const PRODUCTION_PREFIXES = [
  "https://korean-site-zhcn.vercel.app/",
  "https://macshi716.github.io/korean-site-zhcn/",
];

const LOCAL_PREFIXES = [
  "http://127.0.0.1:",
  "http://localhost:",
];

export function allowedRedirectPrefixes(): string[] {
  const prefixes = [...PRODUCTION_PREFIXES];
  if (Deno.env.get("ALLOW_LOCAL_REDIRECTS") === "true") {
    prefixes.push(...LOCAL_PREFIXES);
  }
  return prefixes;
}

export function validateRedirectTo(raw: string | null): string {
  const value = String(raw || "").trim();
  if (!value) throw new Error("missing_redirect_to");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("bad_redirect_to");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("bad_redirect_to");
  if (url.protocol === "http:" && !allowedRedirectPrefixes().some((p) => p.startsWith("http://"))) {
    throw new Error("redirect_not_allowed");
  }
  const href = url.toString();
  const allowed = allowedRedirectPrefixes().some((prefix) => href.startsWith(prefix));
  if (!allowed) throw new Error("redirect_not_allowed");
  return href;
}

function b64urlEncode(bytes: Uint8Array | ArrayBuffer): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlDecode(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

async function hmacSha256(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
  return b64urlEncode(sig);
}

async function timingSafeEqualString(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  if (left.length !== right.length) return false;
  return crypto.subtle.timingSafeEqual(left, right);
}

export async function signOAuthState(input: {
  redirectTo: string;
  nonce: string;
  issuedAtMs: number;
}, secret: string): Promise<string> {
  if (!secret) throw new Error("missing_state_secret");
  const payload = { r: input.redirectTo, n: input.nonce, t: input.issuedAtMs };
  const body = b64urlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await hmacSha256(secret, body);
  return `v1.${body}.${sig}`;
}

export async function verifyOAuthState(
  stateRaw: string | null,
  secret: string,
  cookieNonce: string,
  nowMs = Date.now(),
): Promise<{ redirectTo: string; nonce: string }> {
  if (!secret) throw new Error("missing_state_secret");
  const parts = String(stateRaw || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") throw new Error("bad_state");
  const body = parts[1];
  const sig = parts[2];
  const expected = await hmacSha256(secret, body);
  if (!(await timingSafeEqualString(sig, expected))) throw new Error("bad_state_signature");
  const payload = JSON.parse(new TextDecoder().decode(b64urlDecode(body)));
  if (!payload?.r || !payload?.n || typeof payload?.t !== "number") throw new Error("bad_state");
  if (nowMs - payload.t > OAUTH_STATE_MAX_AGE_MS) throw new Error("state_expired");
  if (String(cookieNonce || "") !== String(payload.n)) throw new Error("csrf_mismatch");
  const redirectTo = validateRedirectTo(payload.r);
  return { redirectTo, nonce: payload.n };
}

export function csrfCookieHeader(nonce: string, provider: string): string {
  const maxAge = Math.floor(OAUTH_STATE_MAX_AGE_MS / 1000);
  const secure = (Deno.env.get("SUPABASE_URL") ?? "").startsWith("https://");
  const base = `${OAUTH_CSRF_COOKIE}=${nonce}; HttpOnly; SameSite=Lax; Path=/functions/v1/oauth-${provider}; Max-Age=${maxAge}`;
  return secure ? `${base}; Secure` : base;
}

export function clearCsrfCookieHeader(provider: string): string {
  const secure = (Deno.env.get("SUPABASE_URL") ?? "").startsWith("https://");
  const base = `${OAUTH_CSRF_COOKIE}=; HttpOnly; SameSite=Lax; Path=/functions/v1/oauth-${provider}; Max-Age=0`;
  return secure ? `${base}; Secure` : base;
}

export function parseCookieHeader(header: string | null, name: string): string {
  const raw = String(header || "");
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return "";
}