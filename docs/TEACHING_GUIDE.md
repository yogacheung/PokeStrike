# 🎄 Teaching Guide: How to Build *PokéStrike: Christmas Special* With AI Prompts

This step-by-step guide shows students, hobbyists, and builders how to create the complete **Christmas-Style Pokémon Arena Shooting Game** (all 1,025 real Pokémon, 19 levels, 7 Legendary Bosses, Special Skills, Party Summon & Ally Assist, iPhone/iPad touch controls, persistent PokePoints save, and a personalized `?to=<Name>` Christmas Gift Box ending) from scratch using clear, structured prompts.

---

## Prerequisites
- **Tools**: An AI coding agent (such as Antigravity) in an empty project folder, **Python 3**, **Node.js** (optional, for syntax checks), and a modern browser (Chrome / Safari).
- **Optional Skills**: `game-design-studio`, `web-game-workflow`, `arena-shooter-craft`, and `playwright-local-verify`.

---

## Step-by-Step Build Prompts (8 Lessons)

Follow these prompts in order, verifying each milestone in your browser before moving to the next lesson.

### Lesson 1 — Concept & Fetching All 1,025 Real Pokémon
> **Goal**: Pull real Pokémon stats, types, artwork, and cries from PokéAPI instead of fake placeholder data.

**Prompt to copy:**
```text
Create a top-down 2D HTML5 Canvas Pokémon shooting game project with zero build tools (vanilla HTML, CSS, ES6 JS).
1. Write a Python script `scripts/fetch_all_pokemon.py` that fetches all 1,025 National Pokédex Pokémon (id, name, types, base stats HP/Atk/Def/SpA/SpD/Spe) from PokéAPI's official CSV dataset on GitHub, and saves them to `data/pokemon_data.json`.
2. Download the official artwork PNGs and `.ogg` cries locally for the 5 starter Pokémon (Pikachu #25, Charizard #6, Blastoise #9, Venusaur #3, Gengar #94) and core Kanto enemies/bosses so starters load instantaneously offline, while linking official PokéAPI sprite/cry URLs for the remaining Pokémon.
3. Build `js/types.js` with the full 18-type Pokémon effectiveness chart (2x Super Effective, 0.5x Resisted, 0.35x immunity clamp) and a `getHeroKit(pokemon)` helper that gives custom kits to the 5 starters and dynamically generates balanced elemental kits for all 1,025 Pokémon.
```

---

### Lesson 2 — Core 60 FPS Arena Engine, 19 Levels & Bosses
> **Goal**: Build the playable loop with smooth movement, Auto-Fire default ON, enemy AI, and 19 escalating waves.

**Prompt to copy:**
```text
Build the 60 FPS Canvas shooting engine (`js/engine.js`) and procedural Web Audio SFX + real Pokémon cry player (`js/audio.js`):
- Controls: WASD/Arrows to move, Mouse to aim & shoot, Auto-Fire ON by default (toggleable with F), Space/Shift to Dash with invulnerability frames and motion afterimages, P/Esc to Pause.
- Clear held keys and pointer state on `window.blur`, tab switch, and modal open; call `blur()` on HUD button clicks so Space never re-clicks UI buttons.
- Implement 19 campaign levels (+ Endless Mode Wave 20+) with 4 enemy AI types (rusher, ranged shooter, telegraphed charger, teleporter), pairwise enemy separation so swarms don't stack, and 7 milestone Bosses: Gyarados (W3), Dragonite (W6), Mewtwo (W9), Tyranitar (W12), Rayquaza (W15), Giratina (W18), and Arceus (W19 Final Boss).
- Between waves, show a 3-card Poké-Item upgrade draft (Choice Specs, Quick Claw, Scope Lens, Choice Scarf, Leftovers, Assault Vest, Power Herb, Razor Fang).
- Boss defeats should drop Pokéballs (HP Berry, MP/Skill Elixir, Rare Candy, and Summon Ball) with chance.
```

---

### Lesson 3 — Signature Special Skills & Artisan Canvas VFX
> **Goal**: Make every Pokémon feel unique with a Special Skill charge/recharge loop and polished visual effects.

