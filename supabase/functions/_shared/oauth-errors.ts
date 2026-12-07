const PUBLIC_CODES = new Set([
  "oauth_failed",
  "oauth_not_configured",
  "oauth_bad_request",
  "oauth_redirect_rejected",
  "oauth_state_invalid",
  "oauth_csrf_failed",
]);

export function publicOAuthErrorCode(error: unknown): string {
  if (!(error instanceof Error)) return "oauth_failed";
  const code = error.message;
  if (PUBLIC_CODES.has(code)) return code;
  if (code === "missing_redirect_to" || code === "bad_redirect_to" || code === "redirect_not_allowed") {
    return "oauth_redirect_rejected";
  }
  if (
    code === "bad_state"
    || code === "bad_state_signature"
    || code === "state_expired"
    || code === "missing_state"
    || code === "missing_state_secret"
  ) {
    return "oauth_state_invalid";
  }
  if (code === "csrf_mismatch") return "oauth_csrf_failed";
  if (code.endsWith("_not_configured")) return "oauth_not_configured";
  if (code === "missing_code") return "oauth_bad_request";
  return "oauth_failed";
}

export function logOAuthError(context: string, error: unknown) {
  if (error instanceof Error) {
    console.error(`[oauth] ${context}`, error.message, error.stack || "");
    return;
  }
  console.error(`[oauth] ${context}`, error);
}

export function oauthErrorResponse(context: string, error: unknown, cors: Record<string, string>) {
  logOAuthError(context, error);
  const code = publicOAuthErrorCode(error);
  const status = code === "oauth_bad_request" || code === "oauth_redirect_rejected" || code === "oauth_state_invalid" || code === "oauth_csrf_failed"
    ? 400
    : 502;
  return new Response(code, { status, headers: cors });
}