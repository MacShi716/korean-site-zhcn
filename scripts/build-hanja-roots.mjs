#!/usr/bin/env node
/**
 * Build hanja root groups from krdict shards, graded vocab, and site sample words.
 * Chinese glosses for single characters come from Unicode Unihan kDefinition when available.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import {
  buildHanjaPack,
  buildHanjaRoots,
  collectAllWords,
  defaultPaths,
  parseUnihanDefinitions,
} from "./hanja-roots-lib.mjs";

function fetchUnihanForChars(chars) {
  const zipUrl = "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip";
  const res = fetch(zipUrl);
  return Promise.resolve(res).then((response) => {
    if (!response.ok) throw new Error(`Unihan zip fetch failed: ${response.status}`);
    return response.arrayBuffer();
  }).then((buf) => {
    const dir = mkdtempSync(join(tmpdir(), "unihan-"));
    const zipPath = join(dir, "Unihan.zip");
    writeFileSync(zipPath, Buffer.from(buf));
    const raw = execFileSync("unzip", ["-p", zipPath, "Unihan_Readings.txt"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    rmSync(dir, { recursive: true, force: true });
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
  });
}

async function main() {
  const paths = defaultPaths();
  const words = collectAllWords(paths);
  let unihanText = "";
  if (existsSync(paths.unihan)) {
    unihanText = readFileSync(paths.unihan, "utf8");
  }

  const provisional = buildHanjaRoots(words, new Map());
  const chars = provisional.map((r) => r.char);

  if (!unihanText.trim()) {
    console.log("Downloading Unihan kDefinition subset…");
    unihanText = await fetchUnihanForChars(chars);
    mkdirSync(dirname(paths.unihan), { recursive: true });
    writeFileSync(paths.unihan, unihanText, "utf8");
  }

  const unihanDefs = parseUnihanDefinitions(unihanText);
  const roots = buildHanjaRoots(words, unihanDefs);
  const pack = buildHanjaPack({
    words,
    roots,
    meta: {
      id: "hanja-roots-krdict-site-20261206",
      generatedAt: new Date().toISOString(),
      sources: [
        { id: "krdict-shards", path: "dict/shards/*.json", licenseId: "CC-BY-SA-2.0-KR" },
        { id: "krdict-graded-300", path: "data/krdict-graded-300/graded-vocab-300.json", licenseId: "CC-BY-SA-2.0-KR" },
        { id: "site-sample", path: "index.html PERSON_ITEMS", licenseId: "site" },
      ],
    },
  });
  mkdirSync(dirname(paths.out), { recursive: true });
  writeFileSync(paths.out, JSON.stringify(pack, null, 2) + "\n", "utf8");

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
  };
  writeFileSync(join(dirname(paths.out), "ATTRIBUTION.json"), JSON.stringify(attribution, null, 2) + "\n", "utf8");

  console.log(JSON.stringify(pack.counts, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});