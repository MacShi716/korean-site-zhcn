-- Run ONLY after custom SMTP is live AND you want real confirmation emails again.
--
-- Supabase Dashboard: turning **Confirm email** ON means mailer_autoconfirm = false
-- (users must confirm via email). Turning it OFF means mailer_autoconfirm = true
-- (instant confirm, no confirmation mail).
--
-- After SMTP works, typical path:
--   1. Keep Confirm email ON (mailer_autoconfirm stays false).
--   2. Set auth/public-config.js customSmtpConfigured to true.
--   3. Execute this script to remove the autoconfirm trigger that bypassed confirmation.
--
-- This file is NOT in supabase/migrations (avoids accidental supabase db push).
-- Apply manually in the Supabase SQL editor.

drop trigger if exists autoconfirm_email_user on auth.users;

drop function if exists internal_auth.autoconfirm_email_user();

drop schema if exists internal_auth;