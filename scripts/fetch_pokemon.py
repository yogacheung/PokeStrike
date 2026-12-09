#!/usr/bin/env python3
"""Fetch real Pokémon stats, types, official artwork, sprites, and cries from PokéAPI."""

import concurrent.futures
import json
import os
import sys
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
ASSETS_DIR = BASE_DIR / "assets" / "pokemon"
ARTWORK_DIR = ASSETS_DIR / "artwork"
SPRITES_DIR = ASSETS_DIR / "sprites"
CRIES_DIR = ASSETS_DIR / "cries"
DATA_DIR = BASE_DIR / "data"

ROSTER = {
    "heroes": [25, 6, 9, 3, 94],
    "enemies": [41, 19, 92, 81, 37, 60, 1, 63, 74, 67, 93, 123],
    "bosses": [130, 149, 150],
}

HEADERS = {"User-Agent": "PokeStrike-Elemental-Arena/1.0"}


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> bool:
    if not url:
        return False
    if dest.exists() and dest.stat().st_size > 0:
        return True
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = resp.read()
        dest.write_bytes(data)
        return True
    except Exception as exc:
        print(f"Warning: failed to download {url}: {exc}", file=sys.stderr)
        return False


def process_pokemon(poke_id: int, role: str) -> dict:
    data = fetch_json(f"https://pokeapi.co/api/v2/pokemon/{poke_id}")
    name = data["name"].capitalize()
    types = [t["type"]["name"] for t in sorted(data["types"], key=lambda x: x["slot"])]
    stats_map = {s["stat"]["name"]: s["base_stat"] for s in data["stats"]}

    sprites = data.get("sprites", {})
    artwork_url = (
        sprites.get("other", {})
        .get("official-artwork", {})
        .get("front_default")
    )
    front_sprite_url = sprites.get("front_default")
    cry_url = data.get("cries", {}).get("latest") or data.get("cries", {}).get("legacy")

    artwork_path = ARTWORK_DIR / f"{poke_id}.png"
    sprite_path = SPRITES_DIR / f"{poke_id}.png"
    cry_path = CRIES_DIR / f"{poke_id}.ogg"

    has_artwork = download_file(artwork_url, artwork_path)
    has_sprite = download_file(front_sprite_url, sprite_path)
    has_cry = download_file(cry_url, cry_path)

    return {
        "id": poke_id,
        "name": name,
        "role": role,
        "types": types,
        "stats": {
            "hp": stats_map.get("hp", 50),
            "attack": stats_map.get("attack", 50),
            "defense": stats_map.get("defense", 50),
            "spAttack": stats_map.get("special-attack", 50),
            "spDefense": stats_map.get("special-defense", 50),
            "speed": stats_map.get("speed", 50),
        },
        "height": data.get("height", 10),
        "weight": data.get("weight", 100),
        "assets": {
            "artwork": f"assets/pokemon/artwork/{poke_id}.png" if has_artwork else None,
            "sprite": f"assets/pokemon/sprites/{poke_id}.png" if has_sprite else None,
            "cry": f"assets/pokemon/cries/{poke_id}.ogg" if has_cry else None,
        },
    }


def main() -> int:
    for d in (ARTWORK_DIR, SPRITES_DIR, CRIES_DIR, DATA_DIR):
        d.mkdir(parents=True, exist_ok=True)

    jobs = []
    for role, ids in ROSTER.items():
        for pid in ids:
            jobs.append((pid, role))

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
        future_map = {
            executor.submit(process_pokemon, pid, role): (pid, role)
            for pid, role in jobs
        }
        for fut in concurrent.futures.as_completed(future_map):
            pid, role = future_map[fut]
            try:
                res = fut.result()
                results.append(res)
                print(
                    f"Fetched #{res['id']:03d} {res['name']} ({'/'.join(res['types'])}) "
                    f"[art={'OK' if res['assets']['artwork'] else 'NO'}, "
                    f"sprite={'OK' if res['assets']['sprite'] else 'NO'}, "
                    f"cry={'OK' if res['assets']['cry'] else 'NO'}]"
                )
            except Exception as exc:
                print(f"ERROR fetching #{pid} ({role}): {exc}", file=sys.stderr)
                return 1

    # Preserve exact roster ordering
    order = {pid: idx for idx, (pid, _) in enumerate(jobs)}
    results.sort(key=lambda item: order[item["id"]])

    payload = {
        "source": "PokéAPI (https://pokeapi.co/api/v2/pokemon/)",
        "count": len(results),
        "pokemon": results,
    }
    out_file = DATA_DIR / "pokemon_data.json"
    out_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"\nSaved {len(results)} real Pokémon to {out_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
