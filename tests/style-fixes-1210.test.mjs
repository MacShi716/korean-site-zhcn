// Style regressions from QA 2026-12-10: lit-button ink, 3D street labels,
// auth-topbar overflow and night input borders.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const theme = read("theme.css");

test("lit buttons use a contrast ink token in both themes", () => {
  assert.match(theme, /--action-lit-ink:\s*#fafafa/);
  assert.match(theme, /--action-lit-ink:\s*#09090b/);
  assert.match(theme, /background: var\(--action-lit\) !important;\s*color: var\(--action-lit-ink\) !important;/);
});

test("auth topbar is border-box so width:100% + padding cannot overflow", () => {
  assert.match(theme, /\.auth-page \.auth-topbar \{[^}]*box-sizing:\s*border-box/);
});

test("auth inputs use the non-text contrast border token and a focus ring", () => {
  assert.match(theme, /--control-border:\s*#8a8a93/);
  assert.match(theme, /--control-border:\s*#71717a/);
  assert.match(theme, /\.auth-page input, \.auth-page select \{[^}]*border-color: var\(--control-border\)/);
  assert.match(theme, /\.auth-page :is\(input, select\):focus-visible \{[^}]*outline: 2px solid var\(--focus\)/);
});

test("3D street labels are DOM text >= 14px that never take pointer input", () => {
  const css = read("scene3d/scene3d.css");
  assert.match(css, /\.scene3d-labels \{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.scene3d-label \{[^}]*font-size:\s*0\.875rem/);
  const js = read("scene3d/scene3d-panel.mjs");
  assert.match(js, /scene3d-label/);
  assert.match(js, /placeStreetLabels\(w, h\)/);
});
