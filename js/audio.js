// Web Audio API Synthesizer + Real Pokémon Cry Player

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.cryCache = new Map();
    this.lastShootTime = 0;
    this.lastHitTime = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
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
