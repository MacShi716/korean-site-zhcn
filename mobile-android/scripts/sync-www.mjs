/**
 * Copy the static site into mobile-android/www for Capacitor.
 * The repository root is what GitHub Pages and Vercel publish, so this
 * script never writes outside mobile-android/www.
 */
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const MOBILE_ROOT = path.resolve(SCRIPT_DIR, "..");
export const REPO_ROOT = path.resolve(MOBILE_ROOT, "..");
export const WWW_ROOT = path.join(MOBILE_ROOT, "www");

export const ROOT_FILES = [
  "index.html",
  "translate.html",
  "nebula.html",
  "nebula.js",
  "nebula.css",
  "theme.css",
  "golden-ratio.css",
  "theme.js",
  "site-nav.js",
  "favicon.ico",
  "favicon-32.png",
  "apple-touch-icon.png",
];

export const CONTENT_DIRS = ["auth", "assets", "data", "dict", "nebula", "scene3d", "vendor", "voices"];

/**
 * Everything else the site publishes is discovered from the repository root, so a new
 * page script (translate.js, grammar-client.js, scene3d/…) cannot be left out of the APK.
 * ROOT_FILES / CONTENT_DIRS above are the minimum that must exist.
 */
export const WEB_FILE_EXT = /\.(?:html|js|mjs|css|ico|png|svg|jpg|jpeg|webp|gif|webmanifest|txt|woff2?)$/i;
export const EXCLUDED_ROOT_FILES = new Set(["vercel.json", "package.json", "package-lock.json"]);
export const EXCLUDED_DIRS = new Set(["api", "supabase", "docs", "scripts", "tests", "test", "mobile-android", "node_modules"]);

export async function discoverSiteEntries(repoRoot) {
  const entries = await readdir(repoRoot, { withFileTypes: true });
  const files = new Set(ROOT_FILES);
  const dirs = new Set(CONTENT_DIRS);
  for (const entry of entries) {
    const name = entry.name;
    if (name.startsWith(".")) continue;
    if (entry.isFile() && WEB_FILE_EXT.test(name) && !EXCLUDED_ROOT_FILES.has(name) && !/\.test\.m?js$/.test(name)) files.add(name);
    else if (entry.isDirectory() && !EXCLUDED_DIRS.has(name)) dirs.add(name);
  }
  return { files: [...files].sort(), dirs: [...dirs].sort() };
}

