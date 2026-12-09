import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.119.2";
import {
  clearCsrfCookieHeader,
  csrfCookieHeader,
  parseCookieHeader,
  signOAuthState,
  validateRedirectTo,
  verifyOAuthState,
  OAUTH_CSRF_COOKIE,
} from "./oauth-policy.ts";
import { logOAuthError, oauthErrorResponse } from "./oauth-errors.ts";

export { validateRedirectTo, csrfCookieHeader, clearCsrfCookieHeader, parseCookieHeader, OAUTH_CSRF_COOKIE, oauthErrorResponse, logOAuthError };

export function stateHmacSecret(): string {
  const secret = Deno.env.get("OAUTH_STATE_HMAC_KEY") ?? "";
  if (!secret) throw new Error("missing_state_secret");
  return secret;
}

export function adminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !key) throw new Error("missing_supabase_admin_env");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const OAUTH_SYNTHETIC_EMAIL_DOMAIN = "users.oauth.korean-site.local";

export function syntheticEmail(provider: string, providerId: string) {
  const safe = providerId.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${provider}+${safe}@${OAUTH_SYNTHETIC_EMAIL_DOMAIN}`;
}

/** GoTrue INSERT uses provider=email; SQL trigger allows synthetic domain only via oauth_signup_allow. */
export async function grantOAuthSignupAllow(admin: SupabaseClient, email: string) {
  const { error } = await admin.rpc("grant_oauth_signup_allow", { p_email: email });
  if (error) throw error;
}

const IDENTITY_TABLE = "oauth_provider_identity";

type SubjectType = "unionid" | "openid" | "qq_openid";

export async function findMappedUserId(
  admin: SupabaseClient,
  provider: string,
  providerId: string,
): Promise<string | null> {
  const { data, error } = await admin
    .from(IDENTITY_TABLE)
    .select("user_id")
    .eq("provider", provider)
    .eq("provider_id", providerId)
    .maybeSingle();
  if (error) throw error;
  return data?.user_id ?? null;
}

export async function insertMapping(
  admin: SupabaseClient,
  provider: string,
  providerId: string,
  subjectType: SubjectType,
  userId: string,
) {
  const { error } = await admin.from(IDENTITY_TABLE).insert({
    provider,
    provider_id: providerId,
    subject_type: subjectType,
    user_id: userId,
  });
  if (error) throw error;
}

async function userEmail(admin: SupabaseClient, userId: string, fallback: string) {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error) throw error;
  return data?.user?.email || fallback;
}

export async function findOrCreateOAuthUser(
  admin: SupabaseClient,
  provider: string,
  providerId: string,
  subjectType: SubjectType,
  metadata: Record<string, unknown>,
) {
  const email = syntheticEmail(provider, providerId);
  const existingId = await findMappedUserId(admin, provider, providerId);
  if (existingId) {
    return { email: await userEmail(admin, existingId, email), userId: existingId };
  }

  await grantOAuthSignupAllow(admin, email);
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { ...metadata, oauth_provider: provider, oauth_provider_id: providerId, oauth_subject_type: subjectType },
    app_metadata: { provider, provider_id: providerId, subject_type: subjectType },
  });

  if (!createError && created?.user?.id) {
    try {
      await insertMapping(admin, provider, providerId, subjectType, created.user.id);
    } catch (mapError) {
      const raced = await findMappedUserId(admin, provider, providerId);
      if (raced && raced !== created.user.id) {
        await admin.auth.admin.deleteUser(created.user.id);
        return { email: await userEmail(admin, raced, email), userId: raced };
      }
      throw mapError;
    }
    return { email, userId: created.user.id };
  }

  if (createError && String(createError.message || "").toLowerCase().includes("already")) {
    const raced = await findMappedUserId(admin, provider, providerId);
    if (raced) {
      return { email: await userEmail(admin, raced, email), userId: raced };
    }
  }
  if (createError) throw createError;
  throw new Error("oauth_user_lookup_failed");
}

/**
 * WeChat may return openid first and unionid later. Keep separate mapping rows
 * (subject_type unionid | openid) pointing at the same auth.users row.
 * When unionid appears, link openid row instead of creating a second account.
 */
export async function findOrCreateWechatUser(
  admin: SupabaseClient,
  openid: string,
  unionid: string | null,
  metadata: Record<string, unknown>,
) {
  const union = unionid?.trim() || "";
  const open = openid.trim();
  if (union) {
    const byUnion = await findMappedUserId(admin, "wechat", union);
    if (byUnion) {
      if (open && !(await findMappedUserId(admin, "wechat", open))) {
        try {
          await insertMapping(admin, "wechat", open, "openid", byUnion);
        } catch {
          /* alias row may race */
        }
      }
      return {
        email: await userEmail(admin, byUnion, syntheticEmail("wechat", union)),
        userId: byUnion,
      };
    }
    if (open) {
      const byOpen = await findMappedUserId(admin, "wechat", open);
      if (byOpen) {
        try {
          await insertMapping(admin, "wechat", union, "unionid", byOpen);
        } catch {
          /* concurrent unionid mapping */
        }
        return {
          email: await userEmail(admin, byOpen, syntheticEmail("wechat", union)),
          userId: byOpen,
        };
      }
    }
    return findOrCreateOAuthUser(admin, "wechat", union, "unionid", {
      ...metadata,
      wechat_openid: open,
      wechat_unionid: union,
    });
  }
  if (!open) throw new Error("missing_wechat_id");
  return findOrCreateOAuthUser(admin, "wechat", open, "openid", {
    ...metadata,
    wechat_openid: open,
  });
}

export async function browserSessionRedirect(
  admin: SupabaseClient,
  email: string,
  redirectTo: string,
) {
  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo },
  });
  if (error) throw error;
  const tokenHash = data?.properties?.hashed_token;
  const type = data?.properties?.verification_type || "magiclink";
  if (!tokenHash) throw new Error("missing_token_hash");
  const target = new URL(redirectTo);
  const fragment = new URLSearchParams({ token_hash: tokenHash, type });
  target.hash = fragment.toString();
  return target.toString();
}

export async function beginOAuthStart(redirectToRaw: string | null, provider: string) {
  const redirectTo = validateRedirectTo(redirectToRaw);
  const secret = stateHmacSecret();
  const nonce = crypto.randomUUID();
  const state = await signOAuthState({ redirectTo, nonce, issuedAtMs: Date.now() }, secret);
  return { redirectTo, state, cookie: csrfCookieHeader(nonce, provider) };
}

export async function finishOAuthCallback(
  req: Request,
  provider: string,
  stateParam: string | null,
) {
  const secret = stateHmacSecret();
  const cookieNonce = parseCookieHeader(req.headers.get("cookie"), OAUTH_CSRF_COOKIE);
  const { redirectTo } = await verifyOAuthState(stateParam, secret, cookieNonce);
  const clearCookie = clearCsrfCookieHeader(provider);
  return { redirectTo, clearCookie };
}