// Procedural Web Audio API soundscape & parkour foley engine
// for "Creed of the Canopy 3D: Babuino" — 100% offline, zero external assets.

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createNoiseBuffer(ctx, durationSec) {
  const rate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(rate * durationSec));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  // Warm pink-tinted noise for lush canopy wind, foliage, and cloth sweeps
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    const pink = (b0 + b1 + b2 + white * 0.18) * 1.45;
    data[i] = clamp(pink, -1, 1);
  }
  return buffer;
}

function createWhiteBuffer(ctx, durationSec) {
  const rate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(rate * durationSec));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Assassin's Creed Mediterranean / Ancient Canopy musical palettes (MIDI notes)
const THEMES = {
  dawn: {
    // D Dorian sunlit Ezio-inspired lute cadence
    droneRoot: 38,   // D2
    droneFifth: 45,  // A2
    motif: [50, 57, 53, 52, 60, 57, 55, 52, 50, 57, 62, 60, 57, 53, 55, 52],
    harmony: [62, 69, 65, 64, 72, 69, 67, 64],
    tempoMs: 470,
    windFreq: 340,
    windGain: 0.055,
    birdChance: 0.65,
    waterGain: 0.0
  },
  aqueduct: {
    // E Dorian shimmering cascade cadence
    droneRoot: 40,   // E2
    droneFifth: 47,  // B2
    motif: [52, 59, 55, 54, 62, 59, 57, 54, 52, 59, 64, 62, 59, 55, 57, 54],
    harmony: [64, 71, 67, 66, 74, 71, 69, 66],
    tempoMs: 430,
    windFreq: 420,
    windGain: 0.065,
    birdChance: 0.5,
    waterGain: 0.045
  },
  sanctum: {
    // A Phrygian dramatic twilight temple cadence
    droneRoot: 33,   // A1
    droneFifth: 40,  // E2
    motif: [45, 52, 48, 46, 55, 52, 50, 48, 45, 52, 57, 53, 52, 48, 46, 45],
    harmony: [57, 64, 60, 58, 67, 64, 62, 60],
    tempoMs: 495,
    windFreq: 250,
    windGain: 0.05,
    birdChance: 0.28,
    waterGain: 0.015
  }
};

function getAudioCtor() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

export class AudioEngine {
  constructor() {
    this._ctx = null;
    this._master = null;
    this._sfxBus = null;
    this._ambBus = null;
    this._echoIn = null;
    this._pinkBuf = null;
    this._whiteBuf = null;
    this._muted = false;
    this._unlocked = false;
    this._theme = 'dawn';
    this._flow = 0;
    this._stepParity = 0;

    // Ambience state
    this._ambRunning = false;
    this._ambNodes = [];
    this._droneFilter = null;
    this._droneGain = null;
    this._windFilter = null;
    this._windGain = null;
    this._waterGain = null;
    this._luteTimer = null;
    this._birdTimer = null;
    this._motifStep = 0;

    // Eagle vision sustained hum
    this._evNodes = null;
  }

  _ensureContext() {
    if (this._ctx) return true;
    const Ctor = getAudioCtor();
    if (!Ctor) return false;
    try {
      const ctx = new Ctor();
      this._ctx = ctx;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.005;
      comp.release.value = 0.18;

      const master = ctx.createGain();
      master.gain.value = this._muted ? 0.0001 : 0.82;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.92;

      const ambBus = ctx.createGain();
      ambBus.gain.value = 0.56;

      // Lush Animus / Temple canyon echo send
      const echoIn = ctx.createGain();
      echoIn.gain.value = 0.28;
      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.23;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.34;
      const fb = ctx.createGain();
      fb.gain.value = 0.32;
      const echoLP = ctx.createBiquadFilter();
      echoLP.type = 'lowpass';
      echoLP.frequency.value = 2200;

      echoIn.connect(delayL);
      delayL.connect(echoLP);
      echoLP.connect(delayR);
      delayR.connect(fb);
      fb.connect(delayL);
      echoLP.connect(comp);
      delayR.connect(comp);

      sfxBus.connect(comp);
      ambBus.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      this._master = master;
      this._sfxBus = sfxBus;
      this._ambBus = ambBus;
      this._echoIn = echoIn;
      this._pinkBuf = createNoiseBuffer(ctx, 2.5);
      this._whiteBuf = createWhiteBuffer(ctx, 1.5);
      return true;
    } catch (_e) {
      this._ctx = null;
      return false;
    }
  }