const REF_PATTERNS = [
  /\b(?:src|href)\s*=\s*["']([^"'#?]+)(?:[?#][^"']*)?["']/gi,
  /\bfrom\s*["']([^"'?#]+)(?:[?#][^"']*)?["']/g,
  /\bimport\s*\(\s*["']([^"'?#]+)(?:[?#][^"']*)?["']\s*\)/g,
  /\bimport\s*["']([^"'?#]+)(?:[?#][^"']*)?["']/g,
  /\bsiteAsset\(\s*["']([^"'?#]+)(?:[?#][^"']*)?["']/g,
];

/** Local files referenced by the synced pages and modules that are not in www. */
export async function findMissingLocalRefs(wwwRoot) {
  const missing = new Set();
  async function walk(dir, rel) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const relative = rel ? path.posix.join(rel, entry.name) : entry.name;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (relative.startsWith("vendor") || relative.startsWith("dict") || relative.startsWith("voices")) continue;
        await walk(full, relative);
        continue;
      }
      if (!/\.(?:html|mjs|js)$/.test(entry.name) || /\.min\.js$/.test(entry.name) || relative.startsWith("auth/vendor/")) continue;
      const text = await readFile(full, "utf8");
      for (const pattern of REF_PATTERNS) {
        pattern.lastIndex = 0;
        let m;
        while ((m = pattern.exec(text))) {
          const ref = m[1].trim();
          if (!ref || /^(?:[a-z]+:|\/\/|#|\$|\{)/i.test(ref) || ref.includes("${") || ref.includes("'+") || ref.endsWith("/")) continue;
          if (!/\.[a-z0-9]+$/i.test(ref)) continue;
          // index.html builds data paths with siteAsset() from the site root.
          const base = pattern.source.includes("siteAsset") ? "" : path.posix.dirname(relative);
          const target = ref.startsWith("/") ? ref.slice(1) : path.posix.normalize(path.posix.join(base, ref));
          if (target === "android-shell.js" || target.startsWith("..")) continue;
          try {
            await stat(path.join(wwwRoot, target));
          } catch {
            missing.add(`${relative} -> ${target}`);
          }
        }
      }
    }
  }
  await walk(wwwRoot, "");
  return [...missing].sort();
}

const SKIP_DIR_NAMES = new Set([
  "tests",
  "test",
  "node_modules",
  ".git",
  ".github",
  "mobile-android",
]);

export function ensureViewportCover(html) {
  if (/viewport-fit\s*=\s*cover/i.test(html)) return html;
  const meta = html.match(/<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/i);
  if (!meta) {
    return html.replace(/<head\b[^>]*>/i, (open) => `${open}\n  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`);
  }
  return html.replace(meta[0], (tag) => {
    if (!/content\s*=\s*["'][^"']*["']/i.test(tag)) return tag;
    return tag.replace(/content\s*=\s*(["'])([\s\S]*?)\1/i, (all, quote, content) => {
      const next = content.trim().replace(/,\s*$/, "");
      return `content=${quote}${next}, viewport-fit=cover${quote}`;
    });
  });
}

export function shouldSkip(relativePath) {
  const parts = relativePath.split(/[\\/]/).filter(Boolean);
  if (parts.some((part) => SKIP_DIR_NAMES.has(part) || part.startsWith("."))) return true;
  const file = parts[parts.length - 1] || "";
  if (file.endsWith(".test.js") || file.endsWith(".test.mjs")) return true;
  return false;
}

async function assertNonEmptyFile(filePath, label) {
  const info = await stat(filePath);
  if (!info.isFile() || info.size <= 0) {
    throw new Error(`${label} is missing or empty (${filePath})`);
  }
  return info.size;
}

async function copyTree(sourceDir, destDir, relativeBase) {
  const entries = await readdir(sourceDir, { withFileTypes: true });
  let copied = 0;
  for (const entry of entries) {
    const relative = path.posix.join(relativeBase, entry.name);
    if (shouldSkip(relative)) continue;
    const source = path.join(sourceDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      await mkdir(dest, { recursive: true });
      copied += await copyTree(source, dest, relative);
    } else if (entry.isFile()) {
      await mkdir(path.dirname(dest), { recursive: true });
      await cp(source, dest);
      copied += 1;
    }
  }
  return copied;
}

export async function syncWww({ repoRoot = REPO_ROOT, wwwRoot = WWW_ROOT } = {}) {
  await rm(wwwRoot, { recursive: true, force: true });
  await mkdir(wwwRoot, { recursive: true });

  const site = await discoverSiteEntries(repoRoot);
  for (const file of site.files) {
    const source = path.join(repoRoot, file);
    await assertNonEmptyFile(source, file);
    await cp(source, path.join(wwwRoot, file));
  }

  let copied = site.files.length;
  for (const dir of site.dirs) {
    const source = path.join(repoRoot, dir);
    const info = await stat(source);
    if (!info.isDirectory()) throw new Error(`required directory missing: ${dir}`);
    copied += await copyTree(source, path.join(wwwRoot, dir), dir);
  }

  const shellSource = path.join(MOBILE_ROOT, "shell", "android-shell.js");
  await assertNonEmptyFile(shellSource, "android-shell.js");
  await cp(shellSource, path.join(wwwRoot, "android-shell.js"));
  copied += 1;

  const htmlFiles = ["index.html", "translate.html", "nebula.html", "auth/preview.html", "auth/recovery.html"];
  for (const extra of ["auth/forgot.html", "404.html"]) {
    try { await stat(path.join(wwwRoot, extra)); htmlFiles.push(extra); } catch { /* optional page */ }
  }
  for (const relative of htmlFiles) {
    const target = path.join(wwwRoot, relative);
    let html = ensureViewportCover(await readFile(target, "utf8"));
    if (!html.includes('src="/android-shell.js"')) {
      const injected = html.replace(
        "</head>",
        '  <script src="/android-shell.js" defer></script>\n</head>',
      );
      if (injected === html) throw new Error(`could not inject android shell into ${relative}`);
      html = injected;
    }
    await writeFile(target, html);
  }

  const required = [
    "index.html",
    "translate.html",
    "nebula.html",
    "nebula.js",
    "nebula.css",
    "nebula/assemble.js",
    "nebula/builtin-catalog.json",
    "vendor/three/three.module.min.js",
    "vendor/three/three.core.min.js",
    "vendor/three/LICENSE",
    "theme.css",
    "golden-ratio.css",
    "theme.js",
    "android-shell.js",
    "auth/preview.html",
    "assets/practice-images/openmoji/ATTRIBUTION.md",
    "data/hangil-reading-55/hangil-text-mcq.json",
    "data/practice-modes-20261128/image-manifest.json",
    "data/practice-modes-20261128/practice-modes-pack.json",
    "dict/index.json",
    "voices/supertonic/manifest.json",
    "voices/supertonic/supertonic-worker.js",
  ];
  for (const relative of required) {
    await assertNonEmptyFile(path.join(wwwRoot, relative), relative);
  }

  const missingRefs = await findMissingLocalRefs(wwwRoot);
  if (missingRefs.length) throw new Error(`synced www is missing referenced files: ${missingRefs.join(", ")}`);

  const leaked = [];
  async function scan(dir, relativeBase) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const relative = relativeBase ? path.posix.join(relativeBase, entry.name) : entry.name;
      if (shouldSkip(relative) && relative !== "android-shell.js") leaked.push(relative);
      if (entry.isDirectory()) await scan(path.join(dir, entry.name), relative);
    }
  }
  await scan(wwwRoot, "");
  if (leaked.length) throw new Error(`synced www contains excluded paths: ${leaked.join(", ")}`);

  return { copied, wwwRoot };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const result = await syncWww();
  console.log(`synced ${result.copied} files into ${result.wwwRoot}`);
}
