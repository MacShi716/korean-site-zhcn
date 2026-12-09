import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const sql = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../api/sql/reject-oauth-synthetic-email.sql"),
  "utf8",
);

test("oauth synthetic email SQL uses signup allow list, not insert-time provider", () => {
  assert.match(sql, /oauth_signup_allow/);
  assert.match(sql, /grant_oauth_signup_allow/);
  assert.match(sql, /before update of email on auth\.users/);
  assert.match(sql, /reject_oauth_synthetic_email_update/);
  assert.match(sql, /GoTrue INSERT still has provider=email/);
});