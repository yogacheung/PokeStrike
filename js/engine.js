// PokéStrike: Elemental Arena — Core 60 FPS Canvas Shooting Engine

import {
  FALLBACK_UPGRADE,
  HERO_KITS,
  SECOND_SKILL_POOL,
  STARTER_IDS,
  UPGRADE_POOL,
  WAVE_WEATHERS,
  bindImageFallback,
  computePartySynergies,
  getDifficultyConfig,
  getHeroKit,
  getLevelStatMultipliers,
  getTypeColor,
  getTypeEffectiveness,
  isMegaPokemon,
} from './types.js';

const BOSS_RUSH_KEYS = [3, 6, 9, 12, 15, 18, 19];

const ENEMY_BEHAVIOR = {
  41:  { ai: 'rusher',     speed: 145, hp: 34,  radius: 22, score: 60,  fireRate: 0,   contactDmg: 10 }, // Zubat
  19:  { ai: 'rusher',     speed: 155, hp: 38,  radius: 22, score: 65,  fireRate: 0,   contactDmg: 11 }, // Rattata
  92:  { ai: 'teleporter', speed: 105, hp: 44,  radius: 24, score: 85,  fireRate: 2.6, contactDmg: 12 }, // Gastly
  81:  { ai: 'shooter',    speed: 95,  hp: 55,  radius: 24, score: 95,  fireRate: 2.1, contactDmg: 12 }, // Magnemite
  37:  { ai: 'shooter',    speed: 110, hp: 52,  radius: 24, score: 95,  fireRate: 2.2, contactDmg: 12 }, // Vulpix
  60:  { ai: 'shooter',    speed: 108, hp: 50,  radius: 23, score: 90,  fireRate: 2.0, contactDmg: 11 }, // Poliwag
  1:   { ai: 'shooter',    speed: 92,  hp: 62,  radius: 25, score: 100, fireRate: 2.3, contactDmg: 13 }, // Bulbasaur
  63:  { ai: 'teleporter', speed: 95,  hp: 56,  radius: 24, score: 115, fireRate: 2.2, contactDmg: 13 }, // Abra
  74:  { ai: 'charger',    speed: 105, hp: 96,  radius: 27, score: 130, fireRate: 0,   contactDmg: 17 }, // Geodude
  67:  { ai: 'rusher',     speed: 122, hp: 118, radius: 30, score: 150, fireRate: 0,   contactDmg: 18 }, // Machoke
  93:  { ai: 'teleporter', speed: 115, hp: 92,  radius: 28, score: 155, fireRate: 1.9, contactDmg: 15 }, // Haunter
  123: { ai: 'charger',    speed: 150, hp: 108, radius: 29, score: 170, fireRate: 0,   contactDmg: 18 }, // Scyther
};

const BOSS_CONFIG = {
  3:  { id: 130,   title: 'RAGING SEA SERPENT',      hp: 1450,  speed: 118, radius: 52, score: 1800,  accent: '#38bdf8' }, // Gyarados
  6:  { id: 149,   title: 'SKY STORM JUGGERNAUT',    hp: 2800,  speed: 126, radius: 54, score: 3000,  accent: '#f59e0b' }, // Dragonite
  9:  { id: 150,   title: 'PSYCHIC SINGULARITY',     hp: 4800,  speed: 132, radius: 56, score: 4800,  accent: '#ec4899' }, // Mewtwo
  12: { id: 248,   title: 'SANDSTORM TITAN',         hp: 7600,  speed: 134, radius: 56, score: 6500,  accent: '#ca8a04' }, // Tyranitar
  15: { id: 384,   title: 'SKY HIGH EMPEROR',        hp: 11500, speed: 144, radius: 58, score: 8500,  accent: '#22c55e' }, // Rayquaza
  18: { id: 487,   title: 'DISTORTION SOVEREIGN',    hp: 16000, speed: 144, radius: 58, score: 10500, accent: '#a855f7' }, // Giratina
  19: { id: 493,   title: 'ALPHA CREATOR',           hp: 20500, speed: 148, radius: 60, score: 12500, accent: '#fbbf24' }, // Arceus
  // 10 Additional High-Tier Boss Waves (Waves 21–39)
  21: { id: 376,   title: 'TITANIUM SUPERCOMPUTER',  hp: 25000, speed: 142, radius: 58, score: 14000, accent: '#94a3b8' }, // Metagross
  23: { id: 445,   title: 'MACH LAND SHARK',         hp: 30000, speed: 152, radius: 58, score: 15500, accent: '#6366f1' }, // Garchomp
  25: { id: 483,   title: 'TEMPORAL SOVEREIGN',      hp: 34000, speed: 146, radius: 60, score: 17000, accent: '#38bdf8' }, // Dialga
  27: { id: 484,   title: 'SPATIAL ARCHITECT',       hp: 38500, speed: 150, radius: 60, score: 18500, accent: '#f472b6' }, // Palkia
  29: { id: 10077, title: 'ABYSSAL LEVIATHAN',       hp: 43000, speed: 148, radius: 62, score: 20500, accent: '#0ea5e9' }, // Primal Kyogre
  31: { id: 10078, title: 'CONTINENTAL CATACLYSM',   hp: 47500, speed: 146, radius: 62, score: 22500, accent: '#f97316' }, // Primal Groudon
  33: { id: 10034, title: 'AZURE INFERNO APEX',      hp: 52000, speed: 156, radius: 60, score: 25000, accent: '#38bdf8' }, // Mega Charizard X
  35: { id: 10044, title: 'ASTRAL MIND OVERLORD',    hp: 56000, speed: 158, radius: 60, score: 27500, accent: '#ec4899' }, // Mega Mewtwo Y
  37: { id: 10079, title: 'EMERALD SKY EMPEROR',     hp: 60000, speed: 162, radius: 62, score: 30000, accent: '#22c55e' }, // Mega Rayquaza
  39: { id: 10301, title: 'OMEGA ORDER APEX',        hp: 64000, speed: 160, radius: 64, score: 35000, accent: '#fde047' }, // Mega Zygarde
};

const ULTIMATE_BOSS_ROTATION = [
  BOSS_CONFIG[29], BOSS_CONFIG[31], BOSS_CONFIG[33], BOSS_CONFIG[35], BOSS_CONFIG[37], BOSS_CONFIG[39],
];

const WAVE_SPAWNS = {
  1:  [41, 19, 92],
  2:  [41, 19, 81, 37, 60],
  3:  [60, 41, 81], // + Gyarados Boss
  4:  [37, 60, 1, 63, 74],
  5:  [81, 1, 63, 74, 67, 93],
  6:  [41, 123, 63], // + Dragonite Boss
  7:  [74, 67, 93, 123, 63],
  8:  [67, 93, 123, 81, 37, 63],
  9:  [93, 63, 123], // + Mewtwo Boss
  10: [212, 197, 229, 214, 196], // Johto Elite -> Unlocks 2nd Skill!
  11: [282, 306, 330, 359, 257], // Hoenn
  12: [212, 229, 306], // + Tyranitar Boss
  13: [448, 445, 461, 475, 405], // Sinnoh
  14: [571, 609, 612, 635, 530], // Unova
  15: [330, 445, 635], // + Rayquaza Boss
  16: [658, 681, 700, 715, 778], // Kalos/Alola
  17: [887, 823, 849, 937, 959], // Galar/Paldea
  18: [609, 778, 887], // + Giratina Boss
  19: [448, 658, 887, 937], // + Arceus Boss
  // Waves 20–39: Champion, Legendary & Mega Gauntlet
  20: [373, 376, 350, 306, 282],
  21: [373, 306, 448], // + Metagross Boss
  22: [445, 461, 474, 467, 466],
  23: [461, 448, 475], // + Garchomp Boss
  24: [635, 637, 612, 609, 571],
  25: [609, 635, 448], // + Dialga Boss
  26: [658, 681, 706, 715, 784],
  27: [658, 681, 784], // + Palkia Boss
  28: [791, 792, 778, 745, 768],
  29: [658, 706, 887], // + Primal Kyogre Boss
  30: [887, 823, 849, 861, 884],
  31: [887, 823, 937], // + Primal Groudon Boss
  32: [937, 936, 959, 998, 1000],
  33: [937, 998, 887], // + Mega Charizard X Boss
  34: [998, 1000, 987, 988, 991],
  35: [987, 998, 937], // + Mega Mewtwo Y Boss
  36: [1005, 1006, 1009, 1010, 998],
  37: [1005, 1006, 998], // + Mega Rayquaza Boss
  38: [1005, 1006, 987, 998, 887],
  39: [1005, 1006, 998, 937], // + Mega Zygarde Final Boss
};

export class PokeStrikeEngine {
  constructor(canvas, pokemonMap, sound, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.pokemonMap = pokemonMap;
    this.sound = sound;
    this.callbacks = callbacks;

    this.images = new Map();
    this.hatAnchors = new Map();
    this._preloadImages();

    this.state = 'menu'; // menu | playing | paused | upgrade | gameover | victory
    this.width = 1280;
    this.height = 720;
    this.worldScale = 1.0;
    this.safeTop = 36;
    this.safeBottom = 36;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.settings = {
      screenShake: true,
      autoFire: true,
    };

    this.keys = new Set();
    this.mouse = { x: 640, y: 360, down: false };
    this.touchMode = false;
    this.joy = {
      active: false,
      touchId: null,
      originX: 0,
      originY: 0,
      currX: 0,
      currY: 0,
      vx: 0,
      vy: 0,
      maxRadius: 52,
    };
    this.aimTouchId = null;
    this.autoAimTarget = null;

    this.player = null;
    this.party = [];
    this.activePartyIndex = 0;
    this.faintedHeroIds = new Set();
    this.runMods = null;
    this.enemies = [];
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pickups = [];
    this.lightningArcs = [];
    this.afterimages = [];
    this.skillEffects = [];
    this.shockwaves = [];
    this.skillFlash = { alpha: 0, color: '#fbbf24' };
    this.snowflakes = [];
    this._initSnow();

    this.wave = 1;
    this.maxWaves = 39;
    this.endless = false;
    this.ultimateMode = false;
    this.difficultyId = 'normal';
    this.difficulty = getDifficultyConfig('normal');
    this.score = 0;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;

    this.unlockedHeroIds = [...STARTER_IDS];
    this.getPokemonLevel = () => 1;
    this.badgeBonuses = {
      hpPct: 0, dmgPct: 0, speedPct: 0, armorPct: 0,
      skillPct: 0, bossDmgPct: 0, ptsPct: 0, expPct: 0,
    };
    this.trainerBonuses = { ptsPct: 0, expPct: 0 };
    this.participatedHeroIds = new Set();
    this.bossesDefeated = 0;
    this.secondSkill = null;
    this.secondSkillCharge = 0;

    // Level 10+ Temporary Ally Summon (summons a benched captured Pokémon to fight beside you)
    this.ally = null;
    this.allyCooldown = 0;
    this.allyMaxCooldown = 18;

    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.activeBoss = null;

    this.shakeTime = 0;
    this.shakeMag = 0;
    this.hitStop = 0;
    this.elapsed = 0;
    this.lastFrame = 0;
    this.hudSyncTimer = 0;
    this.rafId = null;

    this._bindEvents();
    this.resize();
  }

  _preloadImages() {
    // Only preload starter & core Wave 1-3 Pokémon; all other 1,025 Pokémon load lazily on demand
    for (const id of [...STARTER_IDS, 41, 19, 92, 130]) {
      this._getImage(id);
    }
  }

  _getImage(id, isShiny = false) {
    const key = isShiny ? `${id}_shiny` : id;
    let img = this.images.get(key);
    if (!img) {
      const poke = this.pokemonMap.get(id);
      if (!poke) return null;
      img = new Image();
      bindImageFallback(img, poke, isShiny);
      this.images.set(key, img);
    }
    return img;
  }

  setHeldItems(ids) {
    this.heldItems = new Set(Array.isArray(ids) ? ids : []);
  }

  setShinyIds(ids) {
    this.shinyIds = new Set(Array.isArray(ids) ? ids : []);
  }

  _recomputePartySynergies() {
    this.partySynergy = computePartySynergies(this.party || []);
  }

  setUnlockedHeroIds(ids) {
    this.unlockedHeroIds = Array.isArray(ids) && ids.length > 0 ? [...ids] : [...STARTER_IDS];
  }

