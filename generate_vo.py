#!/usr/bin/env python3
"""
Generate natural MP3 voice-over files for Sahabat Belajar using edge-tts (free).

Voices used:
  - Bahasa Indonesia: id-ID-GadisNeural (warm, natural female voice)
  - Bahasa Inggris:   en-US-AnaNeural   (friendly, clear kid-appropriate voice)

Usage (run on a computer with internet access):
  pip install edge-tts
  python3 generate_vo.py

Optional flag to also generate temporary Iqro preview audio (NOT recommended
for production Tajwid/Makhraj — prefer human qari recordings in audio/iqro/):
  python3 generate_vo.py --include-iqro-placeholder
"""

import argparse
import asyncio
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "audio" / "vo"
MANIFEST_JS = OUT_DIR / "manifest.js"

VOICE_ID = "id-ID-GadisNeural"
VOICE_EN = "en-US-AnaNeural"
VOICE_AR_DEFAULT = "ar-SA-ZariyahNeural"

COMMON_PHRASES = [
    ("id-ID", "Coba lagi ya, kamu pasti bisa!"),
    ("id-ID", "Lima menit lagi waktu belajar selesai ya. Tetap semangat!"),
    ("id-ID", "Yuk istirahatkan mata sebentar! Lihat ke jauh selama 20 detik ya."),
    ("id-ID", "Wah, hebat sekali hari ini! Kiki mau tidur dulu ya, kita main lagi besok!"),
    ("id-ID", "Yeay! Hebat sekali! Kamu mendapat 3 bintang!"),
    ("id-ID", "Yeay! Hebat sekali! Kamu mendapat 2 bintang!"),
    ("id-ID", "Yeay! Hebat sekali! Kamu mendapat 1 bintang!"),
    ("id-ID", "Ini contoh suara lembut dan ramah dari Sahabat Belajar."),
    ("id-ID", "Wah, sudah rapi sekali! Hebat!"),
    ("id-ID", "Ayo kita lanjut bermain dan belajar lagi ya!"),
    ("id-ID", "Selamat datang kembali! Yuk pilih pelajaran favoritmu hari ini!"),
]


def load_lessons() -> list[dict]:
    """Uses Node.js to parse curriculum.js cleanly."""
    script = (
        "const fs=require('fs');global.window={};"
        f"eval(fs.readFileSync({json.dumps(str(ROOT / 'curriculum.js'))},'utf8'));"
        "console.log(JSON.stringify(global.window.SAHABAT_CURRICULUM.LESSONS));"
    )
    res = subprocess.run(
        ["node", "-e", script],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def extract_phrases_from_curriculum(include_iqro: bool) -> list[tuple[str, str]]:
    lessons = load_lessons()

    seen = set()
    pairs: list[tuple[str, str]] = []

    def add(lang: str, text: str):
        t = (text or "").strip()
        if not t:
            return
        key = f"{lang}|{t}"
        if key not in seen:
            seen.add(key)
            pairs.append((lang, t))

    for lang, text in COMMON_PHRASES:
        add(lang, text)

    for lesson in lessons:
        subj = lesson.get("subject", "")
        if subj == "iqro" and not include_iqro:
            continue
        default_lang = "en-US" if subj == "inggris" else "id-ID"
        for item in lesson.get("items", []):
            lang = item.get("lang") or default_lang
            if item.get("speakText"):
                add(lang, item["speakText"])
            elif item.get("prompt") and lesson.get("engine") != "read-along":
                add(lang, item["prompt"])
            if lesson.get("engine") == "read-along" and item.get("text"):
                add(lang, item["text"])

    return pairs


def extract_iqro_audio_items() -> list[tuple[str, str]]:
    """Returns unique (audioFile relative path, Arabic display text) pairs for Iqro."""
    lessons = load_lessons()
    seen = set()
    items: list[tuple[str, str]] = []
    for lesson in lessons:
        if lesson.get("subject") != "iqro":
            continue
        for item in lesson.get("items", []):
            audio_file = (item.get("audioFile") or "").strip()
            arabic_text = (item.get("display") or item.get("char") or "").strip()
            if not audio_file or not arabic_text or audio_file in seen:
                continue
            seen.add(audio_file)
            items.append((audio_file, arabic_text))
    return items


async def synthesize_all(pairs: list[tuple[str, str]], rate: str):
    try:
        import edge_tts
    except ImportError:
        raise SystemExit("Silakan install edge-tts dulu: pip install edge-tts")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, str] = {}

    for idx, (lang, text) in enumerate(pairs, 1):
        voice = VOICE_EN if lang.lower().startswith("en") else VOICE_ID
        digest = hashlib.sha1(f"{lang}|{text}".encode("utf-8")).hexdigest()[:12]
        filename = f"{digest}.mp3"
        out_path = OUT_DIR / filename
        rel_path = f"audio/vo/{filename}"

        if not out_path.exists():
            print(f"[{idx}/{len(pairs)}] ({voice}) {text[:60]}")
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await comm.save(str(out_path))
        else:
            print(f"[{idx}/{len(pairs)}] (cached) {filename}")

        manifest[f"{lang}|{text}"] = rel_path

    js_content = (
        "// Generated automatically by generate_vo.py\n"
        f"window.SAHABAT_VO_MANIFEST = {json.dumps(manifest, ensure_ascii=False, indent=2)};\n"
    )
    MANIFEST_JS.write_text(js_content, encoding="utf-8")
    print(f"\nSelesai! {len(manifest)} file terdaftar di {MANIFEST_JS}")


