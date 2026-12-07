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
  return `${base}/functions/v1/oauth-wechat/callback`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = new URL(req.url);
  const segment = url.pathname.split("/").filter(Boolean).pop() || "start";

  try {
    if (segment === "start") {
      const redirectTo = validateRedirectTo(url.searchParams.get("redirect_to"));
      const appId = Deno.env.get("WECHAT_APP_ID") ?? "";
      if (!appId) throw new Error("wechat_not_configured");
      const state = encodeState({ redirect_to: redirectTo, n: crypto.randomUUID() });
      const authorize = new URL("https://open.weixin.qq.com/connect/qrconnect");
      authorize.searchParams.set("appid", appId);
      authorize.searchParams.set("redirect_uri", callbackUrl(req));
      authorize.searchParams.set("response_type", "code");
      authorize.searchParams.set("scope", "snsapi_login");
      authorize.searchParams.set("state", state);
      return Response.redirect(`${authorize.toString()}#wechat_redirect`, 302);
    }

    if (segment === "callback") {
      const code = url.searchParams.get("code");
      if (!code) throw new Error("missing_code");
      const state = decodeState(url.searchParams.get("state"));
      const redirectTo = validateRedirectTo(state.redirect_to);
      const appId = Deno.env.get("WECHAT_APP_ID") ?? "";
      const secret = Deno.env.get("WECHAT_APP_SECRET") ?? "";
      if (!appId || !secret) throw new Error("wechat_not_configured");
      const tokenUrl = new URL("https://api.weixin.qq.com/sns/oauth2/access_token");
      tokenUrl.searchParams.set("appid", appId);
      tokenUrl.searchParams.set("secret", secret);
      tokenUrl.searchParams.set("code", code);
      tokenUrl.searchParams.set("grant_type", "authorization_code");
      const tokenRes = await fetch(tokenUrl);
      const tokenBody = await tokenRes.json();
      if (tokenBody?.errcode) throw new Error(`wechat_token_${tokenBody.errcode}`);
      const openid = String(tokenBody?.openid || "");
      const unionid = String(tokenBody?.unionid || openid);
      if (!unionid) throw new Error("missing_wechat_id");
      const admin = adminClient();
      const { email } = await findOrCreateOAuthUser(admin, "wechat", unionid, { wechat_openid: openid, wechat_unionid: unionid });
      const next = await browserSessionRedirect(admin, email, redirectTo);
      return Response.redirect(next, 302);
    }

    return new Response("not_found", { status: 404, headers: cors });
  } catch (error) {
    const message = error instanceof Error ? error.message : "oauth_failed";
    return new Response(message, { status: 400, headers: cors });
  }
});