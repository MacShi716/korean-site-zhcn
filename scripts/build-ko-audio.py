#!/usr/bin/env python3
"""
Generate compact, silence-trimmed Korean neural TTS MP3 clips (ko-KR-SunHiNeural)
for high-frequency core vocab, survival cards, Hangul basics, topic word banks,
and NIKL A-level words. Outputs audio/ko/<sha1_10>.mp3 + data/audio-manifest.json.
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "audio" / "ko"
MANIFEST_PATH = ROOT / "data" / "audio-manifest.json"
VOICE = "ko-KR-SunHiNeural"
HAS_KO = re.compile(r"[\uAC00-\uD7A3]")


def normalize_text(s: str) -> str:
    return re.sub(r"\s+", " ", str(s or "").strip())


def key_hash(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]


def collect_texts() -> list[str]:
    ordered: list[str] = []
    seen: set[str] = set()

    def add(val):
        if not isinstance(val, str):
            return
        t = normalize_text(val)
        if not t or not HAS_KO.search(t) or len(t) > 120:
            return
        if t not in seen:
            seen.add(t)
            ordered.append(t)

    # 1. Settings preview & greetings
    add("안녕하세요. 한국어를 연습합시다.")
    add("안녕하세요")
    add("감사합니다")

    # 2. Built-in ALL_ITEMS (PERSON_ITEMS + EXTRA_TOPIC_ITEMS) from app.js
    app_js = (ROOT / "app.js").read_text(encoding="utf-8")
    m_start = app_js.find("const PERSON_ITEMS = [")
    m_end = app_js.find("const ALL_ITEMS = PERSON_ITEMS.concat(EXTRA_TOPIC_ITEMS);")
    if m_start >= 0 and m_end > m_start:
        block = app_js[m_start:m_end]
        for m in re.finditer(r"(?:ko|exampleKo)\s*:\s*'([^']+)'", block):
            add(m.group(1))
        for m in re.finditer(r'(?:ko|exampleKo)\s*:\s*"([^"]+)"', block):
            add(m.group(1))

    # 3. Hangul basics
    hb_path = ROOT / "data" / "hangul-basics" / "hangul-basics-data.json"
    if hb_path.exists():
        hb = json.loads(hb_path.read_text(encoding="utf-8"))
        def walk_hb(o):
            if isinstance(o, list):
                for x in o: walk_hb(x)
            elif isinstance(o, dict):
                for k in ("ko", "word", "syllable", "example", "exampleKo"):
                    if k in o: add(o[k])
                for v in o.values(): walk_hb(v)
        walk_hb(hb)

    # 4. Survival cards (48 sentences)
    sc_path = ROOT / "data" / "survival-cards" / "korea-survival-cards.json"
    if sc_path.exists():
        sc = json.loads(sc_path.read_text(encoding="utf-8"))
        def walk_sc(o):
            if isinstance(o, list):
                for x in o: walk_sc(x)
            elif isinstance(o, dict):
                if "ko" in o: add(o["ko"])
                for v in o.values(): walk_sc(v)
        walk_sc(sc)

    # 5. krdict graded 300
    kr_path = ROOT / "data" / "krdict-graded-300" / "graded-vocab-300.json"
    if kr_path.exists():
        kr = json.loads(kr_path.read_text(encoding="utf-8"))
        for it in kr.get("items", []):
            add(it.get("headwordKo"))

    # 6. 18 topic vocab packs (1317 words)
    vp_path = ROOT / "data" / "vocab-packs" / "vocab-packs.json"
    if vp_path.exists():
        vp = json.loads(vp_path.read_text(encoding="utf-8"))
        def walk_vp(o):
            if isinstance(o, list):
                for x in o: walk_vp(x)
            elif isinstance(o, dict):
                if "ko" in o: add(o["ko"])
                for v in o.values(): walk_vp(v)
        walk_vp(vp)

    # 7. NIKL A-level graded vocab (~894 unique words)
    nikl_path = ROOT / "data" / "open-vocab" / "nikl-graded.json"
    if nikl_path.exists():
        nikl = json.loads(nikl_path.read_text(encoding="utf-8"))
        for it in nikl.get("items", []):
            if it.get("cat") == "nikl-a":
                add(it.get("ko"))

    return ordered


async def synth_one(text: str, out_path: Path, sem: asyncio.Semaphore, edge_tts) -> tuple[str, bool, str]:
    if out_path.exists() and out_path.stat().st_size > 400:
        return (text, True, "cached")
    async with sem:
        for attempt in range(3):
            raw_path = None
            try:
                with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
                    raw_path = Path(tf.name)
                comm = edge_tts.Communicate(text, VOICE, rate="+0%")
                await comm.save(str(raw_path))
                if not raw_path.exists() or raw_path.stat().st_size < 200:
                    raise RuntimeError("empty edge-tts output")
                # Trim leading/trailing silence and encode compact mono 24kbps 22050Hz MP3
                proc = await asyncio.create_subprocess_exec(
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(raw_path),
                    "-ac", "1", "-ar", "24000", "-b:a", "48k",
                    "-af", "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-45dB,areverse",
                    str(out_path),
                    stdout=asyncio.subprocess.DEVNULL,
                    stderr=asyncio.subprocess.PIPE,
                )
                _, stderr = await proc.communicate()
                if proc.returncode != 0 or not out_path.exists() or out_path.stat().st_size < 300:
                    # Fallback without silenceremove if clip was very short
                    proc2 = await asyncio.create_subprocess_exec(
                        "ffmpeg", "-y", "-v", "error",
                        "-i", str(raw_path),
                        "-ac", "1", "-ar", "24000", "-b:a", "48k",
                        str(out_path),
                        stdout=asyncio.subprocess.DEVNULL,
                        stderr=asyncio.subprocess.PIPE,
                    )
                    await proc2.communicate()
                if out_path.exists() and out_path.stat().st_size >= 300:
                    return (text, True, "ok")
                raise RuntimeError(f"ffmpeg failed: {stderr.decode(errors='ignore')[:120]}")
            except Exception as e:
                if attempt == 2:
                    return (text, False, str(e))
                await asyncio.sleep(0.5 * (attempt + 1))
            finally:
                if raw_path and raw_path.exists():
                    try:
                        raw_path.unlink()
                    except OSError:
                        pass
    return (text, False, "unknown")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--concurrency", type=int, default=16)
    args = parser.parse_args()

    texts = collect_texts()
    if args.limit > 0:
        texts = texts[:args.limit]
    print(f"Collected {len(texts)} unique core Korean texts.")
    if args.dry_run:
        print("Sample first 15:", texts[:15])
        print("Sample last 10:", texts[-10:])
        return

    import edge_tts
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(args.concurrency)
    t0 = time.time()

    tasks = []
    for txt in texts:
        h = key_hash(txt)
        out_path = AUDIO_DIR / f"{h}.mp3"
        tasks.append(synth_one(txt, out_path, sem, edge_tts))

    ok_count = 0
    fail_count = 0
    manifest: dict[str, str] = {}
    for idx, coro in enumerate(asyncio.as_completed(tasks), 1):
        txt, ok, msg = await coro
        if ok:
            ok_count += 1
            manifest[txt] = f"audio/ko/{key_hash(txt)}.mp3"
        else:
            fail_count += 1
            if fail_count <= 10:
                print(f"FAIL [{txt}]: {msg}", file=sys.stderr)
        if idx % 250 == 0 or idx == len(texts):
            dt = time.time() - t0
            print(f"Progress: {idx}/{len(texts)} (ok={ok_count}, fail={fail_count}) in {dt:.1f}s", flush=True)

    # Sort manifest keys for deterministic diffs
    sorted_manifest = {k: manifest[k] for k in sorted(manifest.keys())}
    payload = {
        "version": "20261228b",
        "voice": VOICE,
        "format": "mp3-48k-mono-24000hz",
        "count": len(sorted_manifest),
        "items": sorted_manifest,
    }
    MANIFEST_PATH.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    total_bytes = sum((AUDIO_DIR / f"{key_hash(k)}.mp3").stat().st_size for k in sorted_manifest)
    print(f"DONE: {len(sorted_manifest)} clips, {total_bytes/1024/1024:.2f} MB total, manifest {MANIFEST_PATH.stat().st_size/1024:.1f} KB, elapsed {time.time()-t0:.1f}s")


if __name__ == "__main__":
    asyncio.run(main())
