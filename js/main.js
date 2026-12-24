// PokéStrike: Elemental Arena — UI Controller, 1,025 Pokédex Unlock Shop & Skill 2 HUD

import { SoundEngine } from './audio.js';
import { PokeStrikeEngine } from './engine.js';
import {
  DIFFICULTY_MODES,
  DIFFICULTY_ORDER,
  HELD_ITEMS_POOL,
  MAX_POKEMON_LEVEL,
  MAX_TRAINER_LEVEL,
  STARTER_IDS,
  TRAINER_BADGES,
  applyPokemonExp,
  applyTrainerExp,
  bindImageFallback,
  computeBadgeBonuses,
  getDifficultyConfig,
  getEffectivePokemonStats,
  getExpForNextLevel,
  getHeroKit,
  getMegaEvolutionsFor,
  getMegaRequirement,
  getNextEvolutionsFor,
  getPokemonMaxLevel,
  getPokemonRarity,
  getTrainerExpForNextLevel,
  getTrainerLevelBonuses,
  getTypeColor,
  getUnlockCost,
  isMegaPokemon,
} from './types.js';

const $ = (sel) => document.querySelector(sel);

const STORAGE_POINTS_KEY = 'pokestrike_points_v1';
const STORAGE_UNLOCKED_KEY = 'pokestrike_unlocked_v1';
const STORAGE_FAVS_KEY = 'pokestrike_favorites_v1';
const STORAGE_PROGRESS_KEY = 'pokestrike_poke_progress_v1';
const STORAGE_DIFF_KEY = 'pokestrike_difficulties_v1';
const STORAGE_BADGES_KEY = 'pokestrike_badges_v1';
const STORAGE_STATS_KEY = 'pokestrike_trainer_stats_v1';
const STORAGE_TRAINER_KEY = 'pokestrike_trainer_profile_v1';
const STORAGE_NAME_KEY = 'pokestrike_player_name_v1';
const STORAGE_ITEMS_KEY = 'pokestrike_held_items_v1';
const STORAGE_SHINY_KEY = 'pokestrike_shinies_v1';
const STORAGE_RECORDS_KEY = 'pokestrike_hall_of_fame_v1';

const dom = {
  canvas: $('#game-canvas'),
  menuScreen: $('#menu-screen'),
  heroGrid: $('#hero-grid'),
  paginationBar: $('#pagination-bar'),
  btnPageFirst: $('#btn-page-first'),
  btnPagePrev: $('#btn-page-prev'),
  pageNumbers: $('#page-numbers'),
  btnPageNext: $('#btn-page-next'),
  btnPageLast: $('#btn-page-last'),
  pageSummary: $('#page-summary'),
  pageJump: $('#page-jump'),
  pageSizeSelect: $('#page-size-select'),
  pointsBalance: $('#points-balance'),
  saveStatus: $('#save-status'),
  btnSaveIO: $('#btn-save-io'),
  unlockedCount: $('#unlocked-count'),
  favCount: $('#fav-count'),
  allCount: $('#all-count'),
  pokedexSearch: $('#pokedex-search'),
  rarityFilter: $('#rarity-filter'),
  pokedexSort: $('#pokedex-sort'),
  btnSortDir: $('#btn-sort-dir'),
  btnRandomUnlock: $('#btn-random-unlock'),
  pokemonDetailModal: $('#pokemon-detail-modal'),
  detailContent: $('#detail-content'),
  btnDetailClose: $('#btn-detail-close'),
  difficultyPills: $('#difficulty-pills'),
  difficultyDesc: $('#difficulty-desc'),
  resultDiffUnlock: $('#result-diff-unlock'),
  resultBadgeUnlock: $('#result-badge-unlock'),
  resultTrainerExp: $('#result-trainer-exp'),
  resultExpCard: $('#result-exp-card'),
  trainerLevelChip: $('#trainer-level-chip'),
  trainerLevelVal: $('#trainer-level-val'),
  trainerExpFill: $('#trainer-exp-fill'),
  btnBadges: $('#btn-badges'),
  badgesCount: $('#badges-count'),
  badgesModal: $('#badges-modal'),
  btnBadgesClose: $('#btn-badges-close'),
  badgesModalCount: $('#badges-modal-count'),
  badgesBonusSummary: $('#badges-bonus-summary'),
  badgesGrid: $('#badges-grid'),
  startBtn: $('#start-btn'),
  hud: $('#hud'),
  hudHeroImg: $('#hud-hero-img'),
  hudTrainerRow: $('#hud-trainer-row'),
  hudTrainerName: $('#hud-trainer-name'),
  hudHeroName: $('#hud-hero-name'),
  hudHpFill: $('#hud-hp-fill'),
  hudHpText: $('#hud-hp-text'),
  hudUltFill: $('#hud-ult-fill'),
  hudUltText: $('#hud-ult-text'),
  hudDashFill: $('#hud-dash-fill'),
  hudWave: $('#hud-wave'),
  hudRemaining: $('#hud-remaining'),
  hudScore: $('#hud-score'),
  hudCombo: $('#hud-combo'),
  hudStatusChips: $('#hud-status-chips'),
  btnAutofire: $('#btn-autofire'),
  btnMute: $('#btn-mute'),
  btnPause: $('#btn-pause'),
  btnSkill: $('#btn-skill'),
  btnSkill2: $('#btn-skill2'),
  skill2DockName: $('#skill2-dock-name'),
  skill2DockPct: $('#skill2-dock-pct'),
  skill2DockFill: $('#skill2-dock-fill'),
  actionDock: $('#action-dock'),
  btnTouchDash: $('#btn-touch-dash'),
  skillDockName: $('#skill-dock-name'),
  skillDockPct: $('#skill-dock-pct'),
  skillDockFill: $('#skill-dock-fill'),
  partyDock: $('#party-dock'),
  btnPartySwitch: $('#btn-party-switch'),
  btnSummonAlly: $('#btn-summon-ally'),
  allyBtnLabel: $('#ally-btn-label'),
  partySlots: $('#party-slots'),
  bossBar: $('#boss-bar'),
  bossName: $('#boss-name'),
  bossTitle: $('#boss-title'),
  bossHpFill: $('#boss-hp-fill'),
  bossHpText: $('#boss-hp-text'),
  waveBanner: $('#wave-banner'),
  bannerTop: $('#banner-top'),
  bannerSub: $('#banner-sub'),
  upgradeModal: $('#upgrade-modal'),
  upgradeEyebrow: $('#upgrade-eyebrow'),
  upgradeTitle: $('#upgrade-title'),
  upgradeSubtitle: $('#upgrade-subtitle'),
  upgradeCards: $('#upgrade-cards'),
  pauseModal: $('#pause-modal'),
  toggleShake: $('#toggle-shake'),
  toggleAutofireModal: $('#toggle-autofire-modal'),
  toggleBgmModal: $('#toggle-bgm-modal'),
  toggleMuteModal: $('#toggle-mute-modal'),
  btnResume: $('#btn-resume'),
  btnRestart: $('#btn-restart'),
  btnQuit: $('#btn-quit'),
  resultModal: $('#result-modal'),
  resultBadge: $('#result-badge'),
  resultTitle: $('#result-title'),
  resultDesc: $('#result-desc'),
  resultStats: $('#result-stats'),
  btnEndless: $('#btn-endless'),
  btnPlayAgain: $('#btn-play-again'),
  btnBackMenu: $('#btn-back-menu'),
  rosterCount: $('#roster-count'),
  giftForPill: $('#gift-for-pill'),
  giftStage: $('#gift-stage'),
  giftBox: $('#gift-box'),
  giftCard: $('#gift-card'),
  giftConfetti: $('#gift-confetti'),
  giftToName: $('#gift-to-name'),
  giftFromName: $('#gift-from-name'),
  giftHint: $('#gift-hint'),
  btnSavePostcard: $('#btn-save-postcard'),
  btnItems: $('#btn-items'),
  itemsCount: $('#items-count'),
  itemsModal: $('#items-modal'),
  btnItemsClose: $('#btn-items-close'),
  itemsModalCount: $('#items-modal-count'),
  shinyToggleBar: $('#shiny-toggle-bar'),
  itemsGrid: $('#items-grid'),
  btnRecords: $('#btn-records'),
  recordsModal: $('#records-modal'),
  btnRecordsClose: $('#btn-records-close'),
  recordsList: $('#records-list'),
  btnShareGift: $('#btn-share-gift'),
  shareModal: $('#share-modal'),
  btnShareClose: $('#btn-share-close'),
  shareToInput: $('#share-to-input'),
  shareFromInput: $('#share-from-input'),
  shareUrlPreview: $('#share-url-preview'),
  btnShareCopy: $('#btn-share-copy'),
  xmasNoteCard: $('#xmas-note-card'),
  xmasNoteTitle: $('#xmas-note-title'),
  xmasNoteBody: $('#xmas-note-body'),
  xmasNoteSign: $('#xmas-note-sign'),
  nameModal: $('#name-modal'),
  nameForm: $('#name-form'),
  playerNameInput: $('#player-name-input'),
  btnNameSkip: $('#btn-name-skip'),
};

let savedPlayerName = '';

function getUrlReceiverName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('to') || params.get('name') || params.get('receiver') || '';
    return raw.trim().slice(0, 40);
  } catch {
    return '';
  }
}

function getReceiverName() {
  return getUrlReceiverName() || savedPlayerName || 'Friend';
}

function getSenderName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('from') || '';
    const cleaned = raw.trim().slice(0, 40);
    return cleaned || 'Jethro Cheung';
  } catch {
    return 'Jethro Cheung';
  }
}

function updateGiftForPill() {
  const activeName = getUrlReceiverName() || savedPlayerName;
  if (dom.giftForPill) {
    if (activeName) {
      dom.giftForPill.textContent = `🎁 Christmas Gift for ${activeName}`;
      dom.giftForPill.title = getUrlReceiverName()
        ? `Personalized for ${activeName}`
        : 'Click to change your name';
      dom.giftForPill.classList.remove('hidden');
    } else {
      dom.giftForPill.classList.add('hidden');
    }
  }
  if (dom.hudTrainerRow && dom.hudTrainerName) {
    const lvTag = `LV ${trainerProfile.level}`;
    dom.hudTrainerName.textContent = activeName ? `${activeName} · ${lvTag}` : lvTag;
    dom.hudTrainerRow.classList.remove('hidden');
  }
}

function setSavedPlayerName(name) {
  savedPlayerName = (name || '').trim().slice(0, 40);
  try {
    if (savedPlayerName) {
      localStorage.setItem(STORAGE_NAME_KEY, savedPlayerName);
    } else {
      localStorage.removeItem(STORAGE_NAME_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
  updateGiftForPill();
}

let giftOpenTimer = null;

function spawnGiftConfetti() {
  dom.giftConfetti.innerHTML = '';
  const colors = ['#ef4444', '#fbbf24', '#22c55e', '#f8fafc', '#38bdf8'];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-bit';
    const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
    const dist = 65 + Math.random() * 85;
    piece.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    piece.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 40)}px`);
    piece.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 540)}deg`);
    piece.style.background = colors[i % colors.length];
    dom.giftConfetti.appendChild(piece);
  }
}

function triggerGiftOpen() {
  if (!dom.giftStage || dom.giftStage.classList.contains('opened')) return;
  clearTimeout(giftOpenTimer);
  dom.giftStage.classList.add('opened');
  dom.giftHint.textContent = '🎁 Merry Christmas!';
  spawnGiftConfetti();
  sound.playGiftFanfare();
}

let selectedHeroId = 25;
let engine = null;
let sound = null;
let pokemonMap = new Map();
let allPokemon = [];
let bannerTimer = null;
let lastPartySignature = '';

// Persistent progression state
let pokePoints = 0;
let unlockedIds = new Set(STARTER_IDS);
let favoriteIds = new Set();
let pokemonProgress = {}; // { [pokemonId]: { level, exp } }
let unlockedDifficulties = new Set(['normal']);
let clearedDifficulties = new Set();
let earnedBadges = new Set();
let trainerStats = { totalBossesDefeated: 0, highestUltimateWave: 0 };
let trainerProfile = { level: 1, exp: 0 };
let selectedDifficulty = 'normal';
let activeFilter = 'unlocked';
let rarityFilter = 'all';
let sortBy = 'id';
let sortDir = 'asc';
let searchQuery = '';
let currentPage = 1;
let pageSize = window.matchMedia && window.matchMedia('(max-width: 640px)').matches ? 12 : 5;
let detailOpenPokeId = null;

