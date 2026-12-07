import {
  adminClient,
  beginOAuthStart,
  browserSessionRedirect,
  findOrCreateWechatUser,
  finishOAuthCallback,
  oauthErrorResponse,
} from "../_shared/oauth-session.ts";

function callbackUrl(req: Request) {
  const base = Deno.env.get("SUPABASE_URL")?.replace(/\/$/, "") ?? "";
  return `${base}/functions/v1/oauth-wechat/callback`;
}

async function wechatAccessToken(appId: string, secret: string, code: string) {
  const body = new URLSearchParams({
    appid: appId,
    secret,
    code,
    grant_type: "authorization_code",
  });
  const res = await fetch("https://api.weixin.qq.com/sns/oauth2/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const tokenBody = await res.json();
  if (tokenBody?.errcode) throw new Error("wechat_token_exchange_failed");
  return tokenBody;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });
  const url = new URL(req.url);
  const segment = url.pathname.split("/").filter(Boolean).pop() || "start";

  try {
    if (segment === "start") {
      const appId = Deno.env.get("WECHAT_APP_ID") ?? "";
      if (!appId) throw new Error("wechat_not_configured");
      const { state, cookie } = await beginOAuthStart(url.searchParams.get("redirect_to"), "wechat");
      const authorize = new URL("https://open.weixin.qq.com/connect/qrconnect");
      authorize.searchParams.set("appid", appId);
      authorize.searchParams.set("redirect_uri", callbackUrl(req));
      authorize.searchParams.set("response_type", "code");
      authorize.searchParams.set("scope", "snsapi_login");
      authorize.searchParams.set("state", state);
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${authorize.toString()}#wechat_redirect`,
          "Set-Cookie": cookie,
        },
      });
    }

    if (segment === "callback") {
      const code = url.searchParams.get("code");
      if (!code) throw new Error("missing_code");
      const { redirectTo, clearCookie } = await finishOAuthCallback(req, "wechat", url.searchParams.get("state"));
      const appId = Deno.env.get("WECHAT_APP_ID") ?? "";
      const secret = Deno.env.get("WECHAT_APP_SECRET") ?? "";
      if (!appId || !secret) throw new Error("wechat_not_configured");
      const tokenBody = await wechatAccessToken(appId, secret, code);
      const openid = String(tokenBody?.openid || "");
      const unionid = String(tokenBody?.unionid || "").trim() || null;
      if (!openid && !unionid) throw new Error("missing_wechat_id");
      const admin = adminClient();
      const { email } = await findOrCreateWechatUser(admin, openid, unionid, {
        wechat_openid: openid,
        wechat_unionid: unionid,
      });
      const next = await browserSessionRedirect(admin, email, redirectTo);
      return new Response(null, {
        status: 302,
        headers: {
          Location: next,
          "Set-Cookie": clearCookie,
        },
      });
    }

    return new Response("oauth_failed", { status: 404 });
  } catch (error) {
    return oauthErrorResponse(`wechat:${segment}`, error);
  }
});