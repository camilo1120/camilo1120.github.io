/**
 * Stage 10 · Grabadora de casete retro.
 * La banda sonora del sitio conserva la entrada en 0:48 con fundido progresivo.
 * La ilustración y el renderer solo se solicitan al acercarse a la grabadora.
 */

const BOOMBOX_IMG_URL = "/assets/boombox/pixel-boombox-hero.png";

export const CASSETTE_TRACKS = [
  {
    id: "neon-overdrive",
    side: "LADO B",
    title: "NEON OVERDRIVE",
    subtitle: "80s SYNTHWAVE · CYBER SAX · FADE-IN DESDE 0:48",
    src: "/assets/audio/track-02-neon-synth.mp3",
    startTime: 48,
    fadeInMs: 3800,
    theme: "synthwave",
    accentPrimary: "#ff2a6d",
    accentSecondary: "#22d3ee",
    accentGlow: "rgba(255, 42, 109, 0.42)",
    description:
      "Casete obsidiana cyberpunk con atardecer outrun 80s, rejilla neón y carretes magenta/cyan (Inicia en el seg 0:48 subiendo el volumen suavemente).",
  },
  {
    id: "everything-new",
    side: "LADO A",
    title: "EVERYTHING NEW",
    subtitle: "DAWN POP · EVERGREEN · 118 BPM",
    src: "/assets/audio/track-01-everything-new.mp3",
    startTime: 0,
    fadeInMs: 1400,
    theme: "dawn",
    accentPrimary: "#38bdf8",
    accentSecondary: "#facc15",
    accentGlow: "rgba(56, 189, 248, 0.35)",
    description:
      "Casete azul cobalto & crema con ilustración pixel-art de amanecer dorado y pinos evergreen.",
  },
];

export class PixelCassettePlayer {
  constructor({ soundEngine, onStateChange = null } = {}) {
    // Singleton guard: prevent double music playback
    if (window.__camiloCassetteSingleton) {
      return window.__camiloCassetteSingleton;
    }
    window.__camiloCassetteSingleton = this;

    this.sound = soundEngine;
    this.onStateChange = onStateChange;
    this.trackIndex = 0; // Track 0 = NEON OVERDRIVE (default on entry!)
    this.isPlaying = false;
    this.userStopped = false;
    this.needsGestureUnlock = false;
    this.isMutedByMaster = false;
    this.pendingSeekTime = 48;
    this.targetVolume = 0.72;
    this.fadeMultiplier = 1.0;
    this.duckMultiplier = 1.0;
    this.duckTarget = 1.0;
    this.duckRafId = 0;
    this.fadeRafId = 0;
    this.reelAngle = 0;
    this.rafId = 0;
    this.reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
    this._unlockCleanup = null;

    // Lazy-load boombox pixel art image when Stage 10 approaches (keeps Frame-0 startup instant!)
    this.boomboxImg = new Image();
    this.boomboxImgLoaded = false;
    this._boomboxImgRequested = false;

    const legacyDock = document.getElementById("pixel-cassette-dock");
    if (legacyDock) legacyDock.remove();

    this.audio = new Audio();
    this.audio.preload = "metadata";
    this.audio.playsInline = true;
    this.audio.setAttribute?.("playsinline", "");
    this.audio.volume = 0; // Comienza en silencio para hacer fade-in suave

    this.bindStageElements();
    this.bindEvents();
    this.observeBoomboxVisibility();

    // Cargar NEON OVERDRIVE en el segundo 48 e intentar arranque inmediato + desbloqueo síncrono
    this.loadTrack(0, { autoplay: true, startAtSec: 48 });
    this.setupAutoStartOnEntry();
  }

  ensureBoomboxArtwork() {
    if (this._boomboxImgRequested) return;
    this._boomboxImgRequested = true;
    this.boomboxImg.src = BOOMBOX_IMG_URL;
    Promise.all([this.boomboxImg.decode(), import("./tape-scene.js")]).then(([,module])=>{
      this.renderDeck = module.setupDeck(this);
      this.boomboxImgLoaded = true;
      this.refreshDeck();
    }).catch(()=>{
      this._boomboxImgRequested = false;
      this.canvas.style.background = 'center/contain no-repeat url("'+BOOMBOX_IMG_URL+'")';
    });
  }

