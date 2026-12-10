import assert from "node:assert/strict";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import { ensureViewportCover, shouldSkip, syncWww, ROOT_FILES, CONTENT_DIRS, discoverSiteEntries, findMissingLocalRefs } from "./sync-www.mjs";

test("skip rules drop tests, VCS, and the android project itself", () => {
  assert.equal(shouldSkip("tests/first-screen.test.mjs"), true);
  assert.equal(shouldSkip("auth/tests/auth-service.test.js"), true);
  assert.equal(shouldSkip(".github/workflows/build-android-apk.yml"), true);
  assert.equal(shouldSkip("mobile-android/package.json"), true);
  assert.equal(shouldSkip(".git/config"), true);
  assert.equal(shouldSkip("auth/preview.html"), false);
  assert.equal(shouldSkip("data/hangil-reading-55/hangil-text-mcq.json"), false);
  assert.equal(shouldSkip("voices/supertonic/models/tts.json"), false);
});

test("sync copies the runtime site and leaves tests behind", async () => {
  const repo = mkdtempSync(path.join(tmpdir(), "korean-site-"));
  const www = mkdtempSync(path.join(tmpdir(), "korean-www-"));
  for (const file of ROOT_FILES) {
    const isHtml = file.endsWith(".html");
    writeFileSync(path.join(repo, file), isHtml ? "<html><head></head><body></body></html>" : "x");
  }
  writeFileSync(path.join(repo, "index.html"), "<html><head><title>x</title></head><body></body></html>");
  mkdirSync(path.join(repo, "tests"), { recursive: true });
  writeFileSync(path.join(repo, "tests", "first-screen.test.mjs"), "nope");
  mkdirSync(path.join(repo, ".github", "workflows"), { recursive: true });
  writeFileSync(path.join(repo, ".github", "workflows", "build-android-apk.yml"), "nope");
  mkdirSync(path.join(repo, "mobile-android"), { recursive: true });
  writeFileSync(path.join(repo, "mobile-android", "package.json"), "{}");
  for (const dir of CONTENT_DIRS) {
    mkdirSync(path.join(repo, dir, "nested"), { recursive: true });
    writeFileSync(path.join(repo, dir, "nested", "pack.json"), '{"ok":true}');
  }
  mkdirSync(path.join(repo, "auth", "tests"), { recursive: true });
  writeFileSync(path.join(repo, "auth", "tests", "auth-service.test.js"), "nope");
  writeFileSync(path.join(repo, "auth", "preview.html"), "<html><head></head><body>preview</body></html>");
  writeFileSync(path.join(repo, "auth", "recovery.html"), "<html><head></head><body>recovery</body></html>");
  mkdirSync(path.join(repo, "data", "hangil-reading-55"), { recursive: true });
  writeFileSync(path.join(repo, "data", "hangil-reading-55", "hangil-text-mcq.json"), "{\"items\":[]}");
  mkdirSync(path.join(repo, "data", "practice-modes-20261128"), { recursive: true });
  writeFileSync(path.join(repo, "data", "practice-modes-20261128", "image-manifest.json"), "{\"images\":[]}");
  writeFileSync(path.join(repo, "data", "practice-modes-20261128", "practice-modes-pack.json"), "{}");
  mkdirSync(path.join(repo, "assets", "practice-images", "openmoji"), { recursive: true });
  writeFileSync(path.join(repo, "assets", "practice-images", "openmoji", "ATTRIBUTION.md"), "OpenMoji");
  writeFileSync(path.join(repo, "assets", "practice-images", "openmoji", "1F392.svg"), "<svg></svg>");
  mkdirSync(path.join(repo, "dict"), { recursive: true });
  writeFileSync(path.join(repo, "dict", "index.json"), "{}");
  mkdirSync(path.join(repo, "voices", "supertonic"), { recursive: true });
  writeFileSync(path.join(repo, "voices", "supertonic", "manifest.json"), "{}");
  writeFileSync(path.join(repo, "voices", "supertonic", "supertonic-worker.js"), "postMessage(0)");
  mkdirSync(path.join(repo, "nebula"), { recursive: true });
  writeFileSync(path.join(repo, "nebula", "assemble.js"), "export {};\n");
  writeFileSync(path.join(repo, "nebula", "builtin-catalog.json"), "{\"items\":[]}\n");
  mkdirSync(path.join(repo, "vendor", "three"), { recursive: true });
  writeFileSync(path.join(repo, "vendor", "three", "three.module.min.js"), "export {};\n");
  writeFileSync(path.join(repo, "vendor", "three", "three.core.min.js"), "export {};\n");
  writeFileSync(path.join(repo, "vendor", "three", "LICENSE"), "MIT\n");

  const result = await syncWww({ repoRoot: repo, wwwRoot: www });
  assert.ok(result.copied > ROOT_FILES.length);
  assert.equal(ROOT_FILES.includes("translate.html"), true);
  assert.equal(ROOT_FILES.includes("nebula.html"), true);
  assert.equal(ROOT_FILES.includes("golden-ratio.css"), true);
  assert.match(readFileSync(path.join(www, "translate.html"), "utf8"), /android-shell\.js/);
  assert.equal(readFileSync(path.join(www, "golden-ratio.css"), "utf8"), "x");
  assert.match(readFileSync(path.join(www, "index.html"), "utf8"), /android-shell\.js/);
  assert.match(readFileSync(path.join(www, "index.html"), "utf8"), /viewport-fit=cover/);
  const preview = readFileSync(path.join(www, "auth", "preview.html"), "utf8");
  assert.match(preview, /android-shell\.js/);
  assert.match(preview, /viewport-fit=cover/);
  assert.equal(
    ensureViewportCover('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'),
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  );
  assert.equal(existsSync(path.join(www, "tests")), false);
  assert.equal(existsSync(path.join(www, "auth", "tests")), false);
  assert.equal(existsSync(path.join(www, ".github")), false);
  assert.equal(existsSync(path.join(www, "mobile-android")), false);
  assert.equal(readFileSync(path.join(www, "theme.css"), "utf8"), "x");
  assert.equal(readFileSync(path.join(www, "golden-ratio.css"), "utf8"), "x");
  assert.ok(readFileSync(path.join(www, "data/hangil-reading-55/hangil-text-mcq.json"), "utf8").length > 0);
  assert.ok(readFileSync(path.join(www, "data/practice-modes-20261128/image-manifest.json"), "utf8").length > 0);
  assert.equal(readFileSync(path.join(www, "assets/practice-images/openmoji/1F392.svg"), "utf8"), "<svg></svg>");
});

