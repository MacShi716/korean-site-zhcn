import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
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

export { validateRedirectTo, signOAuthState, verifyOAuthState, csrfCookieHeader, clearCsrfCookieHeader, parseCookieHeader, OAUTH_CSRF_COOKIE, oauthErrorResponse, logOAuthError };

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

export function syntheticEmail(provider: string, providerId: string) {
  const safe = providerId.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${provider}+${safe}@users.oauth.korean-site.local`;
}

const IDENTITY_TABLE = "oauth_provider_identity";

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
  userId: string,
) {
  const { error } = await admin.from(IDENTITY_TABLE).insert({
    provider,
    provider_id: providerId,
    user_id: userId,
  });
  if (error) throw error;
}

export async function findOrCreateOAuthUser(
  admin: SupabaseClient,
  provider: string,
  providerId: string,
  metadata: Record<string, unknown>,
) {
  const email = syntheticEmail(provider, providerId);
  const existingId = await findMappedUserId(admin, provider, providerId);
  if (existingId) {
    const { data, error } = await admin.auth.admin.getUserById(existingId);
    if (error) throw error;
    const resolvedEmail = data?.user?.email || email;
    return { email: resolvedEmail, userId: existingId };
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { ...metadata, oauth_provider: provider, oauth_provider_id: providerId },
    app_metadata: { provider, provider_id: providerId },
  });

  if (!createError && created?.user?.id) {
    try {
      await insertMapping(admin, provider, providerId, created.user.id);
    } catch (mapError) {
      const raced = await findMappedUserId(admin, provider, providerId);
      if (raced && raced !== created.user.id) {
        await admin.auth.admin.deleteUser(created.user.id);
        const { data } = await admin.auth.admin.getUserById(raced);
        return { email: data?.user?.email || email, userId: raced };
      }
      throw mapError;
    }
    return { email, userId: created.user.id };
  }

  if (createError && String(createError.message || "").toLowerCase().includes("already")) {
    const raced = await findMappedUserId(admin, provider, providerId);
    if (raced) {
      const { data } = await admin.auth.admin.getUserById(raced);
      return { email: data?.user?.email || email, userId: raced };
    }
  }
  if (createError) throw createError;
  throw new Error("oauth_user_lookup_failed");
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
  target.searchParams.set("token_hash", tokenHash);
  target.searchParams.set("type", type);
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