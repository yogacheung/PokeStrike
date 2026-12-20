// PokéStrike: Elemental Arena — UI Controller, 1,025 Pokédex Unlock Shop & Skill 2 HUD

import { SoundEngine } from './audio.js';
import { PokeStrikeEngine } from './engine.js';
import { STARTER_IDS, bindImageFallback, getHeroKit, getTypeColor, getUnlockCost } from './types.js';

const $ = (sel) => document.querySelector(sel);

const STORAGE_POINTS_KEY = 'pokestrike_points_v1';
const STORAGE_UNLOCKED_KEY = 'pokestrike_unlocked_v1';
const STORAGE_NAME_KEY = 'pokestrike_player_name_v1';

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
  pokedexSearch: $('#pokedex-search'),
  btnRandomUnlock: $('#btn-random-unlock'),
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
  giftHint: $('#gift-hint'),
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
    if (activeName) {
      dom.hudTrainerName.textContent = activeName;
      dom.hudTrainerRow.classList.remove('hidden');
    } else {
      dom.hudTrainerName.textContent = '';
      dom.hudTrainerRow.classList.add('hidden');
    }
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
let activeFilter = 'unlocked';
let searchQuery = '';
let currentPage = 1;
let pageSize = 5;

// Reliable multi-layer persistence: localStorage + singleton IndexedDB + debounced flush on close
const IDB_NAME = 'PokeStrikeSaveDB';
const IDB_STORE = 'kv';
let cachedDbPromise = null;
let saveDebounceTimer = null;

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
  } catch {
    // Ignore storage restriction in private/sandboxed browsing
  }
  for (const id of STARTER_IDS) unlockedIds.add(id);
}

async function hydrateProgressFromIDB() {
  const rec = await idbReadProgress();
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
  if (changed) {
    saveProgress();
    syncProgressUI();
    renderHeroCards();
  }
}

function saveProgressNow() {
  clearTimeout(saveDebounceTimer);
  saveDebounceTimer = null;
  const payload = { points: pokePoints, unlocked: Array.from(unlockedIds), updatedAt: Date.now() };
  try {
    localStorage.setItem(STORAGE_POINTS_KEY, String(pokePoints));
    localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(payload.unlocked));
  } catch {
    // Safe fallback
  }
  idbWriteProgress(payload);
  if (dom.saveStatus) {
    dom.saveStatus.textContent = '✓ Saved';
  }
}

function saveProgress(immediate = false) {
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
  const lockedAvailable = allPokemon.some((p) => !unlockedIds.has(p.id));
  dom.btnRandomUnlock.disabled = pokePoints < 500 || !lockedAvailable;
  if (engine) {
    engine.setUnlockedHeroIds(Array.from(unlockedIds));
  }
}

