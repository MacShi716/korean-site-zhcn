export {
  OAUTH_CSRF_COOKIE,
  OAUTH_STATE_MAX_AGE_MS,
  csrfCookieHeader,
  localRedirectsAllowed,
  parseCookieHeader,
  signOAuthState,
  validateRedirectTo,
  verifyOAuthState,
} from "./oauth-edge-policy.mjs";

export function clearCsrfCookieHeader(provider: string): string {
  const maxAge = 0;
  const secure = (Deno.env.get("SUPABASE_URL") ?? "").startsWith("https://");
  const base = `ks_oauth_csrf=; HttpOnly; SameSite=Lax; Path=/functions/v1/oauth-${provider}; Max-Age=${maxAge}`;
  return secure ? `${base}; Secure` : base;
}