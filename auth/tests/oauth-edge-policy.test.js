import assert from "node:assert/strict";
import test from "node:test";
import {
  allowedRedirectPrefixes,
  csrfCookieHeader,
  OAUTH_CSRF_COOKIE,
  OAUTH_STATE_MAX_AGE_MS,
  parseCookieHeader,
  signOAuthState,
  validateRedirectTo,
  verifyOAuthState,
} from "../oauth-edge-policy.mjs";

const secret = "test-hmac-key-not-for-production";
const prodRedirect = "https://korean-site-zhcn.vercel.app/auth/preview.html";
const localRedirect = "http://127.0.0.1:8765/auth/preview.html";

test("production redirects allowed; localhost blocked unless ALLOW_LOCAL_REDIRECTS", () => {
  assert.equal(validateRedirectTo(prodRedirect, {}), prodRedirect);
  assert.throws(() => validateRedirectTo(localRedirect, {}), /redirect_not_allowed/);
  assert.equal(
    validateRedirectTo(localRedirect, { ALLOW_LOCAL_REDIRECTS: "true" }),
    localRedirect,
  );
  assert.equal(allowedRedirectPrefixes({ ALLOW_LOCAL_REDIRECTS: "true" }).some((p) => p.startsWith("http://127")), true);
});

test("signed OAuth state verifies with matching CSRF cookie", () => {
  const nonce = "nonce-123";
  const now = 1_700_000_000_000;
  const state = signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  const cookie = `${OAUTH_CSRF_COOKIE}=${nonce}`;
  const result = verifyOAuthState(state, secret, parseCookieHeader(cookie, OAUTH_CSRF_COOKIE), {}, now + 1000);
  assert.equal(result.redirectTo, prodRedirect);
  assert.equal(result.nonce, nonce);
});

test("tampered state or cookie mismatch is rejected", () => {
  const nonce = "nonce-abc";
  const now = Date.now();
  const state = signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  assert.throws(
    () => verifyOAuthState(`${state}x`, secret, nonce, {}, now),
    /bad_state_signature/,
  );
  assert.throws(
    () => verifyOAuthState(state, secret, "wrong-nonce", {}, now),
    /csrf_mismatch/,
  );
});

test("expired state is rejected", () => {
  const nonce = "nonce-exp";
  const now = Date.now();
  const state = signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  assert.throws(
    () => verifyOAuthState(state, secret, nonce, {}, now + OAUTH_STATE_MAX_AGE_MS + 1),
    /state_expired/,
  );
});

test("CSRF cookie header uses HttpOnly, SameSite=Lax, and provider path", () => {
  const header = csrfCookieHeader("n", "wechat", true);
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Lax/);
  assert.match(header, /Secure/);
  assert.match(header, /Path=\/functions\/v1\/oauth-wechat/);
});