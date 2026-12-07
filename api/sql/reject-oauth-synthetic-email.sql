-- Reject manual email/password signups using the OAuth-only synthetic domain.
-- Apply manually in the Supabase SQL editor (not wired to supabase db push).

create schema if not exists internal_auth;

revoke all on schema internal_auth from public, anon, authenticated;

create or replace function internal_auth.reject_oauth_synthetic_email_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null
     and lower(split_part(new.email, '@', 2)) = 'users.oauth.korean-site.local' then
    raise exception 'oauth_reserved_email_domain'
      using hint = 'This domain is reserved for OAuth synthetic accounts.';
  end if;
  return new;
end;
$$;

revoke all on function internal_auth.reject_oauth_synthetic_email_signup() from public, anon, authenticated;
grant execute on function internal_auth.reject_oauth_synthetic_email_signup() to postgres, supabase_admin, supabase_auth_admin;

drop trigger if exists reject_oauth_synthetic_email_signup on auth.users;

create trigger reject_oauth_synthetic_email_signup
before insert on auth.users
for each row
execute function internal_auth.reject_oauth_synthetic_email_signup();

comment on function internal_auth.reject_oauth_synthetic_email_signup() is
  'Blocks email/password registrations that impersonate OAuth synthetic addresses.';