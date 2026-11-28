/**
 * STAGE 09: GRABADORA DE CASETE RETRO 100% PIXEL-ART ANIMADA (BOOMBOX DECK STAGE)
 * - Reproduce automáticamente "NEON OVERDRIVE" desde el segundo 48 (0:48) con
 *   FADE-IN PROGRESIVO DE VOLUMEN (0% -> 72% en 3.6 segundos con curva suave) para que
 *   la música aparezca gradualmente y jamás golpee de golpe al entrar.
 * - Usa la ilustración oficial Pixel-Art 16-bit (`public/assets/boombox/pixel-boombox-hero.png`)
 *   y anima en vivo sobre ella:
 *     • Rebote de bajos (bass pump) + aura neón sincronizada en ambos parlantes woofer.
 *     • Ecualizador LED 16-bit en vivo dentro del visor LCD superior.
 *     • Carretes del casete girando en tiempo real + etiqueta dinámica Lado A / Lado B.
 *     • Notas musicales pixeladas flotando suavemente al sonar.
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
  constructor({ soundEngine } = {}) {
    this.sound = soundEngine;
    this.trackIndex = 0; // Track 0 = NEON OVERDRIVE (default on entry!)
    this.isPlaying = false;
    this.userStopped = false;
    this.pendingSeekTime = 48;
    this.targetVolume = 0.72;
    this.fadeMultiplier = 1.0;
    this.duckMultiplier = 1.0;
    this.duckTarget = 1.0;
    this.duckRafId = 0;
    this.fadeRafId = 0;
    this.reelAngle = 0;
    this.rafId = 0;
    this.lastTick = performance.now();
    this.vuPhase = 0;
    this.floatingNotes = [];
    this.lastNoteAt = 0;

    // Cargar imagen pixel-art oficial de la grabadora
    this.boomboxImg = new Image();
    this.boomboxImgLoaded = false;
    this.boomboxImg.onload = () => {
      this.boomboxImgLoaded = true;
      this.drawBoombox(performance.now());
    };
    this.boomboxImg.src = BOOMBOX_IMG_URL;

    const legacyDock = document.getElementById("pixel-cassette-dock");
    if (legacyDock) legacyDock.remove();

    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.volume = 0; // Comienza en silencio para hacer fade-in suave
    this.audio.crossOrigin = "anonymous";

    this.bindStageElements();
    this.bindEvents();

    // Cargar NEON OVERDRIVE en el segundo 48 y arrancar con aparición gradual de volumen
    this.loadTrack(0, { autoplay: true, startAtSec: 48 });
    this.setupAutoStartOnEntry();
    this.drawBoombox(performance.now());
  }

  get currentTrack() {
    return CASSETTE_TRACKS[this.trackIndex] || CASSETTE_TRACKS[0];
  }

  bindStageElements() {
    this.stageEl = document.getElementById("stage-boombox-deck");
    this.canvas = document.getElementById("boombox-deck-canvas");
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
    const unlockEvents = [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "click",
      "mousemove",
    ];
    const onFirstInteraction = () => {
      if (this.userStopped) {
        cleanup();
        return;
      }
      if (!this.isPlaying) {
        this.applyPendingSeek();
        this.audio.volume = 0;
        this.audio
          .play()
          .then(() => {
            this.isPlaying = true;
            this.applyPendingSeek();
            this.startVolumeFadeIn(this.currentTrack.fadeInMs || 3800);
            this.syncPlayUI();
            this.startLoop();
            cleanup();
          })
          .catch(() => {
            // Reintentará en el próximo gesto real (pointerdown / click / keydown)
          });
      } else {
        cleanup();
      }
    };
    const cleanup = () => {
      unlockEvents.forEach((ev) =>
        window.removeEventListener(ev, onFirstInteraction)
      );
    };
    unlockEvents.forEach((ev) =>
      window.addEventListener(ev, onFirstInteraction, { passive: true })
    );
  }

  loadTrack(index, { autoplay = false, startAtSec = null } = {}) {
    this.cancelVolumeFade();
    this.trackIndex =
      ((index % CASSETTE_TRACKS.length) + CASSETTE_TRACKS.length) %
      CASSETTE_TRACKS.length;
    const track = this.currentTrack;

    this.pendingSeekTime =
      startAtSec !== null ? startAtSec : track.startTime || 0;

    this.audio.src = track.src;
    this.audio.volume = 0;
    this.audio.load();

    this.stageEl?.setAttribute("data-boombox-theme", track.theme);
    if (this.sidePillEl) {
      this.sidePillEl.textContent = track.side;
      this.sidePillEl.style.background = track.accentPrimary;
    }
    if (this.titleEl) this.titleEl.textContent = track.title;
    if (this.subtitleEl) this.subtitleEl.textContent = track.subtitle;
    if (this.descEl) this.descEl.textContent = track.description;

    this.btnSideA?.classList.toggle("is-active", track.id === "everything-new");
    this.btnSideB?.classList.toggle("is-active", track.id === "neon-overdrive");

    this.drawBoombox(performance.now());
    this.updateProgressUI();

    if (autoplay) {
      this.userStopped = false;
      this.play();
    } else {
      this.syncPlayUI();
    }
  }

  async play() {
    this.userStopped = false;
    this.applyPendingSeek();
    this.audio.volume = 0;
    try {
      await this.audio.play();
      this.applyPendingSeek();
      this.isPlaying = true;
      this.startVolumeFadeIn(this.currentTrack.fadeInMs || 3800);
      this.syncPlayUI();
      this.startLoop();
    } catch {
      this.isPlaying = false;
      this.syncPlayUI();
    }
  }

  pause() {
    this.userStopped = true;
    this.cancelVolumeFade();
    this.audio.pause();
    this.isPlaying = false;
    this.syncPlayUI();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.drawBoombox(performance.now());
  }

  stopAndMuteMusic() {
    this.userStopped = true;
    this.cancelVolumeFade();
    this.audio.pause();
    this.audio.currentTime = this.currentTrack.startTime || 0;
    this.isPlaying = false;
    this.syncPlayUI();
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.updateProgressUI();
    this.drawBoombox(performance.now());
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  flipTrack() {
    this.loadTrack(this.trackIndex + 1, { autoplay: true });
  }

  syncPlayUI() {
    this.stageEl?.classList.toggle("is-boombox-playing", this.isPlaying);
    if (this.statusBadgeEl) {
      this.statusBadgeEl.textContent = this.isPlaying
        ? `● SONANDO EN EL SITIO · ${this.currentTrack.side}`
        : "⏹ MÚSICA QUITAR / EN PAUSA";
      this.statusBadgeEl.classList.toggle("is-live", this.isPlaying);
    }
    if (this.btnPlay) {
      this.btnPlay.innerHTML = this.isPlaying
        ? "<span>⏸ PAUSAR CASETE</span>"
        : "<span>▶ REPRODUCIR CASETE</span>";
    }
  }

  updateProgressUI() {
    const cur =
      this.audio.currentTime ||
      this.pendingSeekTime ||
      this.currentTrack.startTime ||
      0;
    const dur = this.audio.duration || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 25;
    if (this.progressFillEl) {
      this.progressFillEl.style.width = `${pct.toFixed(1)}%`;
    }
    if (this.timeEl) {
      this.timeEl.textContent = `${this.formatTime(cur)} / ${
        dur > 0 ? this.formatTime(dur) : "3:12"
      }`;
    }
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

    this.canvas?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      if (!this.isPlaying) {
        this.play();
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

  startLoop() {
    if (this.rafId) return;
    if (typeof this.isStageVisible === "undefined") {
      if (this.stageEl && "IntersectionObserver" in window) {
        this.isStageVisible = false;
        new IntersectionObserver(
          ([entry]) => {
            this.isStageVisible = entry.isIntersecting;
            if (this.isStageVisible) {
              this.drawBoombox(performance.now());
            }
          },
          { threshold: 0.03 }
        ).observe(this.stageEl);
      } else {
        this.isStageVisible = true;
      }
    }
    this.lastTick = performance.now();
    const tick = (now) => {
      if (!this.isPlaying) {
        this.rafId = 0;
        return;
      }
      if (!this.isStageVisible || document.visibilityState !== "visible") {
        this.lastTick = now;
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(50, now - this.lastTick);
      this.lastTick = now;
      const speed = this.currentTrack.theme === "synthwave" ? 0.0062 : 0.0044;
      this.reelAngle += dt * speed;
      this.vuPhase += dt * 0.013;

      // Generar notas pixeladas flotantes desde los parlantes
      if (now - this.lastNoteAt > 680) {
        this.lastNoteAt = now;
        const fromLeft = Math.random() < 0.5;
        this.floatingNotes.push({
          x: fromLeft ? 148 + (Math.random() * 44 - 22) : 572 + (Math.random() * 44 - 22),
          y: 128 + (Math.random() * 24 - 12),
          vy: -0.55 - Math.random() * 0.45,
          vx: (Math.random() - 0.5) * 0.45,
          glyph: Math.random() < 0.5 ? "♪" : "♫",
          color: Math.random() < 0.5 ? this.currentTrack.accentPrimary : this.currentTrack.accentSecondary,
          life: 0,
          maxLife: 78,
        });
      }

      this.drawBoombox(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * Renderiza la ilustración oficial Pixel-Art 16-bit (`pixel-boombox-hero.png`) con:
   *  - Rebote dinámico de bajos (bass pump) en ambos woofers,
   *  - Ecualizador LED 16-bit animado en vivo dentro de la pantalla LCD,
   *  - Carretes giratorios del casete en la bahía central + color de cinta Lado A/B,
   *  - Notas musicales flotantes al ritmo de la pista.
   */
  drawBoombox(now) {
    const ctx = this.ctx;
    if (!ctx || !this.canvas) return;
    ctx.imageSmoothingEnabled = false;

    const W = this.canvas.width;
    const H = this.canvas.height;
    const isSynth = this.currentTrack.theme === "synthwave";
    const accent = this.currentTrack.accentPrimary;
    const accent2 = this.currentTrack.accentSecondary;

    ctx.clearRect(0, 0, W, H);

    // Pulso rítmico de bajos sincronizado con la música (suave y musical)
    const bassBeat = this.isPlaying
      ? Math.pow(Math.max(0, Math.sin(now * 0.014)), 3) * (0.45 + this.audio.volume * 0.75)
      : 0;
    const chassisBob = this.isPlaying ? Math.round(bassBeat * 2.5) : 0;

    // Halo neón respirando detrás de la grabadora
    const glowGrad = ctx.createRadialGradient(W * 0.5, H * 0.56, 40, W * 0.5, H * 0.56, W * 0.48);
    glowGrad.addColorStop(
      0,
      isSynth
        ? `rgba(255, 42, 109, ${(0.20 + bassBeat * 0.22).toFixed(3)})`
        : `rgba(56, 189, 248, ${(0.18 + bassBeat * 0.20).toFixed(3)})`
    );
    glowGrad.addColorStop(
      0.55,
      isSynth
        ? `rgba(34, 211, 238, ${(0.09 + bassBeat * 0.10).toFixed(3)})`
        : `rgba(250, 204, 21, ${(0.08 + bassBeat * 0.09).toFixed(3)})`
    );
    glowGrad.addColorStop(1, "rgba(7, 5, 18, 0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, 0, W, H);

    if (!this.boomboxImgLoaded) {
      return;
    }

    // Encuadre centrado preservando proporción nativa (1134 x 652)
    const imgRatio = this.boomboxImg.width / this.boomboxImg.height;
    const maxH = H - 22;
    const maxW = W - 40;
    let drawW = maxW;
    let drawH = drawW / imgRatio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * imgRatio;
    }
    const ox = Math.round((W - drawW) * 0.5);
    const oy = Math.round((H - drawH) * 0.5) - chassisBob;

    // 1. Dibujar el cuerpo oficial Pixel-Art 16-bit de la grabadora
    ctx.save();
    ctx.shadowColor = isSynth ? "rgba(255, 42, 109, 0.35)" : "rgba(56, 189, 248, 0.32)";
    ctx.shadowBlur = 18;
    ctx.drawImage(this.boomboxImg, ox, oy, drawW, drawH);
    ctx.restore();

    // 2. ANIMACIÓN EN VIVO: Pantalla LCD Superior con Ecualizador LED 16-bit
    const lcdX = Math.round(ox + drawW * 0.334);
    const lcdY = Math.round(oy + drawH * 0.292);
    const lcdW = Math.round(drawW * 0.332);
    const lcdH = Math.round(drawH * 0.114);

    // Fondo vidrio oscuro LCD para tapar las barras estáticas y renderizar el EQ vivo
    ctx.fillStyle = "#11162d";
    ctx.fillRect(lcdX, lcdY, lcdW, lcdH);
    ctx.fillStyle = "rgba(125, 211, 252, 0.09)";
    ctx.fillRect(lcdX + 2, lcdY + 2, lcdW - 4, Math.round(lcdH * 0.38));

    const barCount = 12;
    const gap = 3;
    const barW = Math.max(4, Math.floor((lcdW - 14 - gap * (barCount - 1)) / barCount));
    const startX = lcdX + Math.floor((lcdW - (barCount * barW + (barCount - 1) * gap)) * 0.5);
    const maxBlocks = 6;
    const blockH = Math.max(3, Math.floor((lcdH - 8) / maxBlocks) - 1);

    for (let i = 0; i < barCount; i++) {
      const wave = this.isPlaying
        ? 0.22 +
          0.78 *
            Math.abs(
              Math.sin(this.vuPhase * 1.45 + i * 0.52) *
                Math.cos(this.vuPhase * 0.78 - i * 0.33)
            ) *
            (0.45 + this.audio.volume * 0.75)
        : 0.16;
      const lit = Math.max(1, Math.min(maxBlocks, Math.round(wave * maxBlocks)));
      const bx = startX + i * (barW + gap);
      for (let b = 0; b < lit; b++) {
        const by = lcdY + lcdH - 4 - (b + 1) * (blockH + 1);
        let col = "#4ade80";
        if (isSynth) {
          col = i >= 8 ? "#f43f5e" : i >= 4 ? "#facc15" : "#22d3ee";
        } else {
          col = i >= 8 ? "#d946ef" : i >= 5 ? "#facc15" : "#4ade80";
        }
        ctx.fillStyle = col;
        ctx.fillRect(bx, by, barW, blockH);
      }
    }

    // 3. ANIMACIÓN EN VIVO: Parlantes Woofers Izquierdo y Derecho con Bass-Pump real
    const speakers = [
      { u: 0.172, v: 0.676 },
      { u: 0.828, v: 0.676 },
    ];
    const spkR = drawW * 0.122;
    speakers.forEach((sp) => {
      const sx = ox + drawW * sp.u;
      const sy = oy + drawH * sp.v;
      const pumpScale = 1 + bassBeat * 0.085;

      // Recorte circular del cono del parlante original escalado con el golpe del bajo
      if (bassBeat > 0.04) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, spkR * 0.92, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(sx, sy);
        ctx.scale(pumpScale, pumpScale);
        ctx.drawImage(this.boomboxImg, ox - sx, oy - sy, drawW, drawH);
        ctx.restore();

        // Pulso del anillo neón exterior del woofer
        ctx.save();
        ctx.strokeStyle = isSynth ? "#ff2a6d" : "#38bdf8";
        ctx.globalAlpha = 0.32 + bassBeat * 0.55;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, sy, spkR * (0.98 + bassBeat * 0.06), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 4. ANIMACIÓN EN VIVO: Tinte temático del Casete (Synthwave vs Dawn) + Carretes Girando
    const tapeX = Math.round(ox + drawW * 0.386);
    const tapeY = Math.round(oy + drawH * 0.526);
    const tapeW = Math.round(drawW * 0.228);
    const tapeH = Math.round(drawH * 0.168);

    if (isSynth) {
      // Tinte neón magenta/púrpura sutil sobre la etiqueta cuando suena NEON OVERDRIVE (Lado B)
      ctx.save();
      ctx.globalCompositeOperation = "color";
      ctx.fillStyle = "rgba(236, 72, 153, 0.72)";
      ctx.fillRect(tapeX, tapeY, tapeW, tapeH);
      ctx.restore();
    }

    // Carretes giratorios en pixel-art exactos sobre los dos ejes del casete
    const reels = [
      { u: 0.445, v: 0.638, phase: 0 },
      { u: 0.555, v: 0.638, phase: 1.1 },
    ];
    reels.forEach((rl) => {
      const rx = Math.round(ox + drawW * rl.u);
      const ry = Math.round(oy + drawH * rl.v);
      const rRad = Math.max(7, Math.round(drawW * 0.0145));

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(this.reelAngle + rl.phase);
      // 4 dientes pixelados girando dentro del carrete
      ctx.fillStyle = isSynth ? "#22d3ee" : "#ffffff";
      for (let t = 0; t < 4; t++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillRect(-1.5, -rRad + 1, 3, 4);
      }
      ctx.restore();
    });

    // 5. Notas Musicales Pixeladas Flotantes (♪ ♫) al sonar la música
    for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
      const n = this.floatingNotes[i];
      n.life++;
      if (n.life >= n.maxLife) {
        this.floatingNotes.splice(i, 1);
        continue;
      }
      n.x += n.vx + Math.sin(n.life * 0.14) * 0.4;
      n.y += n.vy;
      const alpha = Math.min(1, n.life / 12) * (1 - n.life / n.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 18px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.strokeStyle = "#070512";
      ctx.lineWidth = 4;
      ctx.strokeText(n.glyph, n.x, n.y);
      ctx.fillStyle = n.color;
      ctx.fillText(n.glyph, n.x, n.y);
      ctx.restore();
    }
  }
}
