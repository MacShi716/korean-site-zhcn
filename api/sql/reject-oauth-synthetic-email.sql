-- Reject manual email/password signups using the OAuth-only synthetic domain.
-- GoTrue admin.createUser INSERTs with app_metadata.provider = email first, then UPDATEs
-- provider to wechat/qq. Triggers must not rely on provider at INSERT time.
-- Edge Functions call public.grant_oauth_signup_allow(email) immediately before createUser.
-- Apply manually in the Supabase SQL editor (not wired to supabase db push).

create schema if not exists internal_auth;

revoke all on schema internal_auth from public, anon, authenticated;
grant usage on schema internal_auth to service_role, postgres, supabase_admin, supabase_auth_admin;

create table if not exists internal_auth.oauth_signup_allow (
  email text primary key,
  expires_at timestamptz not null
);

revoke all on table internal_auth.oauth_signup_allow from public, anon, authenticated;
grant select, insert, update, delete on table internal_auth.oauth_signup_allow to service_role;
grant all on table internal_auth.oauth_signup_allow to postgres, supabase_admin;

comment on table internal_auth.oauth_signup_allow is
  'Short-lived allow rows for synthetic oauth emails; written only via grant_oauth_signup_allow (service role).';

create or replace function public.grant_oauth_signup_allow(p_email text)
returns void
language plpgsql
security definer
set search_path = internal_auth, pg_temp
as $$
begin
  insert into internal_auth.oauth_signup_allow (email, expires_at)
  values (lower(trim(p_email)), now() + interval '2 minutes')
  on conflict (email) do update set expires_at = excluded.expires_at;
end;
$$;

revoke all on function public.grant_oauth_signup_allow(text) from public, anon, authenticated;
grant execute on function public.grant_oauth_signup_allow(text) to service_role;

create or replace function internal_auth.reject_oauth_synthetic_email_signup()
returns trigger
language plpgsql
security definer
set search_path = internal_auth, pg_temp
as $$
declare
  consumed text;
begin
  if new.email is null
     or lower(split_part(new.email, '@', 2)) <> 'users.oauth.korean-site.local' then
    return new;
  end if;

  delete from internal_auth.oauth_signup_allow
  where email = lower(new.email)
    and expires_at > now()
  returning email into consumed;

  if consumed is null then
    raise exception 'oauth_reserved_email_domain'
      using hint = 'This domain is reserved for OAuth synthetic accounts.';
  end if;

  return new;
end;
$$;

revoke all on function internal_auth.reject_oauth_synthetic_email_signup() from public, anon, authenticated;
grant execute on function internal_auth.reject_oauth_synthetic_email_signup() to postgres, supabase_admin, supabase_auth_admin;

drop trigger if exists reject_oauth_synthetic_email_signup on auth.users;
drop trigger if exists reject_oauth_synthetic_email_update on auth.users;

create trigger reject_oauth_synthetic_email_signup
before insert on auth.users
for each row
execute function internal_auth.reject_oauth_synthetic_email_signup();

create or replace function internal_auth.reject_oauth_synthetic_email_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'oauth_reserved_email_domain'
    using hint = 'This domain is reserved for OAuth synthetic accounts.';
end;
$$;

revoke all on function internal_auth.reject_oauth_synthetic_email_update() from public, anon, authenticated;
grant execute on function internal_auth.reject_oauth_synthetic_email_update() to postgres, supabase_admin, supabase_auth_admin;

create trigger reject_oauth_synthetic_email_update
before update of email on auth.users
for each row
when (
  new.email is not null
  and lower(split_part(new.email, '@', 2)) = 'users.oauth.korean-site.local'
  and lower(coalesce(old.email, '')) <> lower(new.email)
)
execute function internal_auth.reject_oauth_synthetic_email_update();

comment on function internal_auth.reject_oauth_synthetic_email_signup() is
  'On INSERT: consume a matching oauth_signup_allow row (GoTrue INSERT still has provider=email).';