function isCompactMobile() {
  return Boolean(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
}

function getPokeMaxLevelById(id) {
  const p = pokemonMap.get(id);
  return p ? getPokemonMaxLevel(p) : MAX_POKEMON_LEVEL;
}

function getPokeProgress(id) {
  const maxLv = getPokeMaxLevelById(id);
  const rec = pokemonProgress[id];
  if (!rec) return { level: 1, exp: 0, maxLevel: maxLv };
  const lv = Math.max(1, Math.min(maxLv, Math.floor(rec.level || 1)));
  return {
    level: lv,
    exp: lv >= maxLv ? 0 : Math.max(0, Math.floor(rec.exp || 0)),
    maxLevel: maxLv,
  };
}

function setPokeProgress(id, level, exp) {
  const maxLv = getPokeMaxLevelById(id);
  const lv = Math.max(1, Math.min(maxLv, Math.floor(level || 1)));
  const xp = lv >= maxLv ? 0 : Math.max(0, Math.floor(exp || 0));
  pokemonProgress[id] = { level: lv, exp: xp };
}

function evolveStandardPokemon(basePoke, targetPoke) {
  if (!basePoke || !targetPoke || !unlockedIds.has(basePoke.id) || unlockedIds.has(targetPoke.id)) return false;
  const maxLv = getPokemonMaxLevel(basePoke);
  const prog = getPokeProgress(basePoke.id);
  if (prog.level < maxLv) return false;
  unlockedIds.add(targetPoke.id);
  // If branching evolution (e.g. Eevee) still has locked branches, reset base to LV 1 to evolve another branch
  const nextEvos = getNextEvolutionsFor(basePoke, pokemonMap);
  if (nextEvos.some((ev) => !unlockedIds.has(ev.id))) {
    setPokeProgress(basePoke.id, 1, 0);
  }
  selectedHeroId = targetPoke.id;
  saveProgress(true);
  sound.unlock();
  sound.playGiftFanfare?.() || sound.playWaveClear();
  sound.playCry(targetPoke.assets.cry, 0.5);
  syncProgressUI();
  renderHeroCards();
  return true;
}

function toggleFavorite(id) {
  if (favoriteIds.has(id)) {
    favoriteIds.delete(id);
  } else {
    favoriteIds.add(id);
  }
  saveProgress(true);
  syncProgressUI();
  renderHeroCards();
  if (detailOpenPokeId === id) {
    const p = pokemonMap.get(id);
    if (p) openPokemonDetailModal(p);
  }
}

// Reliable multi-layer persistence: localStorage + singleton IndexedDB + debounced flush on close
const IDB_NAME = 'PokeStrikeSaveDB';
const IDB_STORE = 'kv';
let cachedDbPromise = null;
let saveDebounceTimer = null;
let idbHydrated = false;
let hasUnsavedChanges = false;

function openSaveDB() {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve) => {
    if (!window.indexedDB) return resolve(null);
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return cachedDbPromise;
}

async function idbReadProgress() {
  const db = await openSaveDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get('progress');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbWriteProgress(payload) {
  const db = await openSaveDB();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(payload, 'progress');
  } catch {
    // Safe fallback
  }
}

function loadProgressSync() {
  try {
    const savedPts = Number(localStorage.getItem(STORAGE_POINTS_KEY));
    if (Number.isFinite(savedPts) && savedPts >= 0) pokePoints = Math.floor(savedPts);
    const savedIds = JSON.parse(localStorage.getItem(STORAGE_UNLOCKED_KEY) || '[]');
    if (Array.isArray(savedIds)) {
      for (const id of savedIds) {
        if (Number.isInteger(id)) unlockedIds.add(id);
      }
    }
    const savedFavs = JSON.parse(localStorage.getItem(STORAGE_FAVS_KEY) || '[]');
    if (Array.isArray(savedFavs)) {
      for (const id of savedFavs) {
        if (Number.isInteger(id)) favoriteIds.add(id);
      }
    }
    const savedProg = JSON.parse(localStorage.getItem(STORAGE_PROGRESS_KEY) || '{}');
    if (savedProg && typeof savedProg === 'object') {
      for (const [k, v] of Object.entries(savedProg)) {
        const id = Number(k);
        if (Number.isInteger(id) && v && typeof v === 'object') {
          setPokeProgress(id, v.level, v.exp);
        }
      }
    }
    const savedDiffs = JSON.parse(localStorage.getItem(STORAGE_DIFF_KEY) || '["normal"]');
    if (Array.isArray(savedDiffs)) {
      for (const d of savedDiffs) {
        if (DIFFICULTY_MODES[d]) unlockedDifficulties.add(d);
      }
    }
    const savedBadges = JSON.parse(localStorage.getItem(STORAGE_BADGES_KEY) || '[]');
    if (Array.isArray(savedBadges)) {
      for (const b of savedBadges) {
        if (typeof b === 'string') earnedBadges.add(b);
      }
    }
    const savedStats = JSON.parse(localStorage.getItem(STORAGE_STATS_KEY) || '{}');
    if (savedStats && typeof savedStats === 'object') {
      if (Number.isFinite(savedStats.totalBossesDefeated)) trainerStats.totalBossesDefeated = Math.max(0, Math.floor(savedStats.totalBossesDefeated));
      if (Number.isFinite(savedStats.highestUltimateWave)) trainerStats.highestUltimateWave = Math.max(0, Math.floor(savedStats.highestUltimateWave));
      if (Array.isArray(savedStats.clearedDifficulties)) {
        for (const cd of savedStats.clearedDifficulties) {
          if (DIFFICULTY_MODES[cd]) clearedDifficulties.add(cd);
        }
      }
    }
    const savedTrainer = JSON.parse(localStorage.getItem(STORAGE_TRAINER_KEY) || '{}');
    if (savedTrainer && typeof savedTrainer === 'object') {
      if (Number.isFinite(savedTrainer.level)) {
        trainerProfile.level = Math.max(1, Math.min(MAX_TRAINER_LEVEL, Math.floor(savedTrainer.level)));
      }
      if (Number.isFinite(savedTrainer.exp)) {
        trainerProfile.exp = trainerProfile.level >= MAX_TRAINER_LEVEL ? 0 : Math.max(0, Math.floor(savedTrainer.exp));
      }
    }
  } catch {
    // Ignore storage restriction in private/sandboxed browsing
  }
  unlockedDifficulties.add('normal');
  // Backfill clearedDifficulties from already-unlocked higher difficulties
  if (unlockedDifficulties.has('hard')) clearedDifficulties.add('normal');
  if (unlockedDifficulties.has('expert')) clearedDifficulties.add('hard');
  if (unlockedDifficulties.has('master')) clearedDifficulties.add('expert');
  for (const id of STARTER_IDS) unlockedIds.add(id);
}

function getBadgeEvalContext() {
  let maxPokemonLevel = 1;
  for (const rec of Object.values(pokemonProgress)) {
    if (rec && rec.level > maxPokemonLevel) maxPokemonLevel = rec.level;
  }
  let unlockedMegaCount = 0;
  for (const id of unlockedIds) {
    const p = pokemonMap.get(id);
    if (p && isMegaPokemon(p)) unlockedMegaCount += 1;
  }
  return {
    clearedDifficulties,
    unlockedCount: unlockedIds.size,
    maxPokemonLevel,
    unlockedMegaCount,
    totalBossesDefeated: trainerStats.totalBossesDefeated,
    highestUltimateWave: trainerStats.highestUltimateWave,
  };
}

function evaluateBadges(saveOnNew = true) {
  const ctx = getBadgeEvalContext();
  const newlyEarned = [];
  for (const b of TRAINER_BADGES) {
    if (earnedBadges.has(b.id)) continue;
    const prog = b.getProgress(ctx);
    if (prog.cur >= prog.max) {
      earnedBadges.add(b.id);
      newlyEarned.push(b);
    }
  }
  if (dom.badgesCount) dom.badgesCount.textContent = String(earnedBadges.size);
  if (dom.btnBadges) dom.btnBadges.classList.toggle('has-badges', earnedBadges.size > 0);
  if (engine) engine.setBadgeBonuses(computeBadgeBonuses(earnedBadges));
  if (newlyEarned.length > 0 && saveOnNew) {
    saveProgress(true);
  }
  return newlyEarned;
}

function renderBadgesModal() {
  if (!dom.badgesGrid || !dom.badgesBonusSummary) return;
  evaluateBadges(false);
  const ctx = getBadgeEvalContext();
  const totals = computeBadgeBonuses(earnedBadges);
  if (dom.badgesModalCount) dom.badgesModalCount.textContent = `${earnedBadges.size}/${TRAINER_BADGES.length}`;

  const bonusPills = [
    ['HP', totals.hpPct],
    ['ATK', totals.dmgPct],
    ['BOSS DMG', totals.bossDmgPct],
    ['SPD', totals.speedPct],
    ['ARMOR', totals.armorPct],
    ['SKILL', totals.skillPct],
    ['PTS', totals.ptsPct],
    ['EXP', totals.expPct],
  ]
    .filter(([, val]) => val > 0)
    .map(([label, val]) => `<span class="bonus-summary-pill">+${Math.round(val * 100)}% ${label}</span>`)
    .join('');

  dom.badgesBonusSummary.innerHTML = bonusPills
    ? `<span class="bonus-summary-label">ACTIVE BONUSES:</span>${bonusPills}`
    : '<span class="bonus-summary-empty">Earn Trainer Badges below to unlock permanent passive bonuses!</span>';

  dom.badgesGrid.innerHTML = TRAINER_BADGES.map((b) => {
    const unlocked = earnedBadges.has(b.id);
    const prog = b.getProgress(ctx);
    const pct = Math.min(100, Math.round((prog.cur / Math.max(1, prog.max)) * 100));
    return `
      <div class="badge-card${unlocked ? ' unlocked' : ' locked'}" style="--badge-color:${b.color}">
        <div class="badge-card-head">
          <span class="badge-icon">${b.icon}</span>
          <div class="badge-titles">
            <div class="badge-cat">${b.category}</div>
            <h3>${b.name}</h3>
          </div>
          <span class="badge-state">${unlocked ? '✓ EARNED' : `${prog.cur}/${prog.max}`}</span>
        </div>
        <div class="badge-req">${b.reqText}</div>
        <div class="badge-bonus-tag">${b.bonusText}</div>
        <div class="badge-prog-bar"><div style="width:${unlocked ? 100 : pct}%"></div></div>
      </div>
    `;
  }).join('');
}

async function hydrateProgressFromIDB() {
  const rec = await idbReadProgress();
  idbHydrated = true;
  if (!rec) return;
  let changed = false;
  if (Number.isFinite(rec.points) && rec.points > pokePoints) {
    pokePoints = Math.floor(rec.points);
    changed = true;
  }
  if (Array.isArray(rec.unlocked)) {
    for (const id of rec.unlocked) {
      if (Number.isInteger(id) && !unlockedIds.has(id)) {
        unlockedIds.add(id);
        changed = true;
      }
    }
  }
  if (Array.isArray(rec.favorites)) {
    for (const id of rec.favorites) {
      if (Number.isInteger(id) && !favoriteIds.has(id)) {
        favoriteIds.add(id);
        changed = true;
      }
    }
  }
  if (rec.progress && typeof rec.progress === 'object') {
    for (const [k, v] of Object.entries(rec.progress)) {
      const id = Number(k);
      if (!Number.isInteger(id) || !v) continue;
      const cur = getPokeProgress(id);
      const incLv = Math.max(1, Math.min(MAX_POKEMON_LEVEL, Math.floor(v.level || 1)));
      const incXp = Math.max(0, Math.floor(v.exp || 0));
      if (incLv > cur.level || (incLv === cur.level && incXp > cur.exp)) {
        setPokeProgress(id, incLv, incXp);
        changed = true;
      }
    }
  }
  if (Array.isArray(rec.difficulties)) {
    for (const d of rec.difficulties) {
      if (DIFFICULTY_MODES[d] && !unlockedDifficulties.has(d)) {
        unlockedDifficulties.add(d);
        changed = true;
      }
    }
  }
  if (Array.isArray(rec.badges)) {
    for (const b of rec.badges) {
      if (typeof b === 'string' && !earnedBadges.has(b)) {
        earnedBadges.add(b);
        changed = true;
      }
    }
  }
  if (rec.trainerStats && typeof rec.trainerStats === 'object') {
    if (Number.isFinite(rec.trainerStats.totalBossesDefeated) && rec.trainerStats.totalBossesDefeated > trainerStats.totalBossesDefeated) {
      trainerStats.totalBossesDefeated = Math.floor(rec.trainerStats.totalBossesDefeated);
      changed = true;
    }
    if (Number.isFinite(rec.trainerStats.highestUltimateWave) && rec.trainerStats.highestUltimateWave > trainerStats.highestUltimateWave) {
      trainerStats.highestUltimateWave = Math.floor(rec.trainerStats.highestUltimateWave);
      changed = true;
    }
    if (Array.isArray(rec.trainerStats.clearedDifficulties)) {
      for (const cd of rec.trainerStats.clearedDifficulties) {
        if (DIFFICULTY_MODES[cd] && !clearedDifficulties.has(cd)) {
          clearedDifficulties.add(cd);
          changed = true;
        }
      }
    }
  }
  if (rec.trainerProfile && typeof rec.trainerProfile === 'object') {
    const incLv = Math.max(1, Math.min(MAX_TRAINER_LEVEL, Math.floor(rec.trainerProfile.level || 1)));
    const incXp = Math.max(0, Math.floor(rec.trainerProfile.exp || 0));
    if (incLv > trainerProfile.level || (incLv === trainerProfile.level && incXp > trainerProfile.exp)) {
      trainerProfile = { level: incLv, exp: incLv >= MAX_TRAINER_LEVEL ? 0 : incXp };
      changed = true;
    }
  }
  if (changed) {
    evaluateBadges(false);
    saveProgress();
    syncProgressUI();
    renderDifficultyBar();
    renderHeroCards();
  }
}

function saveProgressNow() {
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = null;
  hasUnsavedChanges = false;
  const statsPayload = {
    totalBossesDefeated: trainerStats.totalBossesDefeated,
    highestUltimateWave: trainerStats.highestUltimateWave,
    clearedDifficulties: Array.from(clearedDifficulties),
  };
  const payload = {
    points: pokePoints,
    unlocked: Array.from(unlockedIds),
    favorites: Array.from(favoriteIds),
    progress: pokemonProgress,
    difficulties: Array.from(unlockedDifficulties),
    badges: Array.from(earnedBadges),
    trainerStats: statsPayload,
    trainerProfile: { ...trainerProfile },
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(STORAGE_POINTS_KEY, String(pokePoints));
    localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(payload.unlocked));
    localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(payload.favorites));
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(payload.progress));
    localStorage.setItem(STORAGE_DIFF_KEY, JSON.stringify(payload.difficulties));
    localStorage.setItem(STORAGE_BADGES_KEY, JSON.stringify(payload.badges));
    localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(statsPayload));
    localStorage.setItem(STORAGE_TRAINER_KEY, JSON.stringify(trainerProfile));
  } catch {
    // Safe fallback
  }
  if (idbHydrated) {
    idbWriteProgress(payload);
  }
  if (dom.saveStatus) {
    dom.saveStatus.textContent = '✓ Saved';
  }
}

