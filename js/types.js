// Authentic Pokémon Elemental Type Chart, Colors, Hero Kits, and Upgrades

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
};

// Authentic Pokémon type chart (immunities clamped to 0.35 in arcade shooter to prevent soft-locks)
const EFFECTIVENESS = {
  electric: { water: 2, flying: 2, grass: 0.5, electric: 0.5, dragon: 0.5, ground: 0.35 },
  fire:     { grass: 2, bug: 2, steel: 2, fire: 0.5, water: 0.5, rock: 0.5, dragon: 0.5 },
  water:    { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  grass:    { water: 2, ground: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5, dragon: 0.5, steel: 0.5 },
  ghost:    { psychic: 2, ghost: 2, normal: 0.35 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0.35 },
  flying:   { grass: 2, fighting: 2, bug: 2, electric: 0.5, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5 },
  dragon:   { dragon: 2, steel: 0.5 },
  normal:   { rock: 0.5, steel: 0.5, ghost: 0.35 },
  fighting: { normal: 2, rock: 2, steel: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, ghost: 0.35 },
  rock:     { fire: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ground:   { fire: 2, electric: 2, poison: 2, rock: 2, steel: 2, grass: 0.5, bug: 0.5, flying: 0.35 },
  bug:      { grass: 2, psychic: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, ghost: 0.5, steel: 0.5 },
  steel:    { rock: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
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

export const HERO_KITS = {
  25: { // Pikachu
    title: 'Volt Striker',
    weaponName: 'Twin Volt Bolt',
    weaponDesc: 'Rapid electric shots that chain-zap nearby enemies.',
    ultName: 'Thunderbolt Storm',
    ultIcon: '⚡',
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
    weaponDesc: 'High-damage piercing fireballs that tear through swarms.',
    ultName: 'Blast Burn Inferno',
    ultIcon: '🔥',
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
    ultName: 'Hydro Vortex Beam',
    ultIcon: '💧',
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
    ultName: 'Solar Beam Bloom',
    ultIcon: '🌿',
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
    weaponDesc: 'Fast spectral orbs with ultra-low cooldown Phantom Dash.',
    ultName: 'Nightmare Black Hole',
    ultIcon: '👻',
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

export const UPGRADE_POOL = [
  {
    id: 'choice-specs',
    name: 'Choice Specs',
    badge: 'OFFENSE',
    color: '#f97316',
    desc: '+28% Attack Damage on all elemental shots.',
    apply: (p) => { p.damageBonus += 0.28; },
  },
  {
    id: 'quick-claw',
    name: 'Quick Claw',
    badge: 'SPEED',
    color: '#facc15',
    desc: '+22% Fire Rate for faster elemental volleys.',
    apply: (p) => { p.fireRateMult *= 1.22; },
  },
  {
    id: 'scope-lens',
    name: 'Scope Lens',
    badge: 'MULTISHOT',
    color: '#38bdf8',
    desc: '+1 Extra Projectile per shot & tighter focus.',
    apply: (p) => { p.extraProjectiles += 1; },
  },
  {
    id: 'choice-scarf',
    name: 'Choice Scarf',
    badge: 'MOBILITY',
    color: '#a855f7',
    desc: '+14% Move Speed & -18% Dash Cooldown.',
    apply: (p) => {
      p.moveSpeed *= 1.14;
      p.dashCooldown *= 0.82;
    },
  },
  {
    id: 'leftovers',
    name: 'Leftovers',
    badge: 'SURVIVAL',
    color: '#22c55e',
    desc: '+30 Max HP and immediately restore 45 HP.',
    apply: (p) => {
      p.maxHp += 30;
      p.hp = Math.min(p.maxHp, p.hp + 45);
    },
  },
  {
    id: 'assault-vest',
    name: 'Assault Vest',
    badge: 'DEFENSE',
    color: '#6366f1',
    desc: '+15% Damage Reduction & restore 25 HP.',
    apply: (p) => {
      p.armor = Math.min(0.55, p.armor + 0.15);
      p.hp = Math.min(p.maxHp, p.hp + 25);
    },
  },
  {
    id: 'power-herb',
    name: 'Power Herb',
    badge: 'ULTIMATE',
    color: '#ec4899',
    desc: '+40% Ultimate Charge Rate & +30% instant charge.',
    apply: (p) => {
      p.ultChargeMult *= 1.4;
      p.ult = Math.min(100, p.ult + 30);
    },
  },
  {
    id: 'razor-fang',
    name: 'Razor Fang',
    badge: 'PIERCE',
    color: '#ef4444',
    desc: '+1 Projectile Pierce & +20% Projectile Velocity.',
    apply: (p) => {
      p.bonusPierce += 1;
      p.projSpeedMult *= 1.2;
    },
  },
];
