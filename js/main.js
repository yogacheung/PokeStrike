// PokéStrike: Elemental Arena — UI Controller & Bootstrap

import { SoundEngine } from './audio.js';
import { PokeStrikeEngine } from './engine.js';
import { HERO_KITS, getTypeColor } from './types.js';

const $ = (sel) => document.querySelector(sel);

const dom = {
  canvas: $('#game-canvas'),
  menuScreen: $('#menu-screen'),
  heroGrid: $('#hero-grid'),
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
let bannerTimer = null;

function createTypePills(types) {
  return types
    .map((t) => {
      const c = getTypeColor(t);
      return `<span class="type-pill" style="background:${c.main};color:${c.text}">${t.toUpperCase()}</span>`;
    })
    .join('');
}

function renderHeroCards(heroes) {
  dom.heroGrid.innerHTML = '';
  for (const poke of heroes) {
    const kit = HERO_KITS[poke.id];
    const col = getTypeColor(kit.attackType);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `hero-card${poke.id === selectedHeroId ? ' selected' : ''}`;
    card.style.setProperty('--accent', col.main);
    card.dataset.id = String(poke.id);

    const maxStat = 135;
    const atkPct = Math.min(100, Math.round((Math.max(poke.stats.attack, poke.stats.spAttack) / maxStat) * 100));
    const spdPct = Math.min(100, Math.round((poke.stats.speed / maxStat) * 100));
    const hpPct = Math.min(100, Math.round((kit.maxHp / 170) * 100));

    card.innerHTML = `
      <div class="hero-card-top">
        <span class="dex-num">#${String(poke.id).padStart(3, '0')}</span>
        <div class="type-row">${createTypePills(poke.types)}</div>
      </div>
      <div class="hero-art-wrap">
        <img src="${poke.assets.artwork}" alt="${poke.name}" class="hero-art" />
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
    `;

    card.addEventListener('click', () => {
      selectedHeroId = poke.id;
      sound.unlock();
      sound.playCry(poke.assets.cry, 0.35);
      document.querySelectorAll('.hero-card').forEach((el) => {
        el.classList.toggle('selected', Number(el.dataset.id) === selectedHeroId);
      });
    });

    dom.heroGrid.appendChild(card);
  }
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

let lastPartySignature = '';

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

  // Sync dedicated Bottom-Right Skill Keycap Dock
  dom.skillDockName.textContent = skillLabel;
  dom.skillDockPct.textContent = data.ult >= 100 ? 'READY!' : `${data.ult}%`;
  dom.skillDockFill.style.width = `${data.ult}%`;
  dom.btnSkill.classList.toggle('ready', data.ult >= 100);

  // Sync Bottom-Left Party Switch Dock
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
  dom.upgradeSubtitle.textContent = `Wave ${clearedWave} cleared! Pick 1 Poké-Item for Wave ${clearedWave + 1}:`;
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

function showResult(isVictory, summary) {
  hideBanner();
  dom.bossBar.classList.add('hidden');
  dom.resultBadge.textContent = isVictory ? 'KANTO CHAMPION' : 'ARENA DEFEAT';
  dom.resultBadge.className = `result-badge ${isVictory ? 'win' : 'lose'}`;
  dom.resultTitle.textContent = isVictory
    ? `${summary.hero.name} Defeated Mewtwo!`
    : 'All Pokémon Fainted!';
  dom.resultDesc.textContent = isVictory
    ? 'The psychic distortion above Cerulean Spire has been shattered!'
    : `Your party fell on Wave ${summary.wave}. Capture Summon Balls to build a full team and strike again!`;
  dom.resultStats.innerHTML = `
    <div><span>SCORE</span><strong>${summary.score.toLocaleString()}</strong></div>
    <div><span>DEFEATED</span><strong>${summary.kills}</strong></div>
    <div><span>WAVE</span><strong>${summary.wave}</strong></div>
  `;
  dom.btnEndless.classList.toggle('hidden', !isVictory);
  dom.resultModal.classList.remove('hidden');
}

function startGame() {
  const hero = pokemonMap.get(selectedHeroId);
  if (!hero) return;

  hideBanner();
  dom.menuScreen.classList.add('hidden');
  dom.resultModal.classList.add('hidden');
  dom.pauseModal.classList.add('hidden');
  dom.upgradeModal.classList.add('hidden');
  dom.bossBar.classList.add('hidden');
  dom.hud.classList.remove('hidden');
  dom.actionDock.classList.remove('hidden');
  dom.partyDock.classList.remove('hidden');
  lastPartySignature = '';
  const kit = HERO_KITS[selectedHeroId];
  if (kit) {
    dom.btnSkill.style.setProperty('--skill-color', getTypeColor(kit.attackType).main);
  }

  dom.hudHeroImg.src = hero.assets.artwork;
  dom.hudHeroName.textContent = hero.name.toUpperCase();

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
  const resp = await fetch('data/pokemon_data.json');
  const data = await resp.json();

  const heroes = [];
  for (const p of data.pokemon) {
    pokemonMap.set(p.id, p);
    if (p.role === 'heroes') heroes.push(p);
  }

  dom.rosterCount.textContent = `${data.count} Real Pokémon Loaded from PokéAPI`;
  renderHeroCards(heroes);

  engine = new PokeStrikeEngine(dom.canvas, pokemonMap, sound, {
    onHudUpdate: updateHud,
    onWaveClear: openUpgradeModal,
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

  // Enable Touch Mode immediately on iPhone / iPad / coarse-pointer touch screens
  const isTouchDevice =
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    engine.touchMode = true;
    document.body.classList.add('touch-mode');
  }

  // Zero-latency tap/click helper for touch action buttons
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

  // Allow clicking/tapping the HUD Ultimate, Dash, Skill, and Party Switch buttons directly
  dom.hudUltFill.parentElement.style.cursor = 'pointer';
  dom.hudUltFill.parentElement.addEventListener('click', () => {
    if (engine.state === 'playing') engine.triggerUltimate();
  });
  bindTap(dom.btnSkill, () => {
    if (engine.state === 'playing') engine.triggerUltimate();
  });
  bindTap(dom.btnTouchDash, () => {
    if (engine.state === 'playing') engine.triggerDash();
  });
  bindTap(dom.btnPartySwitch, () => {
    if (engine.state === 'playing') engine.switchPokemon();
  });
  dom.hudDashFill.parentElement.style.cursor = 'pointer';
  dom.hudDashFill.parentElement.addEventListener('click', () => {
    if (engine.state === 'playing') engine.triggerDash();
  });

  // Expose debug handle for automated regression testing
  window.__pokestrike = engine;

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
    dom.menuScreen.classList.remove('hidden');
  });

  syncAudioUI();
  syncAutoFireUI();
}

init().catch((err) => {
  console.error('Failed to initialize PokéStrike:', err);
});
