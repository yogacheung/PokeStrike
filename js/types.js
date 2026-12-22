// Authentic Pokémon Elemental Type Chart (All 18 Types), Dynamic Hero Kits, Upgrades & Second Skills

export const TYPE_COLORS = {
  electric: { main: '#facc15', glow: 'rgba(250, 204, 21, 0.55)', text: '#1e1b08' },
  fire:     { main: '#f97316', glow: 'rgba(249, 115, 22, 0.55)', text: '#ffffff' },
  water:    { main: '#38bdf8', glow: 'rgba(56, 189, 248, 0.55)', text: '#082032' },
  grass:    { main: '#22c55e', glow: 'rgba(34, 197, 94, 0.55)',  text: '#052e16' },
  ghost:    { main: '#a855f7', glow: 'rgba(168, 85, 247, 0.55)', text: '#ffffff' },
  poison:   { main: '#c026d3', glow: 'rgba(192, 38, 211, 0.55)', text: '#ffffff' },
  flying:   { main: '#818cf8', glow: 'rgba(129, 140, 248, 0.55)', text: '#ffffff' },
  normal:   { main: '#94a3b8', glow: 'rgba(148, 163, 184, 0.45)', text: '#0f172a' },
  steel:    { main: '#cbd5e1', glow: 'rgba(203, 213, 225, 0.5)', text: '#0f172a' },
  psychic:  { main: '#ec4899', glow: 'rgba(236, 72, 153, 0.55)', text: '#ffffff' },
  rock:     { main: '#ca8a04', glow: 'rgba(202, 138, 4, 0.5)',   text: '#ffffff' },
  ground:   { main: '#d97706', glow: 'rgba(217, 119, 6, 0.5)',   text: '#ffffff' },
  fighting: { main: '#ef4444', glow: 'rgba(239, 68, 68, 0.55)',  text: '#ffffff' },
  bug:      { main: '#84cc16', glow: 'rgba(132, 204, 22, 0.5)',  text: '#1a2e05' },
  dragon:   { main: '#6366f1', glow: 'rgba(99, 102, 241, 0.6)',  text: '#ffffff' },
  ice:      { main: '#67e8f9', glow: 'rgba(103, 232, 249, 0.55)', text: '#082f49' },
  dark:     { main: '#64748b', glow: 'rgba(100, 116, 139, 0.55)', text: '#f8fafc' },
  fairy:    { main: '#f472b6', glow: 'rgba(244, 114, 182, 0.55)', text: '#3b0723' },
};