async def synthesize_iqro_placeholders(items: list[tuple[str, str]], voice: str, rate: str, overwrite: bool = False):
    """Generates temporary Arabic TTS placeholder MP3s into audio/iqro/*.mp3.
    PERINGATAN: Hanya untuk uji coba sementara. Untuk produksi wajib gunakan rekaman qari manusia.
    """
    try:
        import edge_tts
    except ImportError:
        raise SystemExit("Silakan install edge-tts dulu: pip install edge-tts")

    print(f"\n[PERINGATAN] Membuat {len(items)} audio Iqro SEMENTARA menggunakan {voice}...")
    print("Untuk produksi/tajwid & makhraj akurat, ganti file di audio/iqro/ dengan rekaman qari manusia.\n")
    for idx, (rel_path, arabic_text) in enumerate(items, 1):
        out_path = ROOT / rel_path
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path.exists() and not overwrite:
            print(f"[{idx}/{len(items)}] (ada, dilewati) {rel_path}")
            continue
        print(f"[{idx}/{len(items)}] ({voice}) {rel_path} <- {arabic_text}")
        comm = edge_tts.Communicate(text=arabic_text, voice=voice, rate=rate)
        await comm.save(str(out_path))
    print("\nSelesai membuat placeholder audio Iqro! Jangan lupa aktifkan opsi 'Audio Rekaman Iqro' di Dashboard Orang Tua.")


def main():
    import sys
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Generate natural MP3 VO for Sahabat Belajar")
    parser.add_argument(
        "--include-iqro-placeholder",
        action="store_true",
        help="Sertakan frasa bahasa Indonesia Iqro ke manifest VO (tidak disarankan untuk produksi).",
    )
    parser.add_argument(
        "--iqro-ar-tts",
        action="store_true",
        help="Buat file placeholder MP3 Bahasa Arab di audio/iqro/*.mp3 memakai edge-tts (bukan untuk produksi).",
    )
    parser.add_argument(
        "--iqro-voice",
        default=VOICE_AR_DEFAULT,
        help=f"Suara Arabic TTS untuk --iqro-ar-tts (default: {VOICE_AR_DEFAULT}, alternatif: ar-SA-HamedNeural).",
    )
    parser.add_argument(
        "--iqro-rate",
        default="-10%",
        help="Kecepatan suara Arabic placeholder (default: -10%% agar jelas untuk anak).",
    )
    parser.add_argument(
        "--overwrite-iqro",
        action="store_true",
        help="Timpa file di audio/iqro/ yang sudah ada saat memakai --iqro-ar-tts.",
    )
    parser.add_argument(
        "--rate",
        default="-5%",
        help="Kecepatan bicara bawaan edge-tts (default: -5%% lembut & ramah).",
    )
    args = parser.parse_args()

    pairs = extract_phrases_from_curriculum(args.include_iqro_placeholder)
    print(f"Ditemukan {len(pairs)} frasa unik untuk dibuat audio MP3...")
    asyncio.run(synthesize_all(pairs, args.rate))

    if args.iqro_ar_tts:
        iqro_items = extract_iqro_audio_items()
        asyncio.run(synthesize_iqro_placeholders(iqro_items, args.iqro_voice, args.iqro_rate, args.overwrite_iqro))


if __name__ == "__main__":
    main()
