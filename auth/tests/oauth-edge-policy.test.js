import assert from "node:assert/strict";
import test from "node:test";
import {
  OAUTH_CSRF_COOKIE,
  OAUTH_STATE_MAX_AGE_MS,
  csrfCookieHeader,
  parseCookieHeader,
  signOAuthState,
  validateRedirectTo,
  verifyOAuthState,
} from "../../supabase/functions/_shared/oauth-edge-policy.mjs";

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
});

test("only exact preview.html on each host is allowed, not sibling paths", () => {
  assert.throws(
    () => validateRedirectTo("https://korean-site-zhcn.vercel.app/auth/forgot.html", {}),
    /redirect_not_allowed/,
  );
  assert.throws(
    () => validateRedirectTo("https://macshi716.github.io/korean-site-zhcn/auth/recovery.html", {}),
    /redirect_not_allowed/,
  );
  const withNonce = `${prodRedirect}?auth_nonce=test-nonce`;
  assert.equal(validateRedirectTo(withNonce, {}), withNonce);
});

test("userinfo redirect tricks and non-allowlisted hosts are rejected", () => {
  assert.throws(
    () => validateRedirectTo("http://127.0.0.1:80@evil.example/x", { ALLOW_LOCAL_REDIRECTS: "true" }),
    /redirect_not_allowed/,
  );
  assert.throws(
    () => validateRedirectTo("http://localhost@evil.example/", { ALLOW_LOCAL_REDIRECTS: "true" }),
    /redirect_not_allowed/,
  );
  assert.throws(
    () => validateRedirectTo("https://evil.example/", {}),
    /redirect_not_allowed/,
  );
});

test("signed OAuth state verifies with matching CSRF cookie", async () => {
  const nonce = "nonce-123";
  const now = 1_700_000_000_000;
  const state = await signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  const cookie = `${OAUTH_CSRF_COOKIE}=${nonce}`;
  const result = await verifyOAuthState(state, secret, parseCookieHeader(cookie, OAUTH_CSRF_COOKIE), {}, now + 1000);
  assert.equal(result.redirectTo, prodRedirect);
  assert.equal(result.nonce, nonce);
});

test("tampered state or cookie mismatch is rejected", async () => {
  const nonce = "nonce-abc";
  const now = Date.now();
  const state = await signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  await assert.rejects(
    () => verifyOAuthState(`${state}x`, secret, nonce, {}, now),
    /bad_state_signature/,
  );
  await assert.rejects(
    () => verifyOAuthState(state, secret, "wrong-nonce", {}, now),
    /csrf_mismatch/,
  );
});

test("expired state is rejected", async () => {
  const nonce = "nonce-exp";
  const now = Date.now();
  const state = await signOAuthState({ redirectTo: prodRedirect, nonce, issuedAtMs: now }, secret);
  await assert.rejects(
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

test("oauth-policy.ts re-exports the same canonical policy module", async () => {
  const source = await import("node:fs/promises").then((fs) => fs.readFile(
    new URL("../../supabase/functions/_shared/oauth-policy.ts", import.meta.url),
    "utf8",
  ));
  assert.match(source, /oauth-edge-policy\.mjs/);
});