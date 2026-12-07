import {
  adminClient,
  browserSessionRedirect,
  decodeState,
  encodeState,
  findOrCreateOAuthUser,
  validateRedirectTo,
} from "../_shared/oauth-session.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function callbackUrl(req: Request) {
  const base = Deno.env.get("SUPABASE_URL")?.replace(/\/$/, "") ?? "";
  return `${base}/functions/v1/oauth-qq/callback`;
}

async function parseQqToken(text: string) {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  const match = trimmed.match(/access_token=([^&]+)/);
  if (!match) throw new Error("qq_token_parse_failed");
  return { access_token: match[1] };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const segment = url.pathname.split("/").filter(Boolean).pop() || "start";

  try {
    if (segment === "start") {
      const redirectTo = validateRedirectTo(url.searchParams.get("redirect_to"));
      const appId = Deno.env.get("QQ_APP_ID") ?? "";
      if (!appId) throw new Error("qq_not_configured");
      const state = encodeState({ redirect_to: redirectTo, n: crypto.randomUUID() });
      const authorize = new URL("https://graph.qq.com/oauth2.0/authorize");
      authorize.searchParams.set("client_id", appId);
      authorize.searchParams.set("redirect_uri", callbackUrl(req));
      authorize.searchParams.set("response_type", "code");
      authorize.searchParams.set("scope", "get_user_info");
      authorize.searchParams.set("state", state);
      return Response.redirect(authorize.toString(), 302);
    }

    if (segment === "callback") {
      const code = url.searchParams.get("code");
      if (!code) throw new Error("missing_code");
      const state = decodeState(url.searchParams.get("state"));
      const redirectTo = validateRedirectTo(state.redirect_to);
      const appId = Deno.env.get("QQ_APP_ID") ?? "";
      const secret = Deno.env.get("QQ_APP_SECRET") ?? "";
      if (!appId || !secret) throw new Error("qq_not_configured");
      const tokenUrl = new URL("https://graph.qq.com/oauth2.0/token");
      tokenUrl.searchParams.set("grant_type", "authorization_code");
      tokenUrl.searchParams.set("client_id", appId);
      tokenUrl.searchParams.set("client_secret", secret);
      tokenUrl.searchParams.set("code", code);
      tokenUrl.searchParams.set("redirect_uri", callbackUrl(req));
      const tokenRes = await fetch(tokenUrl);
      const tokenBody = await parseQqToken(await tokenRes.text());
      const accessToken = String(tokenBody?.access_token || "");
      if (!accessToken) throw new Error("qq_missing_access_token");
      const openIdUrl = new URL("https://graph.qq.com/oauth2.0/me");
      openIdUrl.searchParams.set("access_token", accessToken);
      const openIdRes = await fetch(openIdUrl);
      const openIdText = await openIdRes.text();
      let openid = "";
      if (openIdText.trim().startsWith("{")) {
        const parsed = JSON.parse(openIdText);
        openid = String(parsed?.openid || "");
      } else {
        const match = openIdText.match(/openid":"([^"]+)"/);
        openid = match?.[1] || "";
      }
      if (!openid) throw new Error("qq_missing_openid");
      const providerId = `${appId}:${openid}`;
      const admin = adminClient();
      const { email } = await findOrCreateOAuthUser(admin, "qq", providerId, { qq_openid: openid, qq_app_id: appId });
      const next = await browserSessionRedirect(admin, email, redirectTo);
      return Response.redirect(next, 302);
    }

    return new Response("not_found", { status: 404, headers: cors });
  } catch (error) {
    const message = error instanceof Error ? error.message : "oauth_failed";
    return new Response(message, { status: 400, headers: cors });
  }
});