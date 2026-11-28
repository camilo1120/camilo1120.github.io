// Procedural Web Audio API Sound Engine:
// - Custom Mechanical Keyboard Switches (Thock / Tactile Click + Key-Up Return)
// - Cathode-Ray Tube (CRT) Degauss Thump, Flyback Snap & Warm Phosphor Hum
// - Tactical Game UI HUD Micro-Telemetry Blips

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.gestureUnlocked = false;
    this.activeKeys = new Set();
    this.onKeyActivity = null;
    this._bindGestureUnlock();
  }

  _bindGestureUnlock() {
    const unlock = () => {
      this.unlockFromGesture();
      ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) => {
        window.removeEventListener(ev, unlock, true);
      });
    };
    ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) => {
      window.addEventListener(ev, unlock, { capture: true, passive: true });
    });
  }

  unlockFromGesture() {
    this.gestureUnlocked = true;
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch (_e) {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      try {
        const res = this.ctx.resume();
        if (res && typeof res.catch === "function") res.catch(() => {});
      } catch (_e) {
        // ignore
      }
    }
    return this.ctx;
  }

  ensureContext() {
    // Never instantiate AudioContext before a user gesture (prevents Chrome autoplay console warnings)
    if (this.muted || !this.gestureUnlocked) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch (_e) {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(isMuted) {
    this.muted = Boolean(isMuted);
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // Tactile Mechanical Keyswitch Downstroke (Thock + Click)
  playKeyDown(key = "Key") {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Slight deterministic + random variation per key so typing feels organic
    const keyHash = (key.charCodeAt(0) || 65) % 12;
    const pitchVar = 0.94 + (keyHash / 12) * 0.12 + (Math.random() - 0.5) * 0.04;

    // 1. Switch leaf transient click (high-passed noise burst + metallic ping)
    const bufferSize = Math.floor(ctx.sampleRate * 0.014);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 2.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(2650 * pitchVar, now);
    bandpass.Q.setValueAtTime(2.8, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.26, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

    noise.connect(bandpass);
    bandpass.connect(clickGain);
    clickGain.connect(ctx.destination);
    noise.start(now);

    // 2. PBT Keycap bottom-out "Thock" (low-mid resonant body)
    const thockOsc = ctx.createOscillator();
    const thockGain = ctx.createGain();
    const isSpaceOrEnter = key === " " || key === "Enter" || key === "Backspace";
    const baseFreq = isSpaceOrEnter ? 145 : 210;

    thockOsc.type = "triangle";
    thockOsc.frequency.setValueAtTime(baseFreq * pitchVar, now);
    thockOsc.frequency.exponentialRampToValueAtTime(58 * pitchVar, now + 0.042);

    thockGain.gain.setValueAtTime(isSpaceOrEnter ? 0.32 : 0.22, now);
    thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    thockOsc.connect(thockGain);
    thockGain.connect(ctx.destination);
    thockOsc.start(now);
    thockOsc.stop(now + 0.048);
  }

  // Mechanical Keyswitch Upstroke (lighter housing top-out clack)
  playKeyUp(key = "Key") {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pitchVar = 0.96 + (Math.random() - 0.5) * 0.06;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340 * pitchVar, now);
    osc.frequency.exponentialRampToValueAtTime(115 * pitchVar, now + 0.024);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  // Classic CRT Television Turn-On Sound (Anode static snap + Degauss coil thump + Phosphor bloom)
  playCrtTurnOn() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. High-voltage static discharge snap (0 - 90ms)
    const snapLen = Math.floor(ctx.sampleRate * 0.09);
    const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
    const snapData = snapBuf.getChannelData(0);
    for (let i = 0; i < snapLen; i++) {
      snapData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 1.8);
    }
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = snapBuf;

    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(3400, now);
    hp.Q.setValueAtTime(1.5, now);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.28, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    snapSrc.connect(hp);
    hp.connect(snapGain);
    snapGain.connect(ctx.destination);
    snapSrc.start(now);

    // 2. Degaussing coil warm bass thump (30ms - 480ms)
    const degaussOsc = ctx.createOscillator();
    const degaussGain = ctx.createGain();
    degaussOsc.type = "sawtooth";
    degaussOsc.frequency.setValueAtTime(118, now + 0.02);
    degaussOsc.frequency.exponentialRampToValueAtTime(52, now + 0.42);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(260, now + 0.02);
    lp.frequency.exponentialRampToValueAtTime(85, now + 0.45);

    degaussGain.gain.setValueAtTime(0.001, now);
    degaussGain.gain.linearRampToValueAtTime(0.24, now + 0.045);
    degaussGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    degaussOsc.connect(lp);
    lp.connect(degaussGain);
    degaussGain.connect(ctx.destination);
    degaussOsc.start(now + 0.02);
    degaussOsc.stop(now + 0.5);

    // 3. Cathode electron beam charge sweep (rising harmonic)
    const sweepOsc = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweepOsc.type = "sine";
    sweepOsc.frequency.setValueAtTime(420, now + 0.04);
    sweepOsc.frequency.exponentialRampToValueAtTime(2480, now + 0.38);

    sweepGain.gain.setValueAtTime(0.001, now + 0.04);
    sweepGain.gain.linearRampToValueAtTime(0.07, now + 0.14);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    sweepOsc.connect(sweepGain);
    sweepGain.connect(ctx.destination);
    sweepOsc.start(now + 0.04);
    sweepOsc.stop(now + 0.46);
  }

  // CRT Power-Off collapse sound
  playCrtTurnOff() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1950, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.26);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.29);
  }

  // Subtle tactical UI hover chirp
  playHoverBlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.022);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  bindGlobalKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (this.activeKeys.has(e.code)) return;
      this.activeKeys.add(e.code);
      this.playKeyDown(e.key);
      if (this.onKeyActivity) {
        this.onKeyActivity({ type: "down", key: e.key, code: e.code });
      }
    });

    window.addEventListener("keyup", (e) => {
      this.activeKeys.delete(e.code);
      this.playKeyUp(e.key);
      if (this.onKeyActivity) {
        this.onKeyActivity({ type: "up", key: e.key, code: e.code });
      }
    });
  }
}
