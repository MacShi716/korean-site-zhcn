/**
 * Mirrors GoTrue admin.createUser ordering and internal_auth trigger rules.
 * When OAUTH_TRIGGER_TEST_DATABASE_URL is set, runs the same cases against Postgres.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const here = dirname(fileURLToPath(import.meta.url));
const sqlPath = join(here, "../../api/sql/reject-oauth-synthetic-email.sql");
const SYNTHETIC = "users.oauth.korean-site.local";

function syntheticEmail(provider, id) {
  return `${provider}+${id}@${SYNTHETIC}`.toLowerCase();
}

/** In-memory model of oauth_signup_allow + INSERT/UPDATE rules (keep aligned with reject-oauth-synthetic-email.sql). */
function createTriggerModel() {
  const allow = new Map();
  return {
    grant(email, expiresAtMs = Date.now() + 120_000) {
      allow.set(email.toLowerCase(), expiresAtMs);
    },
    insertUser(email, rawAppMeta = { provider: "email", providers: ["email"] }) {
      const domain = email.split("@")[1]?.toLowerCase();
      if (domain !== SYNTHETIC) return { ok: true, user: { email, raw_app_meta_data: rawAppMeta } };
      const key = email.toLowerCase();
      const exp = allow.get(key);
      if (!exp || exp <= Date.now()) return { ok: false, code: "oauth_reserved_email_domain" };
      allow.delete(key);
      return { ok: true, user: { email: key, raw_app_meta_data: rawAppMeta } };
    },
    updateAppMetadata(user, patch) {
      return { ...user, raw_app_meta_data: { ...user.raw_app_meta_data, ...patch } };
    },
    updateEmail(user, newEmail) {
      const domain = newEmail.split("@")[1]?.toLowerCase();
      if (domain === SYNTHETIC && user.email?.toLowerCase() !== newEmail.toLowerCase()) {
        return { ok: false, code: "oauth_reserved_email_domain" };
      }
      return { ok: true, user: { ...user, email: newEmail.toLowerCase() } };
    },
  };
}

test("GoTrue order: INSERT with provider=email fails without allow, succeeds with grant, then UPDATE app_metadata", () => {
  const model = createTriggerModel();
  const email = syntheticEmail("wechat", "openid-1");
  const insertDenied = model.insertUser(email);
  assert.equal(insertDenied.ok, false);
  model.grant(email);
  const inserted = model.insertUser(email);
  assert.equal(inserted.ok, true);
  assert.deepEqual(inserted.user.raw_app_meta_data.provider, "email");
  const afterMeta = model.updateAppMetadata(inserted.user, { provider: "wechat", providers: ["email", "wechat"] });
  assert.equal(afterMeta.raw_app_meta_data.provider, "wechat");
  const secondInsert = model.insertUser(syntheticEmail("qq", "other"));
  assert.equal(secondInsert.ok, false);
});

test("logged-in user cannot UPDATE email onto the synthetic domain", () => {
  const model = createTriggerModel();
  const user = { email: "learner@example.com", raw_app_meta_data: { provider: "email" } };
  const blocked = model.updateEmail(user, syntheticEmail("wechat", "stolen"));
  assert.equal(blocked.ok, false);
});

test("SQL ships oauth_signup_allow + grant RPC (not insert-time provider check)", () => {
  const sql = readFileSync(sqlPath, "utf8");
  assert.match(sql, /oauth_signup_allow/);
  assert.match(sql, /grant_oauth_signup_allow/);
  assert.doesNotMatch(sql, /raw_app_meta_data->>'provider'.*not in/);
});

test("Postgres integration when OAUTH_TRIGGER_TEST_DATABASE_URL is set", async (t) => {
  const url = process.env.OAUTH_TRIGGER_TEST_DATABASE_URL;
  if (!url) {
    t.skip("set OAUTH_TRIGGER_TEST_DATABASE_URL to run PL/pgSQL integration");
    return;
  }
  let Pool;
  try {
    Pool = createRequire(import.meta.url)("pg").Pool;
  } catch {
    t.skip("pg package not installed");
    return;
  }
  const pool = new Pool({ connectionString: url });
  const client = await pool.connect();
  // A failed statement aborts the whole transaction; isolate each expected failure in a savepoint.
  const rejects = async (fn, re) => {
    await client.query("savepoint sp");
    try {
      await assert.rejects(fn, re);
    } finally {
      await client.query("rollback to savepoint sp");
    }
  };
  try {
    await client.query("begin");
    // auth.users must exist before the SQL under test attaches its triggers (Supabase has it already).
    await client.query(`create schema if not exists auth`);
    await client.query(`create table if not exists auth.users (
      id uuid primary key default gen_random_uuid(),
      email text,
      raw_app_meta_data jsonb default '{}'::jsonb
    )`);
    await client.query(readFileSync(sqlPath, "utf8"));
    const email = syntheticEmail("wechat", "pg-test");
    await rejects(
      () => client.query(
        `insert into auth.users (email, raw_app_meta_data) values ($1, $2::jsonb)`,
        [email, JSON.stringify({ provider: "email", providers: ["email"] })],
      ),
      /oauth_reserved_email_domain/,
    );
    await client.query(`select public.grant_oauth_signup_allow($1)`, [email]);
    await client.query(
      `insert into auth.users (email, raw_app_meta_data) values ($1, $2::jsonb)`,
      [email, JSON.stringify({ provider: "email", providers: ["email"] })],
    );
    await client.query(
      `update auth.users set raw_app_meta_data = raw_app_meta_data || $2::jsonb where email = $1`,
      [email, JSON.stringify({ provider: "wechat" })],
    );
    // The grant is consumed: a second INSERT of the same synthetic email is rejected again.
    await rejects(
      () => client.query(`insert into auth.users (email) values ($1)`, [email]),
      /oauth_reserved_email_domain/,
    );
    // A normal learner cannot change their email onto the synthetic domain...
    await client.query(`insert into auth.users (email) values ('learner@example.com')`);
    await rejects(
      () => client.query(`update auth.users set email = $1 where email = $2`, [syntheticEmail("qq", "x"), "learner@example.com"]),
      /oauth_reserved_email_domain/,
    );
    // ...but ordinary email changes and updates of the OAuth user's other columns still work.
    await client.query(`update auth.users set email = 'learner2@example.com' where email = 'learner@example.com'`);
    await client.query(`update auth.users set raw_app_meta_data = '{}'::jsonb where email = $1`, [email]);
    // An expired grant is not honoured.
    const stale = syntheticEmail("qq", "stale");
    await client.query(`select public.grant_oauth_signup_allow($1)`, [stale]);
    await client.query(`update internal_auth.oauth_signup_allow set expires_at = now() - interval '1 second' where email = $1`, [stale]);
    await rejects(
      () => client.query(`insert into auth.users (email) values ($1)`, [stale]),
      /oauth_reserved_email_domain/,
    );
  } finally {
    await client.query("rollback");
    client.release();
    await pool.end();
  }
});