test("new page scripts and folders are discovered automatically; server-only folders are not", async () => {
  const repo = mkdtempSync(path.join(tmpdir(), "korean-site-discover-"));
  for (const f of ["index.html", "translate.js", "new-panel.mjs", "vercel.json", "README.md", "x.test.mjs"]) writeFileSync(path.join(repo, f), "x");
  for (const d of ["scene3d", "brand-new", "api", "supabase", "docs", "scripts", "tests", "mobile-android", ".github"]) mkdirSync(path.join(repo, d));
  const { files, dirs } = await discoverSiteEntries(repo);
  for (const f of ["index.html", "translate.js", "new-panel.mjs"]) assert.ok(files.includes(f), f);
  for (const f of ["vercel.json", "README.md", "x.test.mjs"]) assert.ok(!files.includes(f), f);
  for (const d of ["scene3d", "brand-new"]) assert.ok(dirs.includes(d), d);
  for (const d of ["api", "supabase", "docs", "scripts", "tests", "mobile-android", ".github"]) assert.ok(!dirs.includes(d), d);
});

test("missing local references are reported", async () => {
  const www = mkdtempSync(path.join(tmpdir(), "korean-www-refs-"));
  mkdirSync(path.join(www, "scene3d"));
  writeFileSync(path.join(www, "index.html"), '<link href="theme.css?v=1"><script src="gone.js?v=2"></script><a href="https://x.test/a.js">x</a><script>siteAsset("data/a.json")</script>');
  writeFileSync(path.join(www, "theme.css"), "x");
  writeFileSync(path.join(www, "scene3d", "p.mjs"), 'import { a } from "./missing.mjs"; import("../theme.css");');
  const missing = await findMissingLocalRefs(www);
  assert.deepEqual(missing, ["index.html -> data/a.json", "index.html -> gone.js", "scene3d/p.mjs -> scene3d/missing.mjs"]);
});

test("the real repository syncs with every referenced page file present", async () => {
  const www = mkdtempSync(path.join(tmpdir(), "korean-www-real-"));
  await syncWww({ wwwRoot: www });
  for (const f of ["translate.js", "grammar-client.js", "scene3d/scene3d-panel.mjs", "data/scene3d/words.json", "topik-mock-loader.mjs"]) {
    assert.equal(existsSync(path.join(www, f)), true, f);
  }
  assert.equal(existsSync(path.join(www, "api")), false);
  assert.equal(existsSync(path.join(www, "supabase")), false);
});
