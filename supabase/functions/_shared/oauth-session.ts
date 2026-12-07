import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const ALLOWED_SITE_PREFIXES = [
  "https://korean-site-zhcn.vercel.app/",
  "https://macshi716.github.io/korean-site-zhcn/",
  "http://127.0.0.1:",
  "http://localhost:",
];

export function adminClient(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !key) throw new Error("missing_supabase_admin_env");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function validateRedirectTo(raw: string | null): string {
  const value = String(raw || "").trim();
  if (!value) throw new Error("missing_redirect_to");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("bad_redirect_to");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("bad_redirect_to");
  const href = url.toString();
  const allowed = ALLOWED_SITE_PREFIXES.some((prefix) => href.startsWith(prefix));
  if (!allowed) throw new Error("redirect_not_allowed");
  return href;
}

export function syntheticEmail(provider: string, providerId: string) {
  const safe = providerId.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${provider}+${safe}@users.oauth.korean-site.local`;
}

export async function findOrCreateOAuthUser(
  admin: SupabaseClient,
  provider: string,
  providerId: string,
  metadata: Record<string, unknown>,
) {
  const email = syntheticEmail(provider, providerId);
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { ...metadata, oauth_provider: provider, oauth_provider_id: providerId },
    app_metadata: { provider, provider_id: providerId },
  });
  if (!createError && created?.user?.id) {
    return { email, userId: created.user.id };
  }
  if (createError && !String(createError.message || "").toLowerCase().includes("already")) {
    throw createError;
  }
  const { data: listed, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;
  const existing = listed?.users?.find((user) => user.email === email);
  if (!existing?.id) throw new Error("oauth_user_lookup_failed");
  return { email, userId: existing.id };
}

/**
 * Returns a browser-safe one-time token. We use admin.generateLink (magiclink) instead
 * of self-signed JWTs so rotation stays on Supabase Auth and the browser redeems via
 * the same verifyOtp path as email links.
 */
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

export function encodeState(payload: Record<string, string>) {
  return btoa(JSON.stringify(payload)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeState(raw: string | null) {
  if (!raw) throw new Error("missing_state");
  const padded = raw.replace(/-/g, "+").replace(/_/g, "/");
  const json = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, "="));
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== "object") throw new Error("bad_state");
  return parsed as Record<string, string>;
}