**Prompt to copy:**
```text
Give each playable Pokémon archetype a distinct Special Skill that accumulates from 0% to 100% through normal combat hits/kills, casts on Q or Right-Click (or clicking a bottom-right [Q] Skill Keycap Dock), resets to 0% without self-refilling from its own damage, and recharges through combat:
1. Thunderbolt Storm (8 forked sky-to-ground lightning bolts + Paralysis slow + crackling sparks on enemies).
2. Blast Burn Inferno (3 staggered expanding fireball rings + 5 swirling magma floor zones).
3. Hydro Vortex Beam (translucent Water Shell bubble shield + 360° rotating twin water beams erasing enemy bullets).
4. Solar Beam Bloom (3-layer pulsing emerald-gold laser tracking the cursor + +35 HP heal).
5. Nightmare Black Hole (dark event-horizon gravity vortex with rotating accretion arms that pulls enemies inward and detonates).
Polish the 100% Ready Aura behind the player using a soft breathing radial glow, two counter-rotating tapered crescent arcs with white spark tips, and three orbiting energy motes (do not use crude dashed circles). Add activation shockwaves, screen-edge flashes, and custom per-skill Web Audio SFX.
```

---

### Lesson 4 — Summon Balls, Party Switching (`R`), Level 10 Second Skill (`E`) & Ally Assist (`T`)
> **Goal**: Add tag-team Pokémon party mechanics and late-game power spikes after Level 10.

**Prompt to copy:**
```text
Add party tag-team and Level 10+ progression mechanics:
1. Defeated enemies randomly drop Summon Pokéballs containing a random unselected Pokémon from the player's unlocked roster. Capturing it adds that Pokémon to the player's party dock.
2. Press `R` (or click a party slot) to switch between captured Pokémon, preserving each Pokémon's individual HP and Skill charge. When a Pokémon's HP hits 0, it faints and leaves the active party (automatically tagging in the next living Pokémon); its Summon Ball becomes eligible to drop again on future enemy kills. Game Over only triggers when all party Pokémon faint.
3. After clearing Level 10, open a "Learn Your Second Skill [E]" modal with 3 choices from 6 unique secondary skills (Aegis Barrier, Draco Meteor Rain, Blizzard Freeze, Hurricane Cyclone, Hyper Overdrive, Recover & Haste), displayed in a dedicated [E] HUD dock.
4. Starting at Level 10+, press `T` (or tap the 🤝 ALLY button) to summon a benched captured Pokémon onto the arena for 12s to fight alongside you (18s cooldown). While the ally is active, catching HP, MP/Skill, or Rare Candy pickups extends the ally's duration by +3.5s (up to 24s max).
```

---

### Lesson 5 — PokePoints Unlock Shop & Persistent Save
> **Goal**: Let players earn points, unlock all 1,025 Pokémon, and keep their progress after closing the website.

**Prompt to copy:**
```text
Add a persistent PokePoints economy and 1,025-Pokémon unlock shop on the Starter Select screen:
- Every point scored in combat banks into a persistent PokePoints balance saved in BOTH `localStorage` and `IndexedDB`, and flushed on `pagehide`, `beforeunload`, and `visibilitychange` so points are never lost when closing the browser.
- Add a Pokédex toolbar with: ⭐ PokePoints balance + "✓ Saved" badge, filter tabs (Unlocked / All 1,025 / Locked), instant search by name/#ID/type, "🎲 Random Unlock (500 PTS)", per-card UNLOCK buttons scaled by Base Stat Total (300 / 600 / 1,200 PTS), and a "💾 Backup" export/import save-code button.
```

---

### Lesson 6 — Touch-Screen Controls for iPhone & iPad
> **Goal**: Make the web game feel native on touch-only mobile devices.

**Prompt to copy:**
```text
Add touch-screen-only support for iPhone and iPad Safari:
- Auto-detect coarse-pointer / touch devices and enable Touch Mode: touch and drag anywhere on the canvas to spawn a translucent floating virtual joystick for 360° movement, with smart auto-aim and auto-fire targeting the closest enemy (plus optional 2nd-finger manual aim).
- Add a circular bottom-right Touch DASH button stacked cleanly above the Special Skill buttons, and make the bottom-left SWITCH and ALLY buttons zero-latency tappable (`touchstart`).
- Lock Safari gestures (`touch-action: none`, `overscroll-behavior: none`, `viewport-fit=cover`, `user-scalable=no`) and apply `env(safe-area-inset-*)` padding so Dynamic Island and Home Indicator never clip the HUD.
```

---

### Lesson 7 — Christmas Special Theme & Personalized Gift Box Ending
> **Goal**: Transform the game into a festive holiday gift with a dynamic `?to=<Name>` ending animation.

