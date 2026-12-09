import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const source = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../supabase/functions/_shared/oauth-session.ts"),
  "utf8",
);

test("oauth relay grants signup allow immediately before admin.createUser", () => {
  const grant = source.indexOf("grantOAuthSignupAllow");
  const create = source.indexOf("admin.createUser");
  assert.ok(grant > 0 && create > grant, "grant must precede createUser in findOrCreateOAuthUser");
  assert.match(source, /grant_oauth_signup_allow/);
});