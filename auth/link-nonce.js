export const LINK_NONCE_SESSION_KEY = "korean-site-auth-link-nonce";
export const PENDING_OTP_SESSION_KEY = "korean-site-auth-pending-otp";

let memoryNonce = "";
/** @type {{ tokenHash: string, type: string, authNonce?: string } | null} */
let memoryPendingOtp = null;

function storage() {
  try {
    return globalThis.sessionStorage;
  } catch {
    return null;
  }
}

export function createLinkNonce() {
  const nonce = globalThis.crypto?.randomUUID?.() || `nonce-${Date.now()}`;
  const store = storage();
  if (store) store.setItem(LINK_NONCE_SESSION_KEY, nonce);
  else memoryNonce = nonce;
  return nonce;
}

export function readLinkNonce() {
  const store = storage();
  if (store) return store.getItem(LINK_NONCE_SESSION_KEY) || "";
  return memoryNonce;
}

export function clearLinkNonce() {
  const store = storage();
  if (store) store.removeItem(LINK_NONCE_SESSION_KEY);
  else memoryNonce = "";
}

export function appendAuthNonce(absoluteUrl, nonce) {
  const url = new URL(absoluteUrl);
  url.searchParams.set("auth_nonce", nonce);
  return url.toString();
}

export function redirectWithLinkNonce(absoluteUrl) {
  return appendAuthNonce(absoluteUrl, createLinkNonce());
}

export function readPendingOtp() {
  const store = storage();
  if (!store) return memoryPendingOtp;
  try {
    const raw = store.getItem(PENDING_OTP_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.tokenHash) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePendingOtp(payload) {
  const store = storage();
  if (!store) {
    memoryPendingOtp = payload;
    return;
  }
  store.setItem(PENDING_OTP_SESSION_KEY, JSON.stringify(payload));
}

export function clearPendingOtp() {
  const store = storage();
  if (store) store.removeItem(PENDING_OTP_SESSION_KEY);
  memoryPendingOtp = null;
}

/** Move token_hash from the address bar into sessionStorage and strip it from the URL. */
export function stashOtpFromAddressBar(href) {
  const url = new URL(href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  const tokenHash = url.searchParams.get("token_hash") || hash.get("token_hash") || "";
  if (!tokenHash) return false;
  writePendingOtp({
    tokenHash,
    type: url.searchParams.get("type") || hash.get("type") || "magiclink",
    authNonce: url.searchParams.get("auth_nonce") || hash.get("auth_nonce") || "",
  });
  return true;
}

export function hrefWithPendingOtp(baseHref) {
  const pending = readPendingOtp();
  const url = new URL(baseHref);
  if (!pending) return url.toString();
  url.searchParams.set("token_hash", pending.tokenHash);
  url.searchParams.set("type", pending.type || "magiclink");
  if (pending.authNonce) url.searchParams.set("auth_nonce", pending.authNonce);
  url.hash = "";
  return url.toString();
}