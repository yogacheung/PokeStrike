// Web Audio API Synthesizer + Christmas BGM Sequencer + Real Pokémon Cry Player

// Note frequency table (Hz)
const NOTE = {
  R: 0,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
  C6: 1046.50,
};

// Dramatic Minor-Key Boss Theme: Carol of the Bells (G minor ostinato + soaring climax)
const BOSS_CAROL_MEDLEY = [
  // Ostinato Intro (Bb-A-Bb-G)
  ['Bb4', 'G3', 1], ['A4', 'G3', 0.5], ['Bb4', 'G3', 0.5], ['G4', 'G3', 1],
  ['Bb4', 'F3', 1], ['A4', 'F3', 0.5], ['Bb4', 'F3', 0.5], ['G4', 'F3', 1],
  ['Bb4', 'Eb3', 1], ['A4', 'Eb3', 0.5], ['Bb4', 'Eb3', 0.5], ['G4', 'Eb3', 1],
  ['Bb4', 'D3', 1], ['A4', 'D3', 0.5], ['Bb4', 'D3', 0.5], ['G4', 'D3', 1],
  // Rising Intensity (D5-C5-D5-Bb4)
  ['D5', 'G3', 1], ['C5', 'G3', 0.5], ['D5', 'G3', 0.5], ['Bb4', 'G3', 1],
  ['D5', 'F3', 1], ['C5', 'F3', 0.5], ['D5', 'F3', 0.5], ['Bb4', 'F3', 1],
  ['G5', 'Eb3', 1], ['G5', 'Eb3', 0.5], ['G5', 'Eb3', 0.5], ['F5', 'Eb3', 0.5], ['Eb5', 'Eb3', 0.5],
  ['D5', 'D3', 1], ['D5', 'D3', 0.5], ['D5', 'D3', 0.5], ['C5', 'D3', 0.5], ['Bb4', 'D3', 0.5],
  // Driving Scale Climax
  ['C5', 'C3', 1], ['C5', 'C3', 0.5], ['C5', 'C3', 0.5], ['D5', 'C3', 0.5], ['C5', 'C3', 0.5],
  ['Bb4', 'G3', 1], ['A4', 'G3', 0.5], ['Bb4', 'G3', 0.5], ['G4', 'G3', 1],
  ['D4', 'D3', 0.5], ['E4', 'D3', 0.5], ['Fs4', 'D3', 0.5], ['G4', 'D3', 0.5], ['A4', 'D3', 0.5], ['Bb4', 'D3', 0.5],
  ['C5', 'D3', 1], ['Bb4', 'D3', 1], ['A4', 'D3', 1],
];

