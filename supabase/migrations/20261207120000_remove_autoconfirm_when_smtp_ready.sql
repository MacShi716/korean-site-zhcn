-- Run ONLY after custom SMTP is live AND the dashboard "Confirm email" switch is ON
-- (public Auth settings: mailer_autoconfirm = true). Also set customSmtpConfigured
-- to true in auth/public-config.js before removing the autoconfirm trigger.
--
-- This file is NOT applied automatically by this repository. Malcoam should review
-- and execute it manually in the Supabase SQL editor when ready.

drop trigger if exists autoconfirm_email_user on auth.users;

drop function if exists internal_auth.autoconfirm_email_user();

drop schema if exists internal_auth;