// Authentic 18-type chart (immunities clamped to 0.35 in arcade shooter to prevent soft-locks)
const EFFECTIVENESS = {
  electric: { water: 2, flying: 2, grass: 0.5, electric: 0.5, dragon: 0.5, ground: 0.35 },
  fire:     { grass: 2, ice: 2, bug: 2, steel: 2, fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
  ghost:    { psychic: 2, ghost: 2, dark: 0.5, normal: 0.35 },
  poison:   { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0.35 },
  flying:   { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0.35 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0.35 },
  normal:   { rock: 0.5, steel: 0.5, ghost: 0.35 },
  fighting: { normal: 2, ice: 2, rock: 2, dark: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, fairy: 0.5, ghost: 0.35 },
  rock:     { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ground:   { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0.35 },
  bug:      { grass: 2, psychic: 2, dark: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5, fairy: 0.5 },
  steel:    { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
  ice:      { grass: 2, ground: 2, flying: 2, dragon: 2, fire: 0.5, water: 0.5, ice: 0.5, steel: 0.5 },
  dark:     { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  fairy:    { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 },
};

export function getTypeEffectiveness(attackType, defenderTypes) {
  const chart = EFFECTIVENESS[attackType] || {};
  let mult = 1.0;
  for (const def of defenderTypes) {
    if (chart[def] !== undefined) {
      mult *= chart[def];
    }
  }
  return mult;
}

export function getTypeColor(type) {
  return TYPE_COLORS[type] || TYPE_COLORS.normal;
}

export const STARTER_IDS = [1, 4, 7, 25, 92];

export const DIFFICULTY_ORDER = ['normal', 'hard', 'expert', 'master', 'boss_rush'];

export const DIFFICULTY_MODES = {
  normal: {
    id: 'normal',
    label: 'Normal',
    icon: '🟢',
    color: '#4ade80',
    hpMult: 1.0,
    bossHpMult: 1.0,
    atkMult: 1.0,
    speedMult: 1.0,
    specialRateMult: 1.0,
    ptsMult: 1.0,
    expMult: 1.0,
    nextId: 'hard',
    desc: 'Standard balanced adventure for all LV 1 starters.',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    icon: '🟡',
    color: '#fbbf24',
    hpMult: 1.45,
    bossHpMult: 1.45,
    atkMult: 1.25,
    speedMult: 1.08,
    specialRateMult: 1.20,
    ptsMult: 1.35,
    expMult: 1.40,
    nextId: 'expert',
    desc: '+45% Enemy HP · +25% Enemy ATK · +35% PTS · +40% EXP',
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    icon: '🔴',
    color: '#f87171',
    hpMult: 2.0,
    bossHpMult: 2.0,
    atkMult: 1.55,
    speedMult: 1.15,
    specialRateMult: 1.35,
    ptsMult: 1.75,
    expMult: 1.85,
    nextId: 'master',
    desc: '2.0× Enemy HP · +55% Enemy ATK · +75% PTS · +85% EXP',
  },
  master: {
    id: 'master',
    label: 'Master',
    icon: '🟣',
    color: '#c084fc',
    hpMult: 2.75,
    bossHpMult: 2.75,
    atkMult: 1.85,
    speedMult: 1.22,
    specialRateMult: 1.50,
    ptsMult: 2.25,
    expMult: 2.50,
    nextId: 'boss_rush',
    desc: '2.75× Enemy HP · +85% Enemy ATK · 2.25× PTS · 2.5× EXP',
  },
  boss_rush: {
    id: 'boss_rush',
    label: 'Boss Rush',
    icon: '👑',
    color: '#fbbf24',
    hpMult: 1.15,
    bossHpMult: 1.15,
    atkMult: 1.15,
    speedMult: 1.08,
    specialRateMult: 1.2,
    ptsMult: 1.75,
    expMult: 1.75,
    bossRush: true,
    nextId: null,
    desc: 'All 7 Bosses back-to-back · Speedrun Timer · +75% PTS & EXP!',
  },
};

export function getDifficultyConfig(id) {
  return DIFFICULTY_MODES[id] || DIFFICULTY_MODES.normal;
}

export const TRAINER_BADGES = [
  {
    id: 'badge-normal',
    name: 'Boulder Champion',
    icon: '🟢',
    category: 'MODE',
    color: '#4ade80',
    reqText: 'Finish Normal Mode (Wave 39)',
    bonusText: '+6% Max HP',
    bonuses: { hpPct: 0.06 },
    getProgress: (ctx) => ({ cur: ctx.clearedDifficulties.has('normal') ? 1 : 0, max: 1 }),
  },
  {
    id: 'badge-hard',
    name: 'Cascade Master',
    icon: '🟡',
    category: 'MODE',
    color: '#fbbf24',
    reqText: 'Finish Hard Mode (Wave 39)',
    bonusText: '+6% Attack Damage',
    bonuses: { dmgPct: 0.06 },
    getProgress: (ctx) => ({ cur: ctx.clearedDifficulties.has('hard') ? 1 : 0, max: 1 }),
  },
  {
    id: 'badge-expert',
    name: 'Volcano Conqueror',
    icon: '🔴',
    category: 'MODE',
    color: '#f87171',
    reqText: 'Finish Expert Mode (Wave 39)',
    bonusText: '+8% Skill Charge Rate',
    bonuses: { skillPct: 0.08 },
    getProgress: (ctx) => ({ cur: ctx.clearedDifficulties.has('expert') ? 1 : 0, max: 1 }),
  },
  {
    id: 'badge-master',
    name: 'League Grandmaster',
    icon: '🟣',
    category: 'MODE',
    color: '#c084fc',
    reqText: 'Finish Master Mode (Wave 39)',
    bonusText: '+10% Attack Damage · +10% EXP Gain',
    bonuses: { dmgPct: 0.10, expPct: 0.10 },
    getProgress: (ctx) => ({ cur: ctx.clearedDifficulties.has('master') ? 1 : 0, max: 1 }),
  },
  {
    id: 'badge-dex-15',
    name: 'Field Researcher',
    icon: '📖',
    category: 'POKÉDEX',
    color: '#38bdf8',
    reqText: 'Unlock 15 Pokémon',
    bonusText: '+8% PokePoints Earned',
    bonuses: { ptsPct: 0.08 },
    getProgress: (ctx) => ({ cur: Math.min(15, ctx.unlockedCount), max: 15 }),
  },
  {
    id: 'badge-dex-50',
    name: 'Pokédex Collector',
    icon: '🌟',
    category: 'POKÉDEX',
    color: '#facc15',
    reqText: 'Unlock 50 Pokémon',
    bonusText: '+12% EXP Gain',
    bonuses: { expPct: 0.12 },
    getProgress: (ctx) => ({ cur: Math.min(50, ctx.unlockedCount), max: 50 }),
  },
  {
    id: 'badge-dex-150',
    name: 'Living Dex Legend',
    icon: '👑',
    category: 'POKÉDEX',
    color: '#f59e0b',
    reqText: 'Unlock 150 Pokémon',
    bonusText: '+10% Max HP · +12% PokePoints Earned',
    bonuses: { hpPct: 0.10, ptsPct: 0.12 },
    getProgress: (ctx) => ({ cur: Math.min(150, ctx.unlockedCount), max: 150 }),
  },
  {
    id: 'badge-lv50',
    name: 'Ace Trainer',
    icon: '⚡',
    category: 'TRAINING',
    color: '#fde047',
    reqText: 'Reach LV 50 with any Pokémon',
    bonusText: '+5% Move Speed',
    bonuses: { speedPct: 0.05 },
    getProgress: (ctx) => ({ cur: Math.min(50, ctx.maxPokemonLevel), max: 50 }),
  },
  {
    id: 'badge-lv100',
    name: 'Grand Trainer',
    icon: '💎',
    category: 'TRAINING',
    color: '#67e8f9',
    reqText: 'Reach Max LV 100 with any Pokémon',
    bonusText: '+8% Attack Damage',
    bonuses: { dmgPct: 0.08 },
    getProgress: (ctx) => ({ cur: Math.min(100, ctx.maxPokemonLevel), max: 100 }),
  },
  {
    id: 'badge-mega',
    name: 'Mega Keystone',
    icon: '✨',
    category: 'MEGA',
    color: '#f472b6',
    reqText: 'Permanently unlock any Mega Evolution',
    bonusText: '+10% Skill Charge · +5% Damage Reduction',
    bonuses: { skillPct: 0.10, armorPct: 0.05 },
    getProgress: (ctx) => ({ cur: Math.min(1, ctx.unlockedMegaCount), max: 1 }),
  },
  {
    id: 'badge-boss-25',
    name: 'Boss Slayer',
    icon: '🐉',
    category: 'COMBAT',
    color: '#fb923c',
    reqText: 'Defeat 25 Bosses total',
    bonusText: '+6% Damage vs Bosses',
    bonuses: { bossDmgPct: 0.06 },
    getProgress: (ctx) => ({ cur: Math.min(25, ctx.totalBossesDefeated), max: 25 }),
  },
  {
    id: 'badge-ultimate',
    name: 'Ultimate Survivor',
    icon: '🔥',
    category: 'ULTIMATE',
    color: '#f43f5e',
    reqText: 'Reach Wave 45+ in Ultimate Mode',
    bonusText: '+15% PokePoints · +15% EXP Gain',
    bonuses: { ptsPct: 0.15, expPct: 0.15 },
    getProgress: (ctx) => ({ cur: Math.min(45, ctx.highestUltimateWave), max: 45 }),
  },
];

export function computeBadgeBonuses(earnedBadgeIds) {
  const totals = {
    hpPct: 0,
    dmgPct: 0,
    speedPct: 0,
    armorPct: 0,
    skillPct: 0,
    bossDmgPct: 0,
    ptsPct: 0,
    expPct: 0,
  };
  if (!earnedBadgeIds) return totals;
  const set = earnedBadgeIds instanceof Set ? earnedBadgeIds : new Set(earnedBadgeIds);
  for (const b of TRAINER_BADGES) {
    if (!set.has(b.id)) continue;
    for (const [k, v] of Object.entries(b.bonuses || {})) {
      if (totals[k] !== undefined) totals[k] += v;
    }
  }
  return totals;
}

export const MAX_POKEMON_LEVEL = 100;
export const MAX_TRAINER_LEVEL = 100;

export function getTrainerExpForNextLevel(level) {
  const lv = Math.max(1, Math.floor(level || 1));
  if (lv >= MAX_TRAINER_LEVEL) return 0;
  const n = lv - 1;
  return Math.round(120 + 45 * n + 2.0 * n * n);
}

export function applyTrainerExp(currentLevel, currentExp, gainedExp) {
  let level = Math.max(1, Math.min(MAX_TRAINER_LEVEL, Math.floor(currentLevel || 1)));
  let exp = Math.max(0, Math.floor(currentExp || 0));
  const prevLevel = level;
  const gain = Math.max(0, Math.floor(gainedExp || 0));
  if (level >= MAX_TRAINER_LEVEL) {
    return { level: MAX_TRAINER_LEVEL, exp: 0, nextExp: 0, levelsGained: 0, prevLevel, gainedExp: gain, isMax: true };
  }
  exp += gain;
  while (level < MAX_TRAINER_LEVEL) {
    const needed = getTrainerExpForNextLevel(level);
    if (exp >= needed) {
      exp -= needed;
      level += 1;
    } else {
      break;
    }
  }
  if (level >= MAX_TRAINER_LEVEL) {
    level = MAX_TRAINER_LEVEL;
    exp = 0;
  }
  return {
    level,
    exp,
    nextExp: getTrainerExpForNextLevel(level),
    levelsGained: level - prevLevel,
    prevLevel,
    gainedExp: gain,
    isMax: level >= MAX_TRAINER_LEVEL,
  };
}

export function getTrainerLevelBonuses(trainerLevel = 1) {
  const lv = Math.max(1, Math.min(MAX_TRAINER_LEVEL, Math.floor(trainerLevel || 1)));
  const bonus = Math.min(0.50, (lv - 1) * 0.005);
  return {
    level: lv,
    ptsPct: bonus,
    expPct: bonus,
  };
}

export const RARITY_META = {
  common:    { key: 'common',    label: 'Common',    rank: 1, color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.18)', cost: 250 },
  uncommon:  { key: 'uncommon',  label: 'Uncommon',  rank: 2, color: '#4ade80', bg: 'rgba(74, 222, 128, 0.18)',  cost: 400 },
  rare:      { key: 'rare',      label: 'Rare',      rank: 3, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.20)',  cost: 650 },
  epic:      { key: 'epic',      label: 'Epic',      rank: 4, color: '#c084fc', bg: 'rgba(192, 132, 252, 0.20)', cost: 1000 },
  legendary: { key: 'legendary', label: 'Legendary', rank: 5, color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.22)',  cost: 1500 },
  mythical:  { key: 'mythical',  label: 'Mythical',  rank: 6, color: '#f472b6', bg: 'rgba(244, 114, 182, 0.22)', cost: 1800 },
  mega:      { key: 'mega',      label: 'Mega',      rank: 7, color: '#fb7185', bg: 'rgba(251, 113, 133, 0.24)', cost: 2200 },
};

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'mega'];

export function getPokemonRarity(poke) {
  if (!poke) return RARITY_META.common;
  if (poke.rarity && RARITY_META[poke.rarity]) return RARITY_META[poke.rarity];
  if (poke.isMega) return RARITY_META.mega;
  const bst = poke.bst || Object.values(poke.stats || {}).reduce((a, b) => a + b, 0);
  if (bst >= 640) return RARITY_META.legendary;
  if (bst >= 540) return RARITY_META.epic;
  if (bst >= 470) return RARITY_META.rare;
  if (bst >= 380) return RARITY_META.uncommon;
  return RARITY_META.common;
}

export function getPokemonMaxLevel(poke) {
  if (!poke) return MAX_POKEMON_LEVEL;
  if (Number.isInteger(poke.maxLevel) && poke.maxLevel >= 1 && poke.maxLevel <= MAX_POKEMON_LEVEL) {
    return poke.maxLevel;
  }
  return MAX_POKEMON_LEVEL;
}

export function getNextEvolutionsFor(poke, pokemonMap) {
  if (!poke || !Array.isArray(poke.evolvesTo) || !pokemonMap) return [];
  return poke.evolvesTo.map((id) => pokemonMap.get(id)).filter(Boolean);
}

export function getExpForNextLevel(level, maxLevel = MAX_POKEMON_LEVEL) {
  const lv = Math.max(1, Math.floor(level || 1));
  const cap = Math.max(1, Math.min(MAX_POKEMON_LEVEL, Math.floor(maxLevel || MAX_POKEMON_LEVEL)));
  if (lv >= cap) return 0;
  const n = lv - 1;
  return Math.round(60 + 22 * n + 1.15 * n * n);
}

export function applyPokemonExp(currentLevel, currentExp, gainedExp, maxLevel = MAX_POKEMON_LEVEL) {
  const cap = Math.max(1, Math.min(MAX_POKEMON_LEVEL, Math.floor(maxLevel || MAX_POKEMON_LEVEL)));
  let level = Math.max(1, Math.min(cap, Math.floor(currentLevel || 1)));
  let exp = Math.max(0, Math.floor(currentExp || 0));
  const prevLevel = level;
  const gain = Math.max(0, Math.floor(gainedExp || 0));

  if (level >= cap) {
    return { level: cap, exp: 0, nextExp: 0, maxLevel: cap, levelsGained: 0, prevLevel, gainedExp: gain, isMax: true };
  }

  exp += gain;
  while (level < cap) {
    const needed = getExpForNextLevel(level, cap);
    if (exp >= needed) {
      exp -= needed;
      level += 1;
    } else {
      break;
    }
  }
  if (level >= cap) {
    level = cap;
    exp = 0;
  }

  return {
    level,
    exp,
    nextExp: getExpForNextLevel(level, cap),
    maxLevel: cap,
    levelsGained: level - prevLevel,
    prevLevel,
    gainedExp: gain,
    isMax: level >= cap,
  };
}

export function getLevelStatMultipliers(level = 1) {
  const lv = Math.max(1, Math.min(MAX_POKEMON_LEVEL, Math.floor(level || 1)));
  const bonus = lv - 1;
  return {
    level: lv,
    hpMult: 1 + bonus * 0.012,
    dmgMult: 1 + bonus * 0.010,
    speedMult: Math.min(1.28, 1 + bonus * 0.003),
    fireRateMult: Math.min(1.15, 1 + bonus * 0.0015),
  };
}

export function getEffectivePokemonStats(poke, level = 1) {
  const kit = getHeroKit(poke);
  const mults = getLevelStatMultipliers(level);
  const s = poke?.stats || { hp: 70, attack: 75, defense: 70, spAttack: 75, spDefense: 70, speed: 75 };
  const basePower = Math.max(s.attack, s.spAttack);
  const baseDef = Math.round((s.defense + s.spDefense) / 2);
  return {
    level: mults.level,
    maxHp: Math.round(kit.maxHp * mults.hpMult),
    power: Math.round(basePower * mults.dmgMult),
    attack: Math.round(s.attack * mults.dmgMult),
    spAttack: Math.round(s.spAttack * mults.dmgMult),
    defense: baseDef,
    speed: Math.round(s.speed * mults.speedMult),
    moveSpeed: Math.round(kit.moveSpeed * mults.speedMult),
    bst: poke?.bst || (s.hp + s.attack + s.defense + s.spAttack + s.spDefense + s.speed),
    ...mults,
  };
}

export function isMegaPokemon(poke) {
  return Boolean(poke && (poke.isMega || poke.rarity === 'mega'));
}

export function getMegaEvolutionsFor(baseId, allPokemon) {
  if (!baseId || !Array.isArray(allPokemon)) return [];
  return allPokemon.filter((p) => isMegaPokemon(p) && p.speciesId === baseId);
}

export function getMegaRequirement(poke, pokemonMap, getProgressFn, unlockedSet) {
  if (!isMegaPokemon(poke)) return null;
  const baseId = poke.speciesId;
  const basePoke = pokemonMap?.get(baseId);
  const baseUnlocked = unlockedSet ? unlockedSet.has(baseId) : false;
  const prog = getProgressFn ? getProgressFn(baseId) : { level: 1, exp: 0 };
  const baseLevel = Math.max(1, Math.min(MAX_POKEMON_LEVEL, Math.floor(prog?.level || 1)));
  return {
    baseId,
    baseName: basePoke?.name || `#${baseId}`,
    baseUnlocked,
    baseLevel,
    canEvolve: baseUnlocked && baseLevel >= MAX_POKEMON_LEVEL,
  };
}

export function getUnlockCost(poke) {
  if (!poke || STARTER_IDS.includes(poke.id)) return 0;
  if (isMegaPokemon(poke)) return 0; // Mega Evolutions require Base Pokémon LV 100 instead of points
  return getPokemonRarity(poke).cost;
}

export const HERO_KITS = {
  1: { // Bulbasaur
    title: 'Sprout Seeker',
    weaponName: 'Vine Razor Leaf',
    weaponDesc: 'Twin seeking grass blades that curve toward targets.',
    firePattern: 'standard',
    ultName: 'Solar Beam Bloom',
    ultIcon: '🌿',
    ultArchetype: 'solar_beam',
    ultDesc: 'Aimed piercing Solar Beam laser + restores 35 HP.',
    attackType: 'grass',
    fireRate: 4.0,
    projectileSpeed: 590,
    projectileCount: 2,
    spread: 0.22,
    damageMult: 0.96,
    pierce: 1,
    chain: 0,
    homing: 3.2,
    knockback: 75,
    maxHp: 128,
    moveSpeed: 278,
    dashCooldown: 1.75,
  },
  4: { // Charmander
    title: 'Ember Striker',
    weaponName: 'Ember Burst',
    weaponDesc: 'Piercing ember fireballs that detonate in AoE blasts.',
    firePattern: 'explosive',
    ultName: 'Blast Burn Inferno',
    ultIcon: '🔥',
    ultArchetype: 'fire_zone',
    ultDesc: '3 expanding fireball rings + burning lava zones on the floor.',
    attackType: 'fire',
    fireRate: 3.8,
    projectileSpeed: 640,
    projectileCount: 1,
    spread: 0.08,
    damageMult: 1.48,
    pierce: 2,
    chain: 0,
    homing: 0,
    knockback: 100,
    maxHp: 120,
    moveSpeed: 295,
    dashCooldown: 1.65,
  },
  7: { // Squirtle
    title: 'Aqua Shell',
    weaponName: 'Water Gun Spread',
    weaponDesc: '3-way pressurized water volley with strong knockback.',
    firePattern: 'standard',
    ultName: 'Hydro Vortex Beam',
    ultIcon: '💧',
    ultArchetype: 'hydro_vortex',
    ultDesc: '360° rotating twin water beams + protective Water Shell shield.',
    attackType: 'water',
    fireRate: 3.1,
    projectileSpeed: 610,
    projectileCount: 3,
    spread: 0.26,
    damageMult: 0.94,
    pierce: 0,
    chain: 0,
    homing: 0,
    knockback: 185,
    maxHp: 136,
    moveSpeed: 272,
    dashCooldown: 1.8,
  },
  92: { // Gastly
    title: 'Wisp Phantom',
    weaponName: 'Shadow Wisp Helix',
    weaponDesc: 'Twin weaving spectral orbs with ultra-low Phantom Dash CD.',
    firePattern: 'wave_sine',
    ultName: 'Nightmare Black Hole',
    ultIcon: '👻',
    ultArchetype: 'black_hole',
    ultDesc: 'Spawns a gravity vortex at cursor that pulls & detonates foes.',
    attackType: 'ghost',
    fireRate: 4.8,
    projectileSpeed: 720,
    projectileCount: 2,
    spread: 0.14,
    damageMult: 1.05,
    pierce: 1,
    chain: 0,
    homing: 0.8,
    knockback: 60,
    maxHp: 108,
    moveSpeed: 315,
    dashCooldown: 1.2,
  },
  25: { // Pikachu
    title: 'Volt Striker',
    weaponName: 'Twin Volt Bolt',
    weaponDesc: 'Rapid electric shots that chain-zap nearby enemies.',
    firePattern: 'standard',
    ultName: 'Thunderbolt Storm',
    ultIcon: '⚡',
    ultArchetype: 'thunder_storm',
    ultDesc: 'Calls down 8 sky lightning strikes that paralyze foes & clear bullets.',
    attackType: 'electric',
    fireRate: 5.8,
    projectileSpeed: 760,
    projectileCount: 2,
    spread: 0.1,
    damageMult: 0.85,
    pierce: 0,
    chain: 1,
    homing: 0,
    knockback: 70,
    maxHp: 115,
    moveSpeed: 315,
    dashCooldown: 1.45,
  },
  6: { // Charizard
    title: 'Flame Sweeper',
    weaponName: 'Flamethrower Blast',
    weaponDesc: 'High-damage piercing fireballs that detonate in AoE blasts.',
    firePattern: 'explosive',
    ultName: 'Blast Burn Inferno',
    ultIcon: '🔥',
    ultArchetype: 'fire_zone',
    ultDesc: '3 expanding fireball rings + burning lava zones on the floor.',
    attackType: 'fire',
    fireRate: 3.6,
    projectileSpeed: 640,
    projectileCount: 1,
    spread: 0.08,
    damageMult: 1.45,
    pierce: 2,
    chain: 0,
    homing: 0,
    knockback: 110,
    maxHp: 135,
    moveSpeed: 290,
    dashCooldown: 1.75,
  },
  9: { // Blastoise
    title: 'Hydro Tank',
    weaponName: 'Hydro Cannon Spread',
    weaponDesc: '3-way pressurized water blast with heavy knockback.',
    firePattern: 'standard',
    ultName: 'Hydro Vortex Beam',
    ultIcon: '💧',
    ultArchetype: 'hydro_vortex',
    ultDesc: '360° rotating twin water beams + protective Water Shell shield.',
    attackType: 'water',
    fireRate: 2.9,
    projectileSpeed: 610,
    projectileCount: 3,
    spread: 0.28,
    damageMult: 0.92,
    pierce: 0,
    chain: 0,
    homing: 0,
    knockback: 210,
    maxHp: 160,
    moveSpeed: 260,
    dashCooldown: 1.9,
  },
  3: { // Venusaur
    title: 'Tactical Controller',
    weaponName: 'Homing Razor Leaf',
    weaponDesc: 'Twin seeking grass blades that curve toward targets.',
    firePattern: 'standard',
    ultName: 'Solar Beam Bloom',
    ultIcon: '🌿',
    ultArchetype: 'solar_beam',
    ultDesc: 'Aimed piercing Solar Beam laser + restores 35 HP.',
    attackType: 'grass',
    fireRate: 4.1,
    projectileSpeed: 590,
    projectileCount: 2,
    spread: 0.24,
    damageMult: 0.95,
    pierce: 1,
    chain: 0,
    homing: 3.4,
    knockback: 80,
    maxHp: 150,
    moveSpeed: 270,
    dashCooldown: 1.8,
  },
  94: { // Gengar
    title: 'Phantom Assassin',
    weaponName: 'Shadow Ball Barrage',
    weaponDesc: 'Twin weaving spectral helix orbs with ultra-low Phantom Dash CD.',
    firePattern: 'wave_sine',
    ultName: 'Nightmare Black Hole',
    ultIcon: '👻',
    ultArchetype: 'black_hole',
    ultDesc: 'Spawns a gravity vortex at cursor that pulls & detonates foes.',
    attackType: 'ghost',
    fireRate: 4.9,
    projectileSpeed: 740,
    projectileCount: 2,
    spread: 0.14,
    damageMult: 1.12,
    pierce: 1,
    chain: 0,
    homing: 0.9,
    knockback: 60,
    maxHp: 105,
    moveSpeed: 325,
    dashCooldown: 1.15,
  },
};

const TYPE_KIT_TEMPLATES = {
  electric: { title: 'Volt Striker',     weaponName: 'Volt Discharge',         firePattern: 'standard',    ultName: 'Thunderbolt Storm',    ultIcon: '⚡', ultArchetype: 'thunder_storm',     ultDesc: 'Calls down 8 sky lightning strikes that paralyze foes & clear bullets.', chain: 1, pierce: 0, homing: 0,   count: 2, spread: 0.12 },
  fire:     { title: 'Flame Blaster',    weaponName: 'Explosive Flare',        firePattern: 'explosive',   ultName: 'Blast Burn Inferno',   ultIcon: '🔥', ultArchetype: 'fire_zone',         ultDesc: '3 expanding fireball rings + persistent burning lava floor zones.',      chain: 0, pierce: 1, homing: 0,   count: 1, spread: 0.08 },
  water:    { title: 'Tidal Cannon',     weaponName: 'Aqua Shotgun',           firePattern: 'standard',    ultName: 'Hydro Vortex Beam',    ultIcon: '💧', ultArchetype: 'hydro_vortex',      ultDesc: '360° rotating twin water beams + protective Water Shell shield.',        chain: 0, pierce: 0, homing: 0,   count: 3, spread: 0.28 },
  grass:    { title: 'Verdant Seeker',   weaponName: 'Homing Leaf Storm',      firePattern: 'standard',    ultName: 'Solar Beam Bloom',     ultIcon: '🌿', ultArchetype: 'solar_beam',        ultDesc: 'Aimed piercing Solar Beam laser + restores +35 HP.',                     chain: 0, pierce: 1, homing: 3.4, count: 2, spread: 0.22 },
  ghost:    { title: 'Spectral Striker', weaponName: 'Helix Shadow Wave',      firePattern: 'wave_sine',   ultName: 'Nightmare Black Hole', ultIcon: '👻', ultArchetype: 'black_hole',        ultDesc: 'Spawns a gravity vortex at cursor that pulls & detonates foes.',         chain: 0, pierce: 1, homing: 0,   count: 2, spread: 0.10 },
  psychic:  { title: 'Psionic Weaver',   weaponName: 'Psybeam Seekers',        firePattern: 'standard',    ultName: 'Psyshock Nova',        ultIcon: '🔮', ultArchetype: 'psychic_pulse',     ultDesc: 'Twin telekinetic shock-rings that stun foes, erase bullets & fire psy-orbs.', chain: 0, pierce: 1, homing: 2.8, count: 2, spread: 0.18 },
  dragon:   { title: 'Draco Sovereign',  weaponName: 'Dragon Nova Shells',     firePattern: 'explosive',   ultName: 'Draco Tempest',        ultIcon: '🐉', ultArchetype: 'draco_tempest',     ultDesc: 'Unleashes 12 homing dragon meteors with arena-wide shockwaves.',         chain: 0, pierce: 1, homing: 0.6, count: 2, spread: 0.16 },
  ice:      { title: 'Frost Lancer',     weaponName: 'Chilling Ice Shards',    firePattern: 'frost_chill', ultName: 'Glacial Frost Nova',   ultIcon: '❄️', ultArchetype: 'frost_nova',        ultDesc: 'Freezes nearby enemies in a glacial nova + shattering ice shard burst.', chain: 0, pierce: 1, homing: 0,   count: 3, spread: 0.22 },
  dark:     { title: 'Umbral Hunter',    weaponName: 'Twin Helix Pulse',       firePattern: 'wave_sine',   ultName: 'Dark Pulse Eclipse',   ultIcon: '🌑', ultArchetype: 'dark_eclipse',      ultDesc: 'Twin dark void rings that drain HP from every enemy hit + shadow burst.', chain: 0, pierce: 2, homing: 0,   count: 2, spread: 0.12 },
  fairy:    { title: 'Radiant Caster',   weaponName: 'Moonblast Seekers',      firePattern: 'standard',    ultName: 'Moonblast Blossom',    ultIcon: '✨', ultArchetype: 'fairy_blossom',     ultDesc: 'Radiant fairy starlight ring + restores +28 HP & +2.5s haste.',          chain: 0, pierce: 0, homing: 3.6, count: 3, spread: 0.24 },
  fighting: { title: 'Aura Brawler',     weaponName: 'Aura Boomerang',         firePattern: 'boomerang',   ultName: 'Aura Sphere Barrage',  ultIcon: '🥊', ultArchetype: 'aura_barrage',      ultDesc: 'Fires 10 piercing high-knockback Aura Spheres + brief invulnerability.', chain: 0, pierce: 3, homing: 0,   count: 2, spread: 0.22 },
  steel:    { title: 'Iron Fortress',    weaponName: 'Explosive Flash Cannon', firePattern: 'explosive',   ultName: 'Iron Meteor Fortress', ultIcon: '⚙️', ultArchetype: 'steel_fortress',    ultDesc: '2.8s Iron Aegis Shield + 3 orbiting steel saw-blades that erase bullets.', chain: 0, pierce: 1, homing: 0,   count: 1, spread: 0.08 },
  rock:     { title: 'Stone Juggernaut', weaponName: 'Shrapnel Rock Blast',    firePattern: 'explosive',   ultName: 'Stone Edge Cataclysm', ultIcon: '🪨', ultArchetype: 'rock_cataclysm',    ultDesc: '3 concentric jagged rock-spike eruptions with heavy AoE knockback.',     chain: 0, pierce: 0, homing: 0,   count: 2, spread: 0.24 },
  ground:   { title: 'Quake Breaker',    weaponName: 'Earth Boomerang',        firePattern: 'boomerang',   ultName: 'Earthquake Fissure',   ultIcon: '🏜️', ultArchetype: 'quake_fissure',     ultDesc: '4 seismic shockwave fissures across the arena that crush & slow foes.',  chain: 0, pierce: 3, homing: 0,   count: 2, spread: 0.20 },
  flying:   { title: 'Sky Ace',          weaponName: 'Air Boomerang Blades',   firePattern: 'boomerang',   ultName: 'Sky Hurricane',        ultIcon: '🪶', ultArchetype: 'sky_hurricane',     ultDesc: 'Summons 4 sweeping wind cyclones that shred enemies & erase bullets.',   chain: 0, pierce: 3, homing: 0,   count: 2, spread: 0.24 },
  poison:   { title: 'Venom Alchemist',  weaponName: 'Venom Helix',            firePattern: 'wave_sine',   ultName: 'Venom Miasma',         ultIcon: '☠️', ultArchetype: 'venom_miasma',      ultDesc: 'Spawns 3 persistent toxic cloud zones that dissolve & slow enemies.',    chain: 0, pierce: 1, homing: 0,   count: 2, spread: 0.12 },
  bug:      { title: 'Swarm Ranger',     weaponName: 'Scythe Boomerang',       firePattern: 'boomerang',   ultName: 'Swarm X-Scissor',      ultIcon: '🦋', ultArchetype: 'swarm_blades',      ultDesc: 'Launches 16 razor-sharp returning boomerang scythes in a spiral.',       chain: 0, pierce: 2, homing: 0,   count: 3, spread: 0.26 },
  normal:   { title: 'All-Rounder',      weaponName: 'Swift Star Volley',      firePattern: 'standard',    ultName: 'Giga Starlight',       ultIcon: '⭐', ultArchetype: 'starlight_barrage', ultDesc: 'Fires 18 multi-directional Swift Stars + grants 3.0s Overdrive haste.',  chain: 0, pierce: 1, homing: 1.5, count: 3, spread: 0.20 },
};

const PATTERN_DESCS = {
  boomerang:   'Spinning blades that fly out & curve back, hitting twice.',
  wave_sine:   'Twin weaving helix projectiles that pierce through swarms.',
  explosive:   'Heavy elemental shells that detonate in an AoE splash blast.',
  frost_chill: 'Crystalline frost shards that chill & slow enemies on hit.',
  standard:    'Elemental volley scaled from real PokéAPI stats.',
};

export function getHeroKit(poke) {
  if (!poke) return HERO_KITS[25];
  if (HERO_KITS[poke.id]) return HERO_KITS[poke.id];

  const primaryType = (poke.types && poke.types[0]) || 'normal';
  const tpl = TYPE_KIT_TEMPLATES[primaryType] || TYPE_KIT_TEMPLATES.normal;
  const s = poke.stats || { hp: 70, attack: 75, defense: 70, spAttack: 75, spDefense: 70, speed: 75 };
  const atk = Math.max(s.attack, s.spAttack);
  const spd = s.speed;
  const mega = isMegaPokemon(poke);

  return {
    title: mega ? `Mega ${tpl.title}` : tpl.title,
    weaponName: mega ? `Mega ${tpl.weaponName}` : tpl.weaponName,
    firePattern: tpl.firePattern || 'standard',
    weaponDesc: PATTERN_DESCS[tpl.firePattern] || `${primaryType.toUpperCase()} elemental volley scaled from real PokéAPI stats.`,
    ultName: mega ? `Mega ${tpl.ultName}` : tpl.ultName,
    ultIcon: mega ? '✨' : tpl.ultIcon,
    ultArchetype: mega ? 'mega_cataclysm' : tpl.ultArchetype,
    megaBaseArchetype: mega ? tpl.ultArchetype : null,
    isMegaSkill: mega,
    ultDesc: mega
      ? `MEGA SIGNATURE: Clears all enemy bullets, heals +25 HP, fires a 16-star Prismatic Ring + unleashes ${tpl.ultName}!`
      : tpl.ultDesc,
    attackType: primaryType,
    fireRate: Math.max(2.7, Math.min(6.2, 2.8 + spd * 0.024 + (mega ? 0.35 : 0))),
    projectileSpeed: Math.max(560, Math.min(820, 560 + spd * 1.6 + (mega ? 35 : 0))),
    projectileCount: tpl.count,
    spread: tpl.spread,
    damageMult: Math.max(0.82, Math.min(1.52, 0.78 + atk * 0.004 + (mega ? 0.08 : 0))),
    pierce: tpl.pierce + (mega ? 1 : 0),
    chain: tpl.chain,
    homing: tpl.homing,
    knockback: tpl.count >= 3 ? 160 : 90,
    maxHp: Math.round(92 + s.hp * 0.72),
    moveSpeed: Math.max(245, Math.min(350, 235 + spd * 0.85)),
    dashCooldown: Math.max(1.05, Math.min(1.95, 2.05 - spd * 0.0065)),
  };
}

export const SECOND_SKILL_POOL = [
  {
    id: 'aegis_barrier',
    name: 'Aegis Barrier',
    icon: '🛡️',
    color: '#38bdf8',
    badge: 'DEFENSE',
    desc: '3.0s invulnerable Energy Shield + radial shockwave knocking back & damaging foes.',
  },
  {
    id: 'draco_meteors',
    name: 'Draco Meteor Rain',
    icon: '☄️',
    color: '#f97316',
    badge: 'BOMBARD',
    desc: 'Calls down 9 explosive cosmic meteors across the arena with heavy splash damage.',
  },
  {
    id: 'blizzard_freeze',
    name: 'Blizzard Freeze',
    icon: '❄️',
    color: '#67e8f9',
    badge: 'CONTROL',
    desc: 'Freezes ALL enemies on screen for 3.2s (90% slow) and shatters them with Ice damage.',
  },
  {
    id: 'hurricane_cyclone',
    name: 'Hurricane Cyclone',
    icon: '🌪️',
    color: '#818cf8',
    badge: 'ORBIT',
    desc: 'Summons 3 orbiting cyclones around you for 4.0s that shred foes & erase enemy bullets.',
  },
  {
    id: 'hyper_beam',
    name: 'Hyper Overdrive',
    icon: '✨',
    color: '#f43f5e',
    badge: 'BURST',
    desc: 'Fires a colossal crimson-gold Hyper Beam + grants 4.0s rapid-fire Overdrive.',
  },
  {
    id: 'recover_haste',
    name: 'Recover & Haste',
    icon: '💖',
    color: '#22c55e',
    badge: 'SUPPORT',
    desc: 'Restores +60 HP (+25 HP to benched teammates!) and boosts fire rate for 5.0s.',
  },
];

export function getPokemonImageUrls(poke, isShiny = false) {
  if (!poke) return [];
  const id = poke.id;
  const sid = poke.speciesId && poke.speciesId !== id ? poke.speciesId : null;
  const shinyUrls = isShiny
    ? [
        `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/shiny/${id}.png`,
        `https://fastly.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/shiny/${id}.png`,
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`,
        `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/shiny/${id}.png`,
      ]
    : [];
  const raw = [
    ...shinyUrls,
    poke.assets?.artwork,
    `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${id}.png`,
    `https://fastly.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${id}.png`,
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    poke.assets?.sprite,
    `https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/${id}.png`,
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
    ...(sid ? [`https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/official-artwork/${sid}.png`] : []),
  ];
  const seen = new Set();
  const out = [];
  for (const url of raw) {
    if (url && !seen.has(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  return out;
}

export function bindImageFallback(imgEl, poke, isShiny = false) {
  if (!imgEl || !poke) return imgEl;
  const urls = getPokemonImageUrls(poke, isShiny);
  if (urls.length === 0) return imgEl;
  let idx = 0;
  imgEl.referrerPolicy = 'no-referrer';
  imgEl.onerror = () => {
    idx += 1;
    if (idx < urls.length) {
      imgEl.src = urls[idx];
    } else {
      imgEl.onerror = null;
    }
  };
  if (imgEl.getAttribute('src') !== urls[0]) {
    imgEl.src = urls[0];
  }
  return imgEl;
}

export const UPGRADE_POOL = [
  {
    id: 'choice-specs',
    name: 'Choice Specs',
    badge: 'OFFENSE',
    color: '#f97316',
    maxStacks: 7,
    desc: '+22% Attack Damage on all elemental shots.',
    apply: (p) => { p.damageBonus += 0.22; },
  },
  {
    id: 'quick-claw',
    name: 'Quick Claw',
    badge: 'SPEED',
    color: '#facc15',
    maxStacks: 5,
    desc: '+15% Fire Rate for faster elemental volleys.',
    apply: (p) => { p.fireRateMult *= 1.15; },
  },
  {
    id: 'scope-lens',
    name: 'Scope Lens',
    badge: 'MULTISHOT',
    color: '#38bdf8',
    maxStacks: 4,
    desc: '+1 Extra Projectile per shot & tighter focus.',
    apply: (p) => { p.extraProjectiles += 1; },
  },
  {
    id: 'choice-scarf',
    name: 'Choice Scarf',
    badge: 'MOBILITY',
    color: '#a855f7',
    maxStacks: 5,
    desc: '+10% Move Speed & -12% Dash Cooldown.',
    apply: (p) => {
      p.moveSpeed *= 1.10;
      p.dashCooldown = Math.max(0.60, p.dashCooldown * 0.88);
    },
  },
  {
    id: 'leftovers',
    name: 'Leftovers',
    badge: 'SURVIVAL',
    color: '#22c55e',
    maxStacks: 8,
    desc: '+35 Max HP and immediately restore 55 HP.',
    apply: (p) => {
      p.maxHp += 35;
      p.hp = Math.min(p.maxHp, p.hp + 55);
    },
  },
  {
    id: 'assault-vest',
    name: 'Assault Vest',
    badge: 'DEFENSE',
    color: '#6366f1',
    maxStacks: 5,
    isAvailable: (p) => p.armor < 0.62,
    desc: '+13% Damage Reduction (max 62%) & restore 30 HP.',
    apply: (p) => {
      p.armor = Math.min(0.62, p.armor + 0.13);
      p.hp = Math.min(p.maxHp, p.hp + 30);
    },
  },
  {
    id: 'power-herb',
    name: 'Power Herb',
    badge: 'SKILL',
    color: '#ec4899',
    maxStacks: 4,
    desc: '+18% Skill Charge Rate & +18% instant charge.',
    apply: (p) => {
      p.ultChargeMult *= 1.18;
      p.ult = Math.min(100, p.ult + 18);
    },
  },
  {
    id: 'razor-fang',
    name: 'Razor Fang',
    badge: 'PIERCE',
    color: '#ef4444',
    maxStacks: 4,
    desc: '+1 Projectile Pierce & +15% Projectile Velocity.',
    apply: (p) => {
      p.bonusPierce += 1;
      p.projSpeedMult *= 1.15;
    },
  },
  {
    id: 'overdrive-candy',
    name: 'Star Candy Overdrive',
    badge: 'TEMP BUFF',
    color: '#fbbf24',
    temporary: true,
    isAvailable: (p) => (p.boostTimer || 0) <= 0,
    desc: '25s Overdrive (+45% Fire Rate & +15% Speed) + 100% Skill Charge. Re-appears after expiring!',
    apply: (p) => {
      p.boostTimer = 25.0;
      p.ult = 100;
    },
  },
];

export const FALLBACK_UPGRADE = {
  id: 'golden-berry',
  name: 'Golden Razz Berry',
  badge: 'MASTER',
  color: '#fbbf24',
  temporary: true,
  desc: 'Full HP Restore + 100% Skill Charge + 15s Overdrive!',
  apply: (p) => {
    p.hp = p.maxHp;
    p.ult = 100;
    p.boostTimer = Math.max(p.boostTimer || 0, 15.0);
  },
};

export const HELD_ITEMS_POOL = [
  {
    id: 'focus-sash',
    name: 'Focus Sash',
    icon: '🎗️',
    cost: 450,
    color: '#ef4444',
    desc: 'Survive 1 lethal hit per run at 1 HP with 2.0s invulnerability.',
  },
  {
    id: 'lucky-egg',
    name: 'Lucky Egg',
    icon: '🥚',
    cost: 400,
    color: '#38bdf8',
    desc: '+25% Pokémon & Trainer EXP gained from every battle.',
  },
  {
    id: 'shell-bell',
    name: 'Shell Bell',
    icon: '🔔',
    cost: 500,
    color: '#22c55e',
    desc: 'Restore +16 HP every 8 kills & +25 HP on every Boss defeat.',
  },
  {
    id: 'amulet-coin',
    name: 'Amulet Coin',
    icon: '🪙',
    cost: 550,
    color: '#fbbf24',
    desc: '+30% PokePoints earned for faster Pokédex unlocks.',
  },
  {
    id: 'muscle-band',
    name: 'Muscle Band',
    icon: '💪',
    cost: 500,
    color: '#f97316',
    desc: '+14% Attack Damage & +8% Move Speed from Wave 1.',
  },
];

export const WAVE_WEATHERS = {
  clear:      { id: 'clear',      label: 'Snowfall',          icon: '❄️', color: '#94a3b8', desc: 'Crisp winter snowfall.' },
  aurora:     { id: 'aurora',     label: 'Aurora Surge',      icon: '🌌', color: '#38bdf8', desc: '+18% Special Skill charge rate!' },
  blizzard:   { id: 'blizzard',   label: 'Blizzard Gust',     icon: '🌨️', color: '#67e8f9', desc: 'Chilly crosswind blows across the arena.' },
  sandstorm:  { id: 'sandstorm',  label: 'Sandstorm',         icon: '🏜️', color: '#f59e0b', desc: 'Whirling sand boosts Rock/Ground/Steel foes.' },
  distortion: { id: 'distortion', label: 'Distortion Realm',  icon: '🌀', color: '#a855f7', desc: 'Warped gravity bends space around Giratina.' },
};

export function computePartySynergies(party) {
  const result = { labels: [], damageBonus: 0, skillBonus: 0, speedBonus: 0, armorBonus: 0 };
  if (!Array.isArray(party) || party.length < 2) return result;
  const typeCounts = new Map();
  for (const m of party) {
    const types = m.poke?.types || [];
    for (const t of types) {
      typeCounts.set(t, (typeCounts.get(t) || 0) + 1);
    }
  }
  if (typeCounts.has('fire') && typeCounts.has('water') && typeCounts.has('grass')) {
    result.labels.push('🔥💧🌿 Elemental Trio (+15% DMG)');
    result.damageBonus += 0.15;
  }
  for (const [t, cnt] of typeCounts.entries()) {
    if (cnt >= 2) {
      result.labels.push(`⚡ ${t.toUpperCase()} Resonance (+12% Skill)`);
      result.skillBonus += 0.12;
      break;
    }
  }
  if (party.length >= 4) {
    result.labels.push('🤝 Full Squad (+10% SPD & +8% Armor)');
    result.speedBonus += 0.10;
    result.armorBonus += 0.08;
  }
  return result;
}