function renderDifficultyBar() {
  if (!dom.difficultyPills) return;
  if (!unlockedDifficulties.has(selectedDifficulty) && !DIFFICULTY_MODES[selectedDifficulty]?.bossRush) {
    selectedDifficulty = 'normal';
  }
  dom.difficultyPills.innerHTML = '';
  for (let i = 0; i < DIFFICULTY_ORDER.length; i++) {
    const id = DIFFICULTY_ORDER[i];
    const cfg = DIFFICULTY_MODES[id];
    const isUnlocked = unlockedDifficulties.has(id) || !!cfg.bossRush;
    const prevCfg = i > 0 ? DIFFICULTY_MODES[DIFFICULTY_ORDER[i - 1]] : null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `diff-pill${selectedDifficulty === id ? ' active' : ''}${isUnlocked ? '' : ' locked'}`;
    btn.dataset.diff = id;
    btn.style.setProperty('--diff-color', cfg.color);
    btn.disabled = !isUnlocked;
    btn.title = isUnlocked
      ? `${cfg.label}: ${cfg.desc}`
      : `Finish ${prevCfg?.label || 'previous'} mode (Wave 39) to unlock ${cfg.label} mode`;
    btn.innerHTML = isUnlocked
      ? `${cfg.icon} ${cfg.label.toUpperCase()}`
      : `🔒 ${cfg.label.toUpperCase()}`;
    btn.addEventListener('click', () => {
      if (!unlockedDifficulties.has(id) && !cfg.bossRush) return;
      selectedDifficulty = id;
      renderDifficultyBar();
    });
    dom.difficultyPills.appendChild(btn);
  }
  if (dom.difficultyDesc) {
    const activeCfg = getDifficultyConfig(selectedDifficulty);
    dom.difficultyDesc.textContent = activeCfg.desc;
    dom.difficultyDesc.style.color = activeCfg.color;
  }
}

function saveProgress(immediate = false) {
  hasUnsavedChanges = true;
  if (immediate) {
    saveProgressNow();
    return;
  }
  if (saveDebounceTimer) return;
  saveDebounceTimer = setTimeout(saveProgressNow, 1200);
}

function addPokePoints(delta) {
  if (!delta || delta <= 0) return;
  pokePoints += Math.floor(delta);
  saveProgress(false);
  dom.pointsBalance.textContent = pokePoints.toLocaleString();
}

function syncProgressUI() {
  dom.pointsBalance.textContent = pokePoints.toLocaleString();
  dom.unlockedCount.textContent = String(unlockedIds.size);
  if (dom.favCount) dom.favCount.textContent = String(favoriteIds.size);
  if (dom.allCount && allPokemon.length > 0) dom.allCount.textContent = allPokemon.length.toLocaleString();
  const lockedAvailable = allPokemon.some((p) => !unlockedIds.has(p.id) && !isMegaPokemon(p));
  dom.btnRandomUnlock.disabled = pokePoints < 500 || !lockedAvailable;
  if (dom.trainerLevelVal) {
    dom.trainerLevelVal.textContent = String(trainerProfile.level);
  }
  if (dom.trainerExpFill) {
    const nextT = getTrainerExpForNextLevel(trainerProfile.level);
    const tPct = trainerProfile.level >= MAX_TRAINER_LEVEL ? 100 : Math.min(100, Math.round((trainerProfile.exp / Math.max(1, nextT)) * 100));
    dom.trainerExpFill.style.width = `${tPct}%`;
  }
  if (dom.trainerLevelChip) {
    const tBon = getTrainerLevelBonuses(trainerProfile.level);
    const nextT = getTrainerExpForNextLevel(trainerProfile.level);
    const bonPct = Math.round(tBon.ptsPct * 100);
    dom.trainerLevelChip.title = trainerProfile.level >= MAX_TRAINER_LEVEL
      ? `Trainer MAX LV 100 · +${bonPct}% PTS & EXP`
      : `Trainer LV ${trainerProfile.level} (${trainerProfile.exp}/${nextT} EXP) · +${bonPct}% PTS & EXP`;
  }
  updateGiftForPill();
  if (engine) {
    engine.setUnlockedHeroIds(Array.from(unlockedIds));
    engine.setBadgeBonuses(computeBadgeBonuses(earnedBadges));
    engine.setTrainerBonuses(getTrainerLevelBonuses(trainerProfile.level));
  }
  evaluateBadges(false);
}

function unlockPokemon(poke, cost) {
  if (!poke || unlockedIds.has(poke.id)) return false;
  if (isMegaPokemon(poke)) {
    const req = getMegaRequirement(poke, pokemonMap, getPokeProgress, unlockedIds);
    if (!req || !req.canEvolve) return false;
    unlockedIds.add(poke.id);
    // If this species still has another locked Mega Evolution (e.g. Charizard X & Y),
    // reset base Pokémon to LV 1 so the player trains it to LV 100 again to unlock the next Mega
    const siblingMegas = getMegaEvolutionsFor(req.baseId, allPokemon);
    const hasMoreLockedMegas = siblingMegas.some((m) => !unlockedIds.has(m.id));
    if (hasMoreLockedMegas) {
      setPokeProgress(req.baseId, 1, 0);
    }
    selectedHeroId = poke.id;
    saveProgress(true);
    sound.unlock();
    sound.playGiftFanfare?.() || sound.playWaveClear();
    sound.playCry(poke.assets.cry, 0.5);
    syncProgressUI();
    renderHeroCards();
    return true;
  }
  if (pokePoints < cost) return false;
  pokePoints -= cost;
  unlockedIds.add(poke.id);
  selectedHeroId = poke.id;
  saveProgress(true);
  sound.unlock();
  sound.playWaveClear();
  sound.playCry(poke.assets.cry, 0.45);
  syncProgressUI();
  renderHeroCards();
  return true;
}

function createTypePills(types) {
  return types
    .map((t) => {
      const c = getTypeColor(t);
      return `<span class="type-pill" style="background:${c.main};color:${c.text}">${t.toUpperCase()}</span>`;
    })
    .join('');
}

function createRarityBadge(poke) {
  const r = getPokemonRarity(poke);
  return `<span class="rarity-badge rarity-${r.key}" style="color:${r.color};background:${r.bg};border-color:${r.color}">${r.key === 'mega' ? '✨ ' : ''}${r.label.toUpperCase()}</span>`;
}

function getFilteredPokemon() {
  const q = searchQuery.trim().toLowerCase();
  const filtered = allPokemon.filter((p) => {
    const isUnlocked = unlockedIds.has(p.id);
    const isFav = favoriteIds.has(p.id);
    const rarity = getPokemonRarity(p).key;
    if (activeFilter === 'unlocked' && !isUnlocked) return false;
    if (activeFilter === 'locked' && isUnlocked) return false;
    if (activeFilter === 'favorites' && !isFav) return false;
    if (activeFilter === 'mega' && !p.isMega && rarity !== 'mega') return false;
    if (rarityFilter !== 'all' && rarity !== rarityFilter) return false;
    if (!q) return true;
    const idStr = String(p.id);
    return (
      p.name.toLowerCase().includes(q) ||
      idStr === q.replace(/^#/, '') ||
      rarity.includes(q) ||
      p.types.some((t) => t.includes(q))
    );
  });

  const dir = sortDir === 'desc' ? -1 : 1;
  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'rarity') {
      cmp = getPokemonRarity(a).rank - getPokemonRarity(b).rank;
    } else if (sortBy === 'level') {
      const pa = getPokeProgress(a.id);
      const pb = getPokeProgress(b.id);
      cmp = pa.level - pb.level || pa.exp - pb.exp;
    } else if (sortBy === 'attack') {
      const sa = getEffectivePokemonStats(a, getPokeProgress(a.id).level);
      const sb = getEffectivePokemonStats(b, getPokeProgress(b.id).level);
      cmp = sa.power - sb.power;
    } else if (sortBy === 'hp') {
      const sa = getEffectivePokemonStats(a, getPokeProgress(a.id).level);
      const sb = getEffectivePokemonStats(b, getPokeProgress(b.id).level);
      cmp = sa.maxHp - sb.maxHp;
    } else if (sortBy === 'speed') {
      const sa = getEffectivePokemonStats(a, getPokeProgress(a.id).level);
      const sb = getEffectivePokemonStats(b, getPokeProgress(b.id).level);
      cmp = sa.speed - sb.speed;
    } else if (sortBy === 'bst') {
      cmp = (a.bst || 0) - (b.bst || 0);
    } else if (sortBy === 'name') {
      cmp = a.name.localeCompare(b.name);
    } else if (sortBy === 'favorite') {
      const fa = favoriteIds.has(a.id) ? 1 : 0;
      const fb = favoriteIds.has(b.id) ? 1 : 0;
      cmp = fa - fb;
    } else {
      cmp = a.id - b.id;
    }
    if (cmp !== 0) return cmp * dir;
    return a.id - b.id;
  });

  return filtered;
}

function closePokemonDetailModal() {
  detailOpenPokeId = null;
  dom.pokemonDetailModal?.classList.add('hidden');
}