  observeBoomboxVisibility() {
    const root=document.getElementById("portfolio-scroll-container");
    const refresh=()=>this.refreshDeck();
    document.addEventListener('visibilitychange',refresh);
    this.reduceMotion.addEventListener('change',refresh);
    if(!this.canvas||!window.IntersectionObserver){
      this.isStageVisible=Boolean(this.canvas);
      if(this.canvas)this.ensureBoomboxArtwork();
      return;
    }
    const warmup=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      this.ensureBoomboxArtwork();
      warmup.disconnect();
    },{root,rootMargin:'350px 0px'});
    warmup.observe(this.canvas);
    this.isStageVisible=false;
    new IntersectionObserver(entries=>{
      const entry=entries.at(-1);
      this.isStageVisible=entry.isIntersecting&&entry.intersectionRatio>=.004;
      if(this.isStageVisible)this.ensureBoomboxArtwork();
      refresh();
    },{root,threshold:.004}).observe(this.canvas);

    // Only realign an explicit link while the page finishes loading.
    if(location.hash==='#stage-boombox-deck'){
      const guard=new AbortController();
      const stop=()=>guard.abort();
      for(const type of ['wheel','keydown','pointerdown','touchstart','hashchange'])
        window.addEventListener(type,stop,{passive:true,signal:guard.signal});
      const settle=()=>{
        if(!guard.signal.aborted)this.stageEl.scrollIntoView({behavior:'instant',block:'start'});
      };
      requestAnimationFrame(settle);
      document.fonts.ready.then(settle);
      setTimeout(()=>{settle();stop()},2100);
    }
  }

  get currentTrack() {
    return CASSETTE_TRACKS[this.trackIndex] || CASSETTE_TRACKS[0];
  }

  bindStageElements() {
    this.stageEl = document.getElementById("stage-boombox-deck");
    this.canvas = document.getElementById("boombox-deck-canvas");
    this.frame=this.stageEl.querySelector('.boombox-canvas-frame');
    this.seek=document.getElementById('boombox-seek');
    this.ctx = this.canvas?.getContext("2d");
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;

    this.statusBadgeEl = document.getElementById("boombox-status-badge");
    this.sidePillEl = document.getElementById("boombox-side-pill");
    this.titleEl = document.getElementById("boombox-track-title");
    this.subtitleEl = document.getElementById("boombox-track-subtitle");
    this.descEl = document.getElementById("boombox-track-desc");
    this.timeEl = document.getElementById("boombox-time-readout");
    this.progressFillEl = document.getElementById("boombox-progress-fill");

    this.btnPlay = document.getElementById("btn-boombox-play");
    this.btnStop = document.getElementById("btn-boombox-stop");
    this.btnFlip = document.getElementById("btn-boombox-flip");
    this.btnSideA = document.getElementById("btn-boombox-side-a");
    this.btnSideB = document.getElementById("btn-boombox-side-b");
    this.volumeRange = document.getElementById("boombox-volume-range");
    this.volumeValEl = document.getElementById("boombox-volume-val");
  }

  cancelVolumeFade() {
    if (this.fadeRafId) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = 0;
    }
  }

  applyEffectiveVolume() {
    const vol = Math.max(
      0,
      Math.min(1, this.targetVolume * this.fadeMultiplier * this.duckMultiplier)
    );
    this.audio.volume = vol;
  }

  /**
   * Audio Ducking de Estudio (para el Stage de MOON IA):
   * Baja suavemente la canción hasta un nivel ambiental de fondo (~26% del volumen elegido)
   * sin apagarla jamás, y la vuelve a subir suavemente al salir del Stage de MOON.
   */
  setAmbientDuck(isDucked, factor = 0.26, durationMs = 850) {
    this.duckTarget = isDucked ? Math.max(0.12, Math.min(0.6, factor)) : 1.0;
    if (this.duckRafId) {
      cancelAnimationFrame(this.duckRafId);
      this.duckRafId = 0;
    }
    const startVal = this.duckMultiplier;
    const endVal = this.duckTarget;
    if (Math.abs(endVal - startVal) < 0.005) {
      this.duckMultiplier = endVal;
      this.applyEffectiveVolume();
      return;
    }
    const startTime = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / Math.max(120, durationMs));
      const ease = p * p * (3 - 2 * p);
      this.duckMultiplier = startVal + (endVal - startVal) * ease;
      this.applyEffectiveVolume();
      if (p < 1) {
        this.duckRafId = requestAnimationFrame(tick);
      } else {
        this.duckMultiplier = endVal;
        this.applyEffectiveVolume();
        this.duckRafId = 0;
      }
    };
    this.duckRafId = requestAnimationFrame(tick);
  }

  /**
   * Sube gradualmente el volumen desde 0 hasta `this.targetVolume` con curva suave
   * (cuadrática/exponencial) para que NEON OVERDRIVE aparezca de forma cinematográfica.
   */
  startVolumeFadeIn(durationMs = 3600) {
    this.cancelVolumeFade();
    const startTime = performance.now();
    this.fadeMultiplier = 0;
    this.applyEffectiveVolume();

    const step = (now) => {
      if (!this.isPlaying || this.audio.paused) {
        this.fadeRafId = 0;
        return;
      }
      const p = Math.min(1, (now - startTime) / Math.max(250, durationMs));
      // Curva suave ease-in-out de percepción auditiva (evita golpe inicial)
      this.fadeMultiplier = p * p * (3 - 2 * p);
      this.applyEffectiveVolume();
      if (p < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeMultiplier = 1.0;
        this.applyEffectiveVolume();
        this.fadeRafId = 0;
      }
    };
    this.fadeRafId = requestAnimationFrame(step);
  }

  formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  applyPendingSeek() {
    if (this.pendingSeekTime > 0) {
      try {
        if (
          Number.isFinite(this.audio.duration) &&
          this.audio.duration > this.pendingSeekTime
        ) {
          this.audio.currentTime = this.pendingSeekTime;
          this.pendingSeekTime = 0;
        } else if (this.audio.readyState >= 1) {
          this.audio.currentTime = this.pendingSeekTime;
          this.pendingSeekTime = 0;
        }
      } catch {
        // Se aplicará apenas dispare loadedmetadata / canplay
      }
    }
  }

  setupAutoStartOnEntry() {
    // Only trusted activation gestures that unlock audio synchronously on Chrome + iOS Safari
    const unlockEvents = ["pointerdown", "touchstart", "click", "keydown"];
    const onFirstInteraction = (e) => {
      // Let explicit mute / stop button clicks handle their own state without forcing play
      if (e?.target?.closest?.("#btn-toggle-audio, #stage-boombox-deck")) {
        return;
      }
      if (this.userStopped || this.isMutedByMaster) {
        cleanup();
        return;
      }
      if (!this.isPlaying) {
        this.unlockAndPlaySync();
      } else {
        cleanup();
      }
    };
    const cleanup = () => {
      unlockEvents.forEach((ev) =>
        window.removeEventListener(ev, onFirstInteraction, true)
      );
      this._unlockCleanup = null;
    };
    this._unlockCleanup = cleanup;
    unlockEvents.forEach((ev) =>
      window.addEventListener(ev, onFirstInteraction, { capture: true, passive: true })
    );
  }

  /**
   * Synchronous gesture-safe unlock (zero `await` before `this.audio.play()` so iOS Safari
   * and Chrome Mobile unlock immediately on the very first touch or key press).
   */
  unlockAndPlaySync() {
    this.sound?.unlockFromGesture?.();
    if (this.userStopped || this.isMutedByMaster) return;
    this.applyPendingSeek();
    try {
      this.audio.muted = false;
      this.audio.volume = 0;
    } catch (_e) {
      // iOS Safari volume is hardware-controlled (read-only)
    }
    const version=this.audio.src;
    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if(this.userStopped||version!==this.audio.src)return;
          this.isPlaying = true;
          this.needsGestureUnlock = false;
          this.applyPendingSeek();
          this.startVolumeFadeIn(this.currentTrack.fadeInMs || 3800);
          this._unlockCleanup?.();
          this.syncPlayUI();
          if (this.isStageVisible) this.startLoop();
        })
        .catch(error => {
          if(error.name==="AbortError"||version!==this.audio.src||this.userStopped)return;
          this.isPlaying = false;
          this.needsGestureUnlock = true;
          this.syncPlayUI();
        });
    } else {
      this.isPlaying = true;
      this.needsGestureUnlock = false;
      this._unlockCleanup?.();
      this.startVolumeFadeIn(this.currentTrack.fadeInMs || 3800);
      this.syncPlayUI();
      if (this.isStageVisible) this.startLoop();
    }
  }

  setMasterMuted(muted) {
    this.isMutedByMaster = Boolean(muted);
    if (this.isMutedByMaster) {
      this.userStopped = true;
      this.needsGestureUnlock = false;
      this.cancelVolumeFade();
      this.audio.pause();
      this.isPlaying = false;
      this.syncPlayUI();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      this.drawBoombox(performance.now());
    } else {
      this.userStopped = false;
      this.unlockAndPlaySync();
    }
  }

  loadTrack(index, { autoplay = false, startAtSec = null } = {}) {
    this.cancelVolumeFade();
    this.trackIndex =
      ((index % CASSETTE_TRACKS.length) + CASSETTE_TRACKS.length) %
      CASSETTE_TRACKS.length;
    const track = this.currentTrack;

    this.pendingSeekTime =
      startAtSec !== null ? startAtSec : track.startTime || 0;

    this.detachMeter();
    this.isPlaying=false;
    this.audio.src = track.src;
    try {
      this.audio.volume = 0;
    } catch (_e) {
      // iOS hardware volume
    }
    this.audio.load();

    this.stageEl?.setAttribute("data-boombox-theme", track.theme);
    if (this.sidePillEl) {
      this.sidePillEl.textContent = track.side;
      this.sidePillEl.style.background = track.accentPrimary;
    }
    if (this.isStageVisible && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.flipMotion?.cancel();
      this.flipMotion = this.sidePillEl?.animate?.([
        { transform: "perspective(300px) rotateX(-80deg)", opacity: .4 },
        { transform: "perspective(300px) rotateX(9deg)", opacity: 1, offset: .73 },
        { transform: "perspective(300px) rotateX(0)" },
      ], { duration: 310, easing: "ease-out" });
    }
    if (this.titleEl) this.titleEl.textContent = track.title;
    if (this.subtitleEl) this.subtitleEl.textContent = track.subtitle;
    if (this.descEl) this.descEl.textContent = track.description;

    this.btnSideA?.classList.toggle("is-active", track.id === "everything-new");
    this.btnSideB?.classList.toggle("is-active", track.id === "neon-overdrive");

    if (this.isStageVisible) {
      this.drawBoombox(performance.now());
    }
    this.updateDeckLabels();

    if (autoplay && !this.isMutedByMaster) {
      this.userStopped = false;
      this.play();
    } else {
      this.syncPlayUI();
    }
  }

  play() {
    this.userStopped = false;
    this.isMutedByMaster = false;
    this.applyPendingSeek();
    try {
      this.audio.muted = false;
      this.audio.volume = 0;
    } catch (_e) {
      // ignore iOS read-only volume
    }
    const version=this.audio.src;
    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      return playPromise
        .then(() => {
          if(this.userStopped||version!==this.audio.src)return;
          this.applyPendingSeek();
          this.isPlaying = true;
          this.needsGestureUnlock = false;
          this._unlockCleanup?.();
          this.startVolumeFadeIn(this.currentTrack.fadeInMs || 3800);
          this.syncPlayUI();
          if (this.isStageVisible) this.startLoop();
        })
        .catch(error => {
          if(error.name==="AbortError"||version!==this.audio.src||this.userStopped)return;
          this.isPlaying = false;
          this.needsGestureUnlock = true;
          this.syncPlayUI();
        });
    }
    return Promise.resolve();
  }

  pause() {
    this.userStopped = true;
    this.needsGestureUnlock = false;
    this.cancelVolumeFade();
    this.audio.pause();
    this.isPlaying = false;
    this.syncPlayUI();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.isStageVisible) this.drawBoombox(performance.now());
  }

  stopAndMuteMusic() {
    this.userStopped = true;
    this.needsGestureUnlock = false;
    this.cancelVolumeFade();
    this.audio.pause();
    this.pendingSeekTime=this.currentTrack.startTime||0;
    if(this.audio.readyState>=1){
      this.audio.currentTime=this.pendingSeekTime;
      this.pendingSeekTime=0;
    }
    this.isPlaying = false;
    this.syncPlayUI();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.updateProgressUI();
    if (this.isStageVisible) this.drawBoombox(performance.now());
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.userStopped=false;
      if(this.isMutedByMaster)this.sound?.setMuted(false);
      this.isMutedByMaster=false;
      this.unlockAndPlaySync();
    }
  }

  flipTrack() {
    this.loadTrack(this.trackIndex + 1, { autoplay: true });
  }

  // Changes are scoped to the deck, including labels updated during playback.
  get english(){ return document.documentElement.lang==='en'; }

  updateDeckLabels() {
    const en=this.english, b=this.currentTrack.theme==='synthwave';
    const text=(selector,label)=>{this.stageEl.querySelector(selector).textContent=label};
    this.stageEl.setAttribute('aria-label',en?'Stage 10 · Retro boombox':'Stage 10 · Grabadora de casete retro');
    text('.boombox-lead',en?'Pick a tape or drag the timeline to find your favorite part.':'Elige un casete o arrastra la cinta para buscar tu parte favorita.');
    text('.boombox-vol-label',en?'VOLUME':'VOLUMEN');
    text('.boombox-progress-meta span',en?'TAPE POSITION':'POSICIÓN DE LA CINTA');
    text('#btn-boombox-stop span',en?'■ STOP':'■ DETENER');
    text('#btn-boombox-flip span',en?'⇄ FLIP TAPE':'⇄ CAMBIAR LADO');
    this.seek.setAttribute('aria-label',en?'Tape position':'Posición de la cinta');
    for(const [button,letter,chosen] of [[this.btnSideA,'A',!b],[this.btnSideB,'B',b]]){
      button.querySelector('.tape-side-tag').textContent=(en?'SIDE ':'LADO ')+letter;
      button.setAttribute('aria-pressed',String(chosen));
    }
    this.sidePillEl.textContent=(en?'SIDE ':'LADO ')+(b?'B':'A');
    this.subtitleEl.textContent=b?'80s SYNTHWAVE  /  CYBER SAX':'DAWN POP  /  EVERGREEN  /  118 BPM';
    this.descEl.textContent=b?(en?'City lights, neon skies and a late-night sax solo.':'Luces de neón y un solo de saxo para recorrer la ciudad de noche.')
      :(en?'The sun rises over the pines with a bright pop beat.':'Un amanecer entre pinos al ritmo del pop.');
    this.updateProgressUI();
    this.syncPlayUI();
  }

  syncPlayUI() {
    const en=this.english;
    this.stageEl?.classList.toggle('is-boombox-playing',this.isPlaying);
    if(this.statusBadgeEl){
      this.statusBadgeEl.textContent=this.isPlaying?(en?'● PLAYING':'● SONANDO'):
        this.needsGestureUnlock?(en?'PLAY TO START':'PULSA REPRODUCIR'):(en?'Ⅱ PAUSED':'Ⅱ EN PAUSA');
      this.statusBadgeEl.classList.toggle('is-live',this.isPlaying);
    }
    this.btnPlay.querySelector('span').textContent=this.isPlaying?(en?'Ⅱ PAUSE':'Ⅱ PAUSAR'):(en?'▶ PLAY':'▶ REPRODUCIR');
    this.frame.setAttribute('aria-label',this.isPlaying?(en?'Flip tape':'Cambiar lado'):(en?'Play tape':'Reproducir casete'));
    this.refreshDeck();
    this.onStateChange?.({
      isPlaying: this.isPlaying,
      needsGestureUnlock: this.needsGestureUnlock,
      isMuted: this.isMutedByMaster || this.userStopped,
      trackTitle: this.currentTrack.title,
    });
  }

  updateProgressUI() {
    const dur=Number.isFinite(this.audio.duration)?this.audio.duration:0;
    const cur=this.pendingSeekTime||this.audio.currentTime||0;
    const label=this.formatTime(cur)+' / '+(dur?this.formatTime(dur):'–:––');
    if(this.seek.disabled!==!dur)this.seek.disabled=!dur;
    if(dur&&Number(this.seek.max)!==dur)this.seek.max=String(dur);
    this.seek.value=String(cur);
    if(this.timeEl.textContent!==label){
      this.timeEl.textContent=label;
      this.seek.setAttribute('aria-valuetext',label);
    }
    const fraction=dur?Math.min(1,cur/dur):0;
    this.progressFillEl.style.transform='scaleX('+fraction.toFixed(4)+')';
  }

  bindEvents() {
    this.audio.addEventListener("loadedmetadata", () => {
      this.applyPendingSeek();
      this.updateProgressUI();
    });

    this.audio.addEventListener("canplay", () => {
      this.applyPendingSeek();
    });

    this.btnPlay?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.togglePlay();
    });

    this.btnStop?.addEventListener("click", () => {
      this.sound?.playKeyDown("Escape");
      this.stopAndMuteMusic();
    });

    this.btnFlip?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.flipTrack();
    });

    this.btnSideA?.addEventListener("click", () => {
      this.sound?.playKeyDown("1");
      const idx = CASSETTE_TRACKS.findIndex((t) => t.id === "everything-new");
      this.loadTrack(idx >= 0 ? idx : 1, { autoplay: true, startAtSec: 0 });
    });

    this.btnSideB?.addEventListener("click", () => {
      this.sound?.playKeyDown("2");
      const idx = CASSETTE_TRACKS.findIndex((t) => t.id === "neon-overdrive");
      this.loadTrack(idx >= 0 ? idx : 0, { autoplay: true, startAtSec: 48 });
    });

    window.addEventListener("portfolio-lang-change",()=>this.updateDeckLabels());
    this.seek.addEventListener("input",()=>{
      if(!Number.isFinite(this.audio.duration))return;
      this.pendingSeekTime=0;
      this.audio.currentTime=Number(this.seek.value);
      this.updateProgressUI();
    });
    this.audio.addEventListener("playing",()=>this.refreshDeck());
    this.frame.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)this.frame.click()}
    });
    this.frame.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      if (!this.isPlaying) {
        this.togglePlay();
      } else {
        this.flipTrack();
      }
    });

    this.volumeRange?.addEventListener("input", (e) => {
      this.cancelVolumeFade();
      this.fadeMultiplier = 1.0;
      const val = Number(e.target.value);
      this.targetVolume = Math.max(0, Math.min(1, val / 100));
      this.applyEffectiveVolume();
      if (this.volumeValEl) {
        this.volumeValEl.textContent = `${Math.round(val)}%`;
      }
    });

    this.audio.addEventListener("timeupdate", () => {
      this.updateProgressUI();
    });

    this.audio.addEventListener("ended", () => {
      this.loadTrack(this.trackIndex + 1, { autoplay: true });
    });
  }

  // Read a copy of the existing media signal only in browsers supporting
  // captureStream. Never redirect the player's output or request a microphone.
  readLevels() {
    if(!this.analyser && this.sound?.ctx?.state==='running' && !this.meterAttempted){
      this.attachMeter();
    }
    if(!this.analyser || this.sound?.ctx?.state!=='running')return null;
    this.analyser.getByteFrequencyData(this.spectrum);
    return this.spectrum;
  }

  detachMeter(){
    this.meterAttempted=false;
    this.meterSource?.disconnect();
    this.meterStream?.getTracks().forEach(t=>t.stop());
    this.meterStream=this.meterSource=this.analyser=null;
  }

  attachMeter(){
    const audioContext=this.sound?.ctx;
    if(this.meterAttempted||audioContext?.state!=='running'||this.audio.readyState<2)return;
    this.meterAttempted=true;
    if(!this.audio.captureStream)return;
    try{
      const stream=this.meterStream=this.audio.captureStream();
      if(!stream.getAudioTracks().length)throw new Error('Sin canal de audio');
      this.meterSource=audioContext.createMediaStreamSource(stream);
      const meter=this.analyser=audioContext.createAnalyser();
      meter.fftSize=512;meter.smoothingTimeConstant=.66;
      this.meterSource.connect(meter);
      this.spectrum=new Uint8Array(meter.frequencyBinCount);
    }catch{
      this.detachMeter();
      this.meterAttempted=true; // Ritmo decorativo hasta la próxima reproducción.
    }
  }

  refreshDeck(){
    if(!this.isStageVisible||document.hidden||this.reduceMotion.matches||!this.isPlaying){
      cancelAnimationFrame(this.rafId);
      this.rafId=0;
      this.detachMeter();
    }
    this.drawBoombox(performance.now());
    this.startLoop();
  }

  startLoop() {
    if(this.rafId||!this.isStageVisible||!this.isPlaying||!this.renderDeck||document.hidden||this.reduceMotion.matches)return;
    this.attachMeter();
    let last=performance.now(),next=last;
    const tick=now=>{
      if(document.hidden||!this.isPlaying||!this.isStageVisible||this.reduceMotion.matches){
        this.rafId=0;return;
      }
      if(now>=next){
        const dt=Math.min(80,Math.max(0,now-last));last=now;
        next=Math.max(next+1000/30,now+6);
        const speed=this.currentTrack.theme==='synthwave' ? .0062 : .0044;
        this.reelAngle=(this.reelAngle+dt*speed)%(Math.PI*200);
        this.drawBoombox(now);
      }
      this.rafId=requestAnimationFrame(tick);
    };
    this.rafId=requestAnimationFrame(tick);
  }

  drawBoombox(now) {
    if(this.isStageVisible&&!document.hidden)this.renderDeck?.(now);
  }
}