**Prompt to copy:**
```text
Create a Christmas Special version and visual style:
- Restyle the arena into a midnight evergreen winter stadium with gently falling snowflakes, a glowing evergreen-and-gold Pokéball wreath with 12 twinkling ornaments, festive crimson-gold UI headers, and vector Santa Hats worn by the active Pokémon and summoned allies.
- Read the receiver's name from the URL parameter `?to=<Name>` (also accepting `?name=` or `?receiver=`, defaulting to "Friend"), and show a "🎁 Christmas Gift for <Name>" badge on the title screen when provided.
- After defeating the Final Boss (Wave 19 Arceus), show an animated wrapped crimson-and-gold Christmas Gift Box that wiggles, pops its lid open with a confetti burst and a Web Audio Jingle Bells melody, and reveals a greeting card with:
  "🎄 MERRY CHRISTMAS 🎄"
  "To: <receiver name>"
  "From: Jethro Cheung"
```

---

### Lesson 8 — Single-File Shareable HTML, Automated QA & Publishing
> **Goal**: Package the entire game into one double-click-playable HTML file and verify zero errors.

**Prompt to copy:**
```text
1. Write `scripts/build_shareable.py` to bundle `index.html`, `css/style.css`, all JS modules (stripping ES imports/exports into one classic inline script), `data/pokemon_data.json`, and the 20 local Pokémon artworks (resized to 256px PNG data URIs) + `.ogg` cries into a single zero-server file `dist/PokeStrike-Christmas-Special.html` that works directly over `file://`.
2. Verify the standalone file in headless Chrome via Playwright across desktop (1440x900) and iPhone (390x844, touch enabled), testing: 0 console/page errors, Auto-Fire default ON, PokePoints save across browser close/reopen, Summon Ball capture & R-switch, Level 10 Second Skill [E] & Ally Summon [T] + pickup duration extension, and defeating Wave 19 Arceus with `?to=Sarah` to confirm the Gift Box opens showing "To: Sarah" and "From: Jethro Cheung".
3. Push to GitHub and enable GitHub Pages so friends can play directly via `https://<username>.github.io/<repo>/?to=<FriendName>`.
```

---

## Bonus: All-in-One Master Prompt (Single Shot)

If you want to hand an AI coding agent one complete specification from the start, copy and customize this master prompt:

```text
Build a complete, zero-build HTML5 Canvas 2D top-down Christmas Pokémon shooting game ("PokéStrike: Christmas Special") with these exact features:
1. Real PokéAPI Data: Write a Python script to fetch all 1,025 National Pokédex Pokémon (stats, 18 types, official artwork, cries) from PokéAPI CSVs into `data/pokemon_data.json`, caching the 5 starters (Pikachu #25, Charizard #6, Blastoise #9, Venusaur #3, Gengar #94) locally.
2. Core Combat & 19 Levels: 60 FPS Canvas shooter with WASD/Mouse, Auto-Fire ON by default (`F`), Dash i-frames (`Space`), 18-type effectiveness popups, pairwise enemy separation, between-wave 3-card upgrades, and 7 Bosses (Gyarados W3, Dragonite W6, Mewtwo W9, Tyranitar W12, Rayquaza W15, Giratina W18, Arceus W19 + Endless).
3. Special Skills & Artisan VFX: Distinct per-type Special Skills (`Q`/RMB) that accumulate to 100%, reset to 0% on cast without self-refill, and recharge. Draw a layered breathing Ready Aura with counter-rotating tapered energy arcs and orbiting motes (no dashed circles), plus Web Audio procedural SFX.
4. Party, Summon Balls & Level 10+ Powers: Killed enemies (and bosses with chance) drop Summon Balls for unselected/fainted unlocked Pokémon; press `R` to switch party members; fainted Pokémon leave the party (and can drop again later); Game Over triggers only when all party Pokémon faint. Clearing Level 10 unlocks a Second Skill (`E`, 6 choices) and temporary Ally Summon (`T`, 12s duration, extended +3.5s when catching HP/MP/Candy pickups).
5. Persistent PokePoints Shop: Save PokePoints and unlocked Pokémon across browser restarts using `localStorage` + `IndexedDB` + `pagehide` flush + Save Code backup. Include search, filter tabs, and unlock buttons for all 1,025 Pokémon.
6. Mobile Touch Support: Auto-enable floating virtual joystick, smart auto-aim, safe-area thumb buttons (DASH, SKILL, SWITCH, ALLY), and Safari touch-lock on iPhone/iPad.
7. Christmas Special & Gift Box Ending: Midnight winter arena with falling snow, twinkling Pokéball wreath, Santa Hats on playable & ally Pokémon, and a Jingle Bells chime. Read `?to=<Name>` from the URL; after defeating Wave 19 Arceus, animate a Christmas Gift Box popping open with confetti to display "To: <Name>" and "From: Jethro Cheung".
8. Shareable Bundle & QA: Add `scripts/build_shareable.py` to output a single zero-server `dist/PokeStrike-Christmas-Special.html` playable directly over `file://`, and verify all features with Playwright in headless Chrome with 0 console/page errors.
```
