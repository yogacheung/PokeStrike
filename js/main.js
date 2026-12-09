// PokéStrike: Elemental Arena — UI Controller, 1,025 Pokédex Unlock Shop & Skill 2 HUD

import { SoundEngine } from './audio.js';
import { PokeStrikeEngine } from './engine.js';
import { STARTER_IDS, getHeroKit, getTypeColor, getUnlockCost } from './types.js';

const $ = (sel) => document.querySelector(sel);

const STORAGE_POINTS_KEY = 'pokestrike_points_v1';
const STORAGE_UNLOCKED_KEY = 'pokestrike_unlocked_v1';

const dom = {
  canvas: $('#game-canvas'),
  menuScreen: $('#menu-screen'),
  heroGrid: $('#hero-grid'),
  gridMoreWrap: $('#grid-more-wrap'),
  btnShowMore: $('#btn-show-more'),
  pointsBalance: $('#points-balance'),
  unlockedCount: $('#unlocked-count'),
  pokedexSearch: $('#pokedex-search'),
  btnRandomUnlock: $('#btn-random-unlock'),
  startBtn: $('#start-btn'),
  hud: $('#hud'),
  hudHeroImg: $('#hud-hero-img'),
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
};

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
let displayLimit = 30;

function loadProgress() {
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

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_POINTS_KEY, String(pokePoints));
    localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(Array.from(unlockedIds)));
  } catch {
    // Safe fallback
  }
}

function addPokePoints(delta) {
  if (!delta || delta <= 0) return;
  pokePoints += Math.floor(delta);
  saveProgress();
  syncProgressUI();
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
  saveProgress();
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

function renderHeroCards() {
  const list = getFilteredPokemon();
  // Put starters & unlocked at top when viewing 'unlocked'
  const visible = list.slice(0, displayLimit);
  dom.heroGrid.innerHTML = '';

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
        <img src="${poke.assets.artwork}" alt="${poke.name}" loading="lazy" class="hero-art" />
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

  dom.gridMoreWrap.classList.toggle('hidden', list.length <= displayLimit);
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
      <img src="${m.artwork}" alt="${m.name}" />
      <div class="party-hp"><div style="width:${hpPct}%"></div></div>
    `;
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
  if (data.heroArtwork && dom.hudHeroImg.getAttribute('src') !== data.heroArtwork) {
    dom.hudHeroImg.src = data.heroArtwork;
  }
  if (data.heroColor) {
    dom.btnSkill.style.setProperty('--skill-color', data.heroColor);
  }

  const hpPct = Math.max(0, Math.min(100, (data.hp / data.maxHp) * 100));
  dom.hudHpFill.style.width = `${hpPct}%`;
  dom.hudHpText.textContent = `${data.hp} / ${data.maxHp}`;

  dom.hudUltFill.style.width = `${data.ult}%`;
  const skillLabel = data.skillName ? `${data.skillIcon || '★'} ${data.skillName.toUpperCase()}` : 'SPECIAL';
  dom.hudUltText.textContent = data.ult >= 100
    ? `${skillLabel} READY [Q]`
    : `${skillLabel} ${data.ult}%`;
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

  // Sync Party Switch Dock [R]
  if (data.party) {
    renderPartyDock(data.party);
  }

  const dashPct = Math.round(data.dashRatio * 100);
  dom.hudDashFill.style.width = `${dashPct}%`;
  dom.btnTouchDash.style.setProperty('--dash-pct', `${dashPct}%`);
  dom.btnTouchDash.classList.toggle('ready', data.dashReady);

  dom.hudWave.textContent = data.wave > data.maxWaves ? `ENDLESS ${data.wave}` : `WAVE ${data.wave}/${data.maxWaves}`;
  dom.hudRemaining.textContent = `${data.remaining} LEFT`;
  dom.hudScore.textContent = data.score.toLocaleString();
  dom.hudCombo.textContent = data.combo >= 3 ? `${data.combo}x COMBO` : '';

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
    btn.innerHTML = `
      <span class="up-badge" style="background:${up.color}">${up.badge}</span>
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
  hideBanner();
  dom.bossBar.classList.add('hidden');
  dom.resultBadge.textContent = isVictory ? 'ARENA GRAND CHAMPION' : 'ARENA DEFEAT';
  dom.resultBadge.className = `result-badge ${isVictory ? 'win' : 'lose'}`;
  dom.resultTitle.textContent = isVictory
    ? `${summary.hero.name} Conquered Arceus!`
    : 'All Pokémon Fainted!';
  dom.resultDesc.textContent = isVictory
    ? `All 19 waves cleared! Total PokePoints banked: ⭐ ${pokePoints.toLocaleString()} PTS.`
    : `Your party fell on Wave ${summary.wave}. Spend your ⭐ ${pokePoints.toLocaleString()} PokePoints to unlock new Pokémon!`;
  dom.resultStats.innerHTML = `
    <div><span>RUN POINTS</span><strong>+${summary.score.toLocaleString()}</strong></div>
    <div><span>DEFEATED</span><strong>${summary.kills}</strong></div>
    <div><span>WAVE</span><strong>${summary.wave}</strong></div>
  `;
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
  dom.hud.classList.remove('hidden');
  dom.actionDock.classList.remove('hidden');
  dom.partyDock.classList.remove('hidden');
  lastPartySignature = '';

  const kit = getHeroKit(hero);
  dom.btnSkill.style.setProperty('--skill-color', getTypeColor(kit.attackType).main);
  dom.hudHeroImg.src = hero.assets.artwork;
  dom.hudHeroName.textContent = hero.name.toUpperCase();

  engine.setUnlockedHeroIds(Array.from(unlockedIds));
  engine.resize();
  engine.startRun(selectedHeroId);
}

function syncAudioUI() {
  dom.btnMute.textContent = sound.muted ? 'MUTED' : 'SFX ON';
  dom.btnMute.classList.toggle('active', !sound.muted);
  dom.toggleMuteModal.checked = sound.muted;
}

function syncAutoFireUI() {
  const on = engine.settings.autoFire;
  dom.btnAutofire.textContent = on ? 'AUTO: ON' : 'AUTO: OFF';
  dom.btnAutofire.classList.toggle('active', on);
  dom.toggleAutofireModal.checked = on;
}

async function init() {
  sound = new SoundEngine();
  loadProgress();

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

  // Filter tabs & search for all 1,025 Pokémon
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter;
      displayLimit = 30;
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
    displayLimit = 30;
    renderHeroCards();
  });

  dom.btnShowMore.addEventListener('click', () => {
    displayLimit += 40;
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

  // Expose debug handle for automated regression testing
  window.__pokestrike = engine;
  window.__pokestrikeUI = {
    getPoints: () => pokePoints,
    addPoints: (n) => addPokePoints(n),
    getUnlocked: () => Array.from(unlockedIds),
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