function openPokemonDetailModal(poke) {
  if (!poke || !dom.pokemonDetailModal || !dom.detailContent) return;
  detailOpenPokeId = poke.id;
  const kit = getHeroKit(poke);
  const col = getTypeColor(kit.attackType);
  const rarity = getPokemonRarity(poke);
  const isUnlocked = unlockedIds.has(poke.id);
  const isFav = favoriteIds.has(poke.id);
  const isMega = isMegaPokemon(poke);
  const megaReq = isMega ? getMegaRequirement(poke, pokemonMap, getPokeProgress, unlockedIds) : null;
  const megaForms = !isMega ? getMegaEvolutionsFor(poke.id, allPokemon) : [];
  const nextEvos = !isMega ? getNextEvolutionsFor(poke, pokemonMap) : [];
  const cost = getUnlockCost(poke);
  const maxLv = getPokemonMaxLevel(poke);
  const prog = getPokeProgress(poke.id);
  const eff = getEffectivePokemonStats(poke, prog.level);
  const nextExp = getExpForNextLevel(prog.level, maxLv);
  const expPct = prog.level >= maxLv ? 100 : Math.min(100, Math.round((prog.exp / Math.max(1, nextExp)) * 100));

  const maxHpRef = 220;
  const maxStatRef = 190;
  const hpPct = Math.min(100, Math.round((eff.maxHp / maxHpRef) * 100));
  const atkPct = Math.min(100, Math.round((eff.power / maxStatRef) * 100));
  const defPct = Math.min(100, Math.round((eff.defense / maxStatRef) * 100));
  const spdPct = Math.min(100, Math.round((eff.speed / maxStatRef) * 100));
  const hpBonusPct = Math.round((eff.hpMult - 1) * 100);
  const dmgBonusPct = Math.round((eff.dmgMult - 1) * 100);
  const spdBonusPct = Math.round((eff.speedMult - 1) * 100);

  dom.detailContent.innerHTML = `
    <div class="detail-top-row">
      <div class="detail-meta-left">
        <span class="dex-num">#${String(poke.id).padStart(3, '0')}</span>
        ${createRarityBadge(poke)}
        <span class="level-pill">LV ${prog.level}/${maxLv}${prog.level >= maxLv ? ' MAX' : ''}</span>
      </div>
      <button type="button" class="detail-fav-btn${isFav ? ' active' : ''}" id="btn-detail-fav" title="Toggle Favourite">
        ${isFav ? '♥ Favourited' : '♡ Favourite'}
      </button>
    </div>

    <div class="detail-hero-row" style="--accent:${col.main}">
      <div class="detail-art-box">
        <img alt="${poke.name}" class="detail-art" />
        ${isUnlocked ? '' : '<span class="lock-badge">🔒 LOCKED</span>'}
      </div>
      <div class="detail-identity">
        <h2 id="detail-poke-name">${poke.name}</h2>
        <div class="hero-role" style="color:${col.main}">${kit.title}</div>
        <div class="type-row">${createTypePills(poke.types)}</div>
        <div class="detail-exp-block">
          <div class="detail-exp-top">
            <span>EXP · LV ${prog.level}/${maxLv}</span>
            <span>${prog.level >= maxLv ? (nextEvos.length > 0 ? 'READY TO EVOLVE!' : 'MAX LEVEL') : `${prog.exp.toLocaleString()} / ${nextExp.toLocaleString()}`}</span>
          </div>
          <div class="detail-exp-bar"><div style="width:${expPct}%"></div></div>
          <div class="detail-bonus-note">Level Bonus: +${hpBonusPct}% HP · +${dmgBonusPct}% ATK · +${spdBonusPct}% SPD</div>
        </div>
      </div>
    </div>

    <div class="detail-stats-grid">
      <div class="stat-row"><span>HP</span><div class="bar"><div style="width:${hpPct}%;background:#22c55e"></div></div><strong>${eff.maxHp}</strong></div>
      <div class="stat-row"><span>ATK</span><div class="bar"><div style="width:${atkPct}%;background:${col.main}"></div></div><strong>${eff.power}</strong></div>
      <div class="stat-row"><span>DEF</span><div class="bar"><div style="width:${defPct}%;background:#a855f7"></div></div><strong>${eff.defense}</strong></div>
      <div class="stat-row"><span>SPD</span><div class="bar"><div style="width:${spdPct}%;background:#38bdf8"></div></div><strong>${eff.speed}</strong></div>
      <div class="detail-bst-row"><span>Base Stat Total (BST)</span><strong>${eff.bst}</strong></div>
    </div>

    <div class="detail-kit-box">
      <div class="hero-weapon">
        <strong>${kit.weaponName}</strong>
        <span>${kit.weaponDesc}</span>
      </div>
      <div class="hero-skill${kit.isMegaSkill ? ' mega-skill' : ''}" style="--skill-accent:${col.main}">
        <span class="skill-tag">${kit.ultIcon || '★'} ${kit.isMegaSkill ? 'MEGA SPECIAL' : 'SPECIAL'}: ${kit.ultName}</span>
        <span>${kit.ultDesc}</span>
      </div>
    </div>

    ${
      nextEvos.length > 0
        ? `
          <div class="detail-mega-box detail-evo-box">
            <div class="detail-mega-head">
              <span>🧬 EVOLUTION (${nextEvos.filter((ev) => unlockedIds.has(ev.id)).length}/${nextEvos.length})</span>
              <span class="mega-gate-pill${isUnlocked && prog.level >= maxLv ? ' ready' : ''}">
                ${
                  nextEvos.every((ev) => unlockedIds.has(ev.id))
                    ? 'ALL EVOLVED'
                    : (isUnlocked && prog.level >= maxLv
                        ? `LV ${maxLv} READY!`
                        : `Requires LV ${maxLv} (${prog.level}/${maxLv})`)
                }
              </span>
            </div>
            <div class="detail-mega-list">
              ${nextEvos
                .map((ev) => {
                  const evUnlocked = unlockedIds.has(ev.id);
                  const canEv = isUnlocked && prog.level >= maxLv;
                  return `
                    <div class="detail-mega-item">
                      <img alt="${ev.name}" class="mega-mini-art" data-evo-id="${ev.id}" />
                      <div class="mega-mini-info">
                        <strong>${ev.name}</strong>
                        <span>Max LV ${getPokemonMaxLevel(ev)} · BST ${ev.bst}</span>
                      </div>
                      ${
                        evUnlocked
                          ? `<button type="button" class="secondary-btn mega-mini-btn" data-select-evo="${ev.id}">SELECT</button>`
                          : `<button type="button" class="mega-evolve-btn mega-mini-btn" data-evolve-std="${ev.id}" ${canEv ? '' : 'disabled'}>${canEv ? '🧬 EVOLVE' : `🔒 LV ${maxLv}`}</button>`
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    ${
      megaForms.length > 0
        ? `
          <div class="detail-mega-box">
            <div class="detail-mega-head">
              <span>✨ MEGA EVOLUTION (${megaForms.filter((mf) => unlockedIds.has(mf.id)).length}/${megaForms.length})</span>
              <span class="mega-gate-pill${isUnlocked && prog.level >= MAX_POKEMON_LEVEL ? ' ready' : ''}">
                ${
                  megaForms.every((mf) => unlockedIds.has(mf.id))
                    ? 'ALL UNLOCKED'
                    : (isUnlocked && prog.level >= MAX_POKEMON_LEVEL
                        ? 'LV 100 READY!'
                        : (megaForms.some((mf) => unlockedIds.has(mf.id))
                            ? `Train to LV 100 again (${prog.level}/100)`
                            : `Requires LV 100 (${prog.level}/100)`))
                }
              </span>
            </div>
            <div class="detail-mega-list">
              ${megaForms
                .map((mf) => {
                  const mfUnlocked = unlockedIds.has(mf.id);
                  const canEv = isUnlocked && prog.level >= MAX_POKEMON_LEVEL;
                  return `
                    <div class="detail-mega-item">
                      <img alt="${mf.name}" class="mega-mini-art" data-mega-id="${mf.id}" />
                      <div class="mega-mini-info">
                        <strong>${mf.name}</strong>
                        <span>BST ${mf.bst}</span>
                      </div>
                      ${
                        mfUnlocked
                          ? `<button type="button" class="secondary-btn mega-mini-btn" data-select-mega="${mf.id}">SELECT</button>`
                          : `<button type="button" class="mega-evolve-btn mega-mini-btn" data-evolve-mega="${mf.id}" ${canEv ? '' : 'disabled'}>${canEv ? '✨ EVOLVE' : '🔒 LV 100'}</button>`
                      }
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : ''
    }

    <div class="detail-actions">
      ${
        isUnlocked
          ? `
            <button type="button" class="secondary-btn" id="btn-detail-select">${selectedHeroId === poke.id ? '✓ SELECTED' : 'SELECT'}</button>
            <button type="button" class="primary-btn" id="btn-detail-play">PLAY NOW</button>
          `
          : isMega && megaReq
            ? `
              <button type="button" class="mega-evolve-btn detail-unlock-btn" id="btn-detail-unlock" ${megaReq.canEvolve ? '' : 'disabled'}>
                ${
                  megaReq.canEvolve
                    ? `✨ EVOLVE FROM ${megaReq.baseName.toUpperCase()} (LV 100)`
                    : `🔒 REQUIRES ${megaReq.baseName.toUpperCase()} LV 100 (${megaReq.baseUnlocked ? `LV ${megaReq.baseLevel}/100` : 'LOCKED'})`
                }
              </button>
            `
            : `
              <button type="button" class="unlock-card-btn detail-unlock-btn" id="btn-detail-unlock" ${pokePoints < cost ? 'disabled' : ''}>
                UNLOCK ${rarity.label.toUpperCase()} · ⭐ ${cost.toLocaleString()} PTS
              </button>
            `
      }
    </div>
  `;

  const imgEl = dom.detailContent.querySelector('.detail-art');
  if (imgEl) bindImageFallback(imgEl, poke);

  dom.detailContent.querySelectorAll('.mega-mini-art').forEach((mImg) => {
    const id = Number(mImg.dataset.megaId || mImg.dataset.evoId);
    const mf = pokemonMap.get(id);
    if (mf) bindImageFallback(mImg, mf);
  });

  dom.detailContent.querySelectorAll('[data-evolve-std]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = pokemonMap.get(Number(btn.dataset.evolveStd));
      if (target && evolveStandardPokemon(poke, target)) {
        openPokemonDetailModal(target);
      }
    });
  });

  dom.detailContent.querySelectorAll('[data-select-evo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = pokemonMap.get(Number(btn.dataset.selectEvo));
      if (target && unlockedIds.has(target.id)) {
        selectedHeroId = target.id;
        sound.unlock();
        sound.playCry(target.assets.cry, 0.4);
        renderHeroCards();
        openPokemonDetailModal(target);
      }
    });
  });

  dom.detailContent.querySelectorAll('[data-evolve-mega]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mf = pokemonMap.get(Number(btn.dataset.evolveMega));
      if (mf && unlockPokemon(mf, 0)) {
        openPokemonDetailModal(mf);
      }
    });
  });

  dom.detailContent.querySelectorAll('[data-select-mega]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mf = pokemonMap.get(Number(btn.dataset.selectMega));
      if (mf && unlockedIds.has(mf.id)) {
        selectedHeroId = mf.id;
        sound.unlock();
        sound.playCry(mf.assets.cry, 0.4);
        renderHeroCards();
        openPokemonDetailModal(mf);
      }
    });
  });

  dom.detailContent.querySelector('#btn-detail-fav')?.addEventListener('click', () => {
    toggleFavorite(poke.id);
  });

  dom.detailContent.querySelector('#btn-detail-select')?.addEventListener('click', () => {
    selectedHeroId = poke.id;
    sound.unlock();
    sound.playCry(poke.assets.cry, 0.35);
    renderHeroCards();
    closePokemonDetailModal();
  });

  dom.detailContent.querySelector('#btn-detail-play')?.addEventListener('click', () => {
    selectedHeroId = poke.id;
    closePokemonDetailModal();
    startGame();
  });

  dom.detailContent.querySelector('#btn-detail-unlock')?.addEventListener('click', () => {
    if (unlockPokemon(poke, cost)) {
      openPokemonDetailModal(poke);
    }
  });

  dom.pokemonDetailModal.classList.remove('hidden');
}

function renderPagination(totalItems, totalPages, startIdx, endIdx) {
  if (totalItems <= pageSize && pageSize === 5) {
    dom.paginationBar.classList.toggle('hidden', totalItems === 0);
  } else {
    dom.paginationBar.classList.remove('hidden');
  }
  if (totalItems === 0) return;

  dom.pageSummary.textContent = `Showing ${startIdx + 1}–${endIdx} of ${totalItems.toLocaleString()}`;
  dom.btnPageFirst.disabled = currentPage <= 1;
  dom.btnPagePrev.disabled = currentPage <= 1;
  dom.btnPageNext.disabled = currentPage >= totalPages;
  dom.btnPageLast.disabled = currentPage >= totalPages;
  dom.pageJump.max = String(totalPages);
  dom.pageJump.value = String(currentPage);

  // Render compact page number buttons with ellipses (e.g. 1 … 4 5 6 … 205)
  const pages = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
  if (currentPage <= 3) { pages.add(2); pages.add(3); pages.add(4); }
  if (currentPage >= totalPages - 2) { pages.add(totalPages - 1); pages.add(totalPages - 2); pages.add(totalPages - 3); }
  const sorted = Array.from(pages).filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);

  dom.pageNumbers.innerHTML = '';
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) {
      const ell = document.createElement('span');
      ell.className = 'page-ellipsis';
      ell.textContent = '…';
      dom.pageNumbers.appendChild(ell);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `page-num-btn${n === currentPage ? ' active' : ''}`;
    btn.textContent = String(n);
    btn.addEventListener('click', () => {
      currentPage = n;
      renderHeroCards();
    });
    dom.pageNumbers.appendChild(btn);
    prev = n;
  }
}

function renderHeroCards() {
  const list = getFilteredPokemon();
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  currentPage = Math.max(1, Math.min(currentPage, totalPages));
  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = Math.min(list.length, startIdx + pageSize);
  const visible = list.slice(startIdx, endIdx);

  dom.heroGrid.classList.toggle('scrollable-grid', pageSize > 5);
  dom.heroGrid.innerHTML = '';

  if (visible.length === 0) {
    dom.heroGrid.innerHTML = '<div class="empty-pokedex">No Pokémon match your filter. Try another search!</div>';
    renderPagination(0, 1, 0, 0);
    return;
  }

  for (const poke of visible) {
    const kit = getHeroKit(poke);
    const col = getTypeColor(kit.attackType);
    const isUnlocked = unlockedIds.has(poke.id);
    const isFav = favoriteIds.has(poke.id);
    const isMega = isMegaPokemon(poke);
    const megaReq = isMega ? getMegaRequirement(poke, pokemonMap, getPokeProgress, unlockedIds) : null;
    const cost = getUnlockCost(poke);
    const maxLv = getPokemonMaxLevel(poke);
    const prog = getPokeProgress(poke.id);
    const lvLabel = maxLv < MAX_POKEMON_LEVEL ? `LV ${prog.level}/${maxLv}` : `LV ${prog.level}`;
    const eff = getEffectivePokemonStats(poke, prog.level);

    const card = document.createElement('div');
    card.className = `hero-card${isUnlocked && poke.id === selectedHeroId ? ' selected' : ''}${isUnlocked ? '' : ' locked'}${poke.isMega ? ' is-mega' : ''}`;
    card.style.setProperty('--accent', col.main);
    card.dataset.id = String(poke.id);

    const maxStat = 165;
    const atkPct = Math.min(100, Math.round((eff.power / maxStat) * 100));
    const spdPct = Math.min(100, Math.round((eff.speed / maxStat) * 100));
    const hpPct = Math.min(100, Math.round((eff.maxHp / 200) * 100));

    card.innerHTML = `
      <div class="hero-card-top">
        <span class="dex-num">#${String(poke.id).padStart(3, '0')}</span>
        <div class="card-top-right">
          <span class="level-pill">${lvLabel}</span>
          <button type="button" class="fav-btn${isFav ? ' active' : ''}" title="${isFav ? 'Remove Favourite' : 'Add Favourite'}" aria-label="Toggle favourite">${isFav ? '♥' : '♡'}</button>
        </div>
      </div>
      <div class="hero-rarity-row">
        ${createRarityBadge(poke)}
        <div class="type-row">${createTypePills(poke.types)}</div>
      </div>
      <div class="hero-art-wrap">
        <img alt="${poke.name}" loading="lazy" class="hero-art" />
        ${isFav ? '<span class="mobile-fav-dot" aria-hidden="true">♥</span>' : ''}
        <span class="mobile-lv-badge">LV ${prog.level}</span>
        ${isUnlocked ? '' : '<span class="lock-badge">🔒 LOCKED</span>'}
      </div>
      <div class="hero-name">${poke.name}</div>
      <div class="hero-role">${kit.title}</div>
      <div class="hero-weapon">
        <strong>${kit.weaponName}</strong>
        <span>${kit.weaponDesc}</span>
      </div>
      <div class="hero-skill${kit.isMegaSkill ? ' mega-skill' : ''}" style="--skill-accent:${col.main}">
        <span class="skill-tag">${kit.ultIcon || '★'} ${kit.isMegaSkill ? 'MEGA SPECIAL' : 'SPECIAL'}: ${kit.ultName}</span>
        <span>${kit.ultDesc}</span>
      </div>
      <div class="hero-stats">
        <div class="stat-row"><span>HP</span><div class="bar"><div style="width:${hpPct}%;background:#22c55e"></div></div></div>
        <div class="stat-row"><span>ATK</span><div class="bar"><div style="width:${atkPct}%;background:${col.main}"></div></div></div>
        <div class="stat-row"><span>SPD</span><div class="bar"><div style="width:${spdPct}%;background:#38bdf8"></div></div></div>
      </div>
      <div class="card-footer-actions">
        ${
          isUnlocked
            ? `<button type="button" class="detail-card-btn">Details</button>`
            : isMega && megaReq
              ? `<button type="button" class="mega-evolve-btn unlock-card-btn" ${megaReq.canEvolve ? '' : 'disabled'}>${megaReq.canEvolve ? '✨ EVOLVE MEGA' : `🔒 ${megaReq.baseName} LV ${megaReq.baseLevel}/100`}</button>`
              : `<button type="button" class="unlock-card-btn" ${pokePoints < cost ? 'disabled' : ''}>UNLOCK · ⭐ ${cost}</button>`
        }
      </div>
    `;

    const artImg = card.querySelector('.hero-art');
    if (artImg) bindImageFallback(artImg, poke);

    card.querySelector('.fav-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(poke.id);
    });

    card.querySelector('.detail-card-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      sound.unlock();
      sound.playCry(poke.assets.cry, 0.3);
      openPokemonDetailModal(poke);
    });

    card.addEventListener('click', () => {
      if (isCompactMobile()) {
        sound.unlock();
        sound.playCry(poke.assets.cry, 0.3);
        openPokemonDetailModal(poke);
        return;
      }
      if (isUnlocked) {
        selectedHeroId = poke.id;
        sound.unlock();
        sound.playCry(poke.assets.cry, 0.35);
        document.querySelectorAll('.hero-card').forEach((el) => {
          el.classList.toggle('selected', Number(el.dataset.id) === selectedHeroId);
        });
      } else {
        openPokemonDetailModal(poke);
      }
    });

    const unlockBtn = card.querySelector('.unlock-card-btn');
    unlockBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockPokemon(poke, cost);
    });

    dom.heroGrid.appendChild(card);
  }

  renderPagination(list.length, totalPages, startIdx, endIdx);
}