  unlock() {
    if (!this._ensureContext()) return;
    try {
      if (this._ctx.state === 'suspended') {
        const p = this._ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      this._unlocked = true;
      if (!this._ambRunning && this._theme) {
        this.startAmbience(this._theme);
      }
    } catch (_e) {}
  }

  toggleMute() {
    this._muted = !this._muted;
    if (this._ctx && this._master) {
      try {
        const now = this._ctx.currentTime;
        this._master.gain.cancelScheduledValues(now);
        this._master.gain.setTargetAtTime(this._muted ? 0.0001 : 0.82, now, 0.03);
      } catch (_e) {}
    }
    return this._muted;
  }

  isMuted() {
    return this._muted;
  }

  setFlowIntensity(flow01) {
    const f = clamp(Number(flow01) || 0, 0, 1);
    this._flow = f;
    if (!this._ctx || !this._ambRunning) return;
    try {
      const now = this._ctx.currentTime;
      if (this._droneFilter) {
        this._droneFilter.frequency.setTargetAtTime(160 + f * 310, now, 0.25);
      }
      if (this._droneGain) {
        this._droneGain.gain.setTargetAtTime(0.085 + f * 0.055, now, 0.25);
      }
      if (this._windGain) {
        const cfg = THEMES[this._theme] || THEMES.dawn;
        this._windGain.gain.setTargetAtTime(cfg.windGain * (1 + f * 0.45), now, 0.3);
      }
    } catch (_e) {}
  }

  stopAmbience() {
    this._ambRunning = false;
    if (this._luteTimer) {
      clearTimeout(this._luteTimer);
      this._luteTimer = null;
    }
    if (this._birdTimer) {
      clearTimeout(this._birdTimer);
      this._birdTimer = null;
    }
    for (let i = 0; i < this._ambNodes.length; i++) {
      try {
        if (typeof this._ambNodes[i].stop === 'function') this._ambNodes[i].stop();
        if (typeof this._ambNodes[i].disconnect === 'function') this._ambNodes[i].disconnect();
      } catch (_e) {}
    }
    this._ambNodes = [];
    this._droneFilter = null;
    this._droneGain = null;
    this._windFilter = null;
    this._windGain = null;
    this._waterGain = null;
  }

  startAmbience(theme) {
    this._theme = THEMES[theme] ? theme : 'dawn';
    if (!this._ensureContext()) return;
    if (this._ctx.state === 'suspended') {
      try {
        const p = this._ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_e) {}
    }

    this.stopAmbience();
    this._ambRunning = true;
    const ctx = this._ctx;
    const cfg = THEMES[this._theme];
    const now = ctx.currentTime;

    try {
      // 1. Tropical Canopy Wind (LFO-modulated filtered pink noise)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this._pinkBuf;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(cfg.windFreq, now);
      windFilter.Q.value = 1.6;

      const windLfo = ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.value = 0.14;
      const windLfoDepth = ctx.createGain();
      windLfoDepth.gain.value = 130;
      windLfo.connect(windLfoDepth);
      windLfoDepth.connect(windFilter.frequency);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.001, now);
      windGain.gain.linearRampToValueAtTime(cfg.windGain, now + 1.4);

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(this._ambBus);

      windSrc.start(now);
      windLfo.start(now);
      this._windFilter = windFilter;
      this._windGain = windGain;
      this._ambNodes.push(windSrc, windLfo, windLfoDepth, windFilter, windGain);

      // Optional aqueduct waterfall soft shimmer
      if (cfg.waterGain > 0) {
        const waterSrc = ctx.createBufferSource();
        waterSrc.buffer = this._whiteBuf;
        waterSrc.loop = true;
        const waterFilter = ctx.createBiquadFilter();
        waterFilter.type = 'bandpass';
        waterFilter.frequency.value = 1350;
        waterFilter.Q.value = 0.7;
        const waterGain = ctx.createGain();
        waterGain.gain.setValueAtTime(0.001, now);
        waterGain.gain.linearRampToValueAtTime(cfg.waterGain, now + 1.6);
        waterSrc.connect(waterFilter);
        waterFilter.connect(waterGain);
        waterGain.connect(this._ambBus);
        waterSrc.start(now);
        this._waterGain = waterGain;
        this._ambNodes.push(waterSrc, waterFilter, waterGain);
      }

      // 2. Warm Assassin's Creed Bass Drone (root + fifth detuned warm pads)
      const droneOsc1 = ctx.createOscillator();
      droneOsc1.type = 'triangle';
      droneOsc1.frequency.setValueAtTime(midiToFreq(cfg.droneRoot), now);

      const droneOsc2 = ctx.createOscillator();
      droneOsc2.type = 'sine';
      droneOsc2.frequency.setValueAtTime(midiToFreq(cfg.droneFifth), now);

      const droneOsc3 = ctx.createOscillator();
      droneOsc3.type = 'sawtooth';
      droneOsc3.frequency.setValueAtTime(midiToFreq(cfg.droneRoot) * 1.003, now);
      const osc3Trim = ctx.createGain();
      osc3Trim.gain.value = 0.22;

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(160 + this._flow * 310, now);
      droneFilter.Q.value = 1.4;

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, now);
      droneGain.gain.linearRampToValueAtTime(0.085 + this._flow * 0.055, now + 1.8);

      droneOsc1.connect(droneFilter);
      droneOsc2.connect(droneFilter);
      droneOsc3.connect(osc3Trim);
      osc3Trim.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(this._ambBus);

      droneOsc1.start(now);
      droneOsc2.start(now);
      droneOsc3.start(now);
      this._droneFilter = droneFilter;
      this._droneGain = droneGain;
      this._ambNodes.push(droneOsc1, droneOsc2, droneOsc3, osc3Trim, droneFilter, droneGain);

      // 3. Start plucked oud/lute motif + tropical birds
      this._motifStep = 0;
      this._scheduleLuteNote();
      this._scheduleBird();
    } catch (_e) {}
  }

  _pluckLute(freq, gainLevel, duration) {
    if (!this._ctx || this._ctx.state !== 'running') return;
    try {
      const ctx = this._ctx;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2.002, now);

      const mix2 = ctx.createGain();
      mix2.gain.value = 0.28;

      // Pluck lowpass filter snapping closed for acoustic oud/lute string resonance
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(freq * 5.2, now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.15), now + duration * 0.72);
      lp.Q.value = 2.1;

      const body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 420;
      body.Q.value = 1.8;
      body.gain.value = 4.5;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainLevel, now + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(lp);
      osc2.connect(mix2);
      mix2.connect(lp);
      lp.connect(body);
      body.connect(env);
      env.connect(this._ambBus);
      env.connect(this._echoIn);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.03);
      osc2.stop(now + duration + 0.03);
    } catch (_e) {}
  }

  _scheduleLuteNote() {
    if (!this._ambRunning) return;
    const cfg = THEMES[this._theme] || THEMES.dawn;

    if (this._ctx && this._ctx.state === 'running' && !this._muted) {
      const idx = this._motifStep % cfg.motif.length;
      const midi = cfg.motif[idx];
      const accent = idx % 4 === 0 ? 1.15 : 0.85;
      this._pluckLute(midiToFreq(midi), (0.075 + this._flow * 0.04) * accent, 1.05);

      // Subtle upper harmony shimmer when parkour flow is high
      if (this._flow > 0.35 && idx % 2 === 0) {
        const hMidi = cfg.harmony[(idx >> 1) % cfg.harmony.length];
        this._pluckLute(midiToFreq(hMidi), 0.032 + this._flow * 0.032, 0.75);
      }
      this._motifStep++;
    }

    const pace = cfg.tempoMs * (1 - this._flow * 0.16);
    const restExtra = this._motifStep % 8 === 0 ? pace * 0.65 : 0;
    this._luteTimer = setTimeout(() => {
      this._scheduleLuteNote();
    }, Math.max(220, pace + restExtra));
  }

  _playBirdChirp() {
    if (!this._ctx || this._ctx.state !== 'running' || this._muted) return;
    try {
      const ctx = this._ctx;
      const now = ctx.currentTime;
      const base = 1850 + Math.random() * 1400;
      const notes = Math.random() < 0.55 ? 2 : 3;

      for (let i = 0; i < notes; i++) {
        const t = now + i * (0.09 + Math.random() * 0.05);
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const f0 = base * (i === 1 ? 1.24 : 1.0);
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * (Math.random() < 0.5 ? 1.32 : 0.78), t + 0.075);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.022, t + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);

        osc.connect(env);
        env.connect(this._echoIn);
        env.connect(this._ambBus);
        osc.start(t);
        osc.stop(t + 0.11);
      }
    } catch (_e) {}
  }

  _scheduleBird() {
    if (!this._ambRunning) return;
    const cfg = THEMES[this._theme] || THEMES.dawn;
    const waitMs = 2800 + Math.random() * 4400;
    this._birdTimer = setTimeout(() => {
      if (!this._ambRunning) return;
      if (Math.random() < cfg.birdChance) {
        this._playBirdChirp();
      }
      this._scheduleBird();
    }, waitMs);
  }

  // ---- Helper primitives for crisp procedural SFX ----

  _playNoiseSweep(opts) {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.22;
    const src = ctx.createBufferSource();
    src.buffer = opts.white ? this._whiteBuf : this._pinkBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.Q.value = opts.q || 1.8;
    filter.frequency.setValueAtTime(Math.max(40, opts.startFreq || 400), now);
    if (opts.midFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.midFreq), now + dur * 0.45);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq || 260), now + dur);
    } else {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endFreq || 260), now + dur);
    }

    const env = ctx.createGain();
    const peak = opts.gain || 0.25;
    const atk = Math.min(dur * 0.4, opts.attack || 0.018);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(this._sfxBus);
    if (opts.echo) env.connect(this._echoIn);

    src.start(now, Math.random() * 0.4, dur + 0.04);
    src.stop(now + dur + 0.05);
  }

  _playTone(opts) {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.2;
    const osc = ctx.createOscillator();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(25, opts.startFreq || 220), now);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, opts.endFreq), now + dur);
    }

    const env = ctx.createGain();
    const peak = opts.gain || 0.2;
    const atk = Math.min(dur * 0.4, opts.attack || 0.01);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    if (opts.filterFreq) {
      const filt = ctx.createBiquadFilter();
      filt.type = opts.filterType || 'lowpass';
      filt.frequency.value = opts.filterFreq;
      osc.connect(filt);
      filt.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(this._sfxBus);
    if (opts.echo) env.connect(this._echoIn);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  _playHandSlap(delay, pitchScale) {
    const ps = pitchScale || 1;
    // Crisp stone/timber palm transient + wooden body resonance
    this._playNoiseSweep({
      delay: delay || 0,
      white: true,
      filterType: 'bandpass',
      startFreq: 1600 * ps,
      endFreq: 520 * ps,
      q: 1.4,
      gain: 0.34,
      attack: 0.003,
      duration: 0.068
    });
    this._playTone({
      delay: delay || 0,
      type: 'triangle',
      startFreq: 310 * ps,
      endFreq: 105 * ps,
      gain: 0.24,
      attack: 0.002,
      duration: 0.075
    });
  }

  _playPerfectChime() {
    // Sparkling golden Animus harmonic fifth + octave bell
    const freqs = [880, 1318.5, 1760];
    for (let i = 0; i < freqs.length; i++) {
      this._playTone({
        delay: i * 0.032,
        type: 'sine',
        startFreq: freqs[i],
        endFreq: freqs[i] * 1.004,
        gain: 0.13 - i * 0.025,
        attack: 0.006,
        duration: 0.42 + i * 0.08,
        echo: true
      });
    }
    this._playTone({
      delay: 0.02,
      type: 'triangle',
      startFreq: 2637,
      gain: 0.055,
      attack: 0.005,
      duration: 0.34,
      echo: true
    });
  }

  // ---- Public SFX API ----

  playJump() {
    if (!this._ensureContext() || this._muted) return;
    try {
      this._playTone({
        type: 'triangle',
        startFreq: 175,
        endFreq: 410,
        gain: 0.17,
        attack: 0.008,
        duration: 0.13
      });
      this._playNoiseSweep({
        filterType: 'bandpass',
        startFreq: 380,
        endFreq: 1150,
        q: 1.5,
        gain: 0.16,
        attack: 0.012,
        duration: 0.14
      });
    } catch (_e) {}
  }

  playLand(hard) {
    if (!this._ensureContext() || this._muted) return;
    try {
      const isHard = Boolean(hard);
      this._playTone({
        type: 'sine',
        startFreq: isHard ? 128 : 110,
        endFreq: isHard ? 36 : 48,
        gain: isHard ? 0.34 : 0.16,
        attack: 0.004,
        duration: isHard ? 0.18 : 0.09
      });
      this._playNoiseSweep({
        filterType: 'lowpass',
        startFreq: isHard ? 1200 : 620,
        endFreq: 160,
        q: 0.9,
        gain: isHard ? 0.28 : 0.11,
        attack: 0.004,
        duration: isHard ? 0.16 : 0.075
      });
    } catch (_e) {}
  }

  playStep() {
    if (!this._ensureContext() || this._muted) return;
    try {
      this._stepParity = 1 - this._stepParity;
      const p = this._stepParity ? 1.08 : 0.94;
      this._playNoiseSweep({
        filterType: 'bandpass',
        startFreq: 760 * p,
        endFreq: 320 * p,
        q: 1.8,
        gain: 0.065,
        attack: 0.003,
        duration: 0.045
      });
      this._playTone({
        type: 'sine',
        startFreq: 120 * p,
        endFreq: 68 * p,
        gain: 0.055,
        attack: 0.002,
        duration: 0.04
      });
    } catch (_e) {}
  }

  playMove(moveId, perfect) {
    if (!this._ensureContext() || this._muted) return;
    try {
      switch (moveId) {
        case 'kong':
          // Heavy double-palm stone slam + deep explosive catapult boom & emerald surge
          this._playHandSlap(0, 0.92);
          this._playHandSlap(0.036, 1.04);
          this._playNoiseSweep({
            delay: 0.02,
            filterType: 'bandpass',
            startFreq: 320,
            midFreq: 1350,
            endFreq: 260,
            q: 1.3,
            gain: 0.34,
            duration: 0.34,
            echo: true
          });
          this._playTone({
            type: 'sine',
            startFreq: 112,
            endFreq: 265,
            gain: 0.28,
            attack: 0.008,
            duration: 0.28
          });
          this._playTone({
            delay: 0.025,
            type: 'triangle',
            startFreq: 220,
            endFreq: 440,
            gain: 0.14,
            duration: 0.24,
            echo: true
          });
          break;

        case 'thief':
          // Ultra-light single-hand brush tap + razor-high flat speed-skim hiss (zero heavy boom)
          this._playHandSlap(0, 1.48);
          this._playNoiseSweep({
            delay: 0.01,
            white: true,
            filterType: 'highpass',
            startFreq: 1450,
            midFreq: 3600,
            endFreq: 1200,
            q: 1.9,
            gain: 0.22,
            attack: 0.006,
            duration: 0.22,
            echo: true
          });
          this._playTone({
            delay: 0.012,
            type: 'sine',
            startFreq: 740,
            endFreq: 1180,
            gain: 0.085,
            attack: 0.004,
            duration: 0.15
          });
          break;

        case 'reverse':
          // Crisp palm pivot slap + tight 360 vertical-axis pirouette spiral upward whine
          this._playHandSlap(0, 0.96);
          this._playNoiseSweep({
            delay: 0.018,
            filterType: 'bandpass',
            startFreq: 420,
            midFreq: 2200,
            endFreq: 680,
            q: 3.2,
            gain: 0.27,
            duration: 0.36,
            echo: true
          });
          this._playTone({
            delay: 0.02,
            type: 'sawtooth',
            filterFreq: 1400,
            startFreq: 260,
            endFreq: 780,
            gain: 0.12,
            attack: 0.012,
            duration: 0.28,
            echo: true
          });
          break;

        case 'frontflip':
          // Tight forward cannonball tumble whoosh + crisp shoulder-roll stone brush finish
          this._playNoiseSweep({
            filterType: 'lowpass',
            startFreq: 980,
            midFreq: 1420,
            endFreq: 220,
            q: 1.5,
            gain: 0.3,
            duration: 0.28,
            echo: true
          });
          this._playTone({
            type: 'triangle',
            startFreq: 310,
            endFreq: 135,
            gain: 0.2,
            duration: 0.21
          });
          this._playNoiseSweep({
            delay: 0.19,
            filterType: 'bandpass',
            startFreq: 540,
            endFreq: 210,
            q: 1.2,
            gain: 0.14,
            duration: 0.12
          });
          break;

        case 'sideflip':
          // Bright dual-vortex lateral barrel swirl + nimble metallic wind-sheen
          this._playNoiseSweep({
            white: true,
            filterType: 'bandpass',
            startFreq: 880,
            midFreq: 2450,
            endFreq: 640,
            q: 3.4,
            gain: 0.22,
            duration: 0.18,
            echo: true
          });
          this._playNoiseSweep({
            delay: 0.11,
            white: true,
            filterType: 'bandpass',
            startFreq: 680,
            midFreq: 2100,
            endFreq: 520,
            q: 3.0,
            gain: 0.2,
            duration: 0.19,
            echo: true
          });
          this._playTone({
            type: 'sine',
            startFreq: 460,
            endFreq: 740,
            gain: 0.11,
            duration: 0.15
          });
          this._playTone({
            delay: 0.11,
            type: 'sine',
            startFreq: 620,
            endFreq: 420,
            gain: 0.1,
            duration: 0.16
          });
          break;

        case 'gainer':
          // Zero hand-plant! Wide soaring eagle-wing crescent moon-kick boom + golden fifth+ninth chord
          this._playNoiseSweep({
            filterType: 'bandpass',
            startFreq: 240,
            midFreq: 1580,
            endFreq: 340,
            q: 1.6,
            gain: 0.31,
            duration: 0.46,
            echo: true
          });
          this._playTone({
            type: 'sine',
            startFreq: 72,
            endFreq: 148,
            gain: 0.29,
            attack: 0.04,
            duration: 0.42
          });
          // Animus golden fifth + ninth shimmer (D4, A4, E5)
          this._playTone({ delay: 0.03, type: 'triangle', startFreq: 293.66, gain: 0.12, duration: 0.56, echo: true });
          this._playTone({ delay: 0.07, type: 'sine', startFreq: 440.0, gain: 0.12, duration: 0.58, echo: true });
          this._playTone({ delay: 0.11, type: 'sine', startFreq: 659.25, gain: 0.105, duration: 0.62, echo: true });
          break;

        case 'cork': {
          // Extended spinning helical rocket-whoosh + deep sub-bloom + shimmering Maj9 Animus arpeggio
          this._playNoiseSweep({
            filterType: 'bandpass',
            startFreq: 420,
            midFreq: 2650,
            endFreq: 540,
            q: 2.8,
            gain: 0.31,
            duration: 0.5,
            echo: true
          });
          this._playTone({
            type: 'sine',
            startFreq: 66,
            endFreq: 146.8,
            gain: 0.3,
            attack: 0.05,
            duration: 0.48
          });
          // Spiraling Animus Maj9 harmonic chord (D4, F#4, A4, C#5, E5, A5)
          const corkNotes = [293.66, 369.99, 440.0, 554.37, 659.25, 880.0];
          for (let c = 0; c < corkNotes.length; c++) {
            this._playTone({
              delay: 0.025 + c * 0.032,
              type: c % 2 === 0 ? 'sine' : 'triangle',
              startFreq: corkNotes[c],
              endFreq: corkNotes[c] * 1.006,
              gain: 0.1 - c * 0.008,
              attack: 0.012,
              duration: 0.65,
              echo: true
            });
          }
          break;
        }

        default:
          this.playJump();
          break;
      }

      if (perfect === true) {
        this._playPerfectChime();
      }
    } catch (_e) {}
  }

  playRelic() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Crystalline Animus Eagle Feather chime
      const notes = [587.33, 880.0, 1174.66, 1760.0];
      for (let i = 0; i < notes.length; i++) {
        this._playTone({
          delay: i * 0.045,
          type: i < 2 ? 'triangle' : 'sine',
          startFreq: notes[i],
          endFreq: notes[i] * 1.005,
          gain: 0.14 - i * 0.02,
          attack: 0.006,
          duration: 0.55 + i * 0.1,
          echo: true
        });
      }
    } catch (_e) {}
  }

  playCheckpoint() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Radiant Animus obelisk sync resonance
      const notes = [440.0, 659.25, 880.0];
      for (let i = 0; i < notes.length; i++) {
        this._playTone({
          delay: i * 0.055,
          type: 'sine',
          startFreq: notes[i],
          endFreq: notes[i] * 1.004,
          gain: 0.12 - i * 0.018,
          attack: 0.01,
          duration: 0.52,
          echo: true
        });
      }
    } catch (_e) {}
  }

  playCameraMode(mode) {
    if (!this._ensureContext() || this._muted) return;
    try {
      const isSide = mode === 'side';
      this._playTone({
        type: 'triangle',
        startFreq: isSide ? 520 : 680,
        endFreq: isSide ? 390 : 880,
        gain: 0.09,
        attack: 0.005,
        duration: 0.12
      });
      this._playNoiseSweep({
        white: true,
        filterType: 'bandpass',
        startFreq: isSide ? 1900 : 1200,
        endFreq: isSide ? 900 : 2200,
        q: 2.4,
        gain: 0.08,
        attack: 0.004,
        duration: 0.09
      });
    } catch (_e) {}
  }

  playEagleVision(on) {
    if (!this._ensureContext()) return;
    const ctx = this._ctx;
    const now = ctx.currentTime;
    try {
      // Stop existing sustained hum first
      if (this._evNodes) {
        for (let i = 0; i < this._evNodes.length; i++) {
          try {
            if (this._evNodes[i].gain && this._evNodes[i].gain.setTargetAtTime) {
              this._evNodes[i].gain.setTargetAtTime(0.0001, now, 0.06);
            }
            if (typeof this._evNodes[i].stop === 'function') {
              this._evNodes[i].stop(now + 0.25);
            }
          } catch (_e) {}
        }
        this._evNodes = null;
      }

      if (this._muted) return;

      if (on) {
        // Iconic resonant low-pass sweep + crystalline Animus pulse hum
        this._playNoiseSweep({
          filterType: 'lowpass',
          startFreq: 3200,
          endFreq: 240,
          q: 5.5,
          gain: 0.26,
          duration: 0.45,
          echo: true
        });
        this._playTone({
          type: 'sine',
          startFreq: 140,
          endFreq: 64,
          gain: 0.28,
          duration: 0.42
        });
        this._playTone({
          delay: 0.04,
          type: 'sine',
          startFreq: 1174.66,
          endFreq: 880,
          gain: 0.09,
          duration: 0.55,
          echo: true
        });

        // Subtle sustained crystalline hum while Eagle Vision remains active
        const humOsc1 = ctx.createOscillator();
        humOsc1.type = 'sine';
        humOsc1.frequency.setValueAtTime(146.83, now);

        const humOsc2 = ctx.createOscillator();
        humOsc2.type = 'sine';
        humOsc2.frequency.setValueAtTime(587.33, now);

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 1.6;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.015;

        const humGain = ctx.createGain();
        humGain.gain.setValueAtTime(0.0001, now);
        humGain.gain.linearRampToValueAtTime(0.045, now + 0.35);

        lfo.connect(lfoGain);
        lfoGain.connect(humGain.gain);

        humOsc1.connect(humGain);
        humOsc2.connect(humGain);
        humGain.connect(this._sfxBus);

        humOsc1.start(now);
        humOsc2.start(now);
        lfo.start(now);
        this._evNodes = [humOsc1, humOsc2, lfo, humGain];
      } else {
        // Crisp de-focus upward sweep
        this._playNoiseSweep({
          filterType: 'bandpass',
          startFreq: 260,
          endFreq: 2100,
          q: 3.0,
          gain: 0.18,
          duration: 0.26
        });
        this._playTone({
          type: 'sine',
          startFreq: 587.33,
          endFreq: 880,
          gain: 0.07,
          duration: 0.22
        });
      }
    } catch (_e) {}
  }

  _playEagleScreech(delay, gainScale) {
    if (!this._ctx) return;
    const ctx = this._ctx;
    const now = ctx.currentTime + (delay || 0);
    const gs = gainScale || 1;
    try {
      // Red-tailed hawk / golden eagle screech: resonant formant-shaped piercing pitch arc
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2450, now);
      osc.frequency.exponentialRampToValueAtTime(3450, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(2800, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(1620, now + 0.78);
      osc.frequency.exponentialRampToValueAtTime(1240, now + 1.05);

      // Rasp/vibrato LFO for authentic bird vocal cords
      const vib = ctx.createOscillator();
      vib.type = 'sine';
      vib.frequency.value = 34;
      const vibDepth = ctx.createGain();
      vibDepth.gain.value = 95;
      vib.connect(vibDepth);
      vibDepth.connect(osc.frequency);

      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(2700, now);
      formant.frequency.exponentialRampToValueAtTime(1850, now + 1.0);
      formant.Q.value = 4.2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.24 * gs, now + 0.06);
      env.gain.setValueAtTime(0.22 * gs, now + 0.38);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);

      osc.connect(formant);
      formant.connect(env);
      env.connect(this._sfxBus);
      env.connect(this._echoIn);

      osc.start(now);
      vib.start(now);
      osc.stop(now + 1.12);
      vib.stop(now + 1.12);

      // Breathy wind edge on the screech
      this._playNoiseSweep({
        delay: delay || 0,
        white: true,
        filterType: 'bandpass',
        startFreq: 3100,
        endFreq: 1600,
        q: 3.5,
        gain: 0.1 * gs,
        attack: 0.05,
        duration: 0.85,
        echo: true
      });
    } catch (_e) {}
  }

  playSynchronize() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // 1. Iconic soaring Eagle Screech
      this._playEagleScreech(0.04, 1.0);

      // 2. Triumphant Animus Synchronization chord swell (D3 -> A3 -> D4 -> F#4 -> A4 -> D5 -> A5)
      const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 587.33, 880.0];
      for (let i = 0; i < chord.length; i++) {
        this._playTone({
          delay: 0.12 + i * 0.055,
          type: i < 2 ? 'triangle' : 'sine',
          startFreq: chord[i],
          endFreq: chord[i] * 1.003,
          gain: i < 2 ? 0.16 : 0.11 - i * 0.008,
          attack: 0.08,
          duration: 1.85,
          echo: true
        });
      }

      // Deep Animus horizon shockwave boom
      this._playTone({
        delay: 0.1,
        type: 'sine',
        startFreq: 98,
        endFreq: 42,
        gain: 0.34,
        attack: 0.03,
        duration: 0.95
      });
    } catch (_e) {}
  }

  playLeapOfFaith() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Distant iconic eagle cry + dramatic rushing wind dive
      this._playEagleScreech(0.0, 0.72);
      this._playNoiseSweep({
        delay: 0.05,
        filterType: 'bandpass',
        startFreq: 260,
        midFreq: 1450,
        endFreq: 520,
        q: 1.2,
        gain: 0.32,
        attack: 0.12,
        duration: 1.15,
        echo: true
      });
      this._playTone({
        delay: 0.08,
        type: 'sine',
        startFreq: 220,
        endFreq: 95,
        gain: 0.18,
        attack: 0.06,
        duration: 0.85,
        echo: true
      });
    } catch (_e) {}
  }

  playHayLand() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Soft billowing leaf-hay rustle thump
      this._playTone({
        type: 'sine',
        startFreq: 95,
        endFreq: 38,
        gain: 0.3,
        attack: 0.008,
        duration: 0.24
      });
      this._playNoiseSweep({
        filterType: 'bandpass',
        startFreq: 1600,
        endFreq: 420,
        q: 0.9,
        gain: 0.32,
        attack: 0.012,
        duration: 0.38
      });
      this._playNoiseSweep({
        delay: 0.07,
        white: true,
        filterType: 'highpass',
        startFreq: 2100,
        endFreq: 950,
        q: 0.8,
        gain: 0.16,
        attack: 0.02,
        duration: 0.36
      });
      // Warm completion shimmer
      this._playTone({ delay: 0.1, type: 'sine', startFreq: 587.33, gain: 0.1, duration: 0.55, echo: true });
      this._playTone({ delay: 0.16, type: 'sine', startFreq: 880.0, gain: 0.09, duration: 0.65, echo: true });
    } catch (_e) {}
  }

  playDesync() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Brief Animus glitch tone (stepped digital drop + short static crackle)
      const steps = [680, 410, 290, 145];
      for (let i = 0; i < steps.length; i++) {
        this._playTone({
          delay: i * 0.045,
          type: 'sawtooth',
          startFreq: steps[i],
          endFreq: steps[i] * 0.82,
          filterFreq: 1400,
          gain: 0.12,
          attack: 0.003,
          duration: 0.055
        });
      }
      this._playNoiseSweep({
        white: true,
        filterType: 'bandpass',
        startFreq: 2400,
        endFreq: 480,
        q: 2.2,
        gain: 0.18,
        attack: 0.004,
        duration: 0.22
      });
    } catch (_e) {}
  }

  playUnlock() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Shimmering golden-cyan Animus Shrine discipline unlock arpeggio (D5 -> F#5 -> A5 -> D6 -> E6)
      const notes = [587.33, 739.99, 880.0, 1174.66, 1318.51];
      for (let i = 0; i < notes.length; i++) {
        this._playTone({
          delay: i * 0.055,
          type: i % 2 === 0 ? 'triangle' : 'sine',
          startFreq: notes[i],
          endFreq: notes[i] * 1.005,
          gain: 0.145 - i * 0.015,
          attack: 0.008,
          duration: 0.72 + i * 0.08,
          echo: true
        });
      }
      // Warm harmonic sub-bloom beneath the crystal burst
      this._playTone({
        delay: 0.02,
        type: 'sine',
        startFreq: 293.66,
        endFreq: 293.66 * 1.002,
        gain: 0.16,
        attack: 0.02,
        duration: 0.78,
        echo: true
      });
      this._playNoiseSweep({
        delay: 0.01,
        white: true,
        filterType: 'bandpass',
        startFreq: 1800,
        midFreq: 3600,
        endFreq: 1400,
        q: 2.8,
        gain: 0.1,
        attack: 0.02,
        duration: 0.36,
        echo: true
      });
    } catch (_e) {}
  }

  playVictoryChord() {
    if (!this._ensureContext() || this._muted) return;
    try {
      // Heroic sunlit Assassin's Creed finale chord swell (D2, A2, D3, F#3, A3, D4, E4, A4)
      const bass = [73.42, 110.0, 146.83];
      for (let b = 0; b < bass.length; b++) {
        this._playTone({
          delay: b * 0.04,
          type: 'triangle',
          startFreq: bass[b],
          endFreq: bass[b] * 1.002,
          filterFreq: 520,
          gain: 0.18 - b * 0.025,
          attack: 0.14,
          duration: 2.35,
          echo: true
        });
      }
      const upper = [293.66, 369.99, 440.0, 587.33, 659.25, 880.0];
      for (let i = 0; i < upper.length; i++) {
        this._playTone({
          delay: 0.1 + i * 0.075,
          type: i < 2 ? 'triangle' : 'sine',
          startFreq: upper[i],
          endFreq: upper[i] * 1.004,
          gain: 0.115 - i * 0.01,
          attack: 0.09,
          duration: 2.15,
          echo: true
        });
      }
      // Gentle golden canopy breeze shimmer
      this._playNoiseSweep({
        delay: 0.08,
        filterType: 'bandpass',
        startFreq: 680,
        midFreq: 1480,
        endFreq: 520,
        q: 1.5,
        gain: 0.12,
        attack: 0.18,
        duration: 1.4,
        echo: true
      });
    } catch (_e) {}
  }

  playLoreWhisper() {
    if (!this._ensureContext() || this._muted) return;
    try {
      this._playTone({
        delay: 0.04,
        type: 'sine',
        startFreq: 440.0,
        endFreq: 442.0,
        gain: 0.055,
        attack: 0.03,
        duration: 0.65,
        echo: true
      });
      this._playTone({
        delay: 0.12,
        type: 'sine',
        startFreq: 659.25,
        endFreq: 661.0,
        gain: 0.045,
        attack: 0.03,
        duration: 0.72,
        echo: true
      });
    } catch (_e) {}
  }

  playCrumble() {
    if (!this._ensureContext() || this._muted) return;
    try {
      this._playTone({
        type: 'triangle',
        startFreq: 115,
        endFreq: 48,
        gain: 0.22,
        attack: 0.008,
        duration: 0.26
      });
      this._playNoiseSweep({
        filterType: 'lowpass',
        startFreq: 860,
        endFreq: 180,
        q: 1.1,
        gain: 0.24,
        attack: 0.01,
        duration: 0.3
      });
    } catch (_e) {}
  }
}

export default AudioEngine;
