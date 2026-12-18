#!/usr/bin/env python3
"""Bundle PokéStrike: Elemental Arena into a single, zero-server, double-click-playable HTML file."""

import base64
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
OUT_FILE = DIST_DIR / "PokeStrike-Elemental-Arena.html"


def strip_esm(code: str) -> str:
    # Remove single-line and multi-line import statements
    code = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", code, flags=re.MULTILINE)
    # Remove leading `export ` keyword on declarations
    code = re.sub(r"^\s*export\s+(?=(const|let|var|function|class)\b)", "", code, flags=re.MULTILINE)
    return code.strip()


def encode_png(src: Path, tmp_dir: Path) -> str:
    target = src
    if shutil.which("sips"):
        resized = tmp_dir / src.name
        shutil.copy2(src, resized)
        res = subprocess.run(
            ["sips", "-Z", "256", str(resized)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if res.returncode == 0 and resized.exists():
            target = resized
    b64 = base64.b64encode(target.read_bytes()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def encode_ogg(src: Path) -> str:
    b64 = base64.b64encode(src.read_bytes()).decode("ascii")
    return f"data:audio/ogg;base64,{b64}"


def main() -> int:
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css" / "style.css").read_text(encoding="utf-8")
    raw_data = json.loads((ROOT / "data" / "pokemon_data.json").read_text(encoding="utf-8"))

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for p in raw_data["pokemon"]:
            art_rel = p["assets"].get("artwork")
            cry_rel = p["assets"].get("cry")
            if art_rel and (ROOT / art_rel).exists():
                p["assets"]["artwork"] = encode_png(ROOT / art_rel, tmp_dir)
                p["assets"]["sprite"] = p["assets"]["artwork"]
            if cry_rel and (ROOT / cry_rel).exists():
                p["assets"]["cry"] = encode_ogg(ROOT / cry_rel)

    types_js = strip_esm((ROOT / "js" / "types.js").read_text(encoding="utf-8"))
    audio_js = strip_esm((ROOT / "js" / "audio.js").read_text(encoding="utf-8"))
    engine_js = strip_esm((ROOT / "js" / "engine.js").read_text(encoding="utf-8"))
    main_js = strip_esm((ROOT / "js" / "main.js").read_text(encoding="utf-8"))

    # Replace fetch('data/pokemon_data.json') with embedded data
    main_js = main_js.replace(
        "const resp = await fetch('data/pokemon_data.json');\n  const data = await resp.json();",
        "const data = window.__EMBEDDED_POKEMON_DATA__;",
    )

    data_json = json.dumps(raw_data, separators=(",", ":"))
    bundled_script = (
        f"window.__EMBEDDED_POKEMON_DATA__ = {data_json};\n"
        "(function() {\n"
        "'use strict';\n"
        f"{types_js}\n\n"
        f"{audio_js}\n\n"
        f"{engine_js}\n\n"
        f"{main_js}\n"
        "})();"
    )

    # Inline CSS and JS, and remove external Game Design Bible relative link in standalone build
    out_html = html.replace(
        '<link rel="stylesheet" href="css/style.css" />',
        f"<style>\n{css}\n</style>",
    )
    out_html = re.sub(
        r'\s*<a href="docs/game_bible\.html"[^>]*>.*?</a>',
        "",
        out_html,
    )
    out_html = out_html.replace(
        '<script type="module" src="js/main.js"></script>',
        f"<script>\n{bundled_script}\n</script>",
    )

    OUT_FILE.write_text(out_html, encoding="utf-8")
    xmas_file = DIST_DIR / "PokeStrike-Christmas-Special.html"
    xmas_file.write_text(out_html, encoding="utf-8")
    size_mb = OUT_FILE.stat().st_size / (1024 * 1024)
    print(f"Built standalone shareable games: {OUT_FILE} & {xmas_file} ({size_mb:.2f} MB each)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