function hideBanner() {
  clearTimeout(bannerTimer);
  dom.waveBanner.classList.add('hidden');
}

function showBanner(top, sub, accent = '#38bdf8') {
  dom.bannerTop.textContent = top;
  dom.bannerSub.textContent = sub;
  dom.waveBanner.style.setProperty('--banner-accent', accent);
  dom.waveBanner.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    dom.waveBanner.classList.add('hidden');
  }, 2400);
}

function renderPartyDock(party) {
  if (!party || party.length === 0) {
    dom.partySlots.innerHTML = '';
    lastPartySignature = '';
    return;
  }
  if (dom.btnPartySwitch) {
    dom.btnPartySwitch.classList.toggle('hidden', party.length <= 1);
  }
  const sig = party.map((m) => `${m.id}:${m.active ? 1 : 0}:${m.hp}/${m.maxHp}`).join('|');
  if (sig === lastPartySignature) return;
  lastPartySignature = sig;

  dom.partySlots.innerHTML = '';
  party.forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `party-slot${m.active ? ' active' : ''}`;
    btn.style.setProperty('--slot-color', m.color);
    btn.title = `${m.name} (${m.hp}/${m.maxHp} HP) — Click or press R to switch`;
    const hpPct = Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
    btn.innerHTML = `
      <img alt="${m.name}" />
      <div class="party-hp"><div style="width:${hpPct}%"></div></div>
    `;
    const slotImg = btn.querySelector('img');
    const slotPoke = pokemonMap.get(m.id);
    if (slotImg && slotPoke) bindImageFallback(slotImg, slotPoke);
    btn.addEventListener('click', (e) => {
      e.currentTarget.blur();
      engine.switchPokemon(idx);
    });
    dom.partySlots.appendChild(btn);
  });
}

function updateHud(data) {
  if (data.heroName) {
    const lvTag = data.heroLevel ? ` · LV ${data.heroLevel}` : '';
    dom.hudHeroName.textContent = `${data.heroName.toUpperCase()}${lvTag}`;
  }
  if (data.heroId && dom.hudHeroImg.dataset.heroId !== String(data.heroId)) {
    dom.hudHeroImg.dataset.heroId = String(data.heroId);
    const activePoke = pokemonMap.get(data.heroId);
    if (activePoke) bindImageFallback(dom.hudHeroImg, activePoke);
  }
  if (data.heroColor) {
    dom.btnSkill.style.setProperty('--skill-color', data.heroColor);
  }

  const hpPct = Math.max(0, Math.min(100, (data.hp / data.maxHp) * 100));
  dom.hudHpFill.style.width = `${hpPct}%`;
  dom.hudHpText.textContent = `${data.hp} / ${data.maxHp}`;

  dom.hudUltFill.style.width = `${data.ult}%`;
  const skillIcon = data.skillIcon || '★';
  const skillLabel = data.skillName ? `${skillIcon} ${data.skillName.toUpperCase()}` : 'SPECIAL';
  dom.hudUltText.textContent = data.ult >= 100
    ? `${skillIcon} SPECIAL READY [Q]`
    : `${skillIcon} SPECIAL ${data.ult}%`;
  dom.hudUltFill.parentElement.classList.toggle('ult-ready', data.ult >= 100);

  // Sync Skill 1 Dock [Q]
  dom.skillDockName.textContent = skillLabel;
  dom.skillDockPct.textContent = data.ult >= 100 ? 'READY!' : `${data.ult}%`;
  dom.skillDockFill.style.width = `${data.ult}%`;
  dom.btnSkill.classList.toggle('ready', data.ult >= 100);

  // Sync Skill 2 Dock [E] (learned after Level 10)
  if (data.secondSkill) {
    dom.btnSkill2.classList.remove('hidden');
    dom.btnSkill2.style.setProperty('--skill-color', data.secondSkill.color);
    dom.skill2DockName.textContent = `${data.secondSkill.icon} ${data.secondSkill.name.toUpperCase()}`;
    dom.skill2DockPct.textContent = data.secondSkill.charge >= 100 ? 'READY!' : `${data.secondSkill.charge}%`;
    dom.skill2DockFill.style.width = `${data.secondSkill.charge}%`;
    dom.btnSkill2.classList.toggle('ready', data.secondSkill.charge >= 100);
  } else {
    dom.btnSkill2.classList.add('hidden');
  }

  // Sync Party Switch Dock [R] & Level 10+ Ally Summon Button [T]
  if (data.party) {
    renderPartyDock(data.party);
  }
  if (data.allySummon && data.allySummon.unlocked && (data.allySummon.hasBenched || data.allySummon.active)) {
    dom.btnSummonAlly.classList.remove('hidden');
    if (data.allySummon.active) {
      dom.allyBtnLabel.textContent = `🤝 ${data.allySummon.active.remaining}s`;
      dom.btnSummonAlly.classList.remove('ready');
      dom.btnSummonAlly.classList.add('active');
    } else if (data.allySummon.cooldown > 0) {
      dom.allyBtnLabel.textContent = `CD ${data.allySummon.cooldown}s`;
      dom.btnSummonAlly.classList.remove('ready', 'active');
    } else {
      dom.allyBtnLabel.textContent = '🤝 ALLY';
      dom.btnSummonAlly.classList.add('ready');
      dom.btnSummonAlly.classList.remove('active');
    }
  } else {
    dom.btnSummonAlly.classList.add('hidden');
  }

  const dashPct = Math.round(data.dashRatio * 100);
  dom.hudDashFill.style.width = `${dashPct}%`;
  dom.btnTouchDash.style.setProperty('--dash-pct', `${dashPct}%`);
  dom.btnTouchDash.classList.toggle('ready', data.dashReady);

  const isUlt = Boolean(data.ultimateMode || data.wave > data.maxWaves);
  const diffCfg = getDifficultyConfig(data.difficultyId || selectedDifficulty);
  const diffPrefix = diffCfg.id !== 'normal' ? `${diffCfg.label.toUpperCase()} · ` : '';
  dom.hudWave.textContent = isUlt ? `🔥 ULTIMATE W${data.wave}` : `${diffPrefix}WAVE ${data.wave}/${data.maxWaves}`;
  dom.hudWave.classList.toggle('ultimate', isUlt);
  dom.hudRemaining.textContent = `${data.remaining} LEFT`;
  dom.hudScore.textContent = data.score.toLocaleString();
  if (data.boostTimer > 0) {
    dom.hudCombo.textContent = `⚡ OVERDRIVE ${data.boostTimer}s`;
  } else {
    dom.hudCombo.textContent = data.combo >= 3 ? `${data.combo}x COMBO` : '';
  }

  if (dom.hudStatusChips) {
    const chips = [];
    if (data.weather && data.weather.id !== 'clear') {
      chips.push(`<span class="status-chip" style="border-color:${data.weather.color}">${data.weather.icon} ${data.weather.label}</span>`);
    }
    if (data.focusSashReady) {
      chips.push('<span class="status-chip" style="border-color:#ef4444">🎗️ Sash</span>');
    }
    if (data.partySynergy?.labels?.length) {
      chips.push(`<span class="status-chip" style="border-color:#fbbf24">${data.partySynergy.labels[0].split(' (')[0]}</span>`);
    }
    if (chips.length > 0) {
      dom.hudStatusChips.innerHTML = chips.join('');
      dom.hudStatusChips.classList.remove('hidden');
    } else {
      dom.hudStatusChips.classList.add('hidden');
    }
  }

  if (data.boss) {
    dom.bossBar.classList.remove('hidden');
    dom.bossName.textContent = data.boss.name.toUpperCase();
    dom.bossTitle.textContent = data.boss.title;
    dom.bossHpFill.style.width = `${Math.max(0, (data.boss.hp / data.boss.maxHp) * 100)}%`;
    dom.bossHpFill.style.background = data.boss.accent;
    dom.bossHpText.textContent = `${data.boss.hp} / ${data.boss.maxHp}`;
  } else {
    dom.bossBar.classList.add('hidden');
  }
}

function openUpgradeModal(clearedWave, choices) {
  hideBanner();
  dom.upgradeEyebrow.textContent = `WAVE ${clearedWave} CLEARED`;
  dom.upgradeTitle.textContent = 'Choose a Poké-Item Upgrade';
  dom.upgradeSubtitle.textContent = `Pick 1 Poké-Item for Wave ${clearedWave + 1}:`;
  dom.upgradeCards.innerHTML = '';
  for (const up of choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'upgrade-card';
    btn.style.setProperty('--up-color', up.color);
    const levelLabel = up.maxStacks
      ? `LV ${(up.currentStacks || 0) + 1}/${up.maxStacks}`
      : (up.temporary ? 'TEMP BUFF' : 'BONUS');
    btn.innerHTML = `
      <div class="up-badge-row">
        <span class="up-badge" style="background:${up.color}">${up.badge}</span>
        <span class="up-level">${levelLabel}</span>
      </div>
      <h3>${up.name}</h3>
      <p>${up.desc}</p>
    `;
    btn.addEventListener('click', () => {
      dom.upgradeModal.classList.add('hidden');
      engine.applyUpgrade(up.id);
    });
    dom.upgradeCards.appendChild(btn);
  }
  dom.upgradeModal.classList.remove('hidden');
}

function openLearnSecondSkillModal(choices) {
  hideBanner();
  dom.upgradeEyebrow.textContent = 'LEVEL 10 MILESTONE UNLOCKED!';
  dom.upgradeTitle.textContent = 'Learn Your Second Skill [E]';
  dom.upgradeSubtitle.textContent = 'You conquered Level 10! Choose a permanent Second Skill for the rest of this run (starts at 100% READY):';
  dom.upgradeCards.innerHTML = '';
  for (const sk of choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'upgrade-card';
    btn.style.setProperty('--up-color', sk.color);
    btn.innerHTML = `
      <span class="up-badge" style="background:${sk.color}">${sk.badge}</span>
      <h3>${sk.icon} ${sk.name}</h3>
      <p>${sk.desc}</p>
    `;
    btn.addEventListener('click', () => {
      dom.upgradeModal.classList.add('hidden');
      engine.learnSecondSkill(sk.id);
    });
    dom.upgradeCards.appendChild(btn);
  }
  dom.upgradeModal.classList.remove('hidden');
}

function openMegaStoneModal(choices) {
  hideBanner();
  dom.upgradeEyebrow.textContent = '✨ MEGA STONE CAPTURED!';
  dom.upgradeTitle.textContent = 'Choose Your Mega Evolution';
  dom.upgradeSubtitle.textContent = 'Pick which eligible Pokémon in your party to Mega Evolve for this run:';
  dom.upgradeCards.innerHTML = '';
  for (const ch of choices) {
    const col = getTypeColor((ch.megaPoke.types && ch.megaPoke.types[0]) || 'dragon').main;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'upgrade-card mega-pick-card';
    btn.style.setProperty('--up-color', col);
    btn.innerHTML = `
      <div class="up-badge-row">
        <span class="up-badge" style="background:${col}">✨ MEGA</span>
        <span class="up-level">${ch.isActive ? 'ACTIVE' : 'PARTY'}</span>
      </div>
      <img alt="${ch.megaPoke.name}" class="mega-pick-art" />
      <h3>${ch.megaPoke.name}</h3>
      <p>Evolve <strong>${ch.basePoke.name}</strong> → ${ch.megaPoke.name} (+35% HP &amp; Mega Cataclysm Skill!)</p>
    `;
    const img = btn.querySelector('.mega-pick-art');
    if (img) bindImageFallback(img, ch.megaPoke);
    btn.addEventListener('click', () => {
      dom.upgradeModal.classList.add('hidden');
      engine.confirmMegaEvolution(ch.partyIndex, ch.megaId);
    });
    dom.upgradeCards.appendChild(btn);
  }
  dom.upgradeModal.classList.remove('hidden');
}