function unlockPokemon(poke, cost) {
  if (unlockedIds.has(poke.id) || pokePoints < cost) return false;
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

function getFilteredPokemon() {
  const q = searchQuery.trim().toLowerCase();
  return allPokemon.filter((p) => {
    const isUnlocked = unlockedIds.has(p.id);
    if (activeFilter === 'unlocked' && !isUnlocked) return false;
    if (activeFilter === 'locked' && isUnlocked) return false;
    if (!q) return true;
    const idStr = String(p.id);
    return (
      p.name.toLowerCase().includes(q) ||
      idStr === q.replace(/^#/, '') ||
      p.types.some((t) => t.includes(q))
    );
  });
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
    const cost = getUnlockCost(poke);

    const card = document.createElement('div');
    card.className = `hero-card${isUnlocked && poke.id === selectedHeroId ? ' selected' : ''}${isUnlocked ? '' : ' locked'}`;
    card.style.setProperty('--accent', col.main);
    card.dataset.id = String(poke.id);

    const maxStat = 145;
    const atkPct = Math.min(100, Math.round((Math.max(poke.stats.attack, poke.stats.spAttack) / maxStat) * 100));
    const spdPct = Math.min(100, Math.round((poke.stats.speed / maxStat) * 100));
    const hpPct = Math.min(100, Math.round((kit.maxHp / 180) * 100));

    card.innerHTML = `
      <div class="hero-card-top">
        <span class="dex-num">#${String(poke.id).padStart(3, '0')}</span>
        <div class="type-row">${createTypePills(poke.types)}</div>
      </div>
      <div class="hero-art-wrap">
        <img alt="${poke.name}" loading="lazy" class="hero-art" />
        ${isUnlocked ? '' : '<span class="lock-badge">🔒 LOCKED</span>'}
      </div>
      <div class="hero-name">${poke.name}</div>
      <div class="hero-role">${kit.title}</div>
      <div class="hero-weapon">
        <strong>${kit.weaponName}</strong>
        <span>${kit.weaponDesc}</span>
      </div>
      <div class="hero-skill" style="--skill-accent:${col.main}">
        <span class="skill-tag">${kit.ultIcon || '★'} SPECIAL: ${kit.ultName}</span>
        <span>${kit.ultDesc}</span>
      </div>
      <div class="hero-stats">
        <div class="stat-row"><span>HP</span><div class="bar"><div style="width:${hpPct}%;background:#22c55e"></div></div></div>
        <div class="stat-row"><span>PWR</span><div class="bar"><div style="width:${atkPct}%;background:${col.main}"></div></div></div>
        <div class="stat-row"><span>SPD</span><div class="bar"><div style="width:${spdPct}%;background:#38bdf8"></div></div></div>
      </div>
      ${
        isUnlocked
          ? ''
          : `<button type="button" class="unlock-card-btn" ${pokePoints < cost ? 'disabled' : ''}>UNLOCK · ⭐ ${cost} PTS</button>`
      }
    `;

    const artImg = card.querySelector('.hero-art');
    if (artImg) bindImageFallback(artImg, poke);

    if (isUnlocked) {
      card.addEventListener('click', () => {
        selectedHeroId = poke.id;
        sound.unlock();
        sound.playCry(poke.assets.cry, 0.35);
        document.querySelectorAll('.hero-card').forEach((el) => {
          el.classList.toggle('selected', Number(el.dataset.id) === selectedHeroId);
        });
      });
    } else {
      const unlockBtn = card.querySelector('.unlock-card-btn');
      unlockBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockPokemon(poke, cost);
      });
    }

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
    dom.hudHeroName.textContent = data.heroName.toUpperCase();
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

  dom.hudWave.textContent = data.wave > data.maxWaves ? `ENDLESS ${data.wave}` : `WAVE ${data.wave}/${data.maxWaves}`;
  dom.hudRemaining.textContent = `${data.remaining} LEFT`;
  dom.hudScore.textContent = data.score.toLocaleString();
  if (data.boostTimer > 0) {
    dom.hudCombo.textContent = `⚡ OVERDRIVE ${data.boostTimer}s`;
  } else {
    dom.hudCombo.textContent = data.combo >= 3 ? `${data.combo}x COMBO` : '';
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

function showResult(isVictory, summary) {
  saveProgress(true);
  sound.setBgmMode('menu');
  hideBanner();
  clearTimeout(giftOpenTimer);
  dom.bossBar.classList.add('hidden');

  const receiver = getReceiverName();

  const ptsEarned = summary.pointsEarned ?? Math.max(1, Math.round((summary.score || 0) * 0.06));
  dom.resultStats.innerHTML = `
    <div><span>SCORE</span><strong>${summary.score.toLocaleString()}</strong></div>
    <div><span>⭐ PTS EARNED</span><strong>+${ptsEarned.toLocaleString()}</strong></div>
    <div><span>WAVE</span><strong>${summary.wave}</strong></div>
  `;

  if (isVictory) {
    // Condition 3: Won Final Boss -> Animated Gift Box open + popup Merry Christmas message
    dom.resultBadge.textContent = '🎄 CHRISTMAS CHAMPION';
    dom.resultBadge.className = 'result-badge win';
    dom.resultTitle.textContent = `${summary.hero.name} Conquered Arceus!`;
    dom.resultDesc.textContent = `All 19 waves cleared! Total PokePoints banked: ⭐ ${pokePoints.toLocaleString()} PTS.`;

    dom.xmasNoteCard.classList.add('hidden');
    dom.giftToName.textContent = receiver;
    dom.giftStage.classList.remove('hidden', 'opened');
    dom.giftConfetti.innerHTML = '';
    dom.giftHint.textContent = '✨ Opening your Christmas gift… ✨';
    giftOpenTimer = setTimeout(() => triggerGiftOpen(), 900);
  } else if (summary.wave >= 10) {
    // Condition 2: Reached Level 10+ and lost -> Warm Level 10+ milestone Christmas message
    dom.resultBadge.textContent = '🎄 LEVEL 10+ MILESTONE';
    dom.resultBadge.className = 'result-badge milestone';
    dom.resultTitle.textContent = `Reached Wave ${summary.wave}!`;
    dom.resultDesc.textContent = `Total PokePoints banked: ⭐ ${pokePoints.toLocaleString()} PTS.`;

    dom.giftStage.classList.add('hidden');
    dom.giftStage.classList.remove('opened');
    dom.xmasNoteCard.classList.remove('hidden', 'tier-simple');
    dom.xmasNoteCard.classList.add('tier-level10');
    dom.xmasNoteTitle.textContent = `🎄 Merry Christmas, ${receiver}! 🎄`;
    dom.xmasNoteBody.textContent = `Awesome run reaching Level ${summary.wave}! Defeat the Final Boss on Level 19 to open your special Christmas Gift Box!`;
    dom.xmasNoteSign.textContent = `To: ${receiver} · From: Jethro Cheung`;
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
    dom.xmasNoteSign.textContent = `To: ${receiver} · From: Jethro Cheung`;
  }

  dom.btnEndless.classList.toggle('hidden', !isVictory);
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
  engine.resize();
  sound.unlock();
  sound.setBgmMode('combat');
  engine.startRun(selectedHeroId);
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

  // Flush save & pause/resume Christmas BGM cleanly on tab hide/show
  window.addEventListener('pagehide', () => saveProgress(true));
  window.addEventListener('beforeunload', () => saveProgress(true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveProgress(true);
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

  dom.rosterCount.textContent = `${data.count.toLocaleString()} Real Pokémon Loaded from PokéAPI`;

  engine = new PokeStrikeEngine(dom.canvas, pokemonMap, sound, {
    onHudUpdate: updateHud,
    onWaveClear: openUpgradeModal,
    onLearnSecondSkill: openLearnSecondSkillModal,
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

  syncProgressUI();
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

  // Manual Save Code Export / Import for cross-browser / cross-device backup
  dom.btnSaveIO.addEventListener('click', () => {
    const code = btoa(JSON.stringify({ p: pokePoints, u: Array.from(unlockedIds) }));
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
      saveProgress();
      syncProgressUI();
      renderHeroCards();
      window.alert(`Save restored! ⭐ ${pokePoints.toLocaleString()} PTS · ${unlockedIds.size} Pokémon unlocked.`);
    } catch {
      window.alert('Invalid save code. Please paste a valid PokéStrike save code.');
    }
  });

  // Filter tabs, search & multi-page pagination for all 1,025 Pokémon
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter;
      currentPage = 1;
      document.querySelectorAll('.filter-tab').forEach((t) => t.classList.toggle('active', t === tab));
      renderHeroCards();
    });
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
    const locked = allPokemon.filter((p) => !unlockedIds.has(p.id));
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

  dom.btnRestart.addEventListener('click', startGame);

  dom.btnQuit.addEventListener('click', () => {
    hideBanner();
    sound.setBgmMode('menu');
    engine.returnToMenu();
    dom.pauseModal.classList.add('hidden');
    dom.hud.classList.add('hidden');
    dom.actionDock.classList.add('hidden');
    dom.partyDock.classList.add('hidden');
    dom.bossBar.classList.add('hidden');
    syncProgressUI();
    renderHeroCards();
    dom.menuScreen.classList.remove('hidden');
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
    engine.continueEndless();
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
}

init().catch((err) => {
  console.error('Failed to initialize PokéStrike:', err);
});
