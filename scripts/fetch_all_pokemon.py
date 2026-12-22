#!/usr/bin/env python3
"""Fetch ALL real National Pokédex Pokémon (1..1025) plus Mega Evolutions, Primal, Regional & Iconic Forms from official PokéAPI GitHub CSV data."""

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
HEADERS = {"User-Agent": "PokeStrike-Elemental-Arena/3.0"}

STARTER_IDS = {1, 4, 7, 25, 92}
BOSS_IDS = {130, 149, 150, 248, 384, 487, 493}

STAT_ID_MAP = {
    1: "hp",
    2: "attack",
    3: "defense",
    4: "spAttack",
    5: "spDefense",
    6: "speed",
}

# Suffixes / tokens for real alternate forms worth adding beyond 1..1025
ALLOWED_FORM_SUFFIXES = (
    "-mega",
    "-mega-x",
    "-mega-y",
    "-primal",
    "-gmax",
    "-alola",
    "-galar",
    "-hisui",
    "-paldea",
    "-origin",
    "-crowned",
    "-ultra",
    "-therian",
    "-black",
    "-white",
    "-ash",
    "-unbound",
    "-complete",
    "-sky",
    "-dusk",
    "-dawn",
    "-bloodmoon",
    "-rapid-strike",
    "-ice",
    "-shadow",
    "-attack",
    "-defense",
    "-speed",
)

EXCLUDED_TOKENS = (
    "-totem",
    "-cap",
    "-cosplay",
    "-rock-star",
    "-belle",
    "-pop-star",
    "-phd",
    "-libre",
    "-starter",
    "-busted",
    "-hangry",
    "-gulping",
    "-gorging",
    "-noice",
    "-eternamax",
    "-plumage",
    "-breed",
    "-mode",
    "-build",
    "-mask",
)


def fetch_csv(filename: str) -> list[dict]:
    url = f"{CSV_BASE}/{filename}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        text = resp.read().decode("utf-8")
    return list(csv.DictReader(io.StringIO(text)))


def is_mega_identifier(ident: str) -> bool:
    return (
        ident.endswith("-mega")
        or ident.endswith("-mega-x")
        or ident.endswith("-mega-y")
        or ident.endswith("-primal")
    )


def should_include_form(pid: int, ident: str, is_default: str) -> bool:
    if pid <= 1025:
        return is_default != "0"
    if any(tok in ident for tok in EXCLUDED_TOKENS):
        return False
    # Exclude non-mega Pikachu/Eevee/etc. cosmetic forms
    if ident.startswith("pikachu-") and not ident.endswith("-gmax"):
        return False
    if ident.startswith("koraidon-") or ident.startswith("miraidon-"):
        return False
    return any(ident.endswith(suf) for suf in ALLOWED_FORM_SUFFIXES)


def format_name(raw: str) -> str:
    if raw.endswith("-mega-x"):
        base = raw[:-7]
        return f"Mega {' '.join(p.capitalize() for p in base.split('-'))} X"
    if raw.endswith("-mega-y"):
        base = raw[:-7]
        return f"Mega {' '.join(p.capitalize() for p in base.split('-'))} Y"
    if raw.endswith("-mega"):
        base = raw[:-5]
        return f"Mega {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-primal"):
        base = raw[:-7]
        return f"Primal {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-gmax"):
        base = raw[:-5]
        return f"Gigantamax {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-alola"):
        base = raw[:-6]
        return f"Alolan {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-galar"):
        base = raw[:-6]
        return f"Galarian {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-hisui"):
        base = raw[:-6]
        return f"Hisuian {' '.join(p.capitalize() for p in base.split('-'))}"
    if raw.endswith("-paldea"):
        base = raw[:-7]
        return f"Paldean {' '.join(p.capitalize() for p in base.split('-'))}"
    return " ".join(part.capitalize() for part in raw.replace("-", " ").split())


