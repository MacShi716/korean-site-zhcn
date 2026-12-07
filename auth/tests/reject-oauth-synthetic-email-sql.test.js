import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const sql = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../api/sql/reject-oauth-synthetic-email.sql"),
  "utf8",
);

test("oauth synthetic email SQL exempts wechat/qq relay inserts and blocks email updates", () => {
  assert.match(sql, /raw_app_meta_data->>'provider'/);
  assert.match(sql, /not in \('wechat', 'qq'\)/);
  assert.match(sql, /before update of email on auth\.users/);
  assert.match(sql, /service-role relay/i);
});