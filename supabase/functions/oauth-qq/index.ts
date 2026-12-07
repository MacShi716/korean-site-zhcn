import {
  adminClient,
  beginOAuthStart,
  browserSessionRedirect,
  findOrCreateOAuthUser,
  finishOAuthCallback,
  oauthErrorResponse,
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
      const appId = Deno.env.get("QQ_APP_ID") ?? "";
      if (!appId) throw new Error("qq_not_configured");
      const { state, cookie } = await beginOAuthStart(url.searchParams.get("redirect_to"), "qq");
      const authorize = new URL("https://graph.qq.com/oauth2.0/authorize");
      authorize.searchParams.set("client_id", appId);
      authorize.searchParams.set("redirect_uri", callbackUrl(req));
      authorize.searchParams.set("response_type", "code");
      authorize.searchParams.set("scope", "get_user_info");
      authorize.searchParams.set("state", state);
      return new Response(null, {
        status: 302,
        headers: {
          ...cors,
          Location: authorize.toString(),
          "Set-Cookie": cookie,
        },
      });
    }

    if (segment === "callback") {
      const code = url.searchParams.get("code");
      if (!code) throw new Error("missing_code");
      const { redirectTo, clearCookie } = await finishOAuthCallback(req, "qq", url.searchParams.get("state"));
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
      return new Response(null, {
        status: 302,
        headers: {
          ...cors,
          Location: next,
          "Set-Cookie": clearCookie,
        },
      });
    }

    return new Response("oauth_failed", { status: 404, headers: cors });
  } catch (error) {
    return oauthErrorResponse(`qq:${segment}`, error, cors);
  }
});