function awardRunProgress(summary, isVictory = false, isEarlyExit = false) {
  if (!summary || (engine && engine.runRewarded)) return null;
  const kills = Math.max(0, Math.floor(summary.kills || 0));
  const wave = Math.max(1, Math.floor(summary.wave || 1));
  const bosses = Math.max(0, Math.floor(summary.bossesDefeated || 0));

  // If exiting immediately with 0 kills on Wave 1, award 0 EXP (prevents instant enter/exit farming)
  if (isEarlyExit && kills === 0 && wave <= 1 && bosses === 0) {
    return null;
  }

  if (engine) engine.runRewarded = true;

  const runDiffCfg = getDifficultyConfig(summary.difficultyId || selectedDifficulty);
  let newlyUnlockedDiff = null;
  if (isVictory) {
    clearedDifficulties.add(runDiffCfg.id);
    if (runDiffCfg.nextId && !unlockedDifficulties.has(runDiffCfg.nextId)) {
      unlockedDifficulties.add(runDiffCfg.nextId);
      newlyUnlockedDiff = getDifficultyConfig(runDiffCfg.nextId);
    }
  }
  trainerStats.totalBossesDefeated += bosses;
  if (summary.ultimateMode && wave > trainerStats.highestUltimateWave) {
    trainerStats.highestUltimateWave = wave;
  }

  // Award EXP for every kill + every cleared wave + bosses defeated (no need to finish the whole wave!)
  const badgeBonuses = computeBadgeBonuses(earnedBadges);
  const trainerBonuses = getTrainerLevelBonuses(trainerProfile.level);
  const diffExpMult = runDiffCfg.expMult || 1.0;
  const badgeExpMult = 1 + (badgeBonuses.expPct || 0) + (trainerBonuses.expPct || 0);
  const ultExpMult = summary.ultimateMode ? 1.5 : 1.0;
  const wavesCleared = isVictory ? wave : Math.max(0, wave - 1);
  const rawExp = kills * 5 + wavesCleared * 28 + bosses * 65 + (isVictory ? 350 : 0);
  const baseExp = isEarlyExit
    ? Math.max(5, Math.round(rawExp * diffExpMult * badgeExpMult * ultExpMult))
    : Math.max(15, Math.round(rawExp * diffExpMult * badgeExpMult * ultExpMult));

  // Award Trainer EXP alongside Pokémon EXP
  const trainerExpGain = Math.max(5, Math.round(baseExp * 0.75));
  const trainerRes = applyTrainerExp(trainerProfile.level, trainerProfile.exp, trainerExpGain);
  trainerProfile = { level: trainerRes.level, exp: trainerRes.exp };

  const heroId = summary.expHeroId || summary.hero?.id || selectedHeroId;
  const expPoke = pokemonMap.get(heroId) || summary.hero;
  const heroMaxLv = getPokemonMaxLevel(expPoke);
  const prevHeroProg = getPokeProgress(heroId);
  const heroRes = applyPokemonExp(prevHeroProg.level, prevHeroProg.exp, baseExp, heroMaxLv);
  setPokeProgress(heroId, heroRes.level, heroRes.exp);

  const teammates = (summary.participatedHeroIds || []).filter((id) => id !== heroId);
  const allyExp = Math.max(5, Math.round(baseExp * 0.5));
  for (const tid of teammates) {
    const tMaxLv = getPokeMaxLevelById(tid);
    const p = getPokeProgress(tid);
    const r = applyPokemonExp(p.level, p.exp, allyExp, tMaxLv);
    setPokeProgress(tid, r.level, r.exp);
  }

  const newlyEarnedBadges = evaluateBadges(false);
  saveProgress(true);

  return {
    baseExp,
    trainerRes,
    heroRes,
    expPoke,
    teammates,
    allyExp,
    newlyUnlockedDiff,
    newlyEarnedBadges,
  };
}

function showResult(isVictory, summary) {
  const awarded = awardRunProgress(summary, isVictory, false);
  sound.setBgmMode('menu');
  hideBanner();
  clearTimeout(giftOpenTimer);
  dom.bossBar.classList.add('hidden');

  if (dom.resultDiffUnlock) {
    if (awarded?.newlyUnlockedDiff) {
      const d = awarded.newlyUnlockedDiff;
      dom.resultDiffUnlock.innerHTML = `🔓 NEW DIFFICULTY UNLOCKED: <strong>${d.icon} ${d.label.toUpperCase()} MODE</strong> · ${d.desc}`;
      dom.resultDiffUnlock.style.borderColor = d.color;
      dom.resultDiffUnlock.classList.remove('hidden');
    } else {
      dom.resultDiffUnlock.classList.add('hidden');
    }
  }
  if (dom.resultBadgeUnlock) {
    if (awarded?.newlyEarnedBadges?.length > 0) {
      dom.resultBadgeUnlock.innerHTML = awarded.newlyEarnedBadges
        .map((b) => `<div>🏅 BADGE UNLOCKED: <strong>${b.icon} ${b.name}</strong> (${b.bonusText})</div>`)
        .join('');
      dom.resultBadgeUnlock.classList.remove('hidden');
    } else {
      dom.resultBadgeUnlock.classList.add('hidden');
    }
  }
  if (dom.resultTrainerExp) {
    if (awarded?.trainerRes) {
      const tr = awarded.trainerRes;
      const tPct = tr.isMax ? 100 : Math.min(100, Math.round((tr.exp / Math.max(1, tr.nextExp)) * 100));
      const tBon = Math.round(getTrainerLevelBonuses(tr.level).ptsPct * 100);
      dom.resultTrainerExp.innerHTML = `
        <div class="trainer-exp-row">
          <span>🎓 Trainer LV ${tr.prevLevel} → <strong>LV ${tr.level}</strong>${tr.levelsGained > 0 ? ` <span class="levelup-badge">⬆ +${tr.levelsGained}</span>` : ''}</span>
          <span class="trainer-exp-gain">+${tr.gainedExp.toLocaleString()} EXP · +${tBon}% Bonus</span>
        </div>
        <div class="detail-exp-bar"><div style="width:${tPct}%"></div></div>
      `;
      dom.resultTrainerExp.classList.remove('hidden');
    } else {
      dom.resultTrainerExp.classList.add('hidden');
    }
  }
  renderDifficultyBar();

  const receiver = getReceiverName();

  // Render Post-Game EXP & Level-Up Progress Card
  if (dom.resultExpCard && awarded?.expPoke) {
    const { baseExp, heroRes, expPoke, teammates, allyExp } = awarded;
    const expPct = heroRes.isMax ? 100 : Math.min(100, Math.round((heroRes.exp / Math.max(1, heroRes.nextExp)) * 100));
    const hasEvo = getNextEvolutionsFor(expPoke, pokemonMap).some((ev) => !unlockedIds.has(ev.id));
    const lvUpBadge = heroRes.levelsGained > 0
      ? `<span class="levelup-badge">⬆ LEVEL UP! +${heroRes.levelsGained}</span>`
      : (heroRes.isMax ? `<span class="levelup-badge max">${hasEvo ? '🧬 READY TO EVOLVE!' : `★ MAX LV ${heroRes.maxLevel}`}</span>` : '');
    let statGainLine = '';
    if (heroRes.levelsGained > 0) {
      const beforeS = getEffectivePokemonStats(expPoke, heroRes.prevLevel);
      const afterS = getEffectivePokemonStats(expPoke, heroRes.level);
      const dHp = afterS.maxHp - beforeS.maxHp;
      const dAtk = afterS.power - beforeS.power;
      const dSpd = afterS.speed - beforeS.speed;
      statGainLine = `<div class="exp-team-note">Stats Up: HP ${beforeS.maxHp}→${afterS.maxHp}${dHp > 0 ? ` (+${dHp})` : ''} · ATK ${beforeS.power}→${afterS.power}${dAtk > 0 ? ` (+${dAtk})` : ''} · SPD ${beforeS.speed}→${afterS.speed}${dSpd > 0 ? ` (+${dSpd})` : ''}</div>`;
    }
    const teamLine = teammates.length > 0
      ? `<div class="exp-team-note">+${allyExp.toLocaleString()} EXP shared with ${teammates.length} party teammate${teammates.length > 1 ? 's' : ''}</div>`
      : '';
    dom.resultExpCard.innerHTML = `
      <div class="exp-card-head">
        <div class="exp-hero-info">
          <img alt="${expPoke.name}" class="exp-hero-thumb" />
          <div>
            <div class="exp-hero-name">${expPoke.name} ${createRarityBadge(expPoke)}</div>
            <div class="exp-level-line">LV ${heroRes.prevLevel} → <strong>LV ${heroRes.level}</strong> ${lvUpBadge}</div>
          </div>
        </div>
        <div class="exp-gain-pill">+${baseExp.toLocaleString()} EXP</div>
      </div>
      <div class="detail-exp-bar"><div style="width:${expPct}%"></div></div>
      <div class="exp-card-foot">
        <span>${heroRes.isMax ? (hasEvo ? `MAX LV ${heroRes.maxLevel} — Open Pokédex to Evolve!` : `MAX LEVEL REACHED (${heroRes.maxLevel})`) : `${heroRes.exp.toLocaleString()} / ${heroRes.nextExp.toLocaleString()} EXP to LV ${heroRes.level + 1}`}</span>
        <span>${expPct}%</span>
      </div>
      ${statGainLine}
      ${teamLine}
    `;
    const thumb = dom.resultExpCard.querySelector('.exp-hero-thumb');
    if (thumb) bindImageFallback(thumb, expPoke);
    dom.resultExpCard.classList.remove('hidden');
  }

  const ptsEarned = summary.pointsEarned ?? 0;
  dom.resultStats.innerHTML = `
    <div><span>SCORE</span><strong>${summary.score.toLocaleString()}</strong></div>
    <div><span>⭐ PTS EARNED</span><strong>+${ptsEarned.toLocaleString()}</strong></div>
    <div><span>WAVE</span><strong>${summary.wave}</strong></div>
  `;

  const sender = getSenderName();
  lastResultSummary = { ...summary, isVictory, receiver, sender };
  saveHallOfFameRecord(summary, isVictory);

  if (isVictory) {
    // Condition 3: Won Final Boss -> Animated Gift Box open + popup Merry Christmas message + Ultimate Mode or Exit
    const isRush = summary.difficultyId === 'boss_rush';
    dom.resultBadge.textContent = isRush ? '👑 BOSS RUSH CHAMPION' : '🎄 CHRISTMAS CHAMPION';
    dom.resultBadge.className = 'result-badge win';
    dom.resultTitle.textContent = isRush
      ? `${summary.hero.name} Cleared Boss Rush in ${formatDuration(summary.runDuration || 0)}!`
      : `${summary.hero.name} Conquered All 39 Waves!`;
    dom.resultDesc.textContent = isRush
      ? `All 7 Bosses defeated back-to-back! Banked: ⭐ ${pokePoints.toLocaleString()} PTS.`
      : `All 39 waves & 17 bosses cleared! Banked: ⭐ ${pokePoints.toLocaleString()} PTS. Challenge 🔥 Ultimate Mode (+50% EXP, +35% PTS) or Exit!`;

    dom.xmasNoteCard.classList.add('hidden');
    dom.giftToName.textContent = receiver;
    if (dom.giftFromName) dom.giftFromName.textContent = sender;
    dom.giftStage.classList.remove('hidden', 'opened');
    dom.giftConfetti.innerHTML = '';
    dom.giftHint.textContent = '✨ Opening your Christmas gift… ✨';
    giftOpenTimer = setTimeout(() => triggerGiftOpen(), 900);
  } else if (summary.wave >= 10) {
    // Condition 2: Reached Level 10+ and lost -> Warm Level 10+ milestone Christmas message
    dom.resultBadge.textContent = summary.ultimateMode ? '🔥 ULTIMATE MODE FALLEN' : '🎄 LEVEL 10+ MILESTONE';
    dom.resultBadge.className = 'result-badge milestone';
    dom.resultTitle.textContent = summary.ultimateMode ? `Reached Ultimate Wave ${summary.wave}!` : `Reached Wave ${summary.wave}!`;
    dom.resultDesc.textContent = `Total PokePoints banked: ⭐ ${pokePoints.toLocaleString()} PTS.`;

    dom.giftStage.classList.add('hidden');
    dom.giftStage.classList.remove('opened');
    dom.xmasNoteCard.classList.remove('hidden', 'tier-simple');
    dom.xmasNoteCard.classList.add('tier-level10');
    dom.xmasNoteTitle.textContent = `🎄 Merry Christmas, ${receiver}! 🎄`;
    dom.xmasNoteBody.textContent = summary.ultimateMode
      ? `Incredible Ultimate Mode run to Wave ${summary.wave}! You're a true PokéStrike Master!`
      : `Awesome run reaching Wave ${summary.wave}! Defeat the Final Boss on Wave 39 to open your special Christmas Gift Box!`;
    dom.xmasNoteSign.textContent = `To: ${receiver} · From: ${sender}`;
  } else {
    // Condition 1: Lost before Level 10 -> Simple Christmas message
    dom.resultBadge.textContent = '❄️ ARENA DEFEAT';
    dom.resultBadge.className = 'result-badge lose';
    dom.resultTitle.textContent = 'All Pokémon Fainted!';
    dom.resultDesc.textContent = `Total PokePoints banked: ⭐ ${pokePoints.toLocaleString()} PTS.`;

    dom.giftStage.classList.add('hidden');
    dom.giftStage.classList.remove('opened');
    dom.xmasNoteCard.classList.remove('hidden', 'tier-level10');
    dom.xmasNoteCard.classList.add('tier-simple');
    dom.xmasNoteTitle.textContent = `❄️ Merry Christmas, ${receiver}!`;
    dom.xmasNoteBody.textContent = 'Wishing you a joyful holiday! Try again and reach Level 10+!';
    dom.xmasNoteSign.textContent = `To: ${receiver} · From: ${sender}`;
  }

  dom.btnEndless.classList.toggle('hidden', !isVictory);
  dom.btnPlayAgain.classList.toggle('hidden', isVictory);
  dom.resultModal.classList.remove('hidden');
}

function startGame() {
  if (!unlockedIds.has(selectedHeroId)) selectedHeroId = 25;
  const hero = pokemonMap.get(selectedHeroId);
  if (!hero) return;

  hideBanner();
  dom.menuScreen.classList.add('hidden');
  dom.resultModal.classList.add('hidden');
  dom.pauseModal.classList.add('hidden');
  dom.upgradeModal.classList.add('hidden');
  dom.bossBar.classList.add('hidden');
  dom.btnSkill2.classList.add('hidden');
  dom.btnSummonAlly.classList.add('hidden');
  dom.hud.classList.remove('hidden');
  dom.actionDock.classList.remove('hidden');
  dom.partyDock.classList.remove('hidden');
  lastPartySignature = '';

  const kit = getHeroKit(hero);
  dom.btnSkill.style.setProperty('--skill-color', getTypeColor(kit.attackType).main);
  dom.hudHeroImg.dataset.heroId = String(hero.id);
  bindImageFallback(dom.hudHeroImg, hero);
  dom.hudHeroName.textContent = hero.name.toUpperCase();

  engine.setUnlockedHeroIds(Array.from(unlockedIds));
  engine.setHeldItems(Array.from(equippedHeldItems));
  engine.setShinyIds(Array.from(activeShinyIds));
  engine.setBadgeBonuses(computeBadgeBonuses(earnedBadges));
  engine.setTrainerBonuses(getTrainerLevelBonuses(trainerProfile.level));
  engine.resize();
  sound.unlock();
  sound.setBgmMode('combat');
  engine.startRun(selectedHeroId, selectedDifficulty);
}

