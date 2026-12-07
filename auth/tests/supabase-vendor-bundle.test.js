import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const bundlePath = join(dirname(fileURLToPath(import.meta.url)), "../vendor/supabase-js.bundle.js");
const EXPECTED_SHA256 = "9bef7111b43550b7248b408c0ab8f1253dc24abfb4d15f3438b8346c4e2eb6e9";

test("vendored supabase-js bundle matches the pinned rebuild output", () => {
  const body = readFileSync(bundlePath);
  const sha256 = createHash("sha256").update(body).digest("hex");
  assert.equal(sha256, EXPECTED_SHA256);
});