def compute_rarity(ident: str, bst: int, is_legendary: bool, is_mythical: bool) -> str:
    if is_mega_identifier(ident):
        return "mega"
    if is_mythical:
        return "mythical"
    if is_legendary:
        return "legendary"
    if ident.endswith("-gmax") or bst >= 540:
        return "epic"
    if bst >= 470:
        return "rare"
    if bst >= 380:
        return "uncommon"
    return "common"


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    try:
        types_rows = fetch_csv("types.csv")
        species_rows = fetch_csv("pokemon_species.csv")
        pokemon_rows = fetch_csv("pokemon.csv")
        ptypes_rows = fetch_csv("pokemon_types.csv")
        pstats_rows = fetch_csv("pokemon_stats.csv")
    except Exception as exc:
        print(f"ERROR fetching PokéAPI CSVs: {exc}", file=sys.stderr)
        return 1

    type_names = {int(r["id"]): r["identifier"] for r in types_rows}
    species_flags: dict[int, tuple[bool, bool]] = {}
    evolves_from_map: dict[int, int] = {}
    evolves_to_map: dict[int, list[int]] = {}
    for r in species_rows:
        sid = int(r["id"])
        species_flags[sid] = (r.get("is_legendary") == "1", r.get("is_mythical") == "1")
        parent_raw = (r.get("evolves_from_species_id") or "").strip()
        if parent_raw.isdigit():
            parent_id = int(parent_raw)
            evolves_from_map[sid] = parent_id
            evolves_to_map.setdefault(parent_id, []).append(sid)

    for k in evolves_to_map:
        evolves_to_map[k].sort()

    def get_stage_and_max_level(pid: int, sid: int, is_mega: bool) -> tuple[int, int]:
        if is_mega or pid > 1025:
            return (3 if is_mega else 1, 100)
        parent = evolves_from_map.get(sid)
        grandparent = evolves_from_map.get(parent) if parent else None
        stage = 3 if grandparent else (2 if parent else 1)
        children = evolves_to_map.get(sid, [])
        if not children:
            return (stage, 100)
        has_grandchildren = any(bool(evolves_to_map.get(c)) for c in children)
        if has_grandchildren:
            return (stage, 20)   # Stage 1 of 3-stage line (e.g. Charmander -> LV 20)
        if parent:
            return (stage, 50)   # Stage 2 of 3-stage line (e.g. Charmeleon -> LV 50)
        return (stage, 40)       # Stage 1 of 2-stage line (e.g. Riolu/Eevee -> LV 40)

    included_rows = []
    included_ids = set()
    for r in pokemon_rows:
        pid = int(r["id"])
        ident = r["identifier"]
        if should_include_form(pid, ident, r.get("is_default", "1")):
            included_rows.append(r)
            included_ids.add(pid)

    types_by_poke: dict[int, list[tuple[int, str]]] = {}
    for r in ptypes_rows:
        pid = int(r["pokemon_id"])
        if pid not in included_ids:
            continue
        slot = int(r["slot"])
        tname = type_names.get(int(r["type_id"]), "normal")
        types_by_poke.setdefault(pid, []).append((slot, tname))

    stats_by_poke: dict[int, dict[str, int]] = {}
    for r in pstats_rows:
        pid = int(r["pokemon_id"])
        if pid not in included_ids:
            continue
        key = STAT_ID_MAP.get(int(r["stat_id"]))
        if key:
            stats_by_poke.setdefault(pid, {})[key] = int(r["base_stat"])

    pokemon_list = []
    mega_count = 0
    form_count = 0

    for r in included_rows:
        pid = int(r["id"])
        sid = int(r["species_id"])
        ident = r["identifier"]
        name = format_name(ident)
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
        is_leg, is_myth = species_flags.get(sid, (False, False))
        is_mega = is_mega_identifier(ident)
        rarity = compute_rarity(ident, bst, is_leg, is_myth)

        if is_mega:
            mega_count += 1
        if pid > 1025:
            form_count += 1

        local_art = ARTWORK_DIR / f"{pid}.png"
        local_spr = SPRITES_DIR / f"{pid}.png"
        local_cry = CRIES_DIR / f"{pid}.ogg"

        art_url = (
            f"assets/pokemon/artwork/{pid}.png"
            if local_art.exists()
            else f"https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/{pid}.png"
        )
        spr_url = (
            f"assets/pokemon/sprites/{pid}.png"
            if local_spr.exists()
            else f"https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/{pid}.png"
        )
        cry_url = (
            f"assets/pokemon/cries/{pid}.ogg"
            if local_cry.exists()
            else f"https://cdn.jsdelivr.net/gh/PokeAPI/cries@main/cries/pokemon/latest/{pid}.ogg"
        )

        stage, max_lv = get_stage_and_max_level(pid, sid, is_mega)
        role = "heroes" if pid in STARTER_IDS else ("bosses" if pid in BOSS_IDS else ("mega" if is_mega else "wild"))
        entry = {
            "id": pid,
            "speciesId": sid,
            "name": name,
            "role": role,
            "rarity": rarity,
            "stage": stage,
            "maxLevel": max_lv,
            "types": tlist,
            "stats": stats,
            "bst": bst,
            "assets": {
                "artwork": art_url,
                "sprite": spr_url,
                "cry": cry_url,
            },
        }
        if pid <= 1025 and sid in evolves_from_map:
            entry["evolvesFrom"] = evolves_from_map[sid]
        if pid <= 1025 and sid in evolves_to_map:
            entry["evolvesTo"] = evolves_to_map[sid]
        if is_mega:
            entry["isMega"] = True
        pokemon_list.append(entry)

    pokemon_list.sort(key=lambda item: item["id"])
    rarity_counts: dict[str, int] = {}
    for item in pokemon_list:
        rarity_counts[item["rarity"]] = rarity_counts.get(item["rarity"], 0) + 1

    out = {
        "source": "PokéAPI National Pokédex + Mega Evolutions & Forms (https://pokeapi.co/)",
        "count": len(pokemon_list),
        "megaCount": mega_count,
        "formCount": form_count,
        "rarityCounts": rarity_counts,
        "pokemon": pokemon_list,
    }
    out_file = DATA_DIR / "pokemon_data.json"
    out_file.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    size_kb = out_file.stat().st_size / 1024
    print(
        f"Fetched {len(pokemon_list)} real Pokémon ({mega_count} Mega/Primal, {form_count} total extra forms) "
        f"into {out_file} ({size_kb:.1f} KB)"
    )
    print(f"Rarity breakdown: {rarity_counts}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