function syncAudioUI() {
  dom.btnMute.textContent = sound.muted ? 'MUTED' : 'SFX ON';
  dom.btnMute.classList.toggle('active', !sound.muted);
  dom.toggleMuteModal.checked = sound.muted;
  if (dom.toggleBgmModal) {
    dom.toggleBgmModal.checked = sound.bgmEnabled;
  }
}

function syncAutoFireUI() {
  const on = engine.settings.autoFire;
  dom.btnAutofire.textContent = on ? 'AUTO: ON' : 'AUTO: OFF';
  dom.btnAutofire.classList.toggle('active', on);
  dom.toggleAutofireModal.checked = on;
}

async function init() {
  sound = new SoundEngine();
  loadProgressSync();

  // Flush save only when dirty & pause/resume Christmas BGM cleanly on tab hide/show
  const flushIfDirty = () => {
    if (hasUnsavedChanges || saveDebounceTimer) saveProgress(true);
  };
  window.addEventListener('pagehide', flushIfDirty);
  window.addEventListener('beforeunload', flushIfDirty);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      flushIfDirty();
      sound.stopBgm();
    } else if (!sound.muted && sound.bgmEnabled && sound.ctx) {
      sound.unlock();
      sound.startBgm();
    }
  });

  // Auto-start festive Christmas BGM on first user interaction (respecting browser autoplay rules)
  const startMusicOnGesture = () => {
    sound.unlock();
  };
  window.addEventListener('pointerdown', startMusicOnGesture, { once: true });
  window.addEventListener('keydown', startMusicOnGesture, { once: true });

  const resp = await fetch('data/pokemon_data.json');
  const data = await resp.json();

  allPokemon = data.pokemon;
  for (const p of allPokemon) {
    pokemonMap.set(p.id, p);
  }

  dom.rosterCount.textContent = `${data.count.toLocaleString()} Real Pokémon & Mega Evolutions Loaded`;

  engine = new PokeStrikeEngine(dom.canvas, pokemonMap, sound, {
    onHudUpdate: updateHud,
    onWaveClear: openUpgradeModal,
    onLearnSecondSkill: openLearnSecondSkillModal,
    onMegaStonePick: openMegaStoneModal,
    onPointsEarned: (pts) => addPokePoints(pts),
    onGameOver: (summary) => showResult(false, summary),
    onVictory: (summary) => showResult(true, summary),
    onBanner: showBanner,
    onBossChange: (boss) => {
      if (!boss) dom.bossBar.classList.add('hidden');
    },
    onPauseChange: (paused) => {
      dom.pauseModal.classList.toggle('hidden', !paused);
    },
    onSettingsChange: () => syncAutoFireUI(),
    onTouchModeChange: (enabled) => {
      document.body.classList.toggle('touch-mode', !!enabled);
    },
  });
  engine.setPokemonLevelGetter((id) => getPokeProgress(id).level);
  engine.setBadgeBonuses(computeBadgeBonuses(earnedBadges));
  engine.setTrainerBonuses(getTrainerLevelBonuses(trainerProfile.level));
  if (dom.pageSizeSelect) dom.pageSizeSelect.value = String(pageSize);

  syncProgressUI();
  renderDifficultyBar();
  renderHeroCards();
  hydrateProgressFromIDB();

  // Load saved player name; skip startup name prompt if URL ?to=/?name=/?receiver= is present
  try {
    savedPlayerName = (localStorage.getItem(STORAGE_NAME_KEY) || '').trim().slice(0, 40);
  } catch {
    savedPlayerName = '';
  }
  const urlReceiver = getUrlReceiverName();
  updateGiftForPill();

  const closeNameModal = () => {
    if (dom.nameModal) dom.nameModal.classList.add('hidden');
  };

  if (dom.nameForm && dom.playerNameInput) {
    dom.nameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      setSavedPlayerName(dom.playerNameInput.value);
      closeNameModal();
    });
    dom.btnNameSkip?.addEventListener('click', () => {
      closeNameModal();
    });
  }

  if (dom.giftForPill) {
    dom.giftForPill.addEventListener('click', () => {
      if (getUrlReceiverName() || !dom.nameModal) return;
      dom.playerNameInput.value = savedPlayerName;
      dom.nameModal.classList.remove('hidden');
      dom.playerNameInput.focus();
    });
  }

  if (!urlReceiver && !savedPlayerName && dom.nameModal) {
    dom.nameModal.classList.remove('hidden');
    setTimeout(() => dom.playerNameInput?.focus(), 60);
  }

  dom.giftStage.addEventListener('click', () => triggerGiftOpen());

  // Trainer Achievement Badges modal handlers
  dom.btnBadges?.addEventListener('click', () => {
    renderBadgesModal();
    dom.badgesModal?.classList.remove('hidden');
  });
  dom.btnBadgesClose?.addEventListener('click', () => {
    dom.badgesModal?.classList.add('hidden');
  });
  dom.badgesModal?.addEventListener('click', (e) => {
    if (e.target === dom.badgesModal) dom.badgesModal.classList.add('hidden');
  });

  // Manual Save Code Export / Import for cross-browser / cross-device backup
  dom.btnSaveIO.addEventListener('click', () => {
    const code = btoa(JSON.stringify({
      p: pokePoints,
      u: Array.from(unlockedIds),
      f: Array.from(favoriteIds),
      lv: pokemonProgress,
      d: Array.from(unlockedDifficulties),
      b: Array.from(earnedBadges),
      tp: { ...trainerProfile },
      s: {
        tb: trainerStats.totalBossesDefeated,
        uw: trainerStats.highestUltimateWave,
        cd: Array.from(clearedDifficulties),
      },
    }));
    const input = window.prompt(
      'Your PokéStrike Save Code (copy to back up, or paste another Save Code below and click OK to restore):',
      code
    );
    if (!input || input.trim() === code) return;
    try {
      const parsed = JSON.parse(atob(input.trim()));
      if (Number.isFinite(parsed.p) && parsed.p >= 0) {
        pokePoints = Math.floor(parsed.p);
      }
      if (Array.isArray(parsed.u)) {
        for (const id of parsed.u) {
          if (Number.isInteger(id)) unlockedIds.add(id);
        }
      }
      if (Array.isArray(parsed.f)) {
        for (const id of parsed.f) {
          if (Number.isInteger(id)) favoriteIds.add(id);
        }
      }
      if (parsed.lv && typeof parsed.lv === 'object') {
        for (const [k, v] of Object.entries(parsed.lv)) {
          const id = Number(k);
          if (Number.isInteger(id) && v) setPokeProgress(id, v.level, v.exp);
        }
      }
      if (Array.isArray(parsed.d)) {
        for (const d of parsed.d) {
          if (DIFFICULTY_MODES[d]) unlockedDifficulties.add(d);
        }
      }
      if (Array.isArray(parsed.b)) {
        for (const b of parsed.b) {
          if (typeof b === 'string') earnedBadges.add(b);
        }
      }
      if (parsed.tp && typeof parsed.tp === 'object') {
        const lv = Math.max(1, Math.min(MAX_TRAINER_LEVEL, Math.floor(parsed.tp.level || 1)));
        const xp = lv >= MAX_TRAINER_LEVEL ? 0 : Math.max(0, Math.floor(parsed.tp.exp || 0));
        trainerProfile = { level: lv, exp: xp };
      }
      if (parsed.s && typeof parsed.s === 'object') {
        if (Number.isFinite(parsed.s.tb)) trainerStats.totalBossesDefeated = Math.max(trainerStats.totalBossesDefeated, Math.floor(parsed.s.tb));
        if (Number.isFinite(parsed.s.uw)) trainerStats.highestUltimateWave = Math.max(trainerStats.highestUltimateWave, Math.floor(parsed.s.uw));
        if (Array.isArray(parsed.s.cd)) {
          for (const cd of parsed.s.cd) {
            if (DIFFICULTY_MODES[cd]) clearedDifficulties.add(cd);
          }
        }
      }
      evaluateBadges(false);
      saveProgress(true);
      syncProgressUI();
      renderDifficultyBar();
      renderHeroCards();
      window.alert(`Save restored! ⭐ ${pokePoints.toLocaleString()} PTS · ${unlockedIds.size} Pokémon unlocked.`);
    } catch {
      window.alert('Invalid save code. Please paste a valid PokéStrike save code.');
    }
  });

  // Detail modal close handlers
  dom.btnDetailClose?.addEventListener('click', closePokemonDetailModal);
  dom.pokemonDetailModal?.addEventListener('click', (e) => {
    if (e.target === dom.pokemonDetailModal) closePokemonDetailModal();
  });

  // Filter tabs, rarity filter, sorting, search & multi-page pagination
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter;
      currentPage = 1;
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.toggle('active', t === tab));
      renderHeroCards();
    });
  });

  dom.rarityFilter?.addEventListener('change', (e) => {
    rarityFilter = e.target.value || 'all';
    if (rarityFilter !== 'all' && activeFilter === 'unlocked') {
      activeFilter = 'all';
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.toggle('active', t.dataset.filter === 'all'));
    }
    currentPage = 1;
    renderHeroCards();
  });

  dom.pokedexSort?.addEventListener('change', (e) => {
    sortBy = e.target.value || 'id';
    sortDir = (sortBy === 'id' || sortBy === 'name') ? 'asc' : 'desc';
    if (dom.btnSortDir) dom.btnSortDir.textContent = sortDir === 'asc' ? '↑' : '↓';
    currentPage = 1;
    renderHeroCards();
  });

  dom.btnSortDir?.addEventListener('click', () => {
    sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    dom.btnSortDir.textContent = sortDir === 'asc' ? '↑' : '↓';
    currentPage = 1;
    renderHeroCards();
  });

  dom.pokedexSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    if (searchQuery.trim().length > 0 && activeFilter === 'unlocked') {
      activeFilter = 'all';
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.toggle('active', t.dataset.filter === 'all'));
    }
    currentPage = 1;
    renderHeroCards();
  });

  dom.btnPageFirst.addEventListener('click', () => { currentPage = 1; renderHeroCards(); });
  dom.btnPagePrev.addEventListener('click', () => { currentPage = Math.max(1, currentPage - 1); renderHeroCards(); });
  dom.btnPageNext.addEventListener('click', () => { currentPage += 1; renderHeroCards(); });
  dom.btnPageLast.addEventListener('click', () => {
    const total = Math.max(1, Math.ceil(getFilteredPokemon().length / pageSize));
    currentPage = total;
    renderHeroCards();
  });
  dom.pageJump.addEventListener('change', (e) => {
    const val = parseInt(e.target.value, 10);
    if (Number.isFinite(val)) {
      currentPage = Math.max(1, val);
      renderHeroCards();
    }
  });
  dom.pageSizeSelect.addEventListener('change', (e) => {
    pageSize = parseInt(e.target.value, 10) || 5;
    currentPage = 1;
    renderHeroCards();
  });

  dom.btnRandomUnlock.addEventListener('click', () => {
    const locked = allPokemon.filter((p) => !unlockedIds.has(p.id) && !isMegaPokemon(p));
    if (locked.length === 0 || pokePoints < 500) return;
    const pick = locked[Math.floor(Math.random() * locked.length)];
    unlockPokemon(pick, 500);
    activeFilter = 'unlocked';
    searchQuery = '';
    dom.pokedexSearch.value = '';
    document.querySelectorAll('.filter-tab').forEach((t) => t.classList.toggle('active', t.dataset.filter === 'unlocked'));
    renderHeroCards();
  });

  // Enable Touch Mode immediately on iPhone / iPad / coarse-pointer touch screens
  const isTouchDevice =
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    engine.touchMode = true;
    document.body.classList.add('touch-mode');
  }

  const bindTap = (el, fn) => {
    let touched = false;
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      touched = true;
      fn();
    }, { passive: false });
    el.addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (touched) {
        touched = false;
        return;
      }
      fn();
    });
  };

  dom.hudUltFill.parentElement.style.cursor = 'pointer';
  dom.hudUltFill.parentElement.addEventListener('click', () => {
    if (engine.state === 'playing') engine.triggerUltimate();
  });
  bindTap(dom.btnSkill, () => {
    if (engine.state === 'playing') engine.triggerUltimate();
  });
  bindTap(dom.btnSkill2, () => {
    if (engine.state === 'playing') engine.triggerSecondSkill();
  });
  bindTap(dom.btnTouchDash, () => {
    if (engine.state === 'playing') engine.triggerDash();
  });
  bindTap(dom.btnPartySwitch, () => {
    if (engine.state === 'playing') engine.switchPokemon();
  });
  bindTap(dom.btnSummonAlly, () => {
    if (engine.state === 'playing') engine.triggerSummonAlly();
  });

  // Expose debug handle for automated regression testing
  window.__pokestrike = engine;
  window.__pokestrikeUI = {
    getPoints: () => pokePoints,
    addPoints: (n) => addPokePoints(n),
    getUnlocked: () => Array.from(unlockedIds),
    getFavorites: () => Array.from(favoriteIds),
    getUnlockedDifficulties: () => Array.from(unlockedDifficulties),
    getSelectedDifficulty: () => selectedDifficulty,
    getEarnedBadges: () => Array.from(earnedBadges),
    getBadgeBonuses: () => computeBadgeBonuses(earnedBadges),
    getTrainerProfile: () => ({ ...trainerProfile }),
    getProgress: (id) => getPokeProgress(id),
    setProgress: (id, level, exp = 0) => {
      setPokeProgress(id, level, exp);
      saveProgress(true);
      syncProgressUI();
      renderHeroCards();
    },
    getReceiverName,
  };

  dom.startBtn.addEventListener('click', startGame);

  dom.btnAutofire.addEventListener('click', (e) => {
    e.currentTarget.blur();
    engine.toggleAutoFire();
    syncAutoFireUI();
  });

  dom.btnMute.addEventListener('click', (e) => {
    e.currentTarget.blur();
    sound.setMuted(!sound.muted);
    syncAudioUI();
  });

  dom.btnPause.addEventListener('click', (e) => {
    e.currentTarget.blur();
    engine.setPaused(true);
  });

  dom.btnResume.addEventListener('click', () => {
    engine.setPaused(false);
  });

  dom.btnRestart.addEventListener('click', () => {
    const partial = engine.getRunSummary();
    if (partial) awardRunProgress(partial, false, true);
    startGame();
  });

  dom.btnQuit.addEventListener('click', () => {
    const partial = engine.getRunSummary();
    const awarded = partial ? awardRunProgress(partial, false, true) : null;
    hideBanner();
    sound.setBgmMode('menu');
    engine.returnToMenu();
    dom.pauseModal.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.actionDock.classList.add('hidden');
    dom.partyDock.classList.add('hidden');
    dom.bossBar.classList.add('hidden');
    syncProgressUI();
    renderDifficultyBar();
    renderHeroCards();
    dom.menuScreen.classList.remove('hidden');
    if (awarded && awarded.expPoke) {
      const lvTxt = awarded.heroRes.levelsGained > 0
        ? `LV ${awarded.heroRes.prevLevel} → LV ${awarded.heroRes.level} (LEVEL UP!)`
        : `LV ${awarded.heroRes.level} (${awarded.heroRes.exp}/${awarded.heroRes.nextExp || 'MAX'} EXP)`;
      showBanner(`+${awarded.baseExp.toLocaleString()} EXP EARNED`, `${awarded.expPoke.name} · ${lvTxt}`, '#38bdf8');
    }
  });

  dom.toggleShake.addEventListener('change', (e) => {
    engine.setScreenShake(e.target.checked);
  });

  dom.toggleAutofireModal.addEventListener('change', (e) => {
    engine.settings.autoFire = e.target.checked;
    syncAutoFireUI();
  });

  dom.toggleBgmModal?.addEventListener('change', (e) => {
    sound.unlock();
    sound.setBgmEnabled(e.target.checked);
    syncAudioUI();
  });

  dom.toggleMuteModal.addEventListener('change', (e) => {
    sound.setMuted(e.target.checked);
    syncAudioUI();
  });

  dom.btnPlayAgain.addEventListener('click', startGame);

  dom.btnEndless.addEventListener('click', () => {
    dom.resultModal.classList.add('hidden');
    sound.setBgmMode('combat');
    engine.startUltimateMode();
  });

  dom.btnBackMenu.addEventListener('click', () => {
    engine.returnToMenu();
    dom.resultModal.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.actionDock.classList.add('hidden');
    dom.partyDock.classList.add('hidden');
    dom.bossBar.classList.add('hidden');
    syncProgressUI();
    renderHeroCards();
    dom.menuScreen.classList.remove('hidden');
  });

  syncAudioUI();
  syncAutoFireUI();
  loadV2MetaState();
  bindV2ModalEvents();
}

