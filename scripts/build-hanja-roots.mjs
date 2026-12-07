#!/usr/bin/env node
/**
 * Build hanja root groups from krdict shards, graded vocab, and site sample words.
 * Outputs a small practice pack plus sharded browse data (lazy-loaded in the app).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  buildBrowseBundles,
  buildHanjaManifest,
  buildHanjaRoots,
  buildPracticePack,
  buildVariantPackForChars,
  collectAllWords,
  defaultPaths,
  parseUnihanDefinitions,
  practiceRoots,
  wordsToMap,
} from "./hanja-roots-lib.mjs";

function fetchUnihanZipMember(member) {
  const zipUrl = "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip";
  return fetch(zipUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Unihan zip fetch failed: ${response.status}`);
      return response.arrayBuffer();
    })
    .then((buf) => {
      const dir = mkdtempSync(join(tmpdir(), "unihan-"));
      const zipPath = join(dir, "Unihan.zip");
      writeFileSync(zipPath, Buffer.from(buf));
      const raw = execFileSync("unzip", ["-p", zipPath, member], {
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      });
      rmSync(dir, { recursive: true, force: true });
      return raw;
    });
}

function fetchUnihanReadingsText() {
  return fetchUnihanZipMember("Unihan_Readings.txt");
}

function fetchUnihanVariantsText() {
  return fetchUnihanZipMember("Unihan_Variants.txt");
}

function subsetUnihanDefinitions(raw, chars) {
  const need = new Set(chars);
  const lines = ["# Snapshot subset of Unicode Unihan kDefinition"];
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const [cp, field, value] = line.split("\t");
    if (field !== "kDefinition") continue;
    const ch = String.fromCodePoint(parseInt(cp.replace("U+", ""), 16));
    if (need.has(ch)) lines.push(`${cp}\tkDefinition\t${value}`);
  }
  return lines.join("\n") + "\n";
}

function subsetUnihanVariantLines(raw, rootChars) {
  const keep = new Set(rootChars);
  const variantLines = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const [cp, field] = parts;
    if (field !== "kTraditionalVariant" && field !== "kSimplifiedVariant") continue;
    variantLines.push(line);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const line of variantLines) {
      const parts = line.split("\t");
      const left = String.fromCodePoint(parseInt(parts[0].replace("U+", ""), 16));
      const right = parts[2].split(/\s+/).map((part) => String.fromCodePoint(parseInt(part.replace("U+", ""), 16)));
      if (keep.has(left) || right.some((ch) => keep.has(ch))) {
        if (!keep.has(left)) {
          keep.add(left);
          changed = true;
        }
        for (const ch of right) {
          if (!keep.has(ch)) {
            keep.add(ch);
            changed = true;
          }
        }
      }
    }
  }
  const out = ["# Snapshot subset of Unicode Unihan kTraditionalVariant / kSimplifiedVariant"];
  for (const line of variantLines) {
    const parts = line.split("\t");
    const left = String.fromCodePoint(parseInt(parts[0].replace("U+", ""), 16));
    const right = parts[2].split(/\s+/).map((part) => String.fromCodePoint(parseInt(part.replace("U+", ""), 16)));
    if (keep.has(left) || right.some((ch) => keep.has(ch))) out.push(line);
  }
  return out.join("\n") + "\n";
}

function byteLen(text) {
  return Buffer.byteLength(text, "utf8");
}

async function main() {
  const paths = defaultPaths();
  const outDir = paths.outDir;
  const shardDir = join(outDir, "browse-shards");
  const words = collectAllWords(paths);
  const wordMap = wordsToMap(words);

  let unihanText = "";
  if (existsSync(paths.unihan)) unihanText = readFileSync(paths.unihan, "utf8");

  const provisional = buildHanjaRoots(words, new Map());
  const chars = provisional.map((r) => r.char);

  const variantsSnapPath = join(outDir, "unihan-kVariants.txt");
  const variantsJsonPath = join(outDir, "hanja-roots-variants.json");
  let variantLinesText = existsSync(variantsSnapPath) ? readFileSync(variantsSnapPath, "utf8") : "";

  if (!unihanText.trim()) {
    console.log("Downloading Unihan kDefinition subset…");
    const readingsRaw = await fetchUnihanReadingsText();
    mkdirSync(dirname(paths.unihan), { recursive: true });
    unihanText = subsetUnihanDefinitions(readingsRaw, chars);
    writeFileSync(paths.unihan, unihanText, "utf8");
  }
  if (!variantLinesText.trim()) {
    console.log("Downloading Unihan variant subset…");
    const variantsRaw = await fetchUnihanVariantsText();
    variantLinesText = subsetUnihanVariantLines(variantsRaw, chars);
    writeFileSync(variantsSnapPath, variantLinesText, "utf8");
  }

  const variantPack = buildVariantPackForChars(chars, variantLinesText);
  writeFileSync(variantsJsonPath, JSON.stringify(variantPack, null, 2) + "\n", "utf8");

  const roots = buildHanjaRoots(words, parseUnihanDefinitions(unihanText));
  const meta = {
    id: "hanja-roots-krdict-site-20261206",
    generatedAt: new Date().toISOString(),
    sources: [
      { id: "krdict-shards", path: "dict/shards/*.json", licenseId: "CC-BY-SA-2.0-KR" },
      { id: "krdict-graded-300", path: "data/krdict-graded-300/graded-vocab-300.json", licenseId: "CC-BY-SA-2.0-KR" },
      { id: "site-sample", path: "index.html PERSON_ITEMS", licenseId: "site" },
    ],
  };

  const practicePack = buildPracticePack(roots, wordMap, meta);
  const browse = buildBrowseBundles(roots, wordMap, 80);

  mkdirSync(shardDir, { recursive: true });

  const practicePath = join(outDir, "hanja-roots-practice.json");
  const indexPath = join(outDir, "hanja-roots-browse-index.json");
  writeFileSync(practicePath, JSON.stringify(practicePack, null, 2) + "\n", "utf8");
  writeFileSync(indexPath, JSON.stringify(browse.indexPack, null, 2) + "\n", "utf8");

  const shardFiles = [];
  for (const shard of browse.shards) {
    const rel = `browse-shards/${shard.id}.json`;
    const full = join(outDir, rel);
    writeFileSync(full, JSON.stringify(shard, null, 2) + "\n", "utf8");
    shardFiles.push({ path: rel, bytes: byteLen(readFileSync(full)) });
  }

  const fileSizes = {
    practice: byteLen(readFileSync(practicePath)),
    browseIndex: byteLen(readFileSync(indexPath)),
    shardsTotal: shardFiles.reduce((n, f) => n + f.bytes, 0),
    unihan: existsSync(paths.unihan) ? byteLen(readFileSync(paths.unihan)) : 0,
  };

  const manifest = buildHanjaManifest({
    meta,
    counts: {
      words: words.length,
      roots: roots.length,
      rootsWithZh: roots.filter((r) => r.zh).length,
      practiceRoots: practiceRoots(roots, wordMap).length,
      browseShards: browse.shards.length,
    },
    files: {
      practice: "hanja-roots-practice.json",
      browseIndex: "hanja-roots-browse-index.json",
      browseVariants: "hanja-roots-variants.json",
      browseShardsDir: "browse-shards/",
      unihanVariants: byteLen(readFileSync(variantsJsonPath)),
      ...fileSizes,
    },
  });
  writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const attribution = {
    krdict: {
      publisher: "국립국어원",
      title: "한국어기초사전",
      license: "CC BY-SA 2.0 KR",
      url: "https://creativecommons.org/licenses/by-sa/2.0/kr/",
    },
    unihan: {
      source: "Unicode Character Database, Unihan kDefinition",
      url: "https://www.unicode.org/Public/UCD/latest/ucd/Unihan/",
      terms: "https://www.unicode.org/copyright.html",
    },
    unihanVariants: {
      source: "Unicode Character Database, Unihan kTraditionalVariant and kSimplifiedVariant",
      url: "https://www.unicode.org/Public/UCD/latest/ucd/Unihan/",
      terms: "https://www.unicode.org/copyright.html",
    },
  };
  writeFileSync(join(outDir, "ATTRIBUTION.json"), JSON.stringify(attribution, null, 2) + "\n", "utf8");

  // Remove legacy monolith if present
  const legacy = join(outDir, "hanja-roots.json");
  if (existsSync(legacy)) rmSync(legacy);

  console.log(JSON.stringify({ counts: manifest.counts, bytes: fileSizes }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});