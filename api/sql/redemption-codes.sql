-- Membership redemption codes schema and atomic RPC.
--
-- Security model:
-- 1. Only SHA-256 hashes of normalized activation codes are stored (code_hash).
--    Plaintext codes are never stored in the database or committed to git.
-- 2. RLS is enabled with default deny for public, anon, and authenticated.
--    Only the server (Supabase service_role) can read or redeem codes.
-- 3. Redemption runs inside a single transaction with FOR UPDATE row locking
--    so a code can never be redeemed twice under concurrent requests.
-- 4. AI quota is stored in public.ai_memberships and stays completely separate
--    from the client-side free learning energy balance.

create table if not exists public.membership_codes (
  code_hash text primary key,
  plan_id text not null,
  quota_amount integer not null check (quota_amount > 0),
  note text,
  created_at timestamptz not null default now(),
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_at timestamptz,
  expires_at timestamptz
);

create index if not exists idx_membership_codes_redeemed_by
  on public.membership_codes (redeemed_by)
  where redeemed_by is not null;

alter table public.membership_codes enable row level security;

revoke all on table public.membership_codes from public, anon, authenticated;
grant all on table public.membership_codes to service_role;

-- Atomically validate and redeem an activation code for a user.
-- Returns a jsonb object with:
--   { "status": "ok", "plan_id": ..., "quota_added": ..., "quota_remaining": ... }
-- or one of:
--   { "status": "invalid_request" | "not_found" | "already_used" | "expired" }
create or replace function public.redeem_membership_code(
  p_user_id uuid,
  p_code_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_code public.membership_codes%rowtype;
  v_remaining integer;
begin
  if p_user_id is null or p_code_hash is null or length(trim(p_code_hash)) <> 64 then
    return jsonb_build_object('status', 'invalid_request');
  end if;

  select *
    into v_code
    from public.membership_codes
   where code_hash = lower(trim(p_code_hash))
   for update;

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  if v_code.redeemed_at is not null or v_code.redeemed_by is not null then
    return jsonb_build_object('status', 'already_used');
  end if;

  if v_code.expires_at is not null and v_code.expires_at <= now() then
    return jsonb_build_object('status', 'expired');
  end if;

  update public.membership_codes
     set redeemed_by = p_user_id,
         redeemed_at = now()
   where code_hash = v_code.code_hash;

  insert into public.ai_memberships (user_id, is_member, ai_quota_remaining, updated_at)
  values (p_user_id, true, v_code.quota_amount, now())
  on conflict (user_id) do update
    set is_member = true,
        ai_quota_remaining = public.ai_memberships.ai_quota_remaining + excluded.ai_quota_remaining,
        updated_at = now()
  returning ai_quota_remaining into v_remaining;

  return jsonb_build_object(
    'status', 'ok',
    'plan_id', v_code.plan_id,
    'quota_added', v_code.quota_amount,
    'quota_remaining', v_remaining
  );
end;
$$;

revoke all on function public.redeem_membership_code(uuid, text) from public, anon, authenticated;
grant execute on function public.redeem_membership_code(uuid, text) to service_role;
