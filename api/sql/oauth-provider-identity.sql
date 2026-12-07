-- OAuth provider → Supabase user mapping for Edge Functions (manual apply).
-- Run once in the Supabase SQL editor before deploying oauth-wechat / oauth-qq.
-- service_role (Edge Functions) can read/write; anon and authenticated have no access.
--
-- WeChat: store unionid and openid as separate rows (subject_type) when both exist,
-- so a later unionid can link to an account that was first created with openid only.

create table if not exists public.oauth_provider_identity (
  provider text not null check (provider in ('wechat', 'qq')),
  provider_id text not null,
  subject_type text not null check (subject_type in ('unionid', 'openid', 'qq_openid')),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (provider, provider_id)
);

create index if not exists oauth_provider_identity_user_id_idx
  on public.oauth_provider_identity (user_id);

alter table public.oauth_provider_identity enable row level security;

revoke all on table public.oauth_provider_identity from anon, authenticated;
grant select, insert, update, delete on table public.oauth_provider_identity to service_role;

comment on table public.oauth_provider_identity is
  'Maps external OAuth ids to auth.users. Used only from Edge Functions with service_role.';

comment on column public.oauth_provider_identity.subject_type is
  'wechat: unionid or openid; qq: qq_openid. Multiple rows may share the same user_id.';