// ===== v2 Add-On State: Held Items, Shiny Prestige, Hall of Fame, Gift Link & Postcard PNG =====
let ownedHeldItems = new Set();
let equippedHeldItems = new Set();
let unlockedShinyIds = new Set();
let activeShinyIds = new Set();
let hallOfFameRecords = [];
let lastResultSummary = null;

function formatDuration(totalSec) {
  const s = Math.max(0, Math.floor(totalSec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function loadV2MetaState() {
  try {
    const rawItems = JSON.parse(localStorage.getItem(STORAGE_ITEMS_KEY) || '{}');
    if (Array.isArray(rawItems.owned)) ownedHeldItems = new Set(rawItems.owned);
    if (Array.isArray(rawItems.equipped)) equippedHeldItems = new Set(rawItems.equipped.slice(0, 2));
    const rawShiny = JSON.parse(localStorage.getItem(STORAGE_SHINY_KEY) || '{}');
    if (Array.isArray(rawShiny.unlocked)) unlockedShinyIds = new Set(rawShiny.unlocked);
    if (Array.isArray(rawShiny.active)) activeShinyIds = new Set(rawShiny.active);
    const rawRec = JSON.parse(localStorage.getItem(STORAGE_RECORDS_KEY) || '[]');
    if (Array.isArray(rawRec)) hallOfFameRecords = rawRec.slice(0, 10);
  } catch {
    // Safe fallback
  }
  syncItemsBadge();
}

function saveV2MetaState() {
  try {
    localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify({
      owned: Array.from(ownedHeldItems),
      equipped: Array.from(equippedHeldItems),
    }));
    localStorage.setItem(STORAGE_SHINY_KEY, JSON.stringify({
      unlocked: Array.from(unlockedShinyIds),
      active: Array.from(activeShinyIds),
    }));
    localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(hallOfFameRecords.slice(0, 10)));
  } catch {
    // Safe fallback
  }
  syncItemsBadge();
}

function syncItemsBadge() {
  if (dom.itemsCount) dom.itemsCount.textContent = String(equippedHeldItems.size);
  if (dom.itemsModalCount) dom.itemsModalCount.textContent = `${equippedHeldItems.size}/2`;
}

function saveHallOfFameRecord(summary, isVictory) {
  if (!summary || !summary.hero) return;
  hallOfFameRecords.push({
    heroId: summary.hero.id,
    heroName: summary.hero.name,
    score: summary.score || 0,
    wave: summary.wave || 1,
    difficulty: summary.difficultyId || selectedDifficulty || 'normal',
    duration: summary.runDuration || 0,
    victory: !!isVictory,
    date: new Date().toLocaleDateString(),
  });
  hallOfFameRecords.sort((a, b) => b.score - a.score);
  hallOfFameRecords = hallOfFameRecords.slice(0, 10);
  saveV2MetaState();
}

function renderItemsModal() {
  if (!dom.itemsGrid) return;
  syncItemsBadge();
  const selPoke = pokemonMap.get(selectedHeroId);
  if (dom.shinyToggleBar && selPoke) {
    const lv = (pokemonProgress[selPoke.id]?.level) || 1;
    const isShinyUnlocked = unlockedShinyIds.has(selPoke.id) || lv >= 50;
    const isShinyOn = activeShinyIds.has(selPoke.id);
    if (isShinyUnlocked) {
      dom.shinyToggleBar.innerHTML = `
        <span>✨ <strong>${selPoke.name}</strong> Shiny Form (${lv >= 50 ? 'Unlocked via LV 50+' : 'Owned'})</span>
        <button id="btn-toggle-shiny" type="button" class="hud-btn ${isShinyOn ? 'active' : ''}">${isShinyOn ? '✨ SHINY ON' : 'ENABLE SHINY'}</button>
      `;
      dom.shinyToggleBar.querySelector('#btn-toggle-shiny')?.addEventListener('click', () => {
        if (activeShinyIds.has(selPoke.id)) activeShinyIds.delete(selPoke.id);
        else activeShinyIds.add(selPoke.id);
        saveV2MetaState();
        renderItemsModal();
      });
    } else {
      dom.shinyToggleBar.innerHTML = `
        <span>✨ Unlock <strong>${selPoke.name}</strong> Shiny Sparkle Skin (free at LV 50, or 400 PTS)</span>
        <button id="btn-buy-shiny" type="button" class="unlock-random-btn" ${pokePoints < 400 ? 'disabled' : ''}>✨ UNLOCK (400 PTS)</button>
      `;
      dom.shinyToggleBar.querySelector('#btn-buy-shiny')?.addEventListener('click', () => {
        if (pokePoints < 400) return;
        pokePoints -= 400;
        unlockedShinyIds.add(selPoke.id);
        activeShinyIds.add(selPoke.id);
        saveProgress(true);
        saveV2MetaState();
        syncProgressUI();
        renderItemsModal();
      });
    }
  }

  dom.itemsGrid.innerHTML = '';
  for (const item of HELD_ITEMS_POOL) {
    const owned = ownedHeldItems.has(item.id);
    const equipped = equippedHeldItems.has(item.id);
    const card = document.createElement('div');
    card.className = `badge-card${equipped ? ' earned' : ''}`;
    card.style.setProperty('--badge-color', item.color);
    card.innerHTML = `
      <div class="badge-top">
        <span class="badge-icon">${item.icon}</span>
        <span class="badge-cat">${equipped ? 'EQUIPPED' : (owned ? 'OWNED' : `⭐ ${item.cost} PTS`)}</span>
      </div>
      <div class="badge-name">${item.name}</div>
      <div class="badge-req">${item.desc}</div>
      <div class="badge-bonus">
        <button type="button" class="hud-btn ${equipped ? 'active' : ''}" ${!owned && pokePoints < item.cost ? 'disabled' : ''}>
          ${equipped ? 'UNEQUIP' : (owned ? (equippedHeldItems.size >= 2 ? 'SLOTS FULL (2/2)' : 'EQUIP') : `BUY · ⭐ ${item.cost}`)}
        </button>
      </div>
    `;
    const btn = card.querySelector('button');
    btn?.addEventListener('click', () => {
      if (!owned) {
        if (pokePoints < item.cost) return;
        pokePoints -= item.cost;
        ownedHeldItems.add(item.id);
        if (equippedHeldItems.size < 2) equippedHeldItems.add(item.id);
        saveProgress(true);
        syncProgressUI();
      } else if (equipped) {
        equippedHeldItems.delete(item.id);
      } else if (equippedHeldItems.size < 2) {
        equippedHeldItems.add(item.id);
      }
      saveV2MetaState();
      renderItemsModal();
    });
    dom.itemsGrid.appendChild(card);
  }
}

function renderRecordsModal() {
  if (!dom.recordsList) return;
  if (hallOfFameRecords.length === 0) {
    dom.recordsList.innerHTML = '<div class="empty-pokedex">No completed runs yet — enter the arena to set your first record!</div>';
    return;
  }
  dom.recordsList.innerHTML = hallOfFameRecords.map((r, i) => `
    <div class="record-row">
      <span class="record-rank">#${i + 1}</span>
      <div class="record-main">
        <strong>${r.victory ? '👑 ' : ''}${r.heroName}</strong>
        <span>Wave ${r.wave} · ${String(r.difficulty).toUpperCase()} · ${formatDuration(r.duration)}</span>
      </div>
      <div class="record-score">${r.score.toLocaleString()}</div>
    </div>
  `).join('');
}

function buildShareGiftUrl() {
  const base = `${window.location.origin}${window.location.pathname}`;
  const toVal = (dom.shareToInput?.value || '').trim();
  const fromVal = (dom.shareFromInput?.value || '').trim();
  const params = new URLSearchParams();
  if (toVal) params.set('to', toVal);
  if (fromVal) params.set('from', fromVal);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function generateVictoryPostcardPng() {
  const s = lastResultSummary;
  if (!s) return;
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 620;
  const ctx = c.getContext('2d');

  // Deep festive winter night gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 620);
  grad.addColorStop(0, '#071326');
  grad.addColorStop(0.5, '#0f233c');
  grad.addColorStop(1, '#1a1033');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 620);

  // Festive gold border
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 1040, 580);

  // Snowflakes
  ctx.fillStyle = 'rgba(248, 250, 252, 0.45)';
  for (let i = 0; i < 60; i++) {
    const sx = (i * 197) % 1040 + 20;
    const sy = (i * 113) % 580 + 20;
    ctx.beginPath();
    ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Title & Greeting
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('🎄 POKÉSTRIKE: CHRISTMAS SPECIAL 🎄', 540, 88);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 50px system-ui, sans-serif';
  ctx.fillText(`Merry Christmas, ${s.receiver}!`, 540, 155);

  // Draw winning Pokémon artwork if loaded in engine cache
  const img = engine?._getImage(s.hero.id, activeShinyIds.has(s.hero.id));
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 430, 185, 220, 220);
  }

  // Stats banner
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`${s.hero.name.toUpperCase()}  ·  WAVE ${s.wave}  ·  SCORE ${(s.score || 0).toLocaleString()}  ·  ${formatDuration(s.runDuration || 0)}`, 540, 456);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`To: ${s.receiver}   ·   From: ${s.sender}`, 540, 526);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Built by Jethro Cheung · pokexmas.z-one.com.hk', 540, 572);

  try {
    const url = c.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `PokeStrike-Christmas-${s.receiver.replace(/[^a-z0-9]/gi, '_')}.png`;
    a.click();
  } catch {
    window.alert('Postcard ready! (Browser blocked direct PNG download on tainted remote sprite.)');
  }
}

function bindV2ModalEvents() {
  dom.btnItems?.addEventListener('click', () => {
    renderItemsModal();
    dom.itemsModal?.classList.remove('hidden');
  });
  dom.btnItemsClose?.addEventListener('click', () => dom.itemsModal?.classList.add('hidden'));

  dom.btnRecords?.addEventListener('click', () => {
    renderRecordsModal();
    dom.recordsModal?.classList.remove('hidden');
  });
  dom.btnRecordsClose?.addEventListener('click', () => dom.recordsModal?.classList.add('hidden'));

  const updateSharePreview = () => {
    if (dom.shareUrlPreview) dom.shareUrlPreview.value = buildShareGiftUrl();
  };
  dom.btnShareGift?.addEventListener('click', () => {
    if (dom.shareFromInput && !dom.shareFromInput.value) {
      dom.shareFromInput.value = savedPlayerName || 'Jethro Cheung';
    }
    updateSharePreview();
    dom.shareModal?.classList.remove('hidden');
  });
  dom.btnShareClose?.addEventListener('click', () => dom.shareModal?.classList.add('hidden'));
  dom.shareToInput?.addEventListener('input', updateSharePreview);
  dom.shareFromInput?.addEventListener('input', updateSharePreview);
  dom.btnShareCopy?.addEventListener('click', async () => {
    const url = buildShareGiftUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title: '🎄 PokéStrike: Christmas Special', text: 'Play your Christmas Pokémon gift!', url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      dom.btnShareCopy.textContent = '✓ LINK COPIED!';
      setTimeout(() => { dom.btnShareCopy.textContent = '📋 COPY / SHARE LINK'; }, 1800);
    } catch {
      dom.shareUrlPreview?.select();
    }
  });

  dom.btnSavePostcard?.addEventListener('click', () => generateVictoryPostcardPng());
}

init().catch((err) => {
  console.error('Failed to initialize PokéStrike:', err);
});