  _bindEvents() {
    const handleViewportChange = () => {
      this._clearInputs();
      this.resize();
    };
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', () => {
      handleViewportChange();
      // iOS Safari finishes updating visualViewport/safe-areas ~120ms after orientationchange
      setTimeout(() => this.resize(), 120);
      setTimeout(() => this.resize(), 320);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.resize());
    }

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        if (this.state === 'playing') e.preventDefault();
      }
      this.keys.add(code);

      if (this.state === 'playing') {
        if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
          this.triggerDash();
        } else if (code === 'KeyQ') {
          this.triggerUltimate();
        } else if (code === 'KeyE') {
          if (this.secondSkill) {
            this.triggerSecondSkill();
          } else {
            this.triggerUltimate();
          }
        } else if (code === 'KeyR') {
          this.switchPokemon();
        } else if (code === 'KeyT') {
          this.triggerSummonAlly();
        } else if (code === 'KeyF') {
          this.toggleAutoFire();
        } else if (code === 'Escape' || code === 'KeyP') {
          this.setPaused(true);
        }
      } else if (this.state === 'paused' && (code === 'Escape' || code === 'KeyP')) {
        this.setPaused(false);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this._clearInputs();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this._clearInputs();
        if (this.state === 'playing') {
          this.setPaused(true);
        }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) / this.worldScale;
      this.mouse.y = (e.clientY - rect.top) / this.worldScale;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.sound.unlock();
      if (e.button === 0) {
        this.mouse.down = true;
      } else if (e.button === 2 && this.state === 'playing') {
        this.triggerUltimate();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // First-class multi-touch controls for iPhone / iPad (floating virtual joystick + smart auto-aim or 2nd-finger aim)
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.sound.unlock();
      if (!this.touchMode) {
        this.touchMode = true;
        this.callbacks.onTouchModeChange?.(true);
      }
      if (this.state !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      for (const t of Array.from(e.changedTouches)) {
        const tx = (t.clientX - rect.left) / this.worldScale;
        const ty = (t.clientY - rect.top) / this.worldScale;
        if (!this.joy.active) {
          this.joy.active = true;
          this.joy.touchId = t.identifier;
          this.joy.originX = tx;
          this.joy.originY = ty;
          this.joy.currX = tx;
          this.joy.currY = ty;
          this.joy.vx = 0;
          this.joy.vy = 0;
        } else if (this.aimTouchId === null) {
          this.aimTouchId = t.identifier;
          this.mouse.x = tx;
          this.mouse.y = ty;
        }
      }
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (this.state !== 'playing') return;
      const rect = this.canvas.getBoundingClientRect();
      for (const t of Array.from(e.changedTouches)) {
        const tx = (t.clientX - rect.left) / this.worldScale;
        const ty = (t.clientY - rect.top) / this.worldScale;
        if (this.joy.active && t.identifier === this.joy.touchId) {
          const dx = tx - this.joy.originX;
          const dy = ty - this.joy.originY;
          const dist = Math.hypot(dx, dy);
          const clamped = Math.min(dist, this.joy.maxRadius);
          if (dist > 0.01) {
            const nx = dx / dist;
            const ny = dy / dist;
            this.joy.currX = this.joy.originX + nx * clamped;
            this.joy.currY = this.joy.originY + ny * clamped;
            const mag = clamped / this.joy.maxRadius;
            this.joy.vx = nx * mag;
            this.joy.vy = ny * mag;
          } else {
            this.joy.currX = this.joy.originX;
            this.joy.currY = this.joy.originY;
            this.joy.vx = 0;
            this.joy.vy = 0;
          }
        } else if (t.identifier === this.aimTouchId) {
          this.mouse.x = tx;
          this.mouse.y = ty;
        }
      }
    }, { passive: false });

    const endTouches = (e) => {
      for (const t of Array.from(e.changedTouches)) {
        if (this.joy.active && t.identifier === this.joy.touchId) {
          this.joy.active = false;
          this.joy.touchId = null;
          this.joy.vx = 0;
          this.joy.vy = 0;
        }
        if (t.identifier === this.aimTouchId) {
          this.aimTouchId = null;
        }
      }
    };
    this.canvas.addEventListener('touchend', endTouches, { passive: true });
    this.canvas.addEventListener('touchcancel', endTouches, { passive: true });
  }

  _initSnow() {
    this.snowflakes = [];
    for (let i = 0; i < 68; i++) {
      this.snowflakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.4 + Math.random() * 2.8,
        vy: 24 + Math.random() * 44,
        vx: -10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5,
      });
    }
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const prevW = this.width;
    const prevH = this.height;
    const cssW = Math.max(320, Math.floor(rect.width));
    const cssH = Math.max(240, Math.floor(rect.height));
    const shortSide = Math.min(cssW, cssH);

    // Zoom out camera on phones (portrait & landscape) for 2x+ more playable arena space
    this.worldScale = shortSide < 560
      ? Math.max(0.56, Math.min(0.74, shortSide / 580))
      : 1.0;

    this.width = Math.max(460, Math.round(cssW / this.worldScale));
    this.height = Math.max(380, Math.round(cssH / this.worldScale));
    this.safeTop = this.worldScale < 1 ? Math.round(86 / this.worldScale) : 34;
    this.safeBottom = this.worldScale < 1 ? Math.round(62 / this.worldScale) : 34;
    this.joy.maxRadius = this.worldScale < 1 ? Math.round(52 / this.worldScale) : 56;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(cssW * this.dpr);
    this.canvas.height = Math.floor(cssH * this.dpr);
    const s = this.dpr * this.worldScale;
    this.ctx.setTransform(s, 0, 0, s, 0, 0);

    // Clamp active arena entities cleanly when rotating between portrait & landscape
    const pad = 30;
    const clampX = (x) => Math.max(pad, Math.min(this.width - pad, x));
    const clampY = (y) => Math.max(this.safeTop * 0.6, Math.min(this.height - this.safeBottom * 0.5, y));
    if (this.player) {
      this.player.x = clampX(this.player.x);
      this.player.y = clampY(this.player.y);
    }
    if (this.ally) {
      this.ally.x = clampX(this.ally.x);
      this.ally.y = clampY(this.ally.y);
    }
    if (this.enemies) {
      for (const e of this.enemies) {
        e.x = clampX(e.x);
        e.y = clampY(e.y);
      }
    }
    if (this.pickups) {
      for (const pk of this.pickups) {
        pk.x = clampX(pk.x);
        pk.y = clampY(pk.y);
      }
    }
    if (this.bossHazards) {
      for (const hz of this.bossHazards) {
        hz.x = clampX(hz.x);
        hz.y = clampY(hz.y);
      }
    }
    if (!this.snowflakes || this.snowflakes.length === 0 || Math.abs(this.width - prevW) > 80 || Math.abs(this.height - prevH) > 80) {
      this._initSnow();
    }
  }

  toggleAutoFire() {
    this.settings.autoFire = !this.settings.autoFire;
    this.callbacks.onSettingsChange?.(this.settings);
    return this.settings.autoFire;
  }

  setScreenShake(enabled) {
    this.settings.screenShake = !!enabled;
  }

  setPokemonLevelGetter(fn) {
    this.getPokemonLevel = typeof fn === 'function' ? fn : () => 1;
  }

  setBadgeBonuses(bonuses) {
    this.badgeBonuses = {
      hpPct: 0, dmgPct: 0, speedPct: 0, armorPct: 0,
      skillPct: 0, bossDmgPct: 0, ptsPct: 0, expPct: 0,
      ...(bonuses || {}),
    };
  }

  setTrainerBonuses(bonuses) {
    this.trainerBonuses = { ptsPct: 0, expPct: 0, ...(bonuses || {}) };
  }

  _getWaveEnemyLevel(wave = this.wave, isBoss = false, isSpecial = false) {
    const base = Math.max(1, Math.round((wave - 1) * 3 + 2));
    return base + (isBoss ? 6 : 0) + (isSpecial ? 3 : 0);
  }

  _getSkillChargeDamping(enemyLevel = this._getWaveEnemyLevel(this.wave)) {
    // Higher enemy levels slow down skill charging (W1 ~0.95x -> W10 ~0.55x -> W19 ~0.39x -> floor 0.34x)
    return Math.max(0.34, 1 / (1 + Math.max(1, enemyLevel) * 0.028));
  }

  _createPartyMember(heroId, initialUlt = 25) {
    const poke = this.pokemonMap.get(heroId) || this.pokemonMap.get(25);
    const kit = getHeroKit(poke);
    const level = Math.max(1, Math.min(100, Math.floor(this.getPokemonLevel(poke.id) || 1)));
    const lvMult = getLevelStatMultipliers(level);
    this._getImage(poke.id);
    const bonusHp = this.runMods ? this.runMods.bonusMaxHp : 0;
    const badgeHpMult = 1 + (this.badgeBonuses?.hpPct || 0);
    const maxHp = Math.round(kit.maxHp * lvMult.hpMult * badgeHpMult) + bonusHp;
    if (this.participatedHeroIds) this.participatedHeroIds.add(poke.id);
    return {
      id: poke.id,
      baseHeroId: poke.id,
      isTempMega: false,
      poke,
      kit,
      level,
      lvMult,
      hp: maxHp,
      maxHp,
      ult: initialUlt,
      dashTimer: 0,
    };
  }

  _getMegaEligiblePartyChoices() {
    if (!this.player || !Array.isArray(this.party)) return [];
    const choices = [];
    for (let idx = 0; idx < this.party.length; idx++) {
      const member = this.party[idx];
      if (!member || member.isTempMega || isMegaPokemon(member.poke)) continue;
      const baseId = member.baseHeroId || member.id;
      for (const p of this.pokemonMap.values()) {
        if (isMegaPokemon(p) && p.speciesId === baseId) {
          choices.push({
            partyIndex: idx,
            isActive: idx === this.activePartyIndex,
            basePoke: member.poke,
            megaId: p.id,
            megaPoke: p,
          });
        }
      }
    }
    return choices;
  }

  _pickTempMegaDropId() {
    const canDropWave = this.wave >= 10 || !!this.difficulty?.bossRush;
    if (!canDropWave || !this.player) return null;
    if (this.pickups.some((pk) => pk.kind === 'mega_evolve')) return null;

    // Drop a Mega Stone if ANY Pokémon in the player's current in-game party can Mega Evolve
    const choices = this._getMegaEligiblePartyChoices();
    if (choices.length > 0) {
      return choices[0].megaId;
    }
    return null;
  }

  confirmMegaEvolution(partyIndex, megaId) {
    this._applyTempMegaEvolution(megaId, partyIndex);
    this.state = 'playing';
    this.lastFrame = performance.now();
    this._syncHud();
  }

  _applyTempMegaEvolution(megaId, targetPartyIndex = null) {
    const megaPoke = this.pokemonMap.get(megaId);
    const idx = targetPartyIndex !== null && targetPartyIndex >= 0 && targetPartyIndex < this.party.length
      ? targetPartyIndex
      : this.activePartyIndex;
    const member = this.party[idx];
    if (!megaPoke || !member || !this.player) return false;
    this._saveActiveMemberFromPlayer();
    const kit = getHeroKit(megaPoke);
    const lvMult = member.lvMult || getLevelStatMultipliers(member.level || 1);
    const bonusHp = this.runMods ? this.runMods.bonusMaxHp : 0;
    const badgeHpMult = 1 + (this.badgeBonuses?.hpPct || 0);
    const newMaxHp = Math.round(kit.maxHp * lvMult.hpMult * badgeHpMult) + bonusHp;
    const hpRatio = member.hp / Math.max(1, member.maxHp);

    member.id = megaPoke.id;
    member.poke = megaPoke;
    member.kit = kit;
    member.isTempMega = true;
    member.maxHp = Math.max(member.maxHp, newMaxHp);
    member.hp = Math.min(member.maxHp, Math.max(Math.round(member.maxHp * hpRatio), Math.round(member.hp + member.maxHp * 0.35)));
    this._getImage(megaPoke.id);

    // Switch active Pokémon to the newly Mega Evolved teammate so player immediately pilots it!
    this.activePartyIndex = idx;
    if (this.ally && this.ally.id === megaPoke.id) this.ally = null;
    this._syncPlayerFromActiveMember(true);
    this._recomputePartySynergies();
    this.player.invuln = Math.max(this.player.invuln, 1.5);
    this.enemyProjectiles = [];

    this.sound.playCry(megaPoke.assets.cry, 0.55);
    this._addShake(10, 0.35);
    this._addShockwave(this.player.x, this.player.y, 240, '#f472b6', 0.5, 6);
    this._addShockwave(this.player.x, this.player.y, 170, '#38bdf8', 0.4, 4);
    this._burstParticles(this.player.x, this.player.y, '#fbbf24', 36, 260);
    this._addFloatingText(this.player.x, this.player.y - 46, `✨ ${megaPoke.name.toUpperCase()}!`, '#fde047', 16);
    this.callbacks.onBanner?.('✨ MEGA EVOLUTION!', `${megaPoke.name.toUpperCase()} — Mega Power Unleashed!`, '#f472b6');
    this._syncHud();
    return true;
  }

  _syncPlayerFromActiveMember(preservePos = true) {
    const member = this.party[this.activePartyIndex];
    if (!member) return;
    const x = preservePos && this.player ? this.player.x : this.width / 2;
    const y = preservePos && this.player ? this.player.y : this.height / 2;
    const facing = preservePos && this.player ? this.player.facing : 1;
    const mods = this.runMods;

    const badgeArmor = this.badgeBonuses?.armorPct || 0;
    const badgeSpeedMult = 1 + (this.badgeBonuses?.speedPct || 0);
    const badgeSkillMult = 1 + (this.badgeBonuses?.skillPct || 0);

    this.player = {
      id: member.id,
      baseHeroId: member.baseHeroId || member.id,
      isTempMega: !!member.isTempMega,
      poke: member.poke,
      kit: member.kit,
      level: member.level || 1,
      lvMult: member.lvMult || getLevelStatMultipliers(member.level || 1),
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 24,
      facing,
      hp: member.hp,
      maxHp: member.maxHp,
      armor: Math.min(0.68, mods.armor + badgeArmor),
      moveSpeed: member.kit.moveSpeed * (member.lvMult?.speedMult || 1) * badgeSpeedMult * mods.speedMult,
      fireCooldown: 0,
      fireRateMult: mods.fireRateMult,
      damageBonus: mods.damageBonus,
      extraProjectiles: mods.extraProjectiles,
      bonusPierce: mods.bonusPierce,
      projSpeedMult: mods.projSpeedMult,
      dashCooldown: member.kit.dashCooldown * mods.dashCdMult,
      dashTimer: member.dashTimer,
      dashActive: 0,
      dashDirX: 0,
      dashDirY: 0,
      invuln: 0.6,
      hitFlash: 0,
      ult: member.ult,
      ultChargeMult: mods.ultChargeMult * badgeSkillMult,
      boostTimer: preservePos && this.player ? this.player.boostTimer : 0,
      upgrades: mods.upgrades,
    };
  }

  _saveActiveMemberFromPlayer() {
    const member = this.party[this.activePartyIndex];
    if (!member || !this.player) return;
    member.hp = this.player.hp;
    member.maxHp = this.player.maxHp;
    member.ult = this.player.ult;
    member.dashTimer = this.player.dashTimer;
  }

  startRun(heroId, difficultyId = 'normal') {
    this.sound.unlock();
    this.difficulty = getDifficultyConfig(difficultyId);
    this.difficultyId = this.difficulty.id;
    this.maxWaves = this.difficulty.bossRush ? BOSS_RUSH_KEYS.length : 39;
    this.focusSashUsed = false;
    this.runDuration = 0;
    this.props = [];
    this.weather = WAVE_WEATHERS.clear;
    const hasMuscle = this.heldItems && this.heldItems.has('muscle-band');
    this.runMods = {
      armor: 0,
      speedMult: hasMuscle ? 1.08 : 1,
      dashCdMult: 1,
      fireRateMult: 1,
      damageBonus: hasMuscle ? 0.14 : 0,
      extraProjectiles: 0,
      bonusPierce: 0,
      projSpeedMult: 1,
      ultChargeMult: 1,
      bonusMaxHp: 0,
      upgrades: [],
    };

    this.participatedHeroIds = new Set();
    this.bossesDefeated = 0;
    this.runRewarded = false;
    this.party = [this._createPartyMember(heroId, 25)];
    this.activePartyIndex = 0;
    this._recomputePartySynergies();
    this.faintedHeroIds = new Set();
    this.player = null;
    this._syncPlayerFromActiveMember(false);
    const poke = this.player.poke;

    this.enemies = [];
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.pickups = [];
    this.lightningArcs = [];
    this.afterimages = [];
    this.skillEffects = [];
    this.bossHazards = [];
    this.shockwaves = [];
    this.skillFlash = { alpha: 0, color: '#fbbf24' };
    this.snowflakes = [];
    this._initSnow();

    this.wave = 1;
    this.endless = false;
    this.ultimateMode = false;
    this.score = 0;
    this.pointsEarned = 0;
    this.upgradeStacks = {};
    this.skillChargeCd = 0;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.secondSkill = null;
    this.secondSkillCharge = 0;
    this.ally = null;
    this.allyCooldown = 0;
    this.activeBoss = null;
    this.shakeTime = 0;
    this.hitStop = 0;
    this.elapsed = 0;

    this.state = 'playing';
    this.sound.playCry(poke.assets.cry, 0.45);
    this._startWave(1);
    this._syncHud();

    if (!this.rafId) {
      this.lastFrame = performance.now();
      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }
  }

  _clearInputs() {
    this.keys.clear();
    this.mouse.down = false;
    this.joy.active = false;
    this.joy.touchId = null;
    this.joy.vx = 0;
    this.joy.vy = 0;
    this.aimTouchId = null;
  }

  startUltimateMode() {
    this.endless = true;
    this.ultimateMode = true;
    if (this.player) {
      this.player.hp = this.player.maxHp;
      this.player.ult = 100;
      if (this.secondSkill) this.secondSkillCharge = 100;
    }
    this._clearInputs();
    this.state = 'playing';
    this.lastFrame = performance.now();
    this._startWave(this.wave + 1);
  }

  continueEndless() {
    this.startUltimateMode();
  }

  setPaused(paused) {
    if (paused && this.state === 'playing') {
      this._clearInputs();
      this.state = 'paused';
      this.callbacks.onPauseChange?.(true);
    } else if (!paused && this.state === 'paused') {
      this._clearInputs();
      this.state = 'playing';
      this.lastFrame = performance.now();
      this.callbacks.onPauseChange?.(false);
    }
  }

  getRunSummary() {
    if (!this.player) return null;
    return {
      score: this.score,
      pointsEarned: this.pointsEarned,
      kills: this.kills,
      bossesDefeated: this.bossesDefeated,
      participatedHeroIds: Array.from(this.participatedHeroIds),
      expHeroId: this.player.baseHeroId || this.player.poke.id,
      difficultyId: this.difficultyId,
      ultimateMode: this.ultimateMode,
      wave: this.wave,
      hero: this.player.poke,
    };
  }

  returnToMenu() {
    this._clearInputs();
    this.state = 'menu';
    this.activeBoss = null;
    this.ally = null;
    this.allyCooldown = 0;
    this.skillEffects = [];
    this.bossHazards = [];
    this.santaDelivery = null;
    this.shockwaves = [];
    this.skillFlash.alpha = 0;
    this.callbacks.onBossChange?.(null);
  }

  applyUpgrade(upgradeId) {
    const up = upgradeId === FALLBACK_UPGRADE.id
      ? FALLBACK_UPGRADE
      : UPGRADE_POOL.find((u) => u.id === upgradeId);
    if (up && this.player && this.runMods) {
      const prevMaxHp = this.player.maxHp;
      const prevMove = this.player.moveSpeed;
      const prevDash = this.player.dashCooldown;
      up.apply(this.player);

      if (!up.temporary) {
        this.upgradeStacks[up.id] = (this.upgradeStacks[up.id] || 0) + 1;
      }

      // Persist run-wide modifiers so all current & captured party Pokémon share upgrades
      this.runMods.damageBonus = this.player.damageBonus;
      this.runMods.fireRateMult = this.player.fireRateMult;
      this.runMods.extraProjectiles = this.player.extraProjectiles;
      this.runMods.bonusPierce = this.player.bonusPierce;
      this.runMods.projSpeedMult = this.player.projSpeedMult;
      this.runMods.armor = this.player.armor;
      this.runMods.ultChargeMult = this.player.ultChargeMult;
      if (prevMove > 0) this.runMods.speedMult *= this.player.moveSpeed / prevMove;
      if (prevDash > 0) this.runMods.dashCdMult *= this.player.dashCooldown / prevDash;

      const hpDelta = this.player.maxHp - prevMaxHp;
      if (hpDelta > 0) {
        this.runMods.bonusMaxHp += hpDelta;
        for (let i = 0; i < this.party.length; i++) {
          if (i !== this.activePartyIndex) {
            this.party[i].maxHp += hpDelta;
            this.party[i].hp = Math.min(this.party[i].maxHp, this.party[i].hp + hpDelta);
          }
        }
      }
      this._saveActiveMemberFromPlayer();
      this.runMods.upgrades.push(up.name);
      this.sound.playPickup();
    }
    this.state = 'playing';
    this.lastFrame = performance.now();
    this._startWave(this.wave + 1);
  }

  switchPokemon(targetIndex = null) {
    if (this.state !== 'playing' || !this.player || this.party.length <= 1) return false;
    this._saveActiveMemberFromPlayer();

    let nextIdx;
    if (targetIndex !== null && targetIndex >= 0 && targetIndex < this.party.length) {
      if (targetIndex === this.activePartyIndex) return false;
      nextIdx = targetIndex;
    } else {
      nextIdx = (this.activePartyIndex + 1) % this.party.length;
    }

    this.activePartyIndex = nextIdx;
    this._syncPlayerFromActiveMember(true);
    this.player.invuln = Math.max(this.player.invuln, 0.35);

    // If the switched-in Pokémon was currently out as a temporary ally, recall the ally cleanly
    if (this.ally && this.ally.id === this.player.id) {
      this.ally = null;
    }

    const col = getTypeColor(this.player.kit.attackType).main;
    this.sound.playDash();
    this.sound.playCry(this.player.poke.assets.cry, 0.45);
    this._addShockwave(this.player.x, this.player.y, 110, col, 0.28, 4);
    this._burstParticles(this.player.x, this.player.y, col, 18, 210);
    this._addFloatingText(this.player.x, this.player.y - 36, `GO, ${this.player.poke.name.toUpperCase()}!`, col, 16);
    this._syncHud();
    return true;
  }

  _getUnselectedHeroIds() {
    const owned = new Set(this.party.map((m) => m.id));
    for (const pk of this.pickups) {
      if (pk.kind === 'summon' && pk.summonId) owned.add(pk.summonId);
    }
    return this.unlockedHeroIds.filter((id) => !owned.has(id) && this.pokemonMap.has(id));
  }

  getSecondSkillChoices() {
    const pool = [...SECOND_SKILL_POOL];
    const picks = [];
    while (picks.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0]);
    }
    return picks;
  }

  learnSecondSkill(skillId) {
    const sk = SECOND_SKILL_POOL.find((s) => s.id === skillId);
    if (sk) {
      this.secondSkill = sk;
      this.secondSkillCharge = 100; // Ready immediately for Level 11!
      this.sound.playWaveClear();
    }
    this.state = 'playing';
    this.lastFrame = performance.now();
    this._startWave(this.wave + 1);
  }

  getUpgradeChoices() {
    const p = this.player;
    const eligible = UPGRADE_POOL.filter((u) => {
      const stacks = this.upgradeStacks[u.id] || 0;
      if (u.maxStacks && stacks >= u.maxStacks) return false;
      if (typeof u.isAvailable === 'function' && p && !u.isAvailable(p, stacks)) return false;
      return true;
    }).map((u) => ({
      ...u,
      currentStacks: this.upgradeStacks[u.id] || 0,
    }));

    const pool = [...eligible];
    const picks = [];
    while (picks.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      picks.push(pool.splice(idx, 1)[0]);
    }
    if (picks.length === 0) {
      picks.push({ ...FALLBACK_UPGRADE, currentStacks: 0 });
    }
    return picks;
  }

  _startWave(waveNum) {
    this.wave = waveNum;
    this.activeBoss = null;
    this.callbacks.onBossChange?.(null);

    const isBossRush = !!this.difficulty?.bossRush;
    const isUlt = this.ultimateMode || (!isBossRush && waveNum > this.maxWaves);
    const bossInfo = isBossRush
      ? BOSS_CONFIG[BOSS_RUSH_KEYS[(waveNum - 1) % BOSS_RUSH_KEYS.length]]
      : (BOSS_CONFIG[waveNum] || (
          isUlt && waveNum % 2 === 0
            ? ULTIMATE_BOSS_ROTATION[Math.floor((waveNum - this.maxWaves) / 2) % ULTIMATE_BOSS_ROTATION.length]
            : null
        ));
    const pool = WAVE_SPAWNS[waveNum] || WAVE_SPAWNS[38];
    const count = isBossRush
      ? 2
      : (bossInfo
          ? Math.min(18, 6 + Math.floor(waveNum * 0.45))
          : Math.min(34, 9 + Math.floor(waveNum * 1.35)));

    // Wave elemental weather
    if (waveNum === 12) this.weather = WAVE_WEATHERS.sandstorm;
    else if (waveNum === 18) this.weather = WAVE_WEATHERS.distortion;
    else if ([4, 8, 14, 19].includes(waveNum) || isBossRush) this.weather = WAVE_WEATHERS.aurora;
    else if ([5, 11, 16].includes(waveNum)) this.weather = WAVE_WEATHERS.blizzard;
    else this.weather = WAVE_WEATHERS.clear;

    // Spawn interactive Christmas arena props (Ice Pillar cover + Mystery Gift Crates)
    this._spawnWaveProps();

    this.spawnQueue = [];
    for (let i = 0; i < count; i++) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      this.spawnQueue.push({ id, isBoss: false });
    }
    if (bossInfo) {
      this.spawnQueue.unshift({ id: bossInfo.id, isBoss: true, bossInfo });
      this.sound.playBossWarning();
      this.sound.setBgmMode('boss');
      const bossPoke = this.pokemonMap.get(bossInfo.id);
      const label = isBossRush
        ? `👑 BOSS RUSH ${waveNum}/${this.maxWaves}`
        : (isUlt ? `🔥 ULTIMATE BOSS W${waveNum}` : `BOSS WAVE ${waveNum}`);
      this.callbacks.onBanner?.(
        label,
        `${bossPoke.name.toUpperCase()} — ${bossInfo.title}`,
        bossInfo.accent
      );
    } else {
      this.sound.setBgmMode('combat');
      const label = isUlt ? `🔥 ULTIMATE WAVE ${waveNum}` : `WAVE ${waveNum}`;
      const weatherNote = this.weather.id !== 'clear' ? ` · ${this.weather.icon} ${this.weather.label}` : '';
      this.callbacks.onBanner?.(label, `Defeat ${count} Wild Pokémon${weatherNote}`, isUlt ? '#f43f5e' : '#38bdf8');
    }

    this.spawnTimer = 0.6;
    this._syncHud();
  }

  _pickRandomPropSpot(minDist = 95) {
    const padX = Math.max(85, this.width * 0.14);
    const padY = Math.max(this.safeTop + 36, this.height * 0.18);
    const padYBot = Math.max(this.safeBottom + 36, this.height * 0.18);
    const usableW = Math.max(120, this.width - padX * 2);
    const usableH = Math.max(100, this.height - padY - padYBot);

    let best = { x: padX + Math.random() * usableW, y: padY + Math.random() * usableH };
    for (let attempt = 0; attempt < 12; attempt++) {
      const cx = padX + Math.random() * usableW;
      const cy = padY + Math.random() * usableH;
      const farFromPlayer = !this.player || Math.hypot(cx - this.player.x, cy - this.player.y) > 90;
      const farFromProps = (this.props || []).every((pr) => Math.hypot(cx - pr.x, cy - pr.y) > minDist);
      best = { x: cx, y: cy };
      if (farFromPlayer && farFromProps) break;
    }
    return best;
  }

  _spawnCoverBarrier(animate = true, posOverride = null) {
    const pos = posOverride || this._pickRandomPropSpot(105);
    const life = 11 + Math.random() * 7; // 11-18s before melting & reallocating
    const variants = ['snowman', 'snowman', 'candy_pillar', 'crystal'];
    const variant = variants[Math.floor(Math.random() * variants.length)];
    this.props.push({
      kind: 'cover',
      variant,
      x: pos.x,
      y: pos.y,
      radius: 22,
      hp: 10,
      maxHp: 10,
      life,
      maxLife: life,
      dropOffset: animate ? 36 : 0,
      hitFlash: 0,
    });
    if (animate) {
      this._addShockwave(pos.x, pos.y, 52, '#fde047', 0.36, 3.5);
      this._burstParticles(pos.x, pos.y, '#e0f2fe', 12, 120);
      this._burstParticles(pos.x, pos.y, '#fbbf24', 8, 100);
    }
  }

  _launchSantaDelivery() {
    const target = this._pickRandomPropSpot(105);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const startX = dir > 0 ? -155 : this.width + 155;
    const endX = dir > 0 ? this.width + 170 : -170;
    this.santaDelivery = {
      x: startX,
      y: Math.max(66, target.y - 42),
      dir,
      speed: 340,
      targetX: target.x,
      targetY: target.y,
      endX,
      dropped: false,
      trailTimer: 0,
    };
  }

  _spawnWaveProps() {
    this.props = [];
    this.santaDelivery = null;
    this.coverRespawnTimers = [];
    this.maxCovers = this.width < 640 ? 2 : 3;

    // No barriers when wave/game just starts — Santa flies in to drop 1 barrier at a time!
    for (let i = 0; i < this.maxCovers; i++) {
      this.coverRespawnTimers.push(3.0 + i * 5.5 + Math.random() * 2.5);
    }

    // Mystery Christmas Gift Box: reduced show-up chance (~28% per wave, max 1) so it feels special
    if (Math.random() < 0.28) {
      const pos = this._pickRandomPropSpot(105);
      this.props.push({
        kind: 'crate',
        x: pos.x,
        y: pos.y,
        radius: 20,
        hp: 4,
        maxHp: 4,
        hitFlash: 0,
      });
    }
  }

  _updateProps(dt) {
    if (!this.props) this.props = [];
    if (!this.coverRespawnTimers) this.coverRespawnTimers = [];

    // Update active props (drop-in fall animation + cover lifetime expiration)
    for (let i = this.props.length - 1; i >= 0; i--) {
      const prop = this.props[i];
      if (prop.dropOffset && prop.dropOffset > 0) {
        prop.dropOffset = Math.max(0, prop.dropOffset - 135 * dt);
      }
      if (prop.kind === 'cover' && prop.life !== undefined) {
        prop.life -= dt;
        if (prop.life <= 0) {
          this._burstParticles(prop.x, prop.y, '#bae6fd', 12, 110);
          this.props.splice(i, 1);
          const activeNow = this.props.filter((pr) => pr.kind === 'cover').length;
          const totalTracked = activeNow + this.coverRespawnTimers.length + (this.santaDelivery ? 1 : 0);
          if (totalTracked < (this.maxCovers || 2)) {
            this.coverRespawnTimers.push(4.5 + Math.random() * 4.0);
          }
        }
      }
    }

    // Update flying Santa & Reindeer sleigh delivery
    if (this.santaDelivery) {
      const s = this.santaDelivery;
      s.x += s.dir * s.speed * dt;
      s.trailTimer -= dt;
      if (s.trailTimer <= 0) {
        s.trailTimer = 0.045;
        if (this.particles.length < 220) {
          this.particles.push({
            x: s.x - s.dir * 38,
            y: s.y + (Math.random() - 0.5) * 14,
            vx: -s.dir * (30 + Math.random() * 40),
            vy: (Math.random() - 0.5) * 24,
            radius: 2 + Math.random() * 2,
            color: Math.random() < 0.6 ? '#fde047' : '#f8fafc',
            life: 0.45,
            maxLife: 0.45,
          });
        }
      }
      // Drop 1 barrier right as Santa flies over targetX
      if (!s.dropped && ((s.dir > 0 && s.x >= s.targetX) || (s.dir < 0 && s.x <= s.targetX))) {
        s.dropped = true;
        this._spawnCoverBarrier(true, { x: s.targetX, y: s.targetY });
        this.sound.playPickup();
        this._addFloatingText(s.x, s.y - 26, '🎅 HO HO HO!', '#fde047', 13);
      }
      // Clear Santa once off-screen on the far side
      if ((s.dir > 0 && s.x > s.endX) || (s.dir < 0 && s.x < s.endX)) {
        this.santaDelivery = null;
      }
    }

    // Tick delivery timers; launch Santa to drop 1 barrier at a time when no sleigh is currently flying
    const activeCovers = this.props.filter((pr) => pr.kind === 'cover').length;
    for (let i = this.coverRespawnTimers.length - 1; i >= 0; i--) {
      this.coverRespawnTimers[i] -= dt;
      if (this.coverRespawnTimers[i] <= 0) {
        if (!this.santaDelivery && activeCovers < (this.maxCovers || 2)) {
          this.coverRespawnTimers.splice(i, 1);
          this._launchSantaDelivery();
          break; // 1 Santa delivery at a time!
        }
      }
    }
  }

  _spawnEnemy(entry) {
    const poke = this.pokemonMap.get(entry.id);
    if (!poke) return;
    this._getImage(poke.id);

    // Spawn at arena perimeter
    const margin = 44;
    const edge = Math.floor(Math.random() * 4);
    let x = this.width / 2;
    let y = this.height / 2;
    if (edge === 0) { x = margin + Math.random() * (this.width - margin * 2); y = -30; }
    else if (edge === 1) { x = this.width + 30; y = margin + Math.random() * (this.height - margin * 2); }
    else if (edge === 2) { x = margin + Math.random() * (this.width - margin * 2); y = this.height + 30; }
    else { x = -30; y = margin + Math.random() * (this.height - margin * 2); }

    // Wave-scaled HP, Attack, and Projectile Speed balanced across all 39 waves + Difficulty + Ultimate Mode
    const diff = this.difficulty || getDifficultyConfig('normal');
    const ultOver = Math.max(0, this.wave - this.maxWaves);
    const hpScale = (1 + (this.wave - 1) * 0.20 + Math.pow(Math.max(0, this.wave - 5), 1.32) * 0.045) * diff.hpMult * (this.ultimateMode ? 1 + ultOver * 0.14 : 1);
    const waveAtk = 1 + Math.min(2.2, (this.wave - 1) * 0.055) + (this.ultimateMode ? Math.min(1.0, ultOver * 0.05) : 0);
    const atkScale = waveAtk * diff.atkMult;
    const shotSpeedScale = (1 + Math.min(0.42, (this.wave - 1) * 0.014)) * (1 + (diff.speedMult - 1) * 0.6);

    if (entry.isBoss) {
      const b = entry.bossInfo;
      const bossLevel = this._getWaveEnemyLevel(this.wave, true, false);
      const baseBossHp = Math.round(b.hp * diff.bossHpMult);
      const bossHp = this.wave > this.maxWaves
        ? Math.round(baseBossHp * (1 + ultOver * 0.22))
        : baseBossHp;
      const boss = {
        id: poke.id,
        poke,
        isBoss: true,
        level: bossLevel,
        bossTitle: b.title,
        bossAccent: b.accent,
        ai: 'boss',
        x: this.width / 2,
        y: -50,
        vx: 0,
        vy: 0,
        radius: b.radius,
        hp: bossHp,
        maxHp: bossHp,
        speed: b.speed * diff.speedMult * (this.ultimateMode ? 1.1 : 1),
        score: b.score,
        contactDmg: Math.round((11 + Math.min(8, this.wave * 0.35)) * atkScale),
        shotDmg: Math.round((8 + Math.min(6, this.wave * 0.25)) * atkScale),
        shotSpeedScale,
        facing: -1,
        hitFlash: 0,
        attackTimer: 1.2,
        patternIndex: 0,
        spiralAngle: 0,
        chargeTimer: 0,
        chargeVx: 0,
        chargeVy: 0,
        lungeTrailTimer: 0,
        phase2: false,
        invulnTimer: 0,
        dpsWindowDmg: 0,
        dpsWindowTimer: 1.0,
        bossWave: this.wave,
      };
      this.enemies.push(boss);
      this.activeBoss = boss;
      this.sound.playCry(poke.assets.cry, 0.52);
      this.callbacks.onBossChange?.(boss);
      return;
    }

    const cfg = ENEMY_BEHAVIOR[entry.id] || {
      ai: poke.stats.spAttack > poke.stats.attack ? 'shooter' : (poke.stats.speed >= 100 ? 'charger' : 'rusher'),
      speed: Math.max(92, Math.min(160, 82 + poke.stats.speed * 0.55)),
      hp: Math.round(48 + poke.stats.hp * 0.75),
      radius: 26,
      score: Math.round(90 + (poke.bst || 400) * 0.18),
      fireRate: poke.stats.spAttack > poke.stats.attack ? 2.0 : 0,
      contactDmg: Math.round(11 + poke.stats.attack * 0.05),
    };

    // Promote a wave-scaled fraction of enemies (Wave 2+) into Special Skill enemies (Multi-Shoot, Burst, Nova, Sniper)
    let ai = cfg.ai;
    let specialSkill = null;
    const specialCap = this.ultimateMode ? 0.70 : Math.min(0.65, 0.48 * diff.specialRateMult);
    const specialChance = this.wave >= 2 ? Math.min(specialCap, (0.14 + (this.wave - 2) * 0.025) * diff.specialRateMult) : 0;
    if (Math.random() < specialChance) {
      const specialPool = this.wave >= 6
        ? ['multishot', 'multishot', 'burst', 'nova', 'sniper']
        : (this.wave >= 4 ? ['multishot', 'multishot', 'burst', 'nova'] : ['multishot', 'burst']);
      specialSkill = specialPool[Math.floor(Math.random() * specialPool.length)];
      ai = specialSkill;
    }

    const isSpecial = !!specialSkill;
    const enemyLevel = this._getWaveEnemyLevel(this.wave, false, isSpecial);
    const eliteHpMult = isSpecial ? 1.28 : 1.0;
    const hp = Math.round(cfg.hp * hpScale * eliteHpMult);
    const contactDmg = Math.round(cfg.contactDmg * atkScale * (isSpecial ? 1.12 : 1.0));
    const shotDmg = Math.round((8 + (isSpecial ? 1.5 : 0)) * atkScale);
    const baseFireRate = isSpecial
      ? (specialSkill === 'multishot' ? 2.45 : specialSkill === 'burst' ? 2.6 : specialSkill === 'nova' ? 3.2 : 3.0)
      : cfg.fireRate;
    const fireRate = baseFireRate > 0 ? Math.max(1.15, baseFireRate * (1 - Math.min(0.28, (this.wave - 1) * 0.015))) : 0;

    this.enemies.push({
      id: poke.id,
      poke,
      isBoss: false,
      isSpecial,
      specialSkill,
      level: enemyLevel,
      ai,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: isSpecial ? Math.round(cfg.radius * 1.1) : cfg.radius,
      hp,
      maxHp: hp,
      speed: cfg.speed * diff.speedMult * (1 + Math.min(0.45, (this.wave - 1) * 0.024)),
      score: Math.round(cfg.score * (isSpecial ? 1.35 : 1.0)),
      contactDmg,
      shotDmg,
      shotSpeedScale,
      facing: 1,
      hitFlash: 0,
      paralyzeTimer: 0,
      fireTimer: fireRate > 0 ? 0.9 + Math.random() * fireRate : 999,
      fireRate,
      burstLeft: 0,
      burstTimer: 0,
      burstAim: 0,
      sniperAim: 0,
      specialTimer: 1.8 + Math.random() * 1.6,
      chargeTime: 0,
      chargeVx: 0,
      chargeVy: 0,
      telegraph: 0,
    });
  }

  triggerDash() {
    const p = this.player;
    if (!p || p.dashTimer > 0 || p.dashActive > 0) return;

    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;

    if (dx === 0 && dy === 0 && (Math.abs(this.joy.vx) > 0.1 || Math.abs(this.joy.vy) > 0.1)) {
      dx = this.joy.vx;
      dy = this.joy.vy;
    }

    if (dx === 0 && dy === 0) {
      const ang = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
      dx = Math.cos(ang);
      dy = Math.sin(ang);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    p.dashDirX = dx;
    p.dashDirY = dy;
    p.dashActive = 0.16;
    p.dashTimer = p.dashCooldown;
    p.invuln = Math.max(p.invuln, 0.24);
    this.sound.playDash();

    const col = getTypeColor(p.kit.attackType).main;
    this._burstParticles(p.x, p.y, col, 14, 180);
  }

  triggerUltimate() {
    const p = this.player;
    if (!p || p.ult < 100) return;

    // Consume accumulated charge — must recharge from 0% through combat
    p.ult = 0;
    p.invuln = Math.max(p.invuln, p.id === 9 ? 2.2 : 0.9);
    this.sound.playUltimate(p.id);
    this.sound.playCry(p.poke.assets.cry, 0.52);
    this._addShake(11, 0.35);

    const type = p.kit.attackType;
    const col = getTypeColor(type).main;

    // Elemental screen-edge flash + expanding activation shockwave
    this.skillFlash = { alpha: 0.42, color: col };
    this._addShockwave(p.x, p.y, 190, col, 0.42, 6);

    // Clear enemy bullets on Special Skill activation
    for (const ep of this.enemyProjectiles) {
      this._burstParticles(ep.x, ep.y, col, 3, 90);
    }
    this.enemyProjectiles = [];

    const baseDmg = this._calcBaseDamage();
    const arch = p.kit.ultArchetype || 'thunder_storm';

    if (arch === 'mega_cataclysm') {
      // MEGA SIGNATURE SKILL: Prismatic Ring + Heal + Invuln + Base Elemental Ultimate
      p.invuln = Math.max(p.invuln, 1.6);
      p.hp = Math.min(p.maxHp, p.hp + 25);
      this.skillFlash = { alpha: 0.52, color: '#f472b6' };
      this._addShockwave(p.x, p.y, 260, '#f472b6', 0.48, 7);
      this._addShockwave(p.x, p.y, 200, '#38bdf8', 0.40, 5);
      this._addShockwave(p.x, p.y, 140, '#fde047', 0.34, 4);
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16;
        this.projectiles.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * 480,
          vy: Math.sin(ang) * 480,
          radius: 11,
          type: p.kit.attackType,
          pattern: 'explosive',
          damage: baseDmg * 1.45,
          pierce: 1,
          chain: 0,
          homing: 5.5,
          knockback: 130,
          life: 1.9,
          age: 0,
          hitIds: new Set(),
          isUlt: true,
        });
      }
      this._executeSkillArchetype(p.kit.megaBaseArchetype || 'draco_tempest', p, baseDmg * 1.12);
    } else {
      this._executeSkillArchetype(arch, p, baseDmg);
    }

    this._burstParticles(p.x, p.y, col, 36, 320);
    this._addFloatingText(p.x, p.y - 46, `${p.kit.ultIcon || ''} ${p.kit.ultName.toUpperCase()}!`, col, 18);
    this._syncHud();
  }

  _executeSkillArchetype(arch, p, baseDmg) {
    if (arch === 'thunder_storm') {
      // Targeted 8 sky-to-ground lightning strikes + Paralysis
      this.skillEffects.push({
        kind: 'thunder_storm',
        strikesLeft: 8,
        timer: 0,
        interval: 0.12,
        damage: baseDmg * 2.4,
        bolts: [],
        life: 1.6,
      });
    } else if (arch === 'fire_zone') {
      // 3 staggered fireball rings + 5 burning lava zones
      const spawnFireRing = (angleOffset, speed) => {
        if (!this.player || this.state === 'menu') return;
        for (let i = 0; i < 16; i++) {
          const ang = angleOffset + (Math.PI * 2 * i) / 16;
          this.projectiles.push({
            x: this.player.x,
            y: this.player.y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            radius: 13,
            type: p.kit.attackType,
            damage: baseDmg * 1.9,
            pierce: 4,
            chain: 0,
            homing: 0,
            knockback: 180,
            life: 1.4,
            hitIds: new Set(),
            isUlt: true,
          });
        }
      };
      spawnFireRing(0, 560);
      setTimeout(() => spawnFireRing(0.2, 510), 140);
      setTimeout(() => spawnFireRing(0.4, 460), 280);

      for (let i = 0; i < 5; i++) {
        const ang = (Math.PI * 2 * i) / 5;
        const zx = Math.max(70, Math.min(this.width - 70, p.x + Math.cos(ang) * 135));
        const zy = Math.max(70, Math.min(this.height - 70, p.y + Math.sin(ang) * 135));
        this.skillEffects.push({
          kind: 'fire_zone',
          x: zx,
          y: zy,
          radius: 70,
          damage: baseDmg * 0.72,
          tickTimer: 0.1,
          life: 4.5,
          maxLife: 4.5,
        });
      }
    } else if (arch === 'hydro_vortex') {
      // 360° rotating twin beams + protective Water Shell shield
      this.skillEffects.push({
        kind: 'hydro_vortex',
        angle: Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x),
        length: 340,
        damage: baseDmg * 1.05,
        tickTimer: 0,
        life: 2.2,
        maxLife: 2.2,
      });
    } else if (arch === 'solar_beam') {
      // Aimed piercing Solar Beam laser + Synthesis +35 HP heal
      p.hp = Math.min(p.maxHp, p.hp + 35);
      this._addFloatingText(p.x, p.y - 34, '+35 HP SYNTHESIS', '#22c55e', 16);
      this.skillEffects.push({
        kind: 'solar_beam',
        angle: Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x),
        length: 980,
        width: 44,
        damage: baseDmg * 1.25,
        tickTimer: 0,
        life: 1.65,
        maxLife: 1.65,
      });
    } else if (arch === 'frost_nova') {
      // GLACIAL FROST NOVA: Deep-freezes all enemies + 14 piercing ice lances
      this._addShockwave(p.x, p.y, 340, '#67e8f9', 0.55, 7);
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 3.0);
        this._damageEnemy(e, baseDmg * 1.8, 'ice', 0, 0, true);
      }
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14;
        this.projectiles.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * 580,
          vy: Math.sin(ang) * 580,
          radius: 11,
          type: 'ice',
          pattern: 'frost_chill',
          damage: baseDmg * 1.6,
          pierce: 3,
          chain: 0,
          homing: 0,
          knockback: 140,
          life: 1.4,
          age: 0,
          hitIds: new Set(),
          isUlt: true,
        });
      }
    } else if (arch === 'psychic_pulse') {
      this._addShockwave(p.x, p.y, 320, '#ec4899', 0.5, 6);
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 340) {
          e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 2.2);
          this._damageEnemy(e, baseDmg * 1.9, 'psychic', (dx / d) * 380, (dy / d) * 380, true);
        }
      }
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 460, vy: Math.sin(ang) * 460,
          radius: 10, type: 'psychic', pattern: 'standard', damage: baseDmg * 1.65,
          pierce: 1, chain: 0, homing: 5.5, knockback: 120, life: 1.9, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'dark_eclipse') {
      this._addShockwave(p.x, p.y, 300, '#64748b', 0.5, 6);
      let drained = 0;
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < 320) {
          this._damageEnemy(e, baseDmg * 2.0, 'dark', 0, 0, true);
          drained += 4;
        }
      }
      if (drained > 0) {
        const heal = Math.min(40, drained);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        this._addFloatingText(p.x, p.y - 34, `+${heal} HP DRAIN`, '#c084fc', 15);
      }
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI * 2 * i) / 10;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 560, vy: Math.sin(ang) * 560,
          baseAngle: ang, waveSign: i % 2 === 0 ? 1 : -1, pattern: 'wave_sine',
          radius: 11, type: 'dark', damage: baseDmg * 1.75, pierce: 3, chain: 0, homing: 0,
          knockback: 110, life: 1.6, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'fairy_blossom') {
      p.hp = Math.min(p.maxHp, p.hp + 28);
      p.boostTimer = Math.max(p.boostTimer || 0, 2.5);
      this._addFloatingText(p.x, p.y - 34, '+28 HP MOONBLAST', '#f472b6', 15);
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 450, vy: Math.sin(ang) * 450,
          radius: 10, type: 'fairy', pattern: 'standard', damage: baseDmg * 1.7,
          pierce: 0, chain: 0, homing: 6.0, knockback: 100, life: 2.0, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'aura_barrage') {
      p.invuln = Math.max(p.invuln, 1.5);
      const aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
      for (let i = 0; i < 10; i++) {
        const off = (i / 9 - 0.5) * 0.7;
        const ang = aim + off;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 720, vy: Math.sin(ang) * 720,
          radius: 12, type: 'fighting', pattern: 'standard', damage: baseDmg * 2.1,
          pierce: 4, chain: 0, homing: 1.5, knockback: 260, life: 1.4, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'steel_fortress') {
      p.invuln = Math.max(p.invuln, 2.8);
      this._addFloatingText(p.x, p.y - 34, '⚙️ IRON AEGIS!', '#cbd5e1', 15);
      this.skillEffects.push({
        kind: 'hurricane_cyclone', angle: 0, radius: 115, damage: baseDmg * 1.2,
        tickTimer: 0, life: 3.4, maxLife: 3.4,
      });
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 540, vy: Math.sin(ang) * 540,
          radius: 12, type: 'steel', pattern: 'explosive', damage: baseDmg * 1.7,
          pierce: 2, chain: 0, homing: 0, knockback: 200, life: 1.3, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'rock_cataclysm') {
      [150, 230, 310].forEach((rad, idx) => {
        setTimeout(() => {
          if (!this.player || this.state === 'menu') return;
          this._addShockwave(this.player.x, this.player.y, rad, '#ca8a04', 0.42, 6);
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            const dx = e.x - this.player.x;
            const dy = e.y - this.player.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d <= rad + 20) {
              this._damageEnemy(e, baseDmg * 1.35, 'rock', (dx / d) * 320, (dy / d) * 320, true);
            }
          }
        }, idx * 180);
      });
    } else if (arch === 'quake_fissure') {
      this._addShake(14, 0.5);
      this._addShockwave(p.x, p.y, 380, '#d97706', 0.55, 8);
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 2.2);
        this._damageEnemy(e, baseDmg * 1.85, 'ground', 0, 0, true);
      }
      for (let i = 0; i < 4; i++) {
        const ang = (Math.PI * 2 * i) / 4 + 0.4;
        this.skillEffects.push({
          kind: 'fire_zone',
          x: Math.max(70, Math.min(this.width - 70, p.x + Math.cos(ang) * 145)),
          y: Math.max(70, Math.min(this.height - 70, p.y + Math.sin(ang) * 145)),
          radius: 74, damage: baseDmg * 0.8, tickTimer: 0.1, life: 4.0, maxLife: 4.0,
        });
      }
    } else if (arch === 'sky_hurricane') {
      this.skillEffects.push({
        kind: 'hurricane_cyclone', angle: 0, radius: 130, damage: baseDmg * 1.25,
        tickTimer: 0, life: 4.0, maxLife: 4.0,
      });
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 600, vy: Math.sin(ang) * 600,
          baseAngle: ang, pattern: 'boomerang', returned: false,
          radius: 10, type: 'flying', damage: baseDmg * 1.5, pierce: 4, chain: 0, homing: 0,
          knockback: 140, life: 1.6, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'venom_miasma') {
      for (let i = 0; i < 3; i++) {
        const ang = (Math.PI * 2 * i) / 3;
        this.skillEffects.push({
          kind: 'fire_zone',
          x: Math.max(70, Math.min(this.width - 70, p.x + Math.cos(ang) * 130)),
          y: Math.max(70, Math.min(this.height - 70, p.y + Math.sin(ang) * 130)),
          radius: 82, damage: baseDmg * 0.82, tickTimer: 0.1, life: 5.0, maxLife: 5.0,
        });
      }
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
          baseAngle: ang, waveSign: i % 2 === 0 ? 1 : -1, pattern: 'wave_sine',
          radius: 10, type: 'poison', damage: baseDmg * 1.65, pierce: 3, chain: 0, homing: 0,
          knockback: 90, life: 1.6, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'swarm_blades') {
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16;
        this.projectiles.push({
          x: p.x, y: p.y, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
          baseAngle: ang, pattern: 'boomerang', returned: false,
          radius: 10, type: 'bug', damage: baseDmg * 1.55, pierce: 4, chain: 0, homing: 0,
          knockback: 110, life: 1.6, age: 0, hitIds: new Set(), isUlt: true,
        });
      }
    } else if (arch === 'starlight_barrage') {
      p.boostTimer = Math.max(p.boostTimer || 0, 3.0);
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18;
        this.projectiles.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * 440,
          vy: Math.sin(ang) * 440,
          radius: 10,
          type: p.kit.attackType,
          pattern: 'explosive',
          damage: baseDmg * 1.7,
          pierce: 0,
          chain: 0,
          homing: 6.0,
          knockback: 110,
          life: 2.0,
          age: 0,
          hitIds: new Set(),
          isUlt: true,
        });
      }
    } else if (arch === 'draco_tempest') {
      this.skillEffects.push({
        kind: 'draco_meteors',
        strikesLeft: 7,
        timer: 0,
        interval: 0.16,
        damage: baseDmg * 2.1,
        impacts: [],
        life: 1.9,
      });
      this.skillEffects.push({
        kind: 'hurricane_cyclone',
        angle: 0,
        radius: 120,
        damage: baseDmg * 1.1,
        tickTimer: 0,
        life: 3.5,
        maxLife: 3.5,
      });
    } else {
      // Gravity Black Hole at cursor that pulls, drains, & detonates
      const bx = Math.max(80, Math.min(this.width - 80, this.mouse.x));
      const by = Math.max(80, Math.min(this.height - 80, this.mouse.y));
      this.skillEffects.push({
        kind: 'black_hole',
        x: bx,
        y: by,
        pullRadius: 270,
        damageRadius: 120,
        damage: baseDmg * 0.8,
        detonateDamage: baseDmg * 3.4,
        tickTimer: 0.15,
        life: 2.6,
        maxLife: 2.6,
      });
    }
  }

  triggerSecondSkill() {
    const p = this.player;
    const sk = this.secondSkill;
    if (!p || !sk || this.secondSkillCharge < 100) return;

    this.secondSkillCharge = 0;
    this.sound.playUltimate(9);
    this._addShake(9, 0.28);
    this.skillFlash = { alpha: 0.35, color: sk.color };
    this._addShockwave(p.x, p.y, 175, sk.color, 0.4, 5);
    this._addFloatingText(p.x, p.y - 52, `${sk.icon} ${sk.name.toUpperCase()}!`, sk.color, 17);

    const baseDmg = this._calcBaseDamage();

    if (sk.id === 'aegis_barrier') {
      p.invuln = Math.max(p.invuln, 3.0);
      this.enemyProjectiles = [];
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        const dx = e.x - p.x;
        const dy = e.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) {
          this._damageEnemy(e, baseDmg * 2.2, 'steel', (dx / d) * 420, (dy / d) * 420, true);
        }
      }
      this.skillEffects.push({ kind: 'aegis_barrier', life: 3.0, maxLife: 3.0 });
    } else if (sk.id === 'draco_meteors') {
      this.skillEffects.push({
        kind: 'draco_meteors',
        strikesLeft: 9,
        timer: 0,
        interval: 0.15,
        damage: baseDmg * 2.5,
        impacts: [],
        life: 2.2,
      });
    } else if (sk.id === 'blizzard_freeze') {
      for (const e of [...this.enemies]) {
        if (e.hp <= 0) continue;
        e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 3.2);
        this._damageEnemy(e, baseDmg * 2.0, 'ice', 0, 0, true);
      }
      this._burstParticles(p.x, p.y, '#67e8f9', 45, 340);
    } else if (sk.id === 'hurricane_cyclone') {
      this.skillEffects.push({
        kind: 'hurricane_cyclone',
        angle: 0,
        radius: 130,
        damage: baseDmg * 1.25,
        tickTimer: 0,
        life: 4.0,
        maxLife: 4.0,
      });
    } else if (sk.id === 'hyper_beam') {
      p.boostTimer = Math.max(p.boostTimer, 4.0);
      this.skillEffects.push({
        kind: 'solar_beam',
        angle: Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x),
        length: 1050,
        width: 52,
        damage: baseDmg * 1.45,
        tickTimer: 0,
        life: 1.5,
        maxLife: 1.5,
        beamColor: '#f43f5e',
      });
    } else if (sk.id === 'recover_haste') {
      p.hp = Math.min(p.maxHp, p.hp + 60);
      p.boostTimer = Math.max(p.boostTimer, 5.0);
      for (let i = 0; i < this.party.length; i++) {
        if (i !== this.activePartyIndex) {
          this.party[i].hp = Math.min(this.party[i].maxHp, this.party[i].hp + 25);
        }
      }
      this._addFloatingText(p.x, p.y - 30, '+60 HP & HASTE!', '#22c55e', 16);
    }
    this._syncHud();
  }

  _calcBaseDamage() {
    const p = this.player;
    const statPower = Math.max(p.poke.stats.attack, p.poke.stats.spAttack);
    const lvMult = p.lvMult?.dmgMult || 1;
    const badgeDmgMult = 1 + (this.badgeBonuses?.dmgPct || 0) + (this.partySynergy?.damageBonus || 0);
    const raw = (16 + statPower * 0.145) * p.kit.damageMult * lvMult * badgeDmgMult;
    return raw * (1 + p.damageBonus);
  }

  _firePlayerWeapon() {
    const p = this.player;
    const kit = p.kit;
    const aimAngle = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
    const count = kit.projectileCount + p.extraProjectiles;
    const spread = kit.spread;
    const speed = kit.projectileSpeed * p.projSpeedMult;
    const dmg = this._calcBaseDamage();
    const pierce = kit.pierce + p.bonusPierce;

    const pattern = kit.firePattern || 'standard';
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread * Math.min(count - 1, 3);
      const ang = aimAngle + offset;
      this.projectiles.push({
        x: p.x + Math.cos(ang) * 20,
        y: p.y + Math.sin(ang) * 20,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        baseAngle: ang,
        waveSign: i % 2 === 0 ? 1 : -1,
        pattern,
        age: 0,
        returned: false,
        radius: pattern === 'explosive' || kit.attackType === 'fire' ? 10 : 8,
        type: kit.attackType,
        damage: dmg,
        pierce,
        chain: kit.chain,
        homing: kit.homing,
        knockback: kit.knockback,
        life: pattern === 'boomerang' ? 1.55 : 1.4,
        hitIds: new Set(),
        isUlt: false,
      });
    }

    this.sound.playShoot(kit.attackType);
  }

  _addShake(mag, duration) {
    if (!this.settings.screenShake) return;
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  _addShockwave(x, y, maxRadius, color, duration = 0.35, lineWidth = 4) {
    this.shockwaves.push({
      x,
      y,
      maxRadius,
      color,
      life: duration,
      maxLife: duration,
      lineWidth,
    });
  }

  _burstParticles(x, y, color, count, speed = 150) {
    if (this.particles.length >= 220) return;
    const allowed = Math.min(count, 220 - this.particles.length);
    for (let i = 0; i < allowed; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 4,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
      });
    }
  }

  _addFloatingText(x, y, text, color, size = 14) {
    if (this.floatingTexts.length >= 28) {
      this.floatingTexts.shift();
    }
    const jx = (Math.random() - 0.5) * 28;
    const jy = (Math.random() - 0.5) * 12;
    this.floatingTexts.push({
      x: x + jx,
      y: y + jy,
      text,
      color,
      size,
      vy: -60,
      life: 0.68,
      maxLife: 0.68,
    });
  }

  _loop(now) {
    // Always schedule next animation frame FIRST so a transient error can never permanently freeze the game
    this.rafId = requestAnimationFrame((t) => this._loop(t));

    const rawDt = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    const dt = Math.min(0.05, Math.max(0.001, Number.isFinite(rawDt) ? rawDt : 0.016));

    try {
      if (this.state === 'playing') {
        if (this.hitStop > 0) {
          this.hitStop -= dt;
        } else {
          this._update(dt);
        }
      }
      this._render();
    } catch (err) {
      console.error('PokeStrike frame error recovered:', err);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  _update(dt) {
    this.elapsed += dt;
    const p = this.player;
    if (!p) return;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // Player movement
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.boostTimer = Math.max(0, p.boostTimer - dt);

    if (p.dashActive > 0) {
      p.dashActive -= dt;
      const dashSpeed = p.moveSpeed * 3.1;
      p.x += p.dashDirX * dashSpeed * dt;
      p.y += p.dashDirY * dashSpeed * dt;
      this.afterimages.push({
        id: p.id,
        x: p.x,
        y: p.y,
        facing: p.facing,
        life: 0.18,
        maxLife: 0.18,
        color: getTypeColor(p.kit.attackType).main,
      });
    } else {
      let mx = 0;
      let my = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
      } else if (this.joy.active) {
        mx = this.joy.vx;
        my = this.joy.vy;
      }
      p.x += mx * p.moveSpeed * dt;
      p.y += my * p.moveSpeed * dt;
    }

    // Smart Auto-Aim on touch screens (when no 2nd finger is manually aiming)
    this.autoAimTarget = null;
    if (this.touchMode && this.aimTouchId === null && this.enemies.length > 0) {
      let closest = null;
      let bestDist = Infinity;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          closest = e;
        }
      }
      if (closest) {
        this.autoAimTarget = closest;
        this.mouse.x = closest.x;
        this.mouse.y = closest.y;
      }
    }

    // Clamp player inside arena
    const pad = p.radius + 14;
    p.x = Math.max(pad, Math.min(this.width - pad, p.x));
    p.y = Math.max(pad, Math.min(this.height - pad, p.y));
    p.facing = this.mouse.x >= p.x ? 1 : -1;

    // Firing (touch mode auto-fires whenever an enemy is in range or 2nd finger is aiming)
    p.fireCooldown -= dt;
    const touchWantsFire = this.touchMode && (this.autoAimTarget !== null || this.aimTouchId !== null);
    const wantsFire = this.mouse.down || this.settings.autoFire || touchWantsFire;
    if (wantsFire && p.fireCooldown <= 0) {
      const boost = p.boostTimer > 0 ? 1.45 : 1.0;
      p.fireCooldown = 1 / (p.kit.fireRate * (p.lvMult?.fireRateMult || 1) * p.fireRateMult * boost);
      this._firePlayerWeapon();
    }

    // Spawner
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < 18) {
        const next = this.spawnQueue.shift();
        this._spawnEnemy(next);
        this.spawnTimer = next.isBoss ? 1.8 : Math.max(0.45, 1.35 - this.wave * 0.08);
      }
    }

    // Gentle passive skill charge trickle during active combat (boosted by Aurora weather)
    this.runDuration = (this.runDuration || 0) + dt;
    this.skillChargeCd = Math.max(0, (this.skillChargeCd || 0) - dt);
    if (this.weather && this.weather.id === 'blizzard' && p) {
      p.x = Math.max(28, Math.min(this.width - 28, p.x + 18 * dt));
    }
    if (this.enemies.length > 0 && this.skillEffects.length === 0) {
      const waveDamp = this._getSkillChargeDamping(this._getWaveEnemyLevel(this.wave));
      const weatherMult = this.weather?.id === 'aurora' ? 1.18 : 1.0;
      if (p.ult < 100) {
        p.ult = Math.min(100, p.ult + 0.42 * p.ultChargeMult * waveDamp * weatherMult * dt);
      }
      if (this.secondSkill && this.secondSkillCharge < 100) {
        this.secondSkillCharge = Math.min(100, this.secondSkillCharge + 0.45 * p.ultChargeMult * waveDamp * weatherMult * dt);
      }
    }

    this._updateProjectiles(dt);
    this._updateAlly(dt);
    this._updateSkillEffects(dt);
    this._updateEnemies(dt);
    this._updateProps(dt);
    this._updateBossHazards(dt);
    this._updateEnemyProjectiles(dt);
    this._updatePickups(dt);
    this._updateEffects(dt);

    // Check wave completion
    if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
      this._clearInputs();
      this.sound.playWaveClear();
      this.enemyProjectiles = [];
      this.bossHazards = [];
      if (this.difficulty?.bossRush && p) {
        p.hp = Math.min(p.maxHp, p.hp + 40);
        for (const m of this.party) {
          if (m.id !== p.id) m.hp = Math.min(m.maxHp, m.hp + 20);
        }
      }
      if (this.wave === 10 && !this.secondSkill) {
        this.state = 'upgrade';
        this.callbacks.onLearnSecondSkill?.(this.getSecondSkillChoices());
      } else if (this.wave === this.maxWaves && !this.endless) {
        this.state = 'victory';
        this.callbacks.onVictory?.({
          score: this.score,
          pointsEarned: this.pointsEarned,
          kills: this.kills,
          bossesDefeated: this.bossesDefeated,
          participatedHeroIds: Array.from(this.participatedHeroIds),
          expHeroId: this.party[this.activePartyIndex]?.baseHeroId || p.poke.id,
          difficultyId: this.difficultyId,
          wave: this.wave,
          runDuration: Math.round(this.runDuration || 0),
          hero: p.poke,
        });
      } else {
        this.state = 'upgrade';
        this.callbacks.onWaveClear?.(this.wave, this.getUpgradeChoices());
      }
      this._syncHud();
      return;
    }

    this.hudSyncTimer -= dt;
    if (this.hudSyncTimer <= 0) {
      this.hudSyncTimer = 0.08;
      this._syncHud();
    }
  }

  triggerSummonAlly() {
    const p = this.player;
    if (this.state !== 'playing' || !p) return false;
    if (this.wave < 10) return false;
    if (this.ally || this.allyCooldown > 0) return false;

    const benched = this.party.filter((_, idx) => idx !== this.activePartyIndex);
    if (benched.length === 0) return false;

    const chosen = benched[Math.floor(Math.random() * benched.length)];
    const col = getTypeColor(chosen.kit.attackType).main;

    this.ally = {
      id: chosen.id,
      poke: chosen.poke,
      kit: chosen.kit,
      x: Math.max(40, Math.min(this.width - 40, p.x + 56)),
      y: Math.max(40, Math.min(this.height - 40, p.y - 24)),
      facing: p.facing,
      life: 12.0,
      maxLife: 12.0,
      ult: 25,
      skillCasts: 0,
      fireCooldown: 0.25,
      orbitAngle: 0,
    };

    this.sound.playWaveClear();
    this.sound.playCry(chosen.poke.assets.cry, 0.48);
    this._addShockwave(this.ally.x, this.ally.y, 120, col, 0.35, 4);
    this._burstParticles(this.ally.x, this.ally.y, '#fbbf24', 24, 220);
    this._addFloatingText(this.ally.x, this.ally.y - 38, `🤝 ALLY ${chosen.poke.name.toUpperCase()}!`, '#fbbf24', 16);
    this._syncHud();
    return true;
  }

  _updateAlly(dt) {
    if (this.allyCooldown > 0) {
      this.allyCooldown = Math.max(0, this.allyCooldown - dt);
    }
    const a = this.ally;
    const p = this.player;
    if (!a || !p) return;

    a.life -= dt;
    if (a.life <= 0) {
      const col = getTypeColor(a.kit.attackType).main;
      this._burstParticles(a.x, a.y, col, 18, 180);
      this._addFloatingText(a.x, a.y - 28, `${a.poke.name.toUpperCase()} RETURNED`, '#94a3b8', 13);
      this.ally = null;
      this.allyCooldown = this.allyMaxCooldown;
      this._syncHud();
      return;
    }

    // Orbit gently around the player at a supportive flank position
    a.orbitAngle += dt * 1.45;
    const targetX = Math.max(36, Math.min(this.width - 36, p.x + Math.cos(a.orbitAngle) * 76));
    const targetY = Math.max(36, Math.min(this.height - 36, p.y + Math.sin(a.orbitAngle) * 76));
    a.x += (targetX - a.x) * Math.min(1, dt * 6);
    a.y += (targetY - a.y) * Math.min(1, dt * 6);

    // Find closest live enemy and fire the ally's real elemental weapon!
    let closest = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const d = Math.hypot(e.x - a.x, e.y - a.y);
      if (d < bestDist) {
        bestDist = d;
        closest = e;
      }
    }

    if (closest) {
      a.facing = closest.x >= a.x ? 1 : -1;
      // Passive combat skill charge for active Ally
      a.ult = Math.min(100, (a.ult || 0) + 7.5 * dt);

      a.fireCooldown -= dt;
      if (a.fireCooldown <= 0) {
        a.fireCooldown = 1 / Math.max(2.2, a.kit.fireRate * 0.9);
        const aim = Math.atan2(closest.y - a.y, closest.x - a.x);
        const statPower = Math.max(a.poke.stats.attack, a.poke.stats.spAttack);
        const dmg = (12 + statPower * 0.13) * a.kit.damageMult * (1 + (this.runMods?.damageBonus || 0) * 0.7);
        const count = Math.min(3, a.kit.projectileCount);
        for (let i = 0; i < count; i++) {
          const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * a.kit.spread;
          const ang = aim + offset;
          this.projectiles.push({
            x: a.x + Math.cos(ang) * 18,
            y: a.y + Math.sin(ang) * 18,
            vx: Math.cos(ang) * a.kit.projectileSpeed,
            vy: Math.sin(ang) * a.kit.projectileSpeed,
            radius: 7,
            type: a.kit.attackType,
            damage: dmg,
            pierce: a.kit.pierce,
            chain: a.kit.chain,
            homing: a.kit.homing,
            knockback: a.kit.knockback * 0.7,
            life: 1.3,
            hitIds: new Set(),
            isUlt: false,
          });
        }
        // Each volley charges Ally's Special Skill
        a.ult = Math.min(100, (a.ult || 0) + 6.5);
      }

      // Auto-release Ally's signature Special Skill once charged to 100%!
      if ((a.ult || 0) >= 100) {
        this._triggerAllySkill(a, closest);
      }
    }
  }

  _triggerAllySkill(a, target) {
    if (!a || !this.player) return;
    a.ult = 0;
    a.skillCasts = (a.skillCasts || 0) + 1;
    const col = getTypeColor(a.kit.attackType).main;
    const statPower = Math.max(a.poke.stats.attack, a.poke.stats.spAttack);
    const allyBaseDmg = (13 + statPower * 0.13) * a.kit.damageMult * (1 + (this.runMods?.damageBonus || 0) * 0.7) * 0.78;

    this.sound.playCry(a.poke.assets.cry, 0.42);
    this._addShockwave(a.x, a.y, 145, col, 0.36, 5);
    this._burstParticles(a.x, a.y, col, 24, 240);
    this._addFloatingText(a.x, a.y - 44, `🤝 ${a.kit.ultIcon || '★'} ${a.kit.ultName.toUpperCase()}!`, col, 14);

    // Temporarily aim toward the Ally's target while casting the Ally's elemental skill
    const prevMouseX = this.mouse.x;
    const prevMouseY = this.mouse.y;
    if (target) {
      this.mouse.x = target.x;
      this.mouse.y = target.y;
    }
    const casterProxy = {
      ...this.player,
      id: a.id,
      x: a.x,
      y: a.y,
      poke: a.poke,
      kit: a.kit,
    };
    const arch = a.kit.ultArchetype === 'mega_cataclysm'
      ? (a.kit.megaBaseArchetype || 'draco_tempest')
      : (a.kit.ultArchetype || 'starlight_barrage');
    this._executeSkillArchetype(arch, casterProxy, allyBaseDmg);
    // Sync any heal from supportive ally skills (e.g. Solar Beam / Moonblast) back to the player
    if (casterProxy.hp > this.player.hp) {
      this.player.hp = Math.min(this.player.maxHp, casterProxy.hp);
    }
    this.mouse.x = prevMouseX;
    this.mouse.y = prevMouseY;
  }

  _updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.age = (pr.age || 0) + dt;

      // Boomerang pattern: decelerate out, then curve back toward player (hitting enemies twice!)
      if (pr.pattern === 'boomerang' && this.player) {
        if (pr.age < 0.48) {
          pr.vx *= Math.pow(0.28, dt);
          pr.vy *= Math.pow(0.28, dt);
        } else {
          if (!pr.returned) {
            pr.returned = true;
            pr.hitIds.clear(); // Can hit enemies again on return arc!
          }
          const dx = this.player.x - pr.x;
          const dy = this.player.y - pr.y;
          const d = Math.hypot(dx, dy) || 1;
          pr.vx += (dx / d) * 1650 * dt;
          pr.vy += (dy / d) * 1650 * dt;
          if (d < 26 && pr.age > 0.65) {
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Sine-wave helix pattern: weave perpendicular to flight direction
      if (pr.pattern === 'wave_sine' && pr.baseAngle !== undefined) {
        const perp = pr.baseAngle + Math.PI / 2;
        const osc = Math.cos(pr.age * 16) * 240 * (pr.waveSign || 1);
        pr.x += Math.cos(perp) * osc * dt;
        pr.y += Math.sin(perp) * osc * dt;
      }

      // Homing behavior (e.g., Venusaur Razor Leaf, Fairy Moonblast, Starlight Barrage)
      if (pr.homing > 0 && this.enemies.length > 0) {
        let nearest = null;
        let minDist = 340;
        for (const e of this.enemies) {
          if (pr.hitIds.has(e)) continue;
          const d = Math.hypot(e.x - pr.x, e.y - pr.y);
          if (d < minDist) {
            minDist = d;
            nearest = e;
          }
        }
        if (nearest) {
          const curAng = Math.atan2(pr.vy, pr.vx);
          const targetAng = Math.atan2(nearest.y - pr.y, nearest.x - pr.x);
          let diff = targetAng - curAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const newAng = curAng + Math.max(-pr.homing * dt, Math.min(pr.homing * dt, diff));
          const spd = Math.hypot(pr.vx, pr.vy);
          pr.vx = Math.cos(newAng) * spd;
          pr.vy = Math.sin(newAng) * spd;
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (
        pr.life <= 0 ||
        pr.x < -60 || pr.x > this.width + 60 ||
        pr.y < -60 || pr.y > this.height + 60
      ) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Collision with enemies (iterate over snapshot to stay safe against chain-lightning splices)
      let consumed = false;
      for (const e of [...this.enemies]) {
        if (!e || e.hp <= 0 || pr.hitIds.has(e)) continue;
        const dist = Math.hypot(e.x - pr.x, e.y - pr.y);
        if (dist <= e.radius + pr.radius) {
          pr.hitIds.add(e);
          const norm = Math.hypot(pr.vx, pr.vy) || 1;
          this._damageEnemy(
            e,
            pr.damage,
            pr.type,
            (pr.vx / norm) * pr.knockback,
            (pr.vy / norm) * pr.knockback,
            pr.isUlt
          );

          // Frost chill pattern slows enemies on hit
          if (pr.pattern === 'frost_chill') {
            e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 1.1);
          }

          // Explosive shell pattern deals AoE splash damage on impact
          if (pr.pattern === 'explosive') {
            const splashCol = getTypeColor(pr.type).main;
            this._addShockwave(pr.x, pr.y, 72, splashCol, 0.22, 3);
            this._burstParticles(pr.x, pr.y, splashCol, 8, 160);
            for (const other of [...this.enemies]) {
              if (!other || other === e || other.hp <= 0) continue;
              if (Math.hypot(other.x - pr.x, other.y - pr.y) <= 72 + other.radius) {
                this._damageEnemy(other, pr.damage * 0.55, pr.type, 0, 0, pr.isUlt);
              }
            }
          }

          // Pikachu chain lightning!
          if (pr.chain > 0) {
            this._triggerChainLightning(e, pr.damage * 0.55, pr.type, pr.isUlt);
          }

          if (pr.pierce > 0) {
            pr.pierce -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }

      // Check collision against shootable Mystery Christmas Gift Crates
      if (!consumed && this.props && this.props.length > 0) {
        for (let pi = this.props.length - 1; pi >= 0; pi--) {
          const prop = this.props[pi];
          if (prop.kind !== 'crate') continue;
          if (Math.hypot(pr.x - prop.x, pr.y - prop.y) <= prop.radius + pr.radius) {
            prop.hp -= 1;
            prop.hitFlash = 0.14;
            this._burstParticles(prop.x, prop.y, '#fbbf24', 6, 120);
            if (prop.hp <= 0) {
              this._openMysteryCrate(prop);
              this.props.splice(pi, 1);
            }
            if (pr.pierce <= 0) {
              consumed = true;
            }
            break;
          }
        }
      }

      if (consumed) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  _openMysteryCrate(prop) {
    this.sound.playPickup();
    this._addShockwave(prop.x, prop.y, 95, '#fbbf24', 0.35, 4);
    this._burstParticles(prop.x, prop.y, '#ef4444', 12, 180);
    this._burstParticles(prop.x, prop.y, '#fbbf24', 12, 180);
    const roll = Math.random();
    if (roll < 0.35 && this.player) {
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 30);
      this._addFloatingText(prop.x, prop.y - 22, '🎁 +30 HP GIFT!', '#22c55e', 15);
    } else if (roll < 0.65 && this.player) {
      this.player.ult = Math.min(100, this.player.ult + 22);
      if (this.secondSkill) this.secondSkillCharge = Math.min(100, this.secondSkillCharge + 22);
      this._addFloatingText(prop.x, prop.y - 22, '🎁 +22% SKILL GIFT!', '#ec4899', 15);
    } else if (roll < 0.85 && this.player) {
      this.player.boostTimer = Math.max(this.player.boostTimer || 0, 12.0);
      this._addFloatingText(prop.x, prop.y - 22, '🎁 12s OVERDRIVE!', '#fbbf24', 15);
    } else {
      const bonus = 20;
      this.pointsEarned += bonus;
      this.callbacks.onPointsEarned?.(bonus);
      this._addFloatingText(prop.x, prop.y - 22, `🎁 +${bonus} PTS!`, '#fbbf24', 15);
    }
  }

  _triggerChainLightning(sourceEnemy, dmg, type, fromSkill = false) {
    let target = null;
    let bestDist = 175;
    for (const other of this.enemies) {
      if (other === sourceEnemy || other.hp <= 0) continue;
      const d = Math.hypot(other.x - sourceEnemy.x, other.y - sourceEnemy.y);
      if (d < bestDist) {
        bestDist = d;
        target = other;
      }
    }
    if (target) {
      this.lightningArcs.push({
        x1: sourceEnemy.x,
        y1: sourceEnemy.y,
        x2: target.x,
        y2: target.y,
        life: 0.14,
      });
      this._damageEnemy(target, dmg, type, 0, 0, fromSkill);
    }
  }

  _damageEnemy(enemy, rawDmg, attackType, kbX, kbY, fromSkill = false) {
    if (enemy.isBoss && (enemy.invulnTimer || 0) > 0) {
      this._addFloatingText(enemy.x, enemy.y - enemy.radius, 'SHIELDED', '#fbbf24', 11);
      return;
    }
    let mult = getTypeEffectiveness(attackType, enemy.poke.types);
    if (enemy.isBoss) {
      // Prevent brutal 0.25x double-resist walls (e.g. LV 1 Venusaur vs Dragonite or Fire/Water vs Gyarados)
      // while keeping type advantage rewarding (capped at 2.0x on bosses)
      mult = Math.max(0.65, Math.min(2.0, mult));
    }
    let dmg = Math.max(1, Math.round(rawDmg * mult));
    if (enemy.isBoss) {
      // Apply Boss Slayer badge bonus damage vs bosses
      const bossBadgeMult = 1 + (this.badgeBonuses?.bossDmgPct || 0);
      dmg = Math.max(1, Math.round(dmg * bossBadgeMult));
      // Gentle wave-scaled boss armor: 0% at W3 so LV 1 starters can beat early bosses, ramping up to 30% cap by W39+
      const waveArmor = Math.min(0.30, Math.max(0, ((enemy.bossWave || this.wave) - 3) * 0.0085));
      dmg = Math.max(1, Math.round(dmg * (1 - waveArmor)));
      if (fromSkill) dmg = Math.max(1, Math.round(dmg * 0.85));
      // Per-hit cap (10% maxHp) + per-second DPS soft-cap (16% maxHp/sec) prevents instant boss melt without starving LV 1 starters
      const hitCap = Math.max(40, Math.round(enemy.maxHp * 0.10));
      dmg = Math.min(dmg, hitCap);
      const secCap = enemy.maxHp * 0.16;
      if ((enemy.dpsWindowDmg || 0) >= secCap) {
        dmg = Math.max(1, Math.round(dmg * 0.30));
      }
      enemy.dpsWindowDmg = (enemy.dpsWindowDmg || 0) + dmg;
    }
    enemy.hp -= dmg;
    enemy.hitFlash = 0.1;

    if (!enemy.isBoss) {
      enemy.x += kbX * 0.05;
      enemy.y += kbY * 0.05;
    }

    const col = getTypeColor(attackType).main;
    this._burstParticles(enemy.x, enemy.y, mult >= 1.5 ? '#fbbf24' : col, mult >= 1.5 ? 9 : 5, 140);
    this.sound.playHit(mult);

    if (mult >= 1.5) {
      this._addFloatingText(enemy.x, enemy.y - enemy.radius, `${dmg} SUPER!`, '#fbbf24', 15);
    } else if (mult <= 0.6) {
      this._addFloatingText(enemy.x, enemy.y - enemy.radius, `${dmg} RESIST`, '#94a3b8', 11);
    } else {
      this._addFloatingText(enemy.x, enemy.y - enemy.radius, `${dmg}`, '#f8fafc', 13);
    }

    if (this.player && !fromSkill && (this.skillChargeCd || 0) <= 0) {
      // Throttled per-hit charge scaled down by enemy level so higher-level enemies slow skill recharge
      this.skillChargeCd = 0.18;
      const hitDamp = this._getSkillChargeDamping(enemy.level || this._getWaveEnemyLevel(this.wave));
      this.player.ult = Math.min(100, this.player.ult + (enemy.isBoss ? 0.40 : 0.50) * this.player.ultChargeMult * hitDamp);
      if (this.secondSkill) {
        this.secondSkillCharge = Math.min(100, this.secondSkillCharge + (enemy.isBoss ? 0.36 : 0.46) * this.player.ultChargeMult * hitDamp);
      }
    }

    if (enemy.hp <= 0) {
      const idx = this.enemies.indexOf(enemy);
      if (idx !== -1) this.enemies.splice(idx, 1);

      this.kills += 1;
      if (enemy.isBoss) this.bossesDefeated += 1;
      this.combo += 1;
      this.comboTimer = 3.2;
      const comboBonus = Math.min(2.5, 1 + this.combo * 0.05);
      const earned = Math.round(enemy.score * comboBonus);
      this.score += earned;
      // Reduced long-term PokePoints progression scaled by Difficulty, Badges, Trainer Level, Amulet Coin & Ultimate Mode
      const diffPtsMult = this.difficulty?.ptsMult || 1.0;
      const badgePtsMult = 1 + (this.badgeBonuses?.ptsPct || 0) + (this.trainerBonuses?.ptsPct || 0);
      const amuletMult = this.heldItems && this.heldItems.has('amulet-coin') ? 1.30 : 1.0;
      const ultPtsMult = this.ultimateMode ? 1.35 : 1.0;
      const pts = enemy.isBoss
        ? Math.max(15, Math.round(enemy.score * 0.012 * diffPtsMult * badgePtsMult * amuletMult * ultPtsMult))
        : Math.max(1, Math.round(enemy.score * 0.016 * diffPtsMult * badgePtsMult * amuletMult * ultPtsMult));
      this.pointsEarned += pts;
      this.callbacks.onPointsEarned?.(pts);

      // Shell Bell Held Item: heal +16 HP every 8 kills, +25 HP on Boss defeat
      if (this.player && this.heldItems && this.heldItems.has('shell-bell')) {
        if (enemy.isBoss) {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
          this._addFloatingText(this.player.x, this.player.y - 38, '🔔 +25 HP SHELL BELL', '#22c55e', 13);
        } else if (this.kills % 8 === 0) {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 16);
          this._addFloatingText(this.player.x, this.player.y - 34, '🔔 +16 HP', '#22c55e', 12);
        }
      }

      if (this.player && !fromSkill) {
        const killDamp = this._getSkillChargeDamping(enemy.level || this._getWaveEnemyLevel(this.wave));
        this.player.ult = Math.min(100, this.player.ult + (enemy.isBoss ? 12 : 2.4) * this.player.ultChargeMult * killDamp);
        if (this.secondSkill) {
          this.secondSkillCharge = Math.min(100, this.secondSkillCharge + (enemy.isBoss ? 10 : 2.0) * this.player.ultChargeMult * killDamp);
        }
      }

      const deathColor = getTypeColor(enemy.poke.types[0]).main;
      this._burstParticles(enemy.x, enemy.y, deathColor, enemy.isBoss ? 55 : 18, enemy.isBoss ? 320 : 180);

      if (enemy.isBoss) {
        this.hitStop = 0.08;
        this._addShake(14, 0.45);
        this.activeBoss = null;
        this.sound.setBgmMode('combat');
        this.callbacks.onBossChange?.(null);
        // Only Bosses drop Summon Pokéballs (with chance), plus bonus HP/MP/Candy drops
        if (Math.random() < 0.70) {
          this._spawnPickup(enemy.x - 26, enemy.y, 'heal');
        }
        if (Math.random() < 0.65) {
          this._spawnPickup(enemy.x + 26, enemy.y, 'ult');
        }
        if (Math.random() < 0.60) {
          this._spawnPickup(enemy.x, enemy.y + 24, 'candy');
        }
        const avail = this._getUnselectedHeroIds();
        const bossBallChance = this.faintedHeroIds.size > 0 ? 0.80 : 0.65;
        if (avail.length > 0 && Math.random() < bossBallChance) {
          const pickId = avail[Math.floor(Math.random() * avail.length)];
          this._spawnPickup(enemy.x, enemy.y - 24, 'summon', pickId);
        }
        // Wave 10+ (or Boss Rush) Bosses can drop a Mega Stone if ANY Pokémon in party can Mega Evolve
        const megaBossEligible = this.wave >= 10 || !!this.difficulty?.bossRush;
        if (megaBossEligible && Math.random() < 0.25) {
          const megaId = this._pickTempMegaDropId();
          if (megaId) this._spawnPickup(enemy.x, enemy.y - 44, 'mega_evolve', megaId);
        }
      } else {
        this._addShake(3, 0.08);
        // Wave 10+ enemies have a rare chance to drop a temporary Mega Stone (only if player's Pokémon can Mega Evolve)
        const megaChance = this.wave >= 10 ? (enemy.isSpecial ? 0.025 : 0.006) : 0;
        if (megaChance > 0 && Math.random() < megaChance) {
          const megaId = this._pickTempMegaDropId();
          if (megaId) {
            this._spawnPickup(enemy.x, enemy.y, 'mega_evolve', megaId);
          }
        } else {
          // Small enemies never drop Summon Pokéballs — only HP, MP/Skill, and Rare Candy
          const roll = Math.random();
          if (roll < 0.13) {
            this._spawnPickup(enemy.x, enemy.y, 'heal');
          } else if (roll < 0.22) {
            this._spawnPickup(enemy.x, enemy.y, 'ult');
          } else if (roll < 0.28) {
            this._spawnPickup(enemy.x, enemy.y, 'candy');
          }
        }
      }
    }
  }

  _spawnPickup(x, y, kind, summonId = null) {
    this.pickups.push({
      x,
      y,
      kind, // heal | ult | candy | summon | mega_evolve
      summonId,
      life: kind === 'summon' || kind === 'mega_evolve' ? 18 : 11,
      bob: Math.random() * Math.PI * 2,
    });
  }

  _updateSkillEffects(dt) {
    const p = this.player;
    if (!p) return;

    const pointToSegDist = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };

    for (let i = this.skillEffects.length - 1; i >= 0; i--) {
      const fx = this.skillEffects[i];
      fx.life -= dt;

      if (fx.kind === 'thunder_storm') {
        fx.timer -= dt;
        for (let b = fx.bolts.length - 1; b >= 0; b--) {
          fx.bolts[b].life -= dt;
          if (fx.bolts[b].life <= 0) fx.bolts.splice(b, 1);
        }
        if (fx.strikesLeft > 0 && fx.timer <= 0) {
          fx.strikesLeft -= 1;
          fx.timer = fx.interval;
          let tx = p.x + (Math.random() - 0.5) * 380;
          let ty = p.y + (Math.random() - 0.5) * 280;
          if (this.enemies.length > 0) {
            const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
            tx = target.x;
            ty = target.y;
          }
          tx = Math.max(40, Math.min(this.width - 40, tx));
          ty = Math.max(40, Math.min(this.height - 40, ty));
          fx.bolts.push({
            x: tx,
            y: ty,
            life: 0.28,
            maxLife: 0.28,
            seed: Math.random() * 100,
          });
          this._addShake(5, 0.08);
          this._addShockwave(tx, ty, 105, '#facc15', 0.28, 4);
          this._burstParticles(tx, ty, '#facc15', 16, 220);
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - tx, e.y - ty) <= 95 + e.radius) {
              e.paralyzeTimer = Math.max(e.paralyzeTimer || 0, 2.4);
              this._damageEnemy(e, fx.damage, 'electric', 0, 0, true);
            }
          }
        }
      } else if (fx.kind === 'fire_zone') {
        if (Math.random() < 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const r = Math.random() * fx.radius * 0.85;
          this.particles.push({
            x: fx.x + Math.cos(ang) * r,
            y: fx.y + Math.sin(ang) * r,
            vx: (Math.random() - 0.5) * 28,
            vy: -40 - Math.random() * 55,
            size: 2.5 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#fbbf24' : '#f97316',
            life: 0.35,
            maxLife: 0.35,
          });
        }
        fx.tickTimer -= dt;
        if (fx.tickTimer <= 0) {
          fx.tickTimer = 0.32;
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - fx.x, e.y - fx.y) <= fx.radius + e.radius) {
              this._damageEnemy(e, fx.damage, 'fire', 0, 0, true);
            }
          }
        }
      } else if (fx.kind === 'hydro_vortex') {
        fx.angle += dt * 4.2;
        fx.tickTimer -= dt;
        const beams = [fx.angle, fx.angle + Math.PI];
        // Erase enemy bullets intersecting either hydro beam
        for (let bi = this.enemyProjectiles.length - 1; bi >= 0; bi--) {
          const ep = this.enemyProjectiles[bi];
          const hit = beams.some((ang) =>
            pointToSegDist(ep.x, ep.y, p.x, p.y, p.x + Math.cos(ang) * fx.length, p.y + Math.sin(ang) * fx.length) <= 26
          );
          if (hit) {
            this._burstParticles(ep.x, ep.y, '#38bdf8', 4, 100);
            this.enemyProjectiles.splice(bi, 1);
          }
        }
        if (fx.tickTimer <= 0) {
          fx.tickTimer = 0.14;
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            for (const ang of beams) {
              const dist = pointToSegDist(
                e.x, e.y,
                p.x, p.y,
                p.x + Math.cos(ang) * fx.length, p.y + Math.sin(ang) * fx.length
              );
              if (dist <= 24 + e.radius) {
                this._damageEnemy(e, fx.damage, 'water', Math.cos(ang) * 280, Math.sin(ang) * 280, true);
                break;
              }
            }
          }
        }
      } else if (fx.kind === 'solar_beam') {
        const targetAng = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
        let diff = targetAng - fx.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        fx.angle += Math.max(-2.6 * dt, Math.min(2.6 * dt, diff));
        fx.tickTimer -= dt;
        if (fx.tickTimer <= 0) {
          fx.tickTimer = 0.14;
          const x2 = p.x + Math.cos(fx.angle) * fx.length;
          const y2 = p.y + Math.sin(fx.angle) * fx.length;
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (pointToSegDist(e.x, e.y, p.x, p.y, x2, y2) <= fx.width * 0.55 + e.radius) {
              this._damageEnemy(e, fx.damage, 'grass', Math.cos(fx.angle) * 90, Math.sin(fx.angle) * 90, true);
            }
          }
        }
      } else if (fx.kind === 'black_hole') {
        // Pull non-boss enemies inward toward singularity
        for (const e of this.enemies) {
          if (e.isBoss || e.hp <= 0) continue;
          const dx = fx.x - e.x;
          const dy = fx.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < fx.pullRadius && d > 18) {
            const pull = 240 * dt;
            e.x += (dx / d) * pull;
            e.y += (dy / d) * pull;
          }
        }
        fx.tickTimer -= dt;
        if (fx.tickTimer <= 0) {
          fx.tickTimer = 0.26;
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - fx.x, e.y - fx.y) <= fx.damageRadius + e.radius) {
              this._damageEnemy(e, fx.damage, 'ghost', 0, 0, true);
            }
          }
        }
        if (fx.life <= 0) {
          // Collapse detonation!
          this._addShake(12, 0.3);
          this._addShockwave(fx.x, fx.y, fx.pullRadius * 0.9, '#c084fc', 0.45, 7);
          this._burstParticles(fx.x, fx.y, '#a855f7', 46, 360);
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - fx.x, e.y - fx.y) <= fx.pullRadius * 0.8 + e.radius) {
              this._damageEnemy(e, fx.detonateDamage, 'ghost', 0, 0, true);
            }
          }
        }
      } else if (fx.kind === 'draco_meteors') {
        fx.timer -= dt;
        for (let m = fx.impacts.length - 1; m >= 0; m--) {
          fx.impacts[m].life -= dt;
          if (fx.impacts[m].life <= 0) fx.impacts.splice(m, 1);
        }
        if (fx.strikesLeft > 0 && fx.timer <= 0) {
          fx.strikesLeft -= 1;
          fx.timer = fx.interval;
          const target = this.enemies.length > 0 ? this.enemies[Math.floor(Math.random() * this.enemies.length)] : null;
          const mx = target ? target.x : 80 + Math.random() * (this.width - 160);
          const my = target ? target.y : 80 + Math.random() * (this.height - 160);
          fx.impacts.push({ x: mx, y: my, life: 0.35, maxLife: 0.35 });
          this._addShake(6, 0.1);
          this._addShockwave(mx, my, 115, '#f97316', 0.32, 5);
          this._burstParticles(mx, my, '#f97316', 18, 240);
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - mx, e.y - my) <= 105 + e.radius) {
              this._damageEnemy(e, fx.damage, 'dragon', 0, 0, true);
            }
          }
        }
      } else if (fx.kind === 'hurricane_cyclone') {
        fx.angle += dt * 4.8;
        fx.tickTimer -= dt;
        const orbs = [0, 1, 2].map((k) => {
          const ang = fx.angle + (Math.PI * 2 * k) / 3;
          return { x: p.x + Math.cos(ang) * fx.radius, y: p.y + Math.sin(ang) * fx.radius };
        });
        for (let bi = this.enemyProjectiles.length - 1; bi >= 0; bi--) {
          const ep = this.enemyProjectiles[bi];
          if (orbs.some((o) => Math.hypot(ep.x - o.x, ep.y - o.y) <= 34)) {
            this.enemyProjectiles.splice(bi, 1);
          }
        }
        if (fx.tickTimer <= 0) {
          fx.tickTimer = 0.16;
          for (const e of [...this.enemies]) {
            if (e.hp <= 0) continue;
            if (orbs.some((o) => Math.hypot(e.x - o.x, e.y - o.y) <= 38 + e.radius)) {
              this._damageEnemy(e, fx.damage, 'flying', 0, 0, true);
            }
          }
        }
      }

      if (
        fx.life <= 0 &&
        (fx.kind !== 'thunder_storm' || (fx.strikesLeft <= 0 && fx.bolts.length === 0)) &&
        (fx.kind !== 'draco_meteors' || (fx.strikesLeft <= 0 && fx.impacts.length === 0))
      ) {
        this.skillEffects.splice(i, 1);
      }
    }
  }

  _updateEnemies(dt) {
    const p = this.player;
    for (const e of this.enemies) {
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      const ccDecay = e.isBoss ? dt * 2.2 : dt;
      e.paralyzeTimer = Math.max(0, (e.paralyzeTimer || 0) - ccDecay);
      const moveDt = e.paralyzeTimer > 0 ? dt * (e.isBoss ? 0.68 : 0.3) : dt;
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.facing = dx >= 0 ? 1 : -1;

      if (e.isBoss) {
        this._updateBossAI(e, dx, dy, dist, moveDt);
      } else if (e.ai === 'rusher') {
        e.x += (dx / dist) * e.speed * moveDt;
        e.y += (dy / dist) * e.speed * moveDt;
      } else if (e.ai === 'shooter' || e.ai === 'multishot' || e.ai === 'burst' || e.ai === 'nova' || e.ai === 'sniper') {
        const desired = e.ai === 'sniper' ? 310 : (e.ai === 'nova' ? 210 : 245);
        if (dist > desired + 30) {
          e.x += (dx / dist) * e.speed * moveDt;
          e.y += (dy / dist) * e.speed * moveDt;
        } else if (dist < desired - 40) {
          e.x -= (dx / dist) * e.speed * 0.7 * moveDt;
          e.y -= (dy / dist) * e.speed * 0.7 * moveDt;
        } else {
          // Strafe
          e.x += (-dy / dist) * e.speed * 0.55 * moveDt;
          e.y += (dx / dist) * e.speed * 0.55 * moveDt;
        }

        const spdScale = e.shotSpeedScale || 1;
        const dmg = e.shotDmg || 11;

        if (e.ai === 'burst' && e.burstLeft > 0) {
          e.burstTimer -= moveDt;
          if (e.burstTimer <= 0) {
            e.burstLeft -= 1;
            e.burstTimer = 0.14;
            const spreadJitter = (Math.random() - 0.5) * 0.08;
            this._spawnEnemyShot(e.x, e.y, e.burstAim + spreadJitter, 315 * spdScale, e.poke.types[0], Math.max(8, Math.round(dmg * 0.85)));
          }
        } else if ((e.ai === 'sniper' || e.ai === 'nova') && e.telegraph > 0) {
          e.telegraph -= moveDt;
          if (e.telegraph <= 0) {
            if (e.ai === 'sniper') {
              this._spawnEnemyShot(e.x, e.y, e.sniperAim, 470 * spdScale, e.poke.types[0], Math.round(dmg * 1.25));
              this._burstParticles(e.x, e.y, '#fbbf24', 6, 120);
            } else {
              const ringCount = this.wave >= 10 ? 8 : 6;
              const baseAng = Math.atan2(dy, dx);
              for (let k = 0; k < ringCount; k++) {
                this._spawnEnemyShot(e.x, e.y, baseAng + (Math.PI * 2 * k) / ringCount, 250 * spdScale, e.poke.types[0], dmg);
              }
              this._addShockwave(e.x, e.y, 68, getTypeColor(e.poke.types[0]).main, 0.28, 3);
            }
          }
        } else {
          e.fireTimer -= moveDt;
          if (e.fireTimer <= 0) {
            e.fireTimer = e.fireRate;
            const aim = Math.atan2(dy, dx);
            if (e.ai === 'multishot') {
              // Multi-shoot fan volley: 3-way (W2-9) -> 5-way (W10+)
              const half = this.wave >= 10 ? 2 : 1;
              const step = this.wave >= 10 ? 0.18 : 0.22;
              for (let k = -half; k <= half; k++) {
                this._spawnEnemyShot(e.x, e.y, aim + k * step, 275 * spdScale, e.poke.types[0], dmg);
              }
            } else if (e.ai === 'burst') {
              e.burstAim = aim;
              e.burstLeft = 3;
              e.burstTimer = 0;
            } else if (e.ai === 'sniper') {
              e.sniperAim = aim;
              e.telegraph = 0.55;
            } else if (e.ai === 'nova') {
              e.telegraph = 0.45;
            } else {
              this._spawnEnemyShot(e.x, e.y, aim, 285 * spdScale, e.poke.types[0], dmg);
            }
          }
        }
      } else if (e.ai === 'charger') {
        if (e.chargeTime > 0) {
          e.chargeTime -= moveDt;
          e.x += e.chargeVx * moveDt;
          e.y += e.chargeVy * moveDt;
        } else if (e.telegraph > 0) {
          e.telegraph -= moveDt;
          if (e.telegraph <= 0) {
            e.chargeTime = 0.42;
            const ang = Math.atan2(dy, dx);
            e.chargeVx = Math.cos(ang) * (e.speed * 3.2);
            e.chargeVy = Math.sin(ang) * (e.speed * 3.2);
          }
        } else {
          e.x += (dx / dist) * e.speed * moveDt;
          e.y += (dy / dist) * e.speed * moveDt;
          e.specialTimer -= moveDt;
          if (e.specialTimer <= 0 && dist < 340) {
            e.telegraph = 0.45;
            e.specialTimer = 3.2;
          }
        }
      } else if (e.ai === 'teleporter') {
        e.x += (dx / dist) * e.speed * 0.65 * moveDt;
        e.y += (dy / dist) * e.speed * 0.65 * moveDt;
        e.specialTimer -= moveDt;
        if (e.specialTimer <= 0) {
          e.specialTimer = 3.4;
          const ang = Math.random() * Math.PI * 2;
          const r = 170 + Math.random() * 120;
          e.x = Math.max(40, Math.min(this.width - 40, p.x + Math.cos(ang) * r));
          e.y = Math.max(40, Math.min(this.height - 40, p.y + Math.sin(ang) * r));
          this._burstParticles(e.x, e.y, getTypeColor(e.poke.types[0]).main, 12, 130);
          const aim = Math.atan2(p.y - e.y, p.x - e.x);
          const tSpd = 270 * (e.shotSpeedScale || 1);
          const tDmg = e.shotDmg || 11;
          for (let k = -1; k <= 1; k++) {
            this._spawnEnemyShot(e.x, e.y, aim + k * 0.22, tSpd, e.poke.types[0], tDmg);
          }
        }
      }

      // Pairwise soft separation so swarms don't collapse into a single overlapping sprite
      if (!e.isBoss) {
        for (const other of this.enemies) {
          if (other === e || other.isBoss) continue;
          const sx = e.x - other.x;
          const sy = e.y - other.y;
          const minDist = e.radius + other.radius;
          const sd = Math.hypot(sx, sy);
          if (sd > 0.001 && sd < minDist) {
            const push = ((minDist - sd) / minDist) * 140 * dt;
            e.x += (sx / sd) * push;
            e.y += (sy / sd) * push;
          }
        }
      }

      const minY = e.isBoss ? Math.max(this.safeTop, 90) : 28;
      const maxY = e.isBoss ? this.height - Math.max(this.safeBottom + 24, 70) : this.height - 28;
      e.x = Math.max(28, Math.min(this.width - 28, e.x));
      e.y = Math.max(minY, Math.min(maxY, e.y));

      // Contact damage to player
      const playerDist = Math.hypot(p.x - e.x, p.y - e.y);
      if (playerDist < p.radius + e.radius - 6) {
        this._damagePlayer(e.contactDmg);
      }
    }
  }

  _updateBossAI(b, dx, dy, dist, dt) {
    // Tick boss shield & 1-second DPS soft-cap window
    if (b.invulnTimer > 0) b.invulnTimer = Math.max(0, b.invulnTimer - dt);
    b.dpsWindowTimer = (b.dpsWindowTimer ?? 1.0) - dt;
    if (b.dpsWindowTimer <= 0) {
      b.dpsWindowTimer = 1.0;
      b.dpsWindowDmg = 0;
    }

    // Enter arena smoothly
    if (b.y < 110) {
      b.y += 155 * dt;
      return;
    }

    // Phase 2 Enrage at <= 55% HP: brief Aegis roar shield + escort minions + faster attacks
    if (!b.phase2 && b.hp <= b.maxHp * 0.55) {
      b.phase2 = true;
      b.invulnTimer = 1.1;
      b.speed *= 1.24;
      this.projectiles = [];
      this.sound.playBossWarning();
      this._addShake(12, 0.42);
      this._addShockwave(b.x, b.y, 280, b.bossAccent || '#ef4444', 0.55, 7);
      this._burstParticles(b.x, b.y, b.bossAccent || '#ef4444', 36, 260);
      this._addFloatingText(b.x, b.y - b.radius - 16, '🔥 PHASE 2 ENRAGED!', '#fbbf24', 18);

      // Summon wave-scaled escort minions (1 on early bosses W3-W6, 2 on W9-W18, 3 on W19+)
      const bWave = b.bossWave || this.wave;
      const escortCount = bWave <= 6 ? 1 : (bWave <= 18 ? 2 : 3);
      const pool = WAVE_SPAWNS[bWave] || WAVE_SPAWNS[17];
      for (let i = 0; i < escortCount; i++) {
        const eid = pool[Math.floor(Math.random() * pool.length)];
        this._spawnEnemy({ id: eid, isBoss: false });
      }
      b.attackTimer = 0.85;
    }

    const type = b.poke.types[0];
    const bWave = b.bossWave || this.wave;
    const isEarlyBoss = bWave <= 6;
    const shotDmg = b.shotDmg || Math.round(9 + Math.min(26, bWave * 0.55));
    const cdScale = (b.phase2 ? 0.76 : 1.0) * (isEarlyBoss ? 1.28 : (bWave <= 12 ? 1.12 : 1.0));

    if (b.chargeTimer > 0) {
      b.chargeTimer -= dt;
      b.x += b.chargeVx * dt;
      b.y += b.chargeVy * dt;
      b.lungeTrailTimer -= dt;
      if (b.lungeTrailTimer <= 0) {
        b.lungeTrailTimer = b.phase2 ? 0.11 : 0.16;
        const backAng = Math.atan2(-b.chargeVy, -b.chargeVx);
        this._spawnEnemyShot(b.x, b.y, backAng + 0.55, 250, type, shotDmg);
        this._spawnEnemyShot(b.x, b.y, backAng - 0.55, 250, type, shotDmg);
      }
      return;
    }

    // Orbit/pursue player
    if (dist > 210) {
      b.x += (dx / dist) * b.speed * dt;
      b.y += (dy / dist) * b.speed * dt;
    } else {
      b.x += (-dy / dist) * b.speed * 0.78 * dt;
      b.y += (dx / dist) * b.speed * 0.78 * dt;
    }

    b.attackTimer -= dt;
    if (b.attackTimer <= 0) {
      const pattern = b.patternIndex % 4;
      b.patternIndex += 1;
      const aim = Math.atan2(dy, dx);
      const isTeleporter = b.id === 150 || b.id === 487 || b.id === 493 || b.id === 483 || b.id === 484 || b.id === 10044;

      if (pattern === 0) {
        // Staggered Spiral Nova Ring (gentler count on early W3/W6 bosses so LV 1 starters can dodge cleanly)
        const count = isEarlyBoss
          ? (b.phase2 ? 10 : 8)
          : (b.phase2 ? (isTeleporter ? 18 : 16) : (isTeleporter ? 14 : 12));
        b.spiralAngle += 0.42;
        for (let i = 0; i < count; i++) {
          const ang = b.spiralAngle + (Math.PI * 2 * i) / count;
          this._spawnEnemyShot(b.x, b.y, ang, b.phase2 ? (isEarlyBoss ? 250 : 315) : (isEarlyBoss ? 225 : 275), type, shotDmg);
          if (b.phase2 && !isEarlyBoss && i % 2 === 0) {
            this._spawnEnemyShot(b.x, b.y, ang + Math.PI / count, 235, type, shotDmg);
          }
        }
        b.attackTimer = 1.45 * cdScale;
      } else if (pattern === 1) {
        // Aimed Elemental Spread (3-way/5-way on early bosses -> 5-way/7-way on later bosses)
        const half = isEarlyBoss ? (b.phase2 ? 2 : 1) : (b.phase2 ? 3 : 2);
        const step = b.phase2 ? 0.16 : 0.19;
        const spd = isEarlyBoss ? (b.phase2 ? 320 : 280) : (b.phase2 ? 405 : 345);
        for (let k = -half; k <= half; k++) {
          this._spawnEnemyShot(b.x, b.y, aim + k * step, spd, type, shotDmg);
        }
        b.attackTimer = 1.2 * cdScale;
      } else if (pattern === 2) {
        // Signature Special: Teleport ambush (Mewtwo/Giratina/Arceus/Dialga/Palkia/Mega Mewtwo Y) or Trail-Dropping Lunge
        if (isTeleporter) {
          this._burstParticles(b.x, b.y, b.bossAccent || '#ec4899', 26, 220);
          b.x = 110 + Math.random() * (this.width - 220);
          b.y = 95 + Math.random() * (this.height - 190);
          this._burstParticles(b.x, b.y, b.bossAccent || '#ec4899', 26, 220);
          const ringN = b.phase2 ? 14 : 10;
          const postAim = Math.atan2(this.player.y - b.y, this.player.x - b.x);
          for (let i = 0; i < ringN; i++) {
            this._spawnEnemyShot(b.x, b.y, postAim + (Math.PI * 2 * i) / ringN, b.phase2 ? 335 : 300, type, shotDmg);
          }
          b.attackTimer = 1.45 * cdScale;
        } else {
          b.chargeTimer = b.phase2 ? 0.52 : 0.46;
          b.lungeTrailTimer = isEarlyBoss ? 0.18 : 0.08;
          const lungeSpd = isEarlyBoss ? (b.phase2 ? 410 : 365) : (b.phase2 ? 535 : 465);
          b.chargeVx = Math.cos(aim) * lungeSpd;
          b.chargeVy = Math.sin(aim) * lungeSpd;
          b.attackTimer = 1.5 * cdScale;
        }
      } else {
        // Crossfire / Rotating Star Curtain + Telegraphed Ground Hazard Strikes
        const arms = isEarlyBoss ? (b.phase2 ? 5 : 4) : (b.phase2 ? 8 : 6);
        b.spiralAngle += 0.28;
        for (let a = 0; a < arms; a++) {
          const baseAng = b.spiralAngle + (Math.PI * 2 * a) / arms;
          this._spawnEnemyShot(b.x, b.y, baseAng, isEarlyBoss ? 275 : 340, type, shotDmg);
          if (!isEarlyBoss) {
            this._spawnEnemyShot(b.x, b.y, baseAng + 0.08, 265, type, shotDmg);
          }
        }
        // Spawn telegraphed red hazard circles near the player (1 on early bosses, 2-3 later)
        const hzCount = isEarlyBoss ? 1 : (b.phase2 ? 3 : 2);
        for (let h = 0; h < hzCount; h++) {
          const ox = h === 0 ? 0 : (Math.random() - 0.5) * 210;
          const oy = h === 0 ? 0 : (Math.random() - 0.5) * 210;
          this.bossHazards.push({
            x: Math.max(60, Math.min(this.width - 60, this.player.x + ox)),
            y: Math.max(60, Math.min(this.height - 60, this.player.y + oy)),
            radius: isEarlyBoss ? 48 : (b.phase2 ? 64 : 54),
            timer: isEarlyBoss ? 1.35 : (b.phase2 ? 1.05 : 1.2),
            maxTimer: isEarlyBoss ? 1.35 : (b.phase2 ? 1.05 : 1.2),
            damage: shotDmg + (isEarlyBoss ? 4 : 8),
            color: b.bossAccent || '#ef4444',
          });
        }
        b.attackTimer = 1.35 * cdScale;
      }
    }
  }

  _updateBossHazards(dt) {
    const p = this.player;
    for (let i = this.bossHazards.length - 1; i >= 0; i--) {
      const hz = this.bossHazards[i];
      hz.timer -= dt;
      if (hz.timer <= 0) {
        this._addShockwave(hz.x, hz.y, hz.radius * 1.25, hz.color, 0.35, 5);
        this._burstParticles(hz.x, hz.y, hz.color, 18, 190);
        if (p && Math.hypot(p.x - hz.x, p.y - hz.y) < hz.radius + p.radius * 0.65) {
          this._damagePlayer(hz.damage);
        }
        this.bossHazards.splice(i, 1);
      }
    }
  }

  _drawBossHazards(ctx) {
    for (const hz of this.bossHazards) {
      const prog = 1 - Math.max(0, hz.timer / hz.maxTimer);
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${0.12 + prog * 0.24})`;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner expanding fill showing exact detonation timing
      ctx.fillStyle = `rgba(251, 191, 36, ${0.18 + prog * 0.28})`;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, Math.max(4, hz.radius * prog), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = prog > 0.78 ? '#fef08a' : '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _spawnEnemyShot(x, y, angle, speed, type, damage) {
    this.enemyProjectiles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 7,
      type,
      damage,
      life: 4.0,
    });
  }

  _updateEnemyProjectiles(dt) {
    const p = this.player;
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.y += ep.vy * dt;
      ep.life -= dt;

      if (
        ep.life <= 0 ||
        ep.x < -30 || ep.x > this.width + 30 ||
        ep.y < -30 || ep.y > this.height + 30
      ) {
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      // Check collision against Ice Pillar / Snowman Cover props (blocks enemy bullets!)
      let blockedByCover = false;
      if (this.props && this.props.length > 0) {
        for (let pi = this.props.length - 1; pi >= 0; pi--) {
          const prop = this.props[pi];
          if (prop.kind !== 'cover') continue;
          if (Math.hypot(ep.x - prop.x, ep.y - prop.y) < prop.radius + ep.radius) {
            prop.hp -= 1;
            prop.hitFlash = 0.12;
            this._burstParticles(ep.x, ep.y, '#bae6fd', 5, 90);
            if (prop.hp <= 0) {
              this._burstParticles(prop.x, prop.y, '#e0f2fe', 16, 160);
              this._addFloatingText(prop.x, prop.y - 18, '❄️ SHATTERED', '#7dd3fc', 12);
              this.props.splice(pi, 1);
              if (!this.coverRespawnTimers) this.coverRespawnTimers = [];
              const activeNow = this.props.filter((pr) => pr.kind === 'cover').length;
              const totalTracked = activeNow + this.coverRespawnTimers.length + (this.santaDelivery ? 1 : 0);
              if (totalTracked < (this.maxCovers || 2)) {
                this.coverRespawnTimers.push(4.5 + Math.random() * 4.0);
              }
            }
            blockedByCover = true;
            break;
          }
        }
      }
      if (blockedByCover) {
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      if (Math.hypot(ep.x - p.x, ep.y - p.y) < p.radius + ep.radius - 4) {
        this._damagePlayer(ep.damage);
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  _damagePlayer(rawDmg) {
    const p = this.player;
    if (!p || p.invuln > 0) return;

    const synArmor = this.partySynergy?.armorBonus || 0;
    const totalArmor = Math.min(0.70, p.armor + synArmor);
    const dmg = Math.max(3, Math.round(rawDmg * (1 - totalArmor)));
    p.hp = Math.max(0, p.hp - dmg);

    // Focus Sash Held Item: survive 1 lethal hit per run at 1 HP with 2.0s invuln!
    if (p.hp <= 0 && this.heldItems && this.heldItems.has('focus-sash') && !this.focusSashUsed) {
      this.focusSashUsed = true;
      p.hp = 1;
      p.invuln = 2.0;
      p.hitFlash = 0.25;
      this.sound.playWaveClear();
      this._addShockwave(p.x, p.y, 160, '#fbbf24', 0.45, 6);
      this._burstParticles(p.x, p.y, '#fbbf24', 28, 240);
      this._addFloatingText(p.x, p.y - 42, '🎗️ FOCUS SASH SAVED YOU!', '#fbbf24', 16);
      this._syncHud();
      return;
    }

    p.invuln = 0.72;
    p.hitFlash = 0.2;
    this.combo = 0;

    this.sound.playHurt();
    this._addShake(8, 0.22);
    this._burstParticles(p.x, p.y, '#ef4444', 16, 190);
    this._addFloatingText(p.x, p.y - 30, `-${dmg}`, '#ef4444', 16);
    this._syncHud();

    if (p.hp <= 0) {
      const faintedName = p.poke.name;
      this._burstParticles(p.x, p.y, '#ef4444', 32, 260);
      this._addFloatingText(p.x, p.y - 36, `${faintedName.toUpperCase()} FAINTED!`, '#ef4444', 16);

      // Remove fainted Pokémon from active party; its Summon Ball becomes available again on enemy kills
      const faintedId = p.id;
      this.faintedHeroIds.add(faintedId);
      this.party.splice(this.activePartyIndex, 1);

      if (this.party.length > 0) {
        // Automatically switch to the next living Pokémon!
        this.activePartyIndex = this.activePartyIndex % this.party.length;
        this._syncPlayerFromActiveMember(true);
        this.player.invuln = 1.25;
        this.enemyProjectiles = [];
        const col = getTypeColor(this.player.kit.attackType).main;
        this.sound.playCry(this.player.poke.assets.cry, 0.5);
        this._addShockwave(this.player.x, this.player.y, 140, col, 0.35, 5);
        this._addFloatingText(this.player.x, this.player.y - 54, `GO, ${this.player.poke.name.toUpperCase()}!`, col, 16);
        this._syncHud();
        return;
      }

      // All Pokémon in party are dead — Game Over!
      this._clearInputs();
      this.state = 'gameover';
      this.callbacks.onGameOver?.({
        score: this.score,
        pointsEarned: this.pointsEarned,
        kills: this.kills,
        bossesDefeated: this.bossesDefeated,
        participatedHeroIds: Array.from(this.participatedHeroIds),
        expHeroId: p.baseHeroId || p.poke.id,
        difficultyId: this.difficultyId,
        ultimateMode: this.ultimateMode,
        wave: this.wave,
        hero: p.poke,
      });
    }
  }

  _extendAllyDuration(seconds = 3.5) {
    if (!this.ally) return;
    const maxCap = 24.0;
    this.ally.life = Math.min(maxCap, this.ally.life + seconds);
    this.ally.maxLife = Math.max(this.ally.maxLife, this.ally.life);
    this._addShockwave(this.ally.x, this.ally.y, 70, '#fbbf24', 0.26, 3);
    this._addFloatingText(this.ally.x, this.ally.y - 44, `+${seconds}s ALLY!`, '#fbbf24', 13);
  }

  _updatePickups(dt) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      pk.bob += dt * 4;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }

      const d = Math.hypot(p.x - pk.x, p.y - pk.y);
      const dAlly = this.ally ? Math.hypot(this.ally.x - pk.x, this.ally.y - pk.y) : Infinity;
      // Gentle magnet pull when close to player (or ally for energy orbs)
      if (d < 110) {
        pk.x += ((p.x - pk.x) / (d || 1)) * 240 * dt;
        pk.y += ((p.y - pk.y) / (d || 1)) * 240 * dt;
      } else if (this.ally && pk.kind !== 'summon' && pk.kind !== 'mega_evolve' && dAlly < 85) {
        pk.x += ((this.ally.x - pk.x) / (dAlly || 1)) * 210 * dt;
        pk.y += ((this.ally.y - pk.y) / (dAlly || 1)) * 210 * dt;
      }

      const caughtByPlayer = d < p.radius + 16;
      const caughtByAlly = this.ally && pk.kind !== 'summon' && pk.kind !== 'mega_evolve' && dAlly < 34;

      if (caughtByPlayer || caughtByAlly) {
        this.sound.playPickup();
        if (pk.kind === 'mega_evolve') {
          const choices = this._getMegaEligiblePartyChoices();
          if (choices.length === 1) {
            this._applyTempMegaEvolution(choices[0].megaId, choices[0].partyIndex);
          } else if (choices.length > 1 && this.callbacks.onMegaStonePick) {
            this._clearInputs();
            this.state = 'upgrade';
            this.callbacks.onMegaStonePick(choices);
          } else if (choices.length > 1) {
            this._applyTempMegaEvolution(choices[0].megaId, choices[0].partyIndex);
          } else {
            p.hp = Math.min(p.maxHp, p.hp + 35);
            p.ult = Math.min(100, p.ult + 35);
            this._addFloatingText(p.x, p.y - 26, '✨ +35 HP & SKILL!', '#f472b6', 14);
          }
        } else if (pk.kind === 'summon' && pk.summonId) {
          const alreadyOwned = this.party.some((m) => m.id === pk.summonId);
          if (!alreadyOwned) {
            const wasFainted = this.faintedHeroIds.delete(pk.summonId);
            const newMember = this._createPartyMember(pk.summonId, 35);
            this.party.push(newMember);
            const col = getTypeColor(newMember.kit.attackType).main;
            this.sound.playCry(newMember.poke.assets.cry, 0.45);
            this._addShockwave(pk.x, pk.y, 120, col, 0.35, 4);
            this._burstParticles(pk.x, pk.y, col, 22, 220);
            const verb = wasFainted ? 'REVIVED' : 'CAPTURED';
            const hint = this.touchMode ? 'TAP SWITCH' : '[R] SWITCH';
            this._addFloatingText(p.x, p.y - 34, `${verb} ${newMember.poke.name.toUpperCase()}! ${hint}`, '#fbbf24', 15);
          } else {
            p.hp = Math.min(p.maxHp, p.hp + 25);
            this._addFloatingText(p.x, p.y - 26, '+25 HP BONUS', '#22c55e', 14);
          }
        } else if (pk.kind === 'heal') {
          p.hp = Math.min(p.maxHp, p.hp + 24);
          this._addFloatingText(p.x, p.y - 26, '+24 HP BERRY', '#22c55e', 14);
          this._extendAllyDuration(3.5);
        } else if (pk.kind === 'ult') {
          const mpGain = Math.max(5, Math.round(12 * this._getSkillChargeDamping(this._getWaveEnemyLevel(this.wave))));
          p.ult = Math.min(100, p.ult + mpGain);
          if (this.secondSkill) {
            this.secondSkillCharge = Math.min(100, this.secondSkillCharge + mpGain);
          }
          if (this.ally) {
            this.ally.ult = Math.min(100, (this.ally.ult || 0) + 25);
          }
          this._addFloatingText(p.x, p.y - 26, `+${mpGain}% MP/SKILL`, '#ec4899', 14);
          this._extendAllyDuration(3.5);
        } else {
          this.score += 120;
          const candyPts = 8;
          this.pointsEarned += candyPts;
          this.callbacks.onPointsEarned?.(candyPts);
          p.boostTimer = 5.0;
          this._addFloatingText(p.x, p.y - 26, 'RARE CANDY! +FIRE RATE', '#38bdf8', 14);
          this._extendAllyDuration(3.5);
        }
        this.pickups.splice(i, 1);
        this._syncHud();
      }
    }
  }

  _updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].life -= dt;
      if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].life -= dt;
      if (this.shockwaves[i].life <= 0) this.shockwaves.splice(i, 1);
    }
    if (this.skillFlash.alpha > 0) {
      this.skillFlash.alpha = Math.max(0, this.skillFlash.alpha - dt * 1.15);
    }
    for (const sf of this.snowflakes) {
      sf.y += sf.vy * dt;
      sf.x += (sf.vx + Math.sin(this.elapsed * 1.4 + sf.phase) * 16) * dt;
      if (sf.y > this.height + 10) {
        sf.y = -10;
        sf.x = Math.random() * this.width;
      }
      if (sf.x < -10) sf.x = this.width + 10;
      if (sf.x > this.width + 10) sf.x = -10;
    }
  }

  _syncHud() {
    if (!this.player) return;
    this._saveActiveMemberFromPlayer();
    this.callbacks.onHudUpdate?.({
      heroId: this.player.id,
      heroName: this.player.poke.name,
      heroLevel: this.player.level || 1,
      heroArtwork: this.player.poke.assets.artwork,
      heroColor: getTypeColor(this.player.kit.attackType).main,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      ult: Math.floor(this.player.ult),
      skillName: this.player.kit.ultName,
      skillIcon: this.player.kit.ultIcon,
      secondSkill: this.secondSkill
        ? {
            id: this.secondSkill.id,
            name: this.secondSkill.name,
            icon: this.secondSkill.icon,
            color: this.secondSkill.color,
            charge: Math.floor(this.secondSkillCharge),
          }
        : null,
      allySummon: {
        unlocked: this.wave >= 10,
        hasBenched: this.party.length > 1,
        active: this.ally
          ? {
              name: this.ally.poke.name,
              remaining: Math.ceil(this.ally.life),
              ratio: Math.max(0, this.ally.life / this.ally.maxLife),
            }
          : null,
        cooldown: Math.ceil(this.allyCooldown),
        ready: this.wave >= 10 && this.party.length > 1 && !this.ally && this.allyCooldown <= 0,
      },
      dashReady: this.player.dashTimer <= 0,
      dashRatio: 1 - Math.min(1, this.player.dashTimer / this.player.dashCooldown),
      party: this.party.map((m, idx) => ({
        id: m.id,
        name: m.poke.name,
        artwork: m.poke.assets.artwork,
        hp: Math.ceil(m.hp),
        maxHp: m.maxHp,
        color: getTypeColor(m.kit.attackType).main,
        active: idx === this.activePartyIndex,
      })),
      wave: this.wave,
      maxWaves: this.maxWaves,
      difficultyId: this.difficultyId,
      ultimateMode: this.ultimateMode,
      weather: this.weather || WAVE_WEATHERS.clear,
      partySynergy: this.partySynergy || { labels: [] },
      runDuration: Math.floor(this.runDuration || 0),
      focusSashReady: !!(this.heldItems && this.heldItems.has('focus-sash') && !this.focusSashUsed),
      isShiny: !!(this.shinyIds && this.shinyIds.has(this.player.id)),
      score: this.score,
      pointsEarned: this.pointsEarned,
      boostTimer: Math.ceil(this.player.boostTimer || 0),
      kills: this.kills,
      combo: this.combo,
      remaining: this.enemies.length + this.spawnQueue.length,
      boss: this.activeBoss
        ? {
            name: this.activeBoss.poke.name,
            title: this.activeBoss.phase2 ? `${this.activeBoss.bossTitle} · 🔥 ENRAGED` : this.activeBoss.bossTitle,
            hp: Math.max(0, Math.ceil(this.activeBoss.hp)),
            maxHp: this.activeBoss.maxHp,
            accent: this.activeBoss.bossAccent,
            types: this.activeBoss.poke.types,
            phase2: !!this.activeBoss.phase2,
          }
        : null,
    });
  }

  _render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTime > 0 && this.shakeMag > 0) {
      const sx = (Math.random() - 0.5) * this.shakeMag * 2;
      const sy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(sx, sy);
    }

    this._drawArena(ctx);

    if (this.state !== 'menu' && this.player) {
      this._drawSkillEffectsBack(ctx);
      this._drawBossHazards(ctx);
      this._drawProps(ctx);
      this._drawPickups(ctx);
      this._drawAfterimages(ctx);
      this._drawAutoAimReticle(ctx);
      this._drawEnemies(ctx);
      this._drawAlly(ctx);
      this._drawPlayer(ctx);
      this._drawProjectiles(ctx);
      this._drawEnemyProjectiles(ctx);
      this._drawSkillEffectsFront(ctx);
      this._drawSantaSleigh(ctx);
      this._drawShockwaves(ctx);
      this._drawLightningArcs(ctx);
      this._drawParticles(ctx);
      this._drawFloatingTexts(ctx);
      this._drawSnow(ctx);
      this._drawOffscreenIndicators(ctx);
      this._drawLowHpVignette(ctx);
      this._drawSkillFlash(ctx);
      this._drawTouchOverlay(ctx);
      this._drawCrosshair(ctx);
    } else {
      this._drawSnow(ctx);
    }

    ctx.restore();
  }

  _drawProps(ctx) {
    if (!this.props || this.props.length === 0) return;
    for (const prop of this.props) {
      if (prop.hitFlash > 0) prop.hitFlash = Math.max(0, prop.hitFlash - 0.016);
      ctx.save();
      ctx.translate(prop.x, prop.y);

      if (prop.kind === 'cover') {
        // Christmas Cover Barriers: Snowman, Peppermint Pillar, or Frost Crystal
        const r = prop.radius;
        const hpRatio = Math.max(0, prop.hp / prop.maxHp);
        if (prop.life !== undefined && prop.life < 2.5) {
          ctx.globalAlpha = 0.45 + Math.abs(Math.sin(this.elapsed * 9)) * 0.5;
        }
        const flash = prop.hitFlash > 0;
        const variant = prop.variant || 'snowman';
        const dropY = prop.dropOffset || 0;

        // Shared frosty ground halo + contact shadow (stays on ground as barrier drops in)
        ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.78, r * 1.22, r * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.78, r * 0.9, r * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();

        if (dropY > 0) ctx.translate(0, -dropY);

        if (variant === 'snowman') {
          // Bottom snowball (shaded 3D white -> ice-blue)
          const botGrad = ctx.createRadialGradient(-4, r * 0.18, 2, 0, r * 0.28, r * 0.72);
          botGrad.addColorStop(0, '#ffffff');
          botGrad.addColorStop(1, flash ? '#fef08a' : '#bae6fd');
          ctx.fillStyle = botGrad;
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, r * 0.28, r * 0.66, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Coal buttons
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, r * 0.16, 2, 0, Math.PI * 2);
          ctx.arc(0, r * 0.42, 2, 0, Math.PI * 2);
          ctx.fill();

          // Red knit scarf + fluttering tail
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-r * 0.44, -r * 0.18, r * 0.88, 5.5);
          ctx.beginPath();
          ctx.moveTo(r * 0.22, -r * 0.14);
          ctx.lineTo(r * 0.56, r * 0.12);
          ctx.lineTo(r * 0.36, r * 0.22);
          ctx.lineTo(r * 0.1, -r * 0.08);
          ctx.closePath();
          ctx.fill();

          // Head snowball
          const headGrad = ctx.createRadialGradient(-3, -r * 0.56, 2, 0, -r * 0.48, r * 0.5);
          headGrad.addColorStop(0, '#ffffff');
          headGrad.addColorStop(1, flash ? '#fef08a' : '#cfeffd');
          ctx.fillStyle = headGrad;
          ctx.beginPath();
          ctx.arc(0, -r * 0.46, r * 0.46, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Coal eyes
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(-4.2, -r * 0.54, 1.8, 0, Math.PI * 2);
          ctx.arc(4.2, -r * 0.54, 1.8, 0, Math.PI * 2);
          ctx.fill();

          // Orange carrot nose
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.46);
          ctx.lineTo(9, -r * 0.38);
          ctx.lineTo(0, -r * 0.32);
          ctx.closePath();
          ctx.fill();

          // Classic black top hat with crimson holiday band
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-r * 0.56, -r * 0.92, r * 1.12, 4);
          ctx.fillRect(-r * 0.36, -r * 1.38, r * 0.72, r * 0.48);
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-r * 0.36, -r * 1.04, r * 0.72, 3.5);
        } else if (variant === 'candy_pillar') {
          // Festive Peppermint Candy-Cane Pillar with Holly Snow Cap
          const w = r * 0.96;
          const h = r * 1.55;
          ctx.save();
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(-w / 2, -h * 0.52, w, h, 8);
          } else {
            ctx.rect(-w / 2, -h * 0.52, w, h);
          }
          ctx.fillStyle = flash ? '#fef08a' : '#f8fafc';
          ctx.fill();
          ctx.clip();

          // Diagonal crimson peppermint stripes
          ctx.fillStyle = '#dc2626';
          for (let s = -h; s < h * 1.4; s += 11) {
            ctx.beginPath();
            ctx.moveTo(-w, s);
            ctx.lineTo(w, s - 12);
            ctx.lineTo(w, s - 6);
            ctx.lineTo(-w, s + 6);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Crisp pillar outline
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(-w / 2, -h * 0.52, w, h, 8);
          } else {
            ctx.rect(-w / 2, -h * 0.52, w, h);
          }
          ctx.stroke();

          // Fluffy snow cap + holly leaves & red berries on top
          ctx.fillStyle = '#f0f9ff';
          ctx.beginPath();
          ctx.ellipse(0, -h * 0.52, w * 0.62, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#16a34a';
          ctx.beginPath();
          ctx.ellipse(-6, -h * 0.64, 6, 3.2, -0.45, 0, Math.PI * 2);
          ctx.ellipse(6, -h * 0.64, 6, 3.2, 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(0, -h * 0.64, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Multi-faceted 3D Frost Crystal Spire
          ctx.fillStyle = flash ? '#ffffff' : '#38bdf8';
          ctx.beginPath();
          ctx.moveTo(-r * 0.72, -r * 0.32);
          ctx.lineTo(-r * 0.25, -r * 0.05);
          ctx.lineTo(-r * 0.35, r * 0.72);
          ctx.lineTo(-r * 0.92, r * 0.52);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = flash ? '#ffffff' : '#0284c7';
          ctx.beginPath();
          ctx.moveTo(r * 0.74, -r * 0.28);
          ctx.lineTo(r * 0.92, r * 0.52);
          ctx.lineTo(r * 0.35, r * 0.72);
          ctx.lineTo(r * 0.25, -r * 0.05);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = flash ? '#ffffff' : '#bae6fd';
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.18);
          ctx.lineTo(-r * 0.56, -r * 0.22);
          ctx.lineTo(-r * 0.42, r * 0.76);
          ctx.lineTo(0, r * 0.84);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = flash ? '#e0f2fe' : '#0ea5e9';
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.18);
          ctx.lineTo(r * 0.56, -r * 0.22);
          ctx.lineTo(r * 0.42, r * 0.76);
          ctx.lineTo(0, r * 0.84);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.12);
          ctx.lineTo(0, r * 0.76);
          ctx.stroke();

          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.18);
          ctx.lineTo(r * 0.56, -r * 0.22);
          ctx.lineTo(r * 0.42, r * 0.76);
          ctx.lineTo(-r * 0.42, r * 0.76);
          ctx.lineTo(-r * 0.56, -r * 0.22);
          ctx.closePath();
          ctx.stroke();
        }

        // Slim durability bar when chipped by enemy bullets
        if (hpRatio < 1) {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.75)';
          ctx.fillRect(-16, r + 5, 32, 4);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-16, r + 5, 32 * hpRatio, 4);
        }
      } else if (prop.kind === 'crate') {
        // High-Visibility Interactive Mystery Christmas Gift Box (Shoot to open!)
        const pulse = 1 + Math.sin(this.elapsed * 5.5 + prop.x) * 0.12;
        const bob = Math.sin(this.elapsed * 4.5 + prop.x) * 3.5;
        const r = prop.radius * 1.05;
        const flash = prop.hitFlash > 0;

        // 1. Pulsing golden beacon aura on floor so it stands out immediately
        const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.1 * pulse);
        aura.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
        aura.addColorStop(0.6, 'rgba(251, 191, 36, 0.12)');
        aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Dashed gold target ring on floor
        ctx.save();
        ctx.rotate(this.elapsed * 1.1);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Ground shadow
        ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.92, r * 1.0, r * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting golden twinkle stars
        ctx.fillStyle = '#fef08a';
        for (let s = 0; s < 3; s++) {
          const ang = this.elapsed * 2.6 + (Math.PI * 2 * s) / 3;
          const sx = Math.cos(ang) * (r * 1.5);
          const sy = Math.sin(ang) * (r * 1.1) + bob * 0.4;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Box body with bob & hit squash-wobble
        ctx.translate(0, bob);
        if (flash) {
          ctx.scale(1.14, 0.88);
        }

        // Main crimson box body with subtle 3D shading
        const bodyGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.85);
        bodyGrad.addColorStop(0, flash ? '#fef08a' : '#ef4444');
        bodyGrad.addColorStop(1, flash ? '#fde047' : '#991b1b');
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(-r * 0.92, -r * 0.45, r * 1.84, r * 1.32, 5);
        } else {
          ctx.rect(-r * 0.92, -r * 0.45, r * 1.84, r * 1.32);
        }
        ctx.fill();
        ctx.stroke();

        // Overhanging 3D Gift Lid
        ctx.fillStyle = flash ? '#ffffff' : '#dc2626';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(-r * 1.04, -r * 0.88, r * 2.08, r * 0.5, 4);
        } else {
          ctx.rect(-r * 1.04, -r * 0.88, r * 2.08, r * 0.5);
        }
        ctx.fill();
        ctx.stroke();

        // Gold Satin Ribbons (vertical + horizontal)
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-4, -r * 0.88, 8, r * 1.75);
        ctx.fillRect(-r * 0.92, r * 0.08, r * 1.84, 6);

        // Fluffy Double-Loop Gold Bow on top
        ctx.strokeStyle = '#fef08a';
        ctx.fillStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-7, -r * 1.02, 7, 4.5, -0.35, 0, Math.PI * 2);
        ctx.ellipse(7, -r * 1.02, 7, 4.5, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -r * 0.95, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#fef9c3';
        ctx.fill();

        // 3. Crisp floating "GIFT" pill label so players instantly recognize it's interactive!
        ctx.font = '900 9.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(-24, -r * 1.82, 48, 15, 7);
        } else {
          ctx.rect(-24, -r * 1.82, 48, 15);
        }
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillText('✨ GIFT', 0, -r * 1.82 + 11);

        // 4-pip HP bar underneath when hit
        if (prop.hp < prop.maxHp) {
          const hpRatio = Math.max(0, prop.hp / prop.maxHp);
          ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
          ctx.fillRect(-16, r + 4, 32, 4.5);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-16, r + 4, 32 * hpRatio, 4.5);
        }
      }
      ctx.restore();
    }
  }

  _drawSantaSleigh(ctx) {
    const s = this.santaDelivery;
    if (!s) return;
    const bob = Math.sin(this.elapsed * 8) * 5;
    const gallop = Math.sin(this.elapsed * 16);

    ctx.save();
    ctx.translate(s.x, s.y + bob);
    if (s.dir < 0) ctx.scale(-1, 1);

    // Subtle aerial shadow below the flying sleigh
    ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
    ctx.beginPath();
    ctx.ellipse(18, 42, 68, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden harness reins connecting sleigh to the two flying reindeer
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -4);
    ctx.quadraticCurveTo(34, 4, 86, -4);
    ctx.stroke();

    // Draw 2 galloping reindeer (rear deer at x=46, Rudolph lead deer at x=84)
    const drawReindeer = (rx, ry, isRudolph, phaseShift) => {
      const legSwing = Math.sin(this.elapsed * 16 + phaseShift) * 5;
      ctx.save();
      ctx.translate(rx, ry + Math.sin(this.elapsed * 10 + phaseShift) * 2.5);

      // Galloping legs
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-7, 5);
      ctx.lineTo(-10 - legSwing, 15);
      ctx.moveTo(7, 5);
      ctx.lineTo(10 + legSwing, 15);
      ctx.stroke();

      // Reindeer body
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 6.5, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Cream belly & tail
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(0, 4.5, 8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(-13, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Neck & head
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(7, -1);
      ctx.lineTo(13, -10);
      ctx.lineTo(19, -7);
      ctx.lineTo(13, 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(16, -9, 6, 4, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Antlers
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(13, -12);
      ctx.lineTo(10, -21);
      ctx.moveTo(11, -17);
      ctx.lineTo(15, -19);
      ctx.moveTo(15, -12);
      ctx.lineTo(16, -20);
      ctx.stroke();

      // Red festive collar
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(7, -3);
      ctx.lineTo(13, 1);
      ctx.stroke();

      // Rudolph's glowing red nose!
      if (isRudolph) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.beginPath();
        ctx.arc(22, -8, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(22, -8, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawReindeer(44, 0, false, 1.4);
    drawReindeer(82, -3, true, 0);

    // Curved gold sleigh runners
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-36, 15);
    ctx.lineTo(10, 15);
    ctx.quadraticCurveTo(22, 15, 22, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.lineTo(-26, 15);
    ctx.moveTo(0, 8);
    ctx.lineTo(0, 15);
    ctx.stroke();

    // Gift sack in back of sleigh
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-22, -6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-26, -15, 7, 6);

    // Santa Claus riding in the sleigh
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-5, -8, 9, 0, Math.PI * 2);
    ctx.fill();
    // Santa face & fluffy white beard
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(-4, -18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(-3, -14, 5.5, 0, Math.PI);
    ctx.fill();
    // Santa hat
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-10, -21);
    ctx.quadraticCurveTo(-5, -31, 4, -26);
    ctx.lineTo(2, -21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-10, -22, 12, 3);
    ctx.beginPath();
    ctx.arc(5, -26, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Crimson & gold sleigh hull
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, -8);
    ctx.quadraticCurveTo(-36, 10, -18, 10);
    ctx.lineTo(10, 10);
    ctx.quadraticCurveTo(18, 10, 16, -6);
    ctx.lineTo(6, -6);
    ctx.quadraticCurveTo(2, 2, -16, 2);
    ctx.lineTo(-26, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawAutoAimReticle(ctx) {
    if (!this.touchMode || !this.autoAimTarget || this.autoAimTarget.hp <= 0) return;
    const t = this.autoAimTarget;
    const pulse = 1 + Math.sin(this.elapsed * 9) * 0.1;
    const r = (t.radius + 9) * pulse;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(this.elapsed * 1.8);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i;
      ctx.beginPath();
      ctx.arc(0, 0, r, a - 0.25, a + 0.25);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawOffscreenIndicators(ctx) {
    const targets = [];
    if (this.activeBoss && this.activeBoss.hp > 0) {
      targets.push({ x: this.activeBoss.x, y: this.activeBoss.y, color: '#ef4444', label: 'BOSS' });
    }
    for (const pk of this.pickups || []) {
      if (pk.kind === 'summon') {
        targets.push({ x: pk.x, y: pk.y, color: '#fbbf24', label: 'BALL' });
      }
    }
    const pad = 26;
    for (const t of targets) {
      if (t.x >= pad && t.x <= this.width - pad && t.y >= pad && t.y <= this.height - pad) continue;
      const cx = this.width / 2;
      const cy = this.height / 2;
      const ang = Math.atan2(t.y - cy, t.x - cx);
      const ex = Math.max(pad, Math.min(this.width - pad, t.x));
      const ey = Math.max(pad, Math.min(this.height - pad, t.y));
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(ang);
      ctx.fillStyle = t.color;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  _drawLowHpVignette(ctx) {
    const p = this.player;
    if (!p || p.hp <= 0) return;
    const ratio = p.hp / Math.max(1, p.maxHp);
    if (ratio > 0.26) return;
    const pulse = 0.22 + Math.sin(this.elapsed * 7.5) * 0.12;
    const grad = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      Math.min(this.width, this.height) * 0.32,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.72
    );
    grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    grad.addColorStop(1, `rgba(220, 38, 38, ${pulse})`);
    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  _drawChristmasTree(ctx, x, y, scale = 1, seed = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft snow mound under tree
    ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(-6, 18, 12, 16);

    // 3 layered evergreen tiers with snowy tips
    const tiers = [
      { yTop: -44, yBot: -10, w: 22 },
      { yTop: -26, yBot: 8, w: 32 },
      { yTop: -6, yBot: 24, w: 40 },
    ];
    for (const t of tiers) {
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.moveTo(0, t.yTop);
      ctx.lineTo(-t.w, t.yBot);
      ctx.lineTo(t.w, t.yBot);
      ctx.closePath();
      ctx.fill();

      // Subtle snow frost edge
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-t.w + 4, t.yBot - 2);
      ctx.quadraticCurveTo(0, t.yBot + 4, t.w - 4, t.yBot - 2);
      ctx.stroke();
    }

    // Glowing gold star topper (lightweight concentric halo instead of expensive shadowBlur)
    const starGlow = 0.75 + 0.25 * Math.sin(this.elapsed * 4 + seed);
    ctx.fillStyle = `rgba(251, 191, 36, ${starGlow * 0.28})`;
    ctx.beginPath();
    ctx.arc(0, -48, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(253, 224, 71, ${starGlow})`;
    ctx.beginPath();
    ctx.arc(0, -48, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling tree ornaments
    const ornaments = [
      [-10, -16, '#ef4444'], [9, -12, '#fbbf24'],
      [-18, 2, '#38bdf8'], [0, -2, '#ef4444'], [17, 4, '#fbbf24'],
      [-24, 16, '#fbbf24'], [-8, 14, '#38bdf8'], [12, 16, '#ef4444'], [25, 17, '#4ade80'],
    ];
    ornaments.forEach(([ox, oy, col], idx) => {
      const tw = 0.5 + 0.5 * Math.sin(this.elapsed * 3.8 + seed + idx * 0.9);
      ctx.globalAlpha = tw;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(ox, oy, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Mini wrapped gift boxes under the tree
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-26, 22, 14, 12);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-20, 22, 3, 12);
    ctx.fillRect(-26, 27, 14, 2.5);

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(14, 24, 13, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(19, 24, 3, 10);
    ctx.restore();
  }

  _drawFairyLightGarland(ctx, y, count) {
    const colors = ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8', '#f472b6'];
    const margin = 16;
    const span = this.width - margin * 2;
    ctx.save();
    // Subtle dark wire scallops
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x1 = margin + (span * i) / count;
      const x2 = margin + (span * (i + 1)) / count;
      const xm = (x1 + x2) / 2;
      if (i === 0) ctx.moveTo(x1, y);
      ctx.quadraticCurveTo(xm, y + 12, x2, y);
    }
    ctx.stroke();

    // Glowing bulbs (lightweight concentric glow — avoids 30+ GPU shadowBlur passes/frame)
    for (let i = 0; i <= count; i++) {
      const bx = margin + (span * i) / count;
      const by = y + (i % 2 === 1 ? 6 : 2);
      const col = colors[i % colors.length];
      const tw = 0.55 + 0.45 * Math.sin(this.elapsed * 4.2 + i * 0.85);
      ctx.globalAlpha = tw * 0.28;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawArena(ctx) {
    // Festive Christmas midnight evergreen & winter sky gradient
    const cx = this.width / 2;
    const cy = this.height / 2;
    const bossAccent = this.activeBoss ? this.activeBoss.bossAccent : '#ef4444';

    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, Math.max(this.width, this.height) * 0.78);
    grad.addColorStop(0, '#10302b');
    grad.addColorStop(0.52, '#0a1c28');
    grad.addColorStop(1, '#060c18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Soft Northern Lights (Aurora Borealis) ribbons across upper winter sky
    ctx.save();
    const auroraY = this.height * 0.16;
    const waveShift = Math.sin(this.elapsed * 0.6) * 24;
    const aurGrad = ctx.createLinearGradient(0, auroraY - 60, this.width, auroraY + 90);
    aurGrad.addColorStop(0, 'rgba(34, 197, 94, 0)');
    aurGrad.addColorStop(0.28, 'rgba(34, 197, 94, 0.11)');
    aurGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
    aurGrad.addColorStop(0.82, 'rgba(251, 191, 36, 0.08)');
    aurGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = aurGrad;
    ctx.beginPath();
    ctx.moveTo(0, auroraY + 40);
    ctx.bezierCurveTo(
      this.width * 0.28, auroraY - 55 + waveShift,
      this.width * 0.68, auroraY + 65 - waveShift,
      this.width, auroraY - 20
    );
    ctx.lineTo(this.width, auroraY + 90);
    ctx.bezierCurveTo(
      this.width * 0.65, auroraY + 130 - waveShift,
      this.width * 0.30, auroraY + 25 + waveShift,
      0, auroraY + 110
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Soft cozy snowdrifts along the bottom edge
    ctx.save();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.08)';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.quadraticCurveTo(this.width * 0.22, this.height - 46, this.width * 0.5, this.height - 16);
    ctx.quadraticCurveTo(this.width * 0.78, this.height - 48, this.width, this.height - 12);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Frosty winter tactical grid
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.05)';
    ctx.lineWidth = 1;
    const grid = 64;
    ctx.beginPath();
    for (let x = 0; x < this.width; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y < this.height; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Decorated Christmas Pine Trees & Gifts framing the 4 arena corners
    const treeScale = this.width < 640 ? 0.65 : 0.95;
    this._drawChristmasTree(ctx, 64, 138, treeScale * 0.85, 1);
    this._drawChristmasTree(ctx, this.width - 64, 138, treeScale * 0.85, 2);
    this._drawChristmasTree(ctx, 72, this.height - 118, treeScale, 3);
    this._drawChristmasTree(ctx, this.width - 72, this.height - 118, treeScale, 4);

    // Festive Pokéball Christmas Wreath center-court emblem
    const arenaR = Math.min(this.width, this.height) * 0.23;
    ctx.save();
    ctx.translate(cx, cy);

    // Lush evergreen wreath ring
    ctx.strokeStyle = 'rgba(22, 163, 74, 0.26)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, arenaR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = this.activeBoss ? `${bossAccent}55` : 'rgba(251, 191, 36, 0.32)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, arenaR, 0, Math.PI * 2);
    ctx.stroke();

    // Twinkling ornaments around the center wreath
    const ornamentColors = ['#ef4444', '#fbbf24', '#38bdf8', '#22c55e'];
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const ox = Math.cos(ang) * arenaR;
      const oy = Math.sin(ang) * arenaR;
      const tw = 0.5 + 0.5 * Math.sin(this.elapsed * 3.5 + i * 1.0);
      ctx.fillStyle = ornamentColors[i % ornamentColors.length];
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(ox, oy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Crimson holiday ribbon bow at top of center wreath
    ctx.fillStyle = 'rgba(220, 38, 38, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-12, -arenaR, 12, 7, -0.35, 0, Math.PI * 2);
    ctx.ellipse(12, -arenaR, 12, 7, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -arenaR, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(248, 250, 252, 0.16)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-arenaR, 0);
    ctx.lineTo(-arenaR * 0.28, 0);
    ctx.moveTo(arenaR * 0.28, 0);
    ctx.lineTo(arenaR, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, arenaR * 0.28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, arenaR * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Festive twinkling fairy-light garlands along top & bottom edges
    const bulbCount = Math.max(10, Math.floor(this.width / 85));
    this._drawFairyLightGarland(ctx, 14, bulbCount);
    this._drawFairyLightGarland(ctx, this.height - 20, bulbCount);

    // Festive gold & crimson border frame
    ctx.strokeStyle = this.activeBoss ? `${bossAccent}77` : 'rgba(251, 191, 36, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, this.width - 20, this.height - 20);
  }

  _drawSnow(ctx) {
    ctx.save();
    for (let i = 0; i < this.snowflakes.length; i++) {
      const sf = this.snowflakes[i];
      ctx.globalAlpha = sf.alpha;
      if (i % 5 === 0 && sf.r > 2.4) {
        // Crystalline 6-pointed snowflake star
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.2;
        const arm = sf.r * 2.1;
        ctx.save();
        ctx.translate(sf.x, sf.y);
        ctx.rotate(this.elapsed * 0.6 + sf.phase);
        for (let k = 0; k < 3; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.fillStyle = '#f0f9ff';
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _getHatAnchor(id) {
    if (this.hatAnchors && this.hatAnchors.has(id)) {
      return this.hatAnchors.get(id);
    }
    // Hand-tuned anchors (in unflipped artwork coordinates: x in [-0.5..0.5], y in [-0.5..0.5])
    const OVERRIDES = {
      1:  { x: -0.14, y: -0.19, scale: 0.88 }, // Bulbasaur
      2:  { x: -0.06, y: -0.22, scale: 0.90 }, // Ivysaur
      3:  { x: -0.02, y: -0.18, scale: 0.96 }, // Venusaur
      4:  { x: -0.10, y: -0.38, scale: 0.88 }, // Charmander
      5:  { x: -0.06, y: -0.39, scale: 0.90 }, // Charmeleon
      6:  { x: -0.02, y: -0.32, scale: 0.88 }, // Charizard
      7:  { x: -0.08, y: -0.36, scale: 0.90 }, // Squirtle
      8:  { x: -0.06, y: -0.36, scale: 0.90 }, // Wartortle
      9:  { x: -0.04, y: -0.35, scale: 0.94 }, // Blastoise
      25: { x: -0.04, y: -0.26, scale: 0.88 }, // Pikachu (between ears)
      92: { x:  0.00, y: -0.28, scale: 0.90 }, // Gastly
      93: { x:  0.00, y: -0.32, scale: 0.92 }, // Haunter
      94: { x:  0.00, y: -0.34, scale: 0.96 }, // Gengar
    };
    if (OVERRIDES[id]) {
      this.hatAnchors?.set(id, OVERRIDES[id]);
      return OVERRIDES[id];
    }

    // Automatic alpha-pixel head centroid scan for all other 1,000+ Pokémon
    const img = this._getImage(id, false);
    if (img && img.complete && img.naturalWidth > 0) {
      try {
        if (!this._hatScanCanvas) {
          this._hatScanCanvas = document.createElement('canvas');
          this._hatScanCanvas.width = 32;
          this._hatScanCanvas.height = 32;
          this._hatScanCtx = this._hatScanCanvas.getContext('2d', { willReadFrequently: true });
        }
        const sctx = this._hatScanCtx;
        sctx.clearRect(0, 0, 32, 32);
        sctx.drawImage(img, 0, 0, 32, 32);
        const px = sctx.getImageData(0, 0, 32, 32).data;
        let topY = 32;
        let botY = 0;
        for (let y = 0; y < 32; y++) {
          for (let x = 0; x < 32; x++) {
            if (px[(y * 32 + x) * 4 + 3] > 60) {
              if (y < topY) topY = y;
              if (y > botY) botY = y;
            }
          }
        }
        if (topY < botY) {
          const bandEnd = Math.min(31, topY + Math.max(2, Math.round((botY - topY) * 0.18)));
          let sumX = 0;
          let count = 0;
          for (let y = topY; y <= bandEnd; y++) {
            for (let x = 0; x < 32; x++) {
              if (px[(y * 32 + x) * 4 + 3] > 60) {
                sumX += x;
                count += 1;
              }
            }
          }
          if (count > 0) {
            const normX = Math.max(-0.24, Math.min(0.24, (sumX / count) / 32 - 0.5));
            const normY = Math.max(-0.44, Math.min(-0.14, (topY / 32) - 0.5 + 0.04));
            const anchor = { x: normX, y: normY, scale: 0.90 };
            this.hatAnchors?.set(id, anchor);
            return anchor;
          }
        }
      } catch {
        // Cross-origin image without CORS: fall through to clean default
      }
    }
    return { x: 0, y: -0.34, scale: 0.90 };
  }

  _drawSantaHat(ctx, x, y, size, facing, bobPhase = 0, id = null) {
    const bob = Math.sin(this.elapsed * 6 + bobPhase) * 3;
    const anchor = id !== null ? this._getHatAnchor(id) : { x: 0, y: -0.34, scale: 0.90 };
    const hatScale = (size / 64) * (anchor.scale || 1);

    ctx.save();
    // Apply exact same sprite center + facing flip as _drawPokemonSprite so hat tracks head on both left & right!
    ctx.translate(x, y + bob);
    if (facing < 0) ctx.scale(-1, 1);
    ctx.translate(anchor.x * size, anchor.y * size);
    ctx.scale(hatScale, hatScale);

    // Red hat body
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, 2);
    ctx.quadraticCurveTo(-2, -16, 13, -8);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fluffy white brim (universal Safari-safe rounded rect)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-14, -1, 26, 6, 3);
    } else {
      ctx.rect(-14, -1, 26, 6);
    }
    ctx.fill();

    // Pom-pom
    ctx.beginPath();
    ctx.arc(14, -7, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawPokemonSprite(ctx, id, x, y, size, facing, hitFlash, glowColor, bobPhase = 0, isShiny = false) {
    const img = this._getImage(id, isShiny);
    const bob = Math.sin(this.elapsed * 6 + bobPhase) * 3;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.42, size * 0.36, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Elemental aura ring
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.42, size * 0.42, size * 0.17, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y + bob);
    if (facing < 0) ctx.scale(-1, 1);

    if (img && img.complete && img.naturalWidth > 0) {
      if (hitFlash > 0) {
        ctx.filter = 'brightness(2.8) saturate(0.2)';
      }
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.filter = 'none';
    } else {
      // Crisp Pokéball emblem fallback while remote CDN artwork finishes loading
      const r = size * 0.36;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawAlly(ctx) {
    const a = this.ally;
    if (!a) return;
    const col = getTypeColor(a.kit.attackType);
    // Glowing golden-elemental ally halo
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.shadowColor = col.main;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(a.x, a.y, 28, this.elapsed * 3, this.elapsed * 3 + Math.PI * 1.3);
    ctx.stroke();
    ctx.restore();

    this._drawPokemonSprite(ctx, a.id, a.x, a.y, 54, a.facing, 0, col.glow, a.id);
    this._drawSantaHat(ctx, a.x, a.y, 54, a.facing, a.id, a.id);

    // Compact remaining duration bar + skill charge bar above ally
    const bw = 38;
    const bh = 4;
    const bx = a.x - bw / 2;
    const by = a.y - 38;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx, by, bw * Math.max(0, a.life / a.maxLife), bh);

    // Ally Skill charge bar (auto-releases at 100%)
    const ultRatio = Math.max(0, Math.min(1, (a.ult || 0) / 100));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(bx, by + 5, bw, 3.5);
    ctx.fillStyle = ultRatio >= 0.8 ? '#fde047' : col.main;
    ctx.fillRect(bx, by + 5, bw * ultRatio, 3.5);
  }

  _drawPlayer(ctx) {
    const p = this.player;
    const col = getTypeColor(p.kit.attackType);

    if (p.invuln > 0 && Math.floor(this.elapsed * 18) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.5;
    }

    // Bespoke Elemental Ready Aura when Special Skill is 100% accumulated (drawn behind Pokémon)
    if (p.ult >= 100) {
      const pulse = 1 + Math.sin(this.elapsed * 5.5) * 0.06;
      const baseR = (p.radius + 17) * pulse;
      ctx.save();
      ctx.translate(p.x, p.y);

      // 1. Soft breathing elemental radial aura glow
      const auraGrad = ctx.createRadialGradient(0, 0, p.radius * 0.4, 0, 0, baseR + 12);
      auraGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      auraGrad.addColorStop(0.65, `${col.main}26`);
      auraGrad.addColorStop(0.88, `${col.main}48`);
      auraGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, baseR + 12, 0, Math.PI * 2);
      ctx.fill();

      // 2. Thin inner harmonic ring
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, baseR - 4, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Two sleek counter-rotating glowing energy crescent arcs
      ctx.lineCap = 'round';
      ctx.shadowColor = col.main;
      ctx.shadowBlur = 14;
      for (let i = 0; i < 2; i++) {
        const start = this.elapsed * 2.4 + i * Math.PI;
        ctx.strokeStyle = col.main;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, baseR, start, start + Math.PI * 0.52);
        ctx.stroke();

        // Bright golden highlight core along leading half of arc
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, baseR, start + Math.PI * 0.22, start + Math.PI * 0.52);
        ctx.stroke();

        // Glowing spark tip at arc head
        const tipX = Math.cos(start + Math.PI * 0.52) * baseR;
        const tipY = Math.sin(start + Math.PI * 0.52) * baseR;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tipX, tipY, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Three subtle orbiting elemental energy motes (counter-rotating)
      for (let m = 0; m < 3; m++) {
        const ang = -this.elapsed * 3.1 + (Math.PI * 2 * m) / 3;
        const mr = baseR + 5;
        const mx = Math.cos(ang) * mr;
        const my = Math.sin(ang) * mr;
        ctx.fillStyle = col.main;
        ctx.beginPath();
        ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Subtle aim direction indicator
    const aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
    ctx.strokeStyle = col.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius + 10, aim - 0.35, aim + 0.35);
    ctx.stroke();

    const isShiny = !!(this.shinyIds && this.shinyIds.has(p.id));
    if (isShiny) {
      // Golden shiny shimmer stars orbiting the player
      ctx.save();
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 4; i++) {
        const ang = this.elapsed * 2.8 + (Math.PI * 2 * i) / 4;
        const sx = p.x + Math.cos(ang) * (p.radius + 12);
        const sy = p.y + Math.sin(ang) * (p.radius + 8);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + Math.sin(this.elapsed * 9 + i) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    this._drawPokemonSprite(ctx, p.id, p.x, p.y, 64, p.facing, p.hitFlash, isShiny ? '#fde047' : col.glow, 0, isShiny);
    this._drawSantaHat(ctx, p.x, p.y, 64, p.facing, 0, p.id);

    if (p.invuln > 0 && Math.floor(this.elapsed * 18) % 2 === 0) {
      ctx.restore();
    }
  }

  _drawAfterimages(ctx) {
    for (const a of this.afterimages) {
      const img = this._getImage(a.id);
      if (!img || !img.complete) continue;
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.4;
      ctx.translate(a.x, a.y);
      if (a.facing < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, -32, -32, 64, 64);
      ctx.restore();
    }
  }

  _drawEnemies(ctx) {
    for (const e of this.enemies) {
      const col = getTypeColor(e.poke.types[0]);
      const size = e.isBoss ? 124 : e.radius * 2.35;

      // Telegraph lines / charge rings (Charger, Sniper, Nova)
      if (e.telegraph > 0) {
        ctx.save();
        if (e.ai === 'sniper') {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
          ctx.setLineDash([8, 4]);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(e.x + Math.cos(e.sniperAim) * 520, e.y + Math.sin(e.sniperAim) * 520);
          ctx.stroke();
        } else if (e.ai === 'nova') {
          ctx.strokeStyle = col.main;
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius + 14 + (0.45 - e.telegraph) * 28, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(this.player.x, this.player.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Special enemy glowing ring indicator
      if (e.isSpecial && !e.isBoss) {
        const ringColor = e.specialSkill === 'multishot'
          ? '#38bdf8'
          : (e.specialSkill === 'burst' ? '#f97316' : (e.specialSkill === 'nova' ? '#c084fc' : '#fbbf24'));
        ctx.save();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.65 + Math.sin(this.elapsed * 6) * 0.2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      this._drawPokemonSprite(ctx, e.id, e.x, e.y, size, e.facing, e.hitFlash, col.glow, e.id);

      // Special skill tag on elite/special enemies
      if (e.isSpecial && !e.isBoss) {
        const tag = e.specialSkill === 'multishot'
          ? 'MULTI'
          : (e.specialSkill === 'burst' ? 'BURST' : (e.specialSkill === 'nova' ? 'NOVA' : 'SNIPE'));
        ctx.save();
        ctx.font = '800 9px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(e.x - 24, e.y + e.radius + 2, 48, 13);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(`${tag} L${e.level}`, e.x, e.y + e.radius + 11.5);
        ctx.restore();
      }

      // Visual crackling sparks on paralyzed enemies
      if (e.paralyzeTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        for (let s = 0; s < 2; s++) {
          const ang = this.elapsed * 9 + s * Math.PI;
          const sx = e.x + Math.cos(ang) * (e.radius * 0.7);
          const sy = e.y + Math.sin(ang) * (e.radius * 0.7);
          ctx.beginPath();
          ctx.moveTo(sx - 6, sy - 4);
          ctx.lineTo(sx, sy + 2);
          ctx.lineTo(sx + 6, sy - 3);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Compact HP bar for non-boss damaged enemies
      if (!e.isBoss && e.hp < e.maxHp) {
        const bw = 38;
        const bh = 4;
        const bx = e.x - bw / 2;
        const by = e.y - size * 0.5 - 6;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = col.main;
        ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
      }
    }
  }

  _drawProjectiles(ctx) {
    for (const pr of this.projectiles) {
      const col = getTypeColor(pr.type);
      ctx.save();
      ctx.shadowColor = col.main;
      ctx.shadowBlur = pr.isUlt ? 18 : 11;
      ctx.fillStyle = col.main;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawEnemyProjectiles(ctx) {
    for (const ep of this.enemyProjectiles) {
      const col = getTypeColor(ep.type);
      ctx.save();
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col.main;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPickups(ctx) {
    for (const pk of this.pickups) {
      const y = pk.y + Math.sin(pk.bob) * 4;
      if (pk.kind === 'mega_evolve') {
        const pulse = 1 + Math.sin(this.elapsed * 8) * 0.14;
        ctx.save();
        // Prismatic Mega Stone outer aura
        const grad = ctx.createRadialGradient(pk.x, y, 2, pk.x, y, 20 * pulse);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, '#f472b6');
        grad.addColorStop(0.75, '#a855f7');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pk.x, y, 20 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Rotating rainbow ring
        ctx.strokeStyle = '#fde047';
        ctx.shadowColor = '#f472b6';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pk.x, y, 14, this.elapsed * 3, this.elapsed * 3 + Math.PI * 1.35);
        ctx.stroke();

        // Mega Stone crystal core
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(pk.x, y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(pk.x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(pk.x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '900 9px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('MEGA', pk.x, y + 23);
        ctx.restore();
        continue;
      }

      if (pk.kind === 'summon') {
        const poke = this.pokemonMap.get(pk.summonId);
        const col = poke ? getTypeColor(poke.types[0]).main : '#fbbf24';
        const pulse = 1 + Math.sin(this.elapsed * 7) * 0.1;
        ctx.save();
        // Outer golden summon aura
        ctx.strokeStyle = '#fbbf24';
        ctx.shadowColor = col;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(pk.x, y, 18 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Summon Pokéball (top crimson, bottom white)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(pk.x, y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(pk.x, y, 13, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(pk.x - 13, y);
        ctx.lineTo(pk.x + 13, y);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pk.x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      const color = pk.kind === 'heal' ? '#22c55e' : pk.kind === 'ult' ? '#ec4899' : '#38bdf8';
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pk.x, y, 10, 0, Math.PI * 2);
      ctx.fill();

      // Mini Pokéball band
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pk.x - 10, y);
      ctx.lineTo(pk.x + 10, y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pk.x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawSkillEffectsBack(ctx) {
    for (const fx of this.skillEffects) {
      if (fx.kind === 'fire_zone') {
        const alpha = Math.min(1, fx.life / 0.8) * 0.55;
        const pulse = 1 + Math.sin(this.elapsed * 10 + fx.x) * 0.06;
        ctx.save();
        const grad = ctx.createRadialGradient(fx.x, fx.y, 8, fx.x, fx.y, fx.radius * pulse);
        grad.addColorStop(0, `rgba(254, 240, 138, ${alpha * 1.4})`);
        grad.addColorStop(0.45, `rgba(249, 115, 22, ${alpha * 1.15})`);
        grad.addColorStop(0.85, `rgba(220, 38, 38, ${alpha * 0.65})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.radius * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Sleek swirling molten flame arcs (replaces dashed rim)
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 1.25})`;
        ctx.lineWidth = 2.2;
        for (let a = 0; a < 3; a++) {
          const start = this.elapsed * 2.6 + (Math.PI * 2 * a) / 3;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, fx.radius * 0.82, start, start + Math.PI * 0.36);
          ctx.stroke();
        }
        ctx.restore();
      } else if (fx.kind === 'black_hole') {
        const pulse = 1 + Math.sin(this.elapsed * 12) * 0.08;
        ctx.save();
        // Outer gravity field
        const grad = ctx.createRadialGradient(fx.x, fx.y, 12, fx.x, fx.y, fx.damageRadius * 1.25 * pulse);
        grad.addColorStop(0, 'rgba(8, 3, 20, 0.98)');
        grad.addColorStop(0.32, 'rgba(88, 28, 135, 0.85)');
        grad.addColorStop(0.65, 'rgba(168, 85, 247, 0.45)');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, fx.damageRadius * 1.25 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Rotating spiral accretion arms
        ctx.translate(fx.x, fx.y);
        for (let arm = 0; arm < 3; arm++) {
          ctx.save();
          ctx.rotate(this.elapsed * 5.2 + (Math.PI * 2 * arm) / 3);
          ctx.strokeStyle = 'rgba(216, 180, 254, 0.72)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, fx.damageRadius * 0.62, 0, Math.PI * 0.85);
          ctx.stroke();
          ctx.restore();
        }
        // Dark event horizon core
        ctx.fillStyle = '#05020d';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _drawSkillEffectsFront(ctx) {
    const p = this.player;
    for (const fx of this.skillEffects) {
      if (fx.kind === 'thunder_storm') {
        for (const b of fx.bolts) {
          const alpha = Math.max(0, b.life / b.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          // Outer golden glow bolt
          ctx.strokeStyle = '#facc15';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 26;
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          const pts = [[b.x, 0]];
          for (let seg = 1; seg <= 7; seg++) {
            const sy = (b.y * seg) / 7;
            const sx = b.x + (seg === 7 ? 0 : Math.sin(b.seed + seg * 2.7) * 28);
            pts.push([sx, sy]);
          }
          ctx.beginPath();
          pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();

          // Brilliant white-yellow inner core
          ctx.strokeStyle = '#fef9c3';
          ctx.lineWidth = 4;
          ctx.stroke();

          // Forked side branches
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.2;
          for (const branchIdx of [2, 4]) {
            const [bx, by] = pts[branchIdx];
            const dir = branchIdx === 2 ? -1 : 1;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + dir * 28, by + 26);
            ctx.lineTo(bx + dir * 48, by + 56);
            ctx.stroke();
          }

          // Bright impact flash orb
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x, b.y, 18 * alpha, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (fx.kind === 'hydro_vortex' && p) {
        const beams = [fx.angle, fx.angle + Math.PI];
        ctx.save();
        // Translucent Water Shell bubble shield
        const shieldGrad = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, p.radius + 18);
        shieldGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
        shieldGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.28)');
        shieldGrad.addColorStop(1, 'rgba(186, 230, 253, 0.7)');
        ctx.fillStyle = shieldGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#7dd3fc';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 18, 0, Math.PI * 2);
        ctx.stroke();

        for (const ang of beams) {
          const x2 = p.x + Math.cos(ang) * fx.length;
          const y2 = p.y + Math.sin(ang) * fx.length;
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.55)';
          ctx.lineWidth = 30;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
          ctx.lineWidth = 14;
          ctx.stroke();

          ctx.strokeStyle = '#f0f9ff';
          ctx.lineWidth = 6;
          ctx.setLineDash([18, 12]);
          ctx.lineDashOffset = -this.elapsed * 320;
          ctx.stroke();
          ctx.setLineDash([]);

          // Splash orb at beam tip
          ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
          ctx.beginPath();
          ctx.arc(x2, y2, 13 + Math.sin(this.elapsed * 24) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (fx.kind === 'solar_beam' && p) {
        const x2 = p.x + Math.cos(fx.angle) * fx.length;
        const y2 = p.y + Math.sin(fx.angle) * fx.length;
        const pulse = 1 + Math.sin(this.elapsed * 32) * 0.12;
        const mainGlow = fx.beamColor || '#4ade80';
        ctx.save();
        ctx.shadowColor = mainGlow;
        ctx.shadowBlur = 28;
        ctx.lineCap = 'round';

        ctx.strokeStyle = fx.beamColor ? 'rgba(244, 63, 94, 0.45)' : 'rgba(34, 197, 94, 0.42)';
        ctx.lineWidth = fx.width * 1.35 * pulse;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = fx.beamColor ? 'rgba(251, 191, 36, 0.88)' : 'rgba(163, 230, 53, 0.85)';
        ctx.lineWidth = fx.width * 0.72 * pulse;
        ctx.stroke();

        ctx.strokeStyle = '#fefce8';
        ctx.lineWidth = fx.width * 0.34;
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(fx.angle) * 24, p.y + Math.sin(fx.angle) * 24, 20 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (fx.kind === 'aegis_barrier' && p) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'draco_meteors') {
        for (const m of fx.impacts) {
          const a = Math.max(0, m.life / m.maxLife);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#fb923c';
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 44 * (1 - a * 0.3), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(m.x, m.y, 18 * a, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (fx.kind === 'hurricane_cyclone' && p) {
        ctx.save();
        ctx.strokeStyle = '#a5b4fc';
        ctx.shadowColor = '#818cf8';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          const ang = fx.angle + (Math.PI * 2 * k) / 3;
          const ox = p.x + Math.cos(ang) * fx.radius;
          const oy = p.y + Math.sin(ang) * fx.radius;
          ctx.fillStyle = 'rgba(129, 140, 248, 0.28)';
          ctx.beginPath();
          ctx.arc(ox, oy, 26, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ox, oy, 22, this.elapsed * 8, this.elapsed * 8 + Math.PI * 1.3);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  _drawShockwaves(ctx) {
    for (const sw of this.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const r = 16 + progress * sw.maxRadius;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.strokeStyle = sw.color;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = Math.max(1.5, sw.lineWidth * (1 - progress * 0.6));
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawSkillFlash(ctx) {
    if (this.skillFlash.alpha <= 0.01) return;
    const cx = this.width / 2;
    const cy = this.height / 2;
    ctx.save();
    ctx.globalAlpha = this.skillFlash.alpha;
    const grad = ctx.createRadialGradient(
      cx, cy, Math.min(this.width, this.height) * 0.25,
      cx, cy, Math.max(this.width, this.height) * 0.7
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, this.skillFlash.color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  _drawLightningArcs(ctx) {
    for (const arc of this.lightningArcs) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      const midX = (arc.x1 + arc.x2) / 2 + (Math.random() - 0.5) * 24;
      const midY = (arc.y1 + arc.y2) / 2 + (Math.random() - 0.5) * 24;
      ctx.lineTo(midX, midY);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawParticles(ctx) {
    for (const pt of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx) {
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `800 ${ft.size}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  _drawTouchOverlay(ctx) {
    // Subtle target lock ring on auto-aimed enemy in Touch Mode
    if (this.touchMode && this.autoAimTarget && this.autoAimTarget.hp > 0) {
      const t = this.autoAimTarget;
      const col = this.player ? getTypeColor(this.player.kit.attackType).main : '#38bdf8';
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius + 8, this.elapsed * 3, this.elapsed * 3 + Math.PI * 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius + 8, this.elapsed * 3 + Math.PI, this.elapsed * 3 + Math.PI * 1.7);
      ctx.stroke();
      ctx.restore();
    }

    // Floating translucent Virtual Joystick when thumb is dragging
    if (!this.joy.active) return;
    const col = this.player ? getTypeColor(this.player.kit.attackType).main : '#38bdf8';
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.strokeStyle = `${col}88`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(this.joy.originX, this.joy.originY, this.joy.maxRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `${col}cc`;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.joy.currX, this.joy.currY, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawCrosshair(ctx) {
    if (this.touchMode && this.aimTouchId === null) return;
    const x = this.mouse.x;
    const y = this.mouse.y;
    const col = this.player ? getTypeColor(this.player.kit.attackType).main : '#38bdf8';

    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - 16, y); ctx.lineTo(x - 6, y);
    ctx.moveTo(x + 6, y);  ctx.lineTo(x + 16, y);
    ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 6);
    ctx.moveTo(x, y + 6);  ctx.lineTo(x, y + 16);
    ctx.stroke();
    ctx.restore();
  }
}
