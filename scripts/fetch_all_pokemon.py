#!/usr/bin/env python3
"""Fetch ALL real National Pokédex Pokémon (1..1025) from official PokéAPI GitHub CSV data."""

import csv
import io
import json
import sys
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
ARTWORK_DIR = BASE_DIR / "assets" / "pokemon" / "artwork"
SPRITES_DIR = BASE_DIR / "assets" / "pokemon" / "sprites"
CRIES_DIR = BASE_DIR / "assets" / "pokemon" / "cries"

CSV_BASE = "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv"
HEADERS = {"User-Agent": "PokeStrike-Elemental-Arena/2.0"}

STARTER_IDS = {25, 6, 9, 3, 94}
BOSS_IDS = {130, 149, 150, 248, 384, 487, 493}

STAT_ID_MAP = {
    1: "hp",
    2: "attack",
    3: "defense",
    4: "spAttack",
    5: "spDefense",
    6: "speed",
}


def fetch_csv(filename: str) -> list[dict]:
    url = f"{CSV_BASE}/{filename}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        text = resp.read().decode("utf-8")
    return list(csv.DictReader(io.StringIO(text)))


def format_name(raw: str) -> str:
    return " ".join(part.capitalize() for part in raw.replace("-", " ").split())


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    try:
        types_rows = fetch_csv("types.csv")
        pokemon_rows = fetch_csv("pokemon.csv")
        ptypes_rows = fetch_csv("pokemon_types.csv")
        pstats_rows = fetch_csv("pokemon_stats.csv")
    except Exception as exc:
        print(f"ERROR fetching PokéAPI CSVs: {exc}", file=sys.stderr)
        return 1

    type_names = {int(r["id"]): r["identifier"] for r in types_rows}

    types_by_poke: dict[int, list[tuple[int, str]]] = {}
    for r in ptypes_rows:
        pid = int(r["pokemon_id"])
        if pid > 1025:
            continue
        slot = int(r["slot"])
        tname = type_names.get(int(r["type_id"]), "normal")
        types_by_poke.setdefault(pid, []).append((slot, tname))

    stats_by_poke: dict[int, dict[str, int]] = {}
    for r in pstats_rows:
        pid = int(r["pokemon_id"])
        if pid > 1025:
            continue
        key = STAT_ID_MAP.get(int(r["stat_id"]))
        if key:
            stats_by_poke.setdefault(pid, {})[key] = int(r["base_stat"])

    pokemon_list = []
    for r in pokemon_rows:
        pid = int(r["id"])
        if pid > 1025:
            continue
        if r.get("is_default") == "0":
            continue

        name = format_name(r["identifier"])
        tlist = [t for _, t in sorted(types_by_poke.get(pid, [(1, "normal")]))]
        smap = stats_by_poke.get(pid, {})
        stats = {
            "hp": smap.get("hp", 50),
            "attack": smap.get("attack", 50),
            "defense": smap.get("defense", 50),
            "spAttack": smap.get("spAttack", 50),
            "spDefense": smap.get("spDefense", 50),
            "speed": smap.get("speed", 50),
        }
        bst = sum(stats.values())

        local_art = ARTWORK_DIR / f"{pid}.png"
        local_spr = SPRITES_DIR / f"{pid}.png"
        local_cry = CRIES_DIR / f"{pid}.ogg"

        art_url = (
            f"assets/pokemon/artwork/{pid}.png"
            if local_art.exists()
            else f"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{pid}.png"
        )
        spr_url = (
            f"assets/pokemon/sprites/{pid}.png"
            if local_spr.exists()
            else f"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{pid}.png"
        )
        cry_url = (
            f"assets/pokemon/cries/{pid}.ogg"
            if local_cry.exists()
            else f"https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/{pid}.ogg"
        )

        role = "heroes" if pid in STARTER_IDS else ("bosses" if pid in BOSS_IDS else "wild")
        pokemon_list.append({
            "id": pid,
            "name": name,
            "role": role,
            "types": tlist,
            "stats": stats,
            "bst": bst,
            "assets": {
                "artwork": art_url,
                "sprite": spr_url,
                "cry": cry_url,
            },
        })

    pokemon_list.sort(key=lambda item: item["id"])
    out = {
        "source": "PokéAPI National Pokédex (https://pokeapi.co/)",
        "count": len(pokemon_list),
        "pokemon": pokemon_list,
    }
    out_file = DATA_DIR / "pokemon_data.json"
    out_file.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    size_kb = out_file.stat().st_size / 1024
    print(f"Fetched ALL {len(pokemon_list)} real Pokémon into {out_file} ({size_kb:.1f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
