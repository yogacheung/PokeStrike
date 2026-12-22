# 🎄 PokéStrike: Christmas Special

A 60 FPS top-down elemental Pokémon action-shooter built for **Web (Desktop + iPhone/iPad Touch Portrait & Landscape)** and **Native iOS (SwiftUI + SpriteKit)** using all **1,025 National Pokédex** Pokémon stats, official artwork, and cries from PokéAPI.

*Built by **Jethro Cheung***

## Features
- **All 1,025 Real Pokémon** with multi-page Pokédex browsing (`5 / 10 / 20` per page), search, filters (`Unlocked / All / Locked`), and long-term **PokePoints** unlock progression persisted via `localStorage` + `IndexedDB` + exportable Save Code.
- **Diverse Shooting Styles & 8 Signature Special Skills** across all 18 Pokémon types:
  - **Shooting Patterns**: `boomerang` (double-hit returning blades), `wave_sine` (twin weaving helix), `explosive` (AoE splash shells), `frost_chill` (slowing ice shards), plus chain-lightning, homing, and spread volleys.
  - **8 Special Skills (`Q` / Right-Click)**: ⚡ *Thunderbolt Storm*, 🔥 *Blast Burn Inferno*, 💧 *Hydro Vortex Beam*, 🌿 *Solar Beam Bloom*, 👻 *Nightmare Black Hole*, ❄️ *Glacial Frost Nova*, ✨ *Starlight Barrage*, and 🐉 *Draco Tempest*.
- **19 Waves + Endless Mode & 7 Hardened 2-Phase Bosses**:
  - **Gyarados** (W3), **Dragonite** (W6), **Mewtwo** (W9), **Tyranitar** (W12), **Rayquaza** (W15), **Giratina** (W18), and **Arceus** (W19) — featuring wave-scaled armor, per-second DPS soft-cap, Phase 2 Enrage Aegis shield + escort minions, and telegraphed ground hazard strikes.
- **Level 10 Milestones**:
  - Learn a permanent **Second Skill (`E`)** from 6 choices.
  - Summon a captured teammate as a **Temporary Ally (`T`)** — extended when collecting HP, MP, or Candy drops.
- **Boss-Only Summon Pokéball Drops & Party Switching (`R`)**:
  - Defeated bosses randomly drop Summon Pokéballs from your **unlocked Pokémon pool**. Capture them to swap mid-battle; fainted Pokémon re-enter the drop pool.
- **Capped Upgrades & Expiring Temporary Buffs**:
  - Every permanent Poké-Item upgrade tracks level caps (`LV X/Y`) and hides once maxed; temporary buffs like **Star Candy Overdrive** hide while active and automatically re-appear after expiring.
- **Christmas Special Atmosphere & Personalized Gift Ending**:
  - Winter arena with Aurora Borealis, 4 decorated Christmas trees, fairy lights, wreath, falling snow, Santa hats, **destructible Ice Pillar cover**, **shootable Mystery Christmas Gift Crates**, and **Elemental Wave Weather** (*Aurora Surge*, *Blizzard Gust*, *Sandstorm*, *Distortion Realm*).
  - Synthesized **Christmas Background Music** (*Jingle Bells* + *We Wish You a Merry Christmas* medley) that automatically shifts into a dramatic minor-key **Carol of the Bells** theme during Boss battles!
  - **Startup Trainer Name Prompt** (skipped when `?to=Name` / `?from=Sender` is in the URL), **🎁 Send Gift Link Builder**, **📸 Downloadable Victory Postcard PNG**, and all **3 Christmas Ending Tiers**.
- **End-Game Modes, Build Crafting & Collection**:
  - **5 Modes**: *Normal*, *Hard*, *Expert*, *Master*, and **👑 Boss Rush** (all 7 bosses back-to-back with speedrun timer).
  - **🎒 Held Items Shop** (equip up to 2: *Focus Sash*, *Lucky Egg*, *Shell Bell*, *Amulet Coin*, *Muscle Band*), **Party Type Synergies**, **✨ Shiny Pokémon Prestige Skins**, **12 Trainer Achievement Badges**, **Stage Evolutions up to LV 100 Mega**, and **🏆 Top 10 Hall of Fame**.
- **iPhone PWA Full-Screen & Mobile Game Feel**:
  - Supports iPhone **"Add to Home Screen"** fullscreen PWA mode, responsive mobile arena zoom-out (`worldScale`), **Auto-Aim Lock Reticle**, **Off-Screen Boss/Pokéball Edge Arrows**, and **Low-HP Heartbeat Vignette**.
- **Offline & Hosted Server Reliability**:
  - Core starters, early enemies, and all 7 bosses are embedded as base64 data URIs in the standalone HTML; all remaining 1,001 species use the global `cdn.jsdelivr.net` edge CDN with automatic 5-step multi-CDN fallback.
- **Desktop & Phone/Tablet Touch Controls**:
  - **Desktop**: `WASD`/Arrows move · `Mouse` aim & shoot · `F` Auto-Fire (default ON) · `Space`/`Shift` Dash · `Q`/`Right-Click` Skill 1 · `E` Skill 2 (Lv 10+) · `T` Summon Ally (Lv 10+) · `R` Switch Pokémon · `P`/`Esc` Pause.
  - **iPhone / iPad Touch**: Floating translucent virtual joystick, smart auto-aim & auto-fire, responsive portrait & landscape HUDs with rotation entity clamping, and zero-overlap touch buttons.
- **Native iOS App**: `ios/PokeStrikeiOS/PokeStrikeiOS.xcodeproj` (SwiftUI + SpriteKit, iOS 17.0+, custom 1024×1024 Christmas App Icon, CoreHaptics & `AVAudioEngine`).

## Quick Start

### Play Directly (Single-File Shareable HTML)
Open `dist/PokeStrike-Christmas-Special.html` in any browser (or host it directly on any static web server):
```text
dist/PokeStrike-Christmas-Special.html?to=YourFriendName
```

### Local Web Dev Server
```bash
python3 -m http.server 8000
# Open http://127.0.0.1:8000/?to=Alex
```

### Rebuild Shareable Single-File HTML
```bash
python3 scripts/build_shareable.py
```

### Native iOS (Xcode)
```bash
open ios/PokeStrikeiOS/PokeStrikeiOS.xcodeproj
```

### Build It Yourself (Teaching Guide & Prompts)
- Interactive HTML Guide: [docs/teaching_guide.html](docs/teaching_guide.html)
- Markdown Guide: [docs/TEACHING_GUIDE.md](docs/TEACHING_GUIDE.md)
- Game Design Bible: [docs/game_bible.html](docs/game_bible.html)