// Festive Christmas Medley: Jingle Bells + We Wish You a Merry Christmas
// Each step: [melodyNote, bassNote, beats]
const CHRISTMAS_MEDLEY = [
  // --- Jingle Bells (Part 1) ---
  ['E5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 2],
  ['E5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 2],
  ['E5', 'C3', 1], ['G5', 'G3', 1], ['C5', 'C3', 1.5], ['D5', 'G3', 0.5],
  ['E5', 'C3', 3], ['R',  'G3', 1],

  ['F5', 'F3', 1], ['F5', 'C3', 1], ['F5', 'F3', 1.5], ['F5', 'C3', 0.5],
  ['F5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 1],   ['E5', 'G3', 0.5], ['E5', 'G3', 0.5],
  ['E5', 'D3', 1], ['D5', 'A3', 1], ['D5', 'D3', 1],   ['E5', 'A3', 1],
  ['D5', 'G3', 2], ['G5', 'G3', 2],

  // --- Jingle Bells (Part 2) ---
  ['E5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 2],
  ['E5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 2],
  ['E5', 'C3', 1], ['G5', 'G3', 1], ['C5', 'C3', 1.5], ['D5', 'G3', 0.5],
  ['E5', 'C3', 3], ['R',  'G3', 1],

  ['F5', 'F3', 1], ['F5', 'C3', 1], ['F5', 'F3', 1.5], ['F5', 'C3', 0.5],
  ['F5', 'C3', 1], ['E5', 'G3', 1], ['E5', 'C3', 1],   ['E5', 'G3', 0.5], ['E5', 'G3', 0.5],
  ['G5', 'G3', 1], ['G5', 'D3', 1], ['F5', 'G3', 1],   ['D5', 'B3', 1],
  ['C5', 'C3', 3], ['R',  'G3', 1],

  // --- We Wish You a Merry Christmas ---
  ['G4', 'C3', 1], ['C5', 'C3', 1], ['C5', 'G3', 0.5], ['D5', 'G3', 0.5], ['C5', 'C3', 0.5], ['B4', 'C3', 0.5],
  ['A4', 'F3', 1], ['A4', 'C3', 1], ['A4', 'F3', 1],   ['D5', 'D3', 1],
  ['D5', 'G3', 0.5], ['E5', 'G3', 0.5], ['D5', 'D3', 0.5], ['C5', 'D3', 0.5], ['B4', 'G3', 1], ['G4', 'G3', 1],
  ['G4', 'E3', 1], ['E5', 'E3', 1], ['E5', 'B3', 0.5], ['F5', 'B3', 0.5], ['E5', 'E3', 0.5], ['D5', 'E3', 0.5],
  ['C5', 'A3', 1], ['A4', 'E3', 1], ['G4', 'G3', 0.5], ['G4', 'G3', 0.5],
  ['A4', 'F3', 1], ['D5', 'G3', 1], ['B4', 'G3', 1], ['C5', 'C3', 3], ['R', 'G3', 1],
];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmEnabled = true;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmNextTime = 0;
    this.bgmGain = null;
    this.bgmMode = 'menu'; // 'menu' | 'combat'
    this.sleighNoiseBuffer = null;
    this.cryCache = new Map();
    this.lastShootTime = 0;
    this.lastHitTime = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this._targetBgmVolume(), this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);
        this._buildSleighNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmEnabled && !this.muted && !this.bgmPlaying) {
      this.startBgm();
    }
  }

  _buildSleighNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const len = Math.floor(sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    this.sleighNoiseBuffer = buf;
  }

  _targetBgmVolume() {
    if (this.muted || !this.bgmEnabled) return 0.0001;
    if (this.bgmMode === 'boss') return 0.62;
    return this.bgmMode === 'combat' ? 0.55 : 0.42;
  }

  _syncBgmGain() {
    if (!this.ctx || !this.bgmGain) return;
    try {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(this._targetBgmVolume(), now, 0.08);
    } catch {
      // Safe fallback
    }
  }

  setBgmMode(mode) {
    const next = mode === 'boss' ? 'boss' : (mode === 'combat' ? 'combat' : 'menu');
    const prevTrackIsBoss = this.bgmMode === 'boss';
    const nextTrackIsBoss = next === 'boss';
    this.bgmMode = next;
    // Only reset phrase & re-anchor clock when switching between Christmas Medley <-> Boss Carol
    if (prevTrackIsBoss !== nextTrackIsBoss) {
      this.bgmStep = 0;
      if (this.ctx) {
        this.bgmNextTime = this.ctx.currentTime + 0.08;
      }
    }
    this._syncBgmGain();
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = !!enabled;
    this._syncBgmGain();
    if (this.bgmEnabled && !this.muted && this.ctx && !this.bgmPlaying) {
      this.startBgm();
    } else if (!this.bgmEnabled) {
      this.stopBgm();
    }
  }

  startBgm() {
    if (!this.ctx || !this.bgmEnabled) return;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmPlaying = true;
    this.bgmNextTime = this.ctx.currentTime + 0.06;
    this._syncBgmGain();
    this._scheduleBgmLoop();
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  _scheduleBgmLoop() {
    if (!this.bgmPlaying || !this.ctx) return;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }

    const now = this.ctx.currentTime;
    const isBoss = this.bgmMode === 'boss';
    const track = isBoss ? BOSS_CAROL_MEDLEY : CHRISTMAS_MEDLEY;
    // Rock-steady constant tempo (no speed-up/slow-down between menu & combat!)
    const beatSec = isBoss ? 0.21 : 0.25;
    const lookAhead = 0.16;

    // Anti-drift / anti-burst guard: if timer stalled (tab hide / Safari throttle), re-anchor cleanly instead of dumping notes!
    if (!Number.isFinite(this.bgmNextTime) || this.bgmNextTime < now - 0.03 || this.bgmNextTime > now + 0.5) {
      this.bgmNextTime = now + 0.05;
    }

    let scheduled = 0;
    while (this.bgmNextTime < now + lookAhead && scheduled < 4) {
      const [melKey, bassKey, beats] = track[this.bgmStep % track.length];
      const dur = beats * beatSec;
      const t = this.bgmNextTime;

      if (!this.muted && this.bgmEnabled && this.ctx.state === 'running') {
        const melFreq = NOTE[melKey] || 0;
        const bassFreq = NOTE[bassKey] || 0;
        if (melFreq > 0) this._scheduleBellLead(melFreq, t, dur, isBoss);
        if (bassFreq > 0) this._scheduleWarmBass(bassFreq, t, dur, isBoss);
        if (beats >= 1) this._scheduleSleighBell(t);
      }

      this.bgmNextTime += dur;
      this.bgmStep = (this.bgmStep + 1) % track.length;
      scheduled += 1;
    }

    this.bgmTimer = setTimeout(() => this._scheduleBgmLoop(), 50);
  }

  _scheduleBellLead(freq, startTime, dur, isBoss = false) {
    try {
      // Sparkling Christmas celesta / glockenspiel lead (or sharper chimes in Carol of the Bells boss mode)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc1.type = isBoss ? 'sawtooth' : 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(isBoss ? 0.30 : 0.22, startTime);

      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(isBoss ? 0.068 : 0.095, startTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(dur * 0.96, 0.52));

      osc1.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(this.bgmGain);

      const stopAt = startTime + Math.min(dur, 0.56);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
    } catch {
      // Safe fallback
    }
  }

  _scheduleWarmBass(freq, startTime, dur, isBoss = false) {
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = isBoss ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      g.gain.setValueAtTime(0.001, startTime);
      g.gain.linearRampToValueAtTime(isBoss ? 0.11 : 0.08, startTime + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(dur * 0.92, 0.48));

      osc.connect(g);
      g.connect(this.bgmGain);
      osc.start(startTime);
      osc.stop(startTime + Math.min(dur, 0.5));
    } catch {
      // Safe fallback
    }
  }

  _scheduleSleighBell(startTime) {
    if (!this.sleighNoiseBuffer) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.sleighNoiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(6800, startTime);
      bp.Q.setValueAtTime(3.2, startTime);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.045, startTime);
      g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.055);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.bgmGain);
      src.start(startTime);
      src.stop(startTime + 0.06);
    } catch {
      // Safe fallback
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    this._syncBgmGain();
    if (!this.muted && this.bgmEnabled && this.ctx && !this.bgmPlaying) {
      this.startBgm();
    }
  }

  playCry(cryUrl, volume = 0.42) {
    if (this.muted || !cryUrl) return;
    try {
      let audio = this.cryCache.get(cryUrl);
      if (!audio) {
        audio = new Audio(cryUrl);
        this.cryCache.set(cryUrl, audio);
      }
      const clone = audio.cloneNode(true);
      clone.volume = volume;
      clone.play().catch(() => {});
    } catch {
      // Ignore browser autoplay restrictions gracefully
    }
  }

  _tone(freq, endFreq, duration, type = 'triangle', gainVal = 0.08) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Safe fallback
    }
  }

  playShoot(elementType) {
    const now = performance.now();
    if (now - this.lastShootTime < 48) return;
    this.lastShootTime = now;

    switch (elementType) {
      case 'electric':
        this._tone(880, 320, 0.075, 'sawtooth', 0.05);
        break;
      case 'fire':
        this._tone(340, 120, 0.11, 'sawtooth', 0.065);
        break;
      case 'water':
        this._tone(520, 210, 0.095, 'sine', 0.07);
        break;
      case 'grass':
        this._tone(680, 420, 0.07, 'triangle', 0.06);
        break;
      case 'ghost':
        this._tone(420, 680, 0.09, 'sine', 0.06);
        break;
      default:
        this._tone(500, 250, 0.08, 'triangle', 0.05);
    }
  }

  playHit(mult = 1.0) {
    const now = performance.now();
    if (now - this.lastHitTime < 42) return;
    this.lastHitTime = now;
    if (mult >= 1.5) {
      this._tone(720, 1280, 0.09, 'triangle', 0.08);
    } else if (mult <= 0.6) {
      this._tone(180, 110, 0.06, 'sine', 0.045);
    } else {
      this._tone(280, 140, 0.055, 'square', 0.04);
    }
  }

  playDash() {
    this._tone(240, 660, 0.12, 'sine', 0.07);
  }

  playHurt() {
    this._tone(160, 58, 0.2, 'sawtooth', 0.11);
  }

  playPickup() {
    this._tone(587, 880, 0.11, 'triangle', 0.075);
  }

  playUltimate(heroId = 0) {
    if (heroId === 25) {
      // Pikachu: electric crackle + thunderclap
      this._tone(1200, 180, 0.22, 'sawtooth', 0.1);
      setTimeout(() => this._tone(960, 110, 0.3, 'square', 0.08), 80);
      setTimeout(() => this._tone(140, 55, 0.35, 'sawtooth', 0.11), 130);
    } else if (heroId === 6) {
      // Charizard: roaring blast burn
      this._tone(210, 62, 0.45, 'sawtooth', 0.12);
      setTimeout(() => this._tone(380, 95, 0.32, 'triangle', 0.09), 110);
    } else if (heroId === 9) {
      // Blastoise: pressurized hydro surge
      this._tone(180, 620, 0.28, 'sine', 0.1);
      setTimeout(() => this._tone(520, 220, 0.36, 'triangle', 0.09), 140);
    } else if (heroId === 3) {
      // Venusaur: solar beam harmonic charge & laser hum
      this._tone(330, 990, 0.26, 'sine', 0.09);
      setTimeout(() => this._tone(660, 440, 0.42, 'triangle', 0.1), 120);
    } else if (heroId === 94) {
      // Gengar: eerie spectral black hole swell
      this._tone(480, 95, 0.42, 'sine', 0.11);
      setTimeout(() => this._tone(130, 390, 0.38, 'triangle', 0.08), 100);
    } else {
      this._tone(220, 880, 0.35, 'sawtooth', 0.1);
      setTimeout(() => this._tone(440, 110, 0.35, 'triangle', 0.1), 90);
    }
  }

  playWaveClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this._tone(n, n, 0.16, 'triangle', 0.08), i * 85);
    });
  }

  playGiftFanfare() {
    // Festive Jingle Bells chime melody (E E E - E E E - E G C D E)
    const melody = [
      [659.25, 0], [659.25, 160], [659.25, 320],
      [659.25, 560], [659.25, 720], [659.25, 880],
      [659.25, 1120], [783.99, 1280], [523.25, 1440], [587.33, 1620], [659.25, 1800],
    ];
    for (const [freq, delay] of melody) {
      setTimeout(() => this._tone(freq, freq, 0.18, 'triangle', 0.095), delay);
    }
  }

  playBossWarning() {
    this._tone(150, 120, 0.35, 'sawtooth', 0.11);
    setTimeout(() => this._tone(150, 110, 0.4, 'sawtooth', 0.11), 360);
  }
}
