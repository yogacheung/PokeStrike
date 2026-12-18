# PokéStrike: Elemental Arena

A 60 FPS top-down elemental Pokémon action-shooter built for **Web (Desktop + iPhone/iPad Touch)** and **Native iOS (SwiftUI + SpriteKit)** using real Pokémon stats, official artwork, sprites, and cries from PokéAPI.

## Features
- **20 Real Kanto Pokémon** from PokéAPI:
  - **5 Playable Heroes** with unique primary weapons & signature **Special Skills** (accumulate → cast → recharge):
    - **Pikachu (#25)** — ⚡ *Thunderbolt Storm* (8 forked sky lightning strikes + Paralysis)
    - **Charizard (#6)** — 🔥 *Blast Burn Inferno* (3 expanding fireball rings + burning lava zones)
    - **Blastoise (#9)** — 💧 *Hydro Vortex Beam* (360° rotating twin beams + Water Shell shield)
    - **Venusaur (#3)** — 🌿 *Solar Beam Bloom* (aimed piercing laser + `+35 HP` Synthesis heal)
    - **Gengar (#94)** — 👻 *Nightmare Black Hole* (gravity vortex pull + Shadow detonation)
  - **12 Wild Enemy Pokémon** across 4 AI archetypes + **3 Multi-Phase Bosses** (**Gyarados** Wave 3, **Dragonite** Wave 6, **Mewtwo** Wave 9) + Endless Mode.
- **Summon Ball Party & Tag-Team Switching**: Defeated enemies randomly drop Summon Balls containing unselected (or previously fainted) Pokémon. Capture them to expand your team and press **`R`** (or tap **SWITCH**) to swap mid-battle.
- **Desktop & Touch-Screen Controls**:
  - **Desktop**: `WASD`/Arrows move · `Mouse` aim & shoot · `F` Auto-Fire · `Space`/`Shift` Dash · `Q`/`E`/`Right-Click` Special Skill · `R` Switch Pokémon · `P`/`Esc` Pause.
  - **iPhone / iPad Touch**: Floating translucent virtual joystick (drag anywhere to move), smart auto-aim & auto-fire, bottom-right **DASH** & **SPECIAL SKILL** buttons, and bottom-left **SWITCH** party dock.
- **Standalone Shareable HTML**: `dist/PokeStrike-Elemental-Arena.html` bundles all code, artwork, and cries into a single zero-server file that plays directly over `file://`.
- **Native iOS App**: `ios/PokeStrikeiOS/PokeStrikeiOS.xcodeproj` (SwiftUI + SpriteKit, iOS 17.0+, CoreHaptics & `AVAudioEngine`).

## Quick Start

### Play Directly (No Server)
Double-click `dist/PokeStrike-Elemental-Arena.html` in any browser.

### Local Web Dev Server
```bash
python3 -m http.server 8000
# Open http://127.0.0.1:8000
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
See [docs/TEACHING_GUIDE.md](docs/TEACHING_GUIDE.md) for the complete 8-lesson step-by-step teaching guide and copy-pasteable prompts to recreate this entire Christmas-style Pokémon shooting game from scratch.
