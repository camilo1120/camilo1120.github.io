/**
 * STAGE 09: RETRO PHOSPHOR-GREEN CRT TV — SHOWCASE DE VIDEOS, REELS Y RENDERS 3D
 * Reproduce las piezas audiovisuales reales de Camilo Álvarez dentro de un monitor CRT
 * curvo interactivo inspirado en la referencia "CRT EFFECT · PHOSPHOR GREEN":
 *  - CH 01: IKAR Constructora — Reel Obra Timelapse VFX (Vertical 9:16)
 *  - CH 02: IKAR Constructora — Recorrido Arquitectónico 3D Interior
 *  - CH 03: Night Moon Anime — Animación 2.5D After Effects (Trabajo Final)
 *  - CH 04: Entre Mitos — Animación de Portada & Identidad Podcast
 * Incluye filtro conmutable PHOSPHOR GREEN CRT vs FULL COLOR CINEMA, estática de
 * cambio de canal en Canvas, telemetría OSD en vivo y controles físicos del televisor.
 */

export const CRT_TV_CHANNELS = [
  {
    id: "ikar-reel",
    ch: "CH 01",
    shortName: "IKAR · REEL OBRA",
    title: "IKAR CONSTRUCTORA — REEL TIMELAPSE OBRA",
    category: "REEL VFX · PREMIERE & AFTER EFFECTS",
    durationLabel: "00:29",
    resolution: "VERTICAL 9:16 · 30 FPS",
    src: "/assets/ikar-motion.mp4",
    poster: "/assets/ikar-motion-poster.jpg",
    isVertical: true,
    description:
      "Pieza audiovisual comercial para redes mostrando la transformación del lote vacío en edificio de 5 pisos con composición VFX, ritmo dinámico y branding IKAR Constructora S.A.S.",
    perSummary:
      "<strong>Problema:</strong> Destacar avance de obra en pauta inmobiliaria saturada · <strong>Ejecución:</strong> Tracking VFX Timelapse en Premiere/After Effects · <strong>Resultado (KPI):</strong> <strong>+42% retención visual en Reels</strong> y mayor tráfico a sala de ventas.",
    tags: ["REEL COMERCIAL", "PREMIERE PRO 100%", "VFX TIMELAPSE"],
  },
  {
    id: "ikar-render",
    ch: "CH 02",
    shortName: "RENDER 3D INTERIOR",
    title: "IKAR CONSTRUCTORA — RECORRIDO 3D INTERIOR",
    category: "ARQUITECTURA 3D · D5 RENDER & BLENDER",
    durationLabel: "00:40",
    resolution: "HD 16:9 · RAYTRACING",
    src: "/assets/videos/ikar-interior-render.mp4",
    poster: "/assets/videos/ikar-interior-poster.jpg",
    isVertical: false,
    description:
      "Recorrido arquitectónico fotorrealista de apartamento modelo: iluminación interior, texturas de mármol y carpintería en madera renderizadas en tiempo real con D5 Render y Blender 3D.",
    perSummary:
      "<strong>Problema:</strong> Vender apartamentos sobre planos antes de terminar obra · <strong>Ejecución:</strong> Visualización fotorrealista en D5 Render 100% + Blender 3D · <strong>Resultado (KPI):</strong> <strong>-55% tiempo de decisión de compra</strong> en preventa.",
    tags: ["D5 RENDER 100%", "BLENDER 3D 95%", "RECORRIDO ARQ."],
  },
  {
    id: "moon-anime",
    ch: "CH 03",
    shortName: "MOTION LUNA ANIME",
    title: "NIGHT MOON — ANIMACIÓN 2.5D AFTER EFFECTS",
    category: "MOTION GRAPHICS · TRABAJO FINAL",
    durationLabel: "00:08",
    resolution: "FULL HD 1080P · 30 FPS",
    src: "/assets/videos/moon-anime-motion.mp4",
    poster: "/assets/videos/moon-anime-poster.jpg",
    isVertical: false,
    description:
      "Composición animada 2.5D con separación de capas, viento orgánico en la vegetación, partículas estelares y brillo atmosférico de luna llena realizada en Adobe After Effects.",
    perSummary:
      "<strong>Problema:</strong> Dar vida cinematográfica a una ilustración estática · <strong>Ejecución:</strong> Rig 2.5D parallax, partículas y optical glow en After Effects 100% · <strong>Resultado (KPI):</strong> Pieza seleccionada como <strong>Showreel Destacado de Motion Design</strong>.",
    tags: ["AFTER EFFECTS 100%", "PARALLAX 2.5D", "COLOR & GLOW"],
  },
  {
    id: "entre-mitos",
    ch: "CH 04",
    shortName: "ENTRE MITOS INTRO",
    title: "ENTRE MITOS — ANIMACIÓN DE PORTADA",
    category: "IDENTIDAD AUDIOVISUAL · PODCAST",
    durationLabel: "00:10",
    resolution: "HD 720P · 24 FPS",
    src: "/assets/entre-mitos.mp4",
    poster: "/assets/entre-mitos-poster.jpg",
    isVertical: false,
    description:
      "Intro animada y sistema gráfico de portada para el podcast «Entre Mitos — ¡Ni ellos se salvan!», combinando ilustración editorial en alto contraste, tipografía cinética y diseño sonoro.",
    perSummary:
      "<strong>Problema:</strong> Crear una identidad memorable para lanzamiento de podcast · <strong>Ejecución:</strong> Dirección de arte editorial + animación cinética y diseño sonoro · <strong>Resultado (KPI):</strong> <strong>100% recordación de marca</strong> en apertura de episodios.",
    tags: ["MOTION BRANDING", "DISEÑO EDITORIAL", "PODCAST INTRO"],
  },
];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export class CrtTvStageController {
  constructor({ stageEl, soundEngine } = {}) {
    this.stageEl = stageEl;
    this.sound = soundEngine;
    this.channelIndex = 0;
    this.phosphorMode = false; // Toggleable Phosphor Green CRT vs Full Color Cinema inside CRT glass
    this.hdCleanMode = false;  // Toggleable Clean Master HD mode without CRT scanlines/phosphor
    this.showreelMode = false; // 1-click Continuous Showreel playback across CH 01 -> CH 04 in Master HD
    this.isMuted = true;
    this.isVisible = false;
    this.staticTimer = 0;
    this.staticRaf = 0;

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    this.screenWrap = this.stageEl.querySelector("#crt-tv-screen-wrap");
    this.videoEl = this.stageEl.querySelector("#crt-tv-video");
    this.staticCanvas = this.stageEl.querySelector("#crt-tv-static-canvas");
    this.staticCtx = this.staticCanvas?.getContext("2d");

    this.osdChEl = this.stageEl.querySelector("#crt-osd-ch");
    this.osdModeEl = this.stageEl.querySelector("#crt-osd-mode");
    this.osdTimeEl = this.stageEl.querySelector("#crt-osd-time");
    this.osdResEl = this.stageEl.querySelector("#crt-osd-res");
    this.ledChEl = this.stageEl.querySelector("#tv90s-led-ch");
    this.dialBtn = this.stageEl.querySelector("#btn-crt-dial");

    this.infoCatEl = this.stageEl.querySelector("#crt-info-cat");
    this.infoTitleEl = this.stageEl.querySelector("#crt-info-title");
    this.infoDescEl = this.stageEl.querySelector("#crt-info-desc");
    this.infoTagsEl = this.stageEl.querySelector("#crt-info-tags");
    this.perTextEl = this.stageEl.querySelector("#crt-per-text");

    this.progressTrack = this.stageEl.querySelector("#crt-progress-track");
    this.progressFill = this.stageEl.querySelector("#crt-progress-fill");

    this.playBtn = this.stageEl.querySelector("#btn-crt-play");
    this.muteBtn = this.stageEl.querySelector("#btn-crt-mute");
    this.phosphorBtn = this.stageEl.querySelector("#btn-crt-phosphor");
    this.hdMasterBtn = this.stageEl.querySelector("#btn-crt-hd-master");
    this.showreelBtn = this.stageEl.querySelector("#btn-crt-showreel");
    this.prevBtn = this.stageEl.querySelector("#btn-crt-prev");
    this.nextBtn = this.stageEl.querySelector("#btn-crt-next");
    this.channelBtns = Array.from(this.stageEl.querySelectorAll("[data-crt-channel]"));

    this.bindEvents();
    this.loadChannel(0, { withStatic: false, autoplay: false });
    this.observeVisibility();
  }

  bindEvents() {
    this.channelBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-crt-channel") || 0);
        this.sound?.playKeyDown("Enter");
        this.loadChannel(idx, { withStatic: true, autoplay: true });
      });
    });

    this.prevBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("ArrowUp");
      this.loadChannel(this.channelIndex - 1, { withStatic: true, autoplay: true });
    });

    this.nextBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("ArrowDown");
      this.loadChannel(this.channelIndex + 1, { withStatic: true, autoplay: true });
    });

    this.dialBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("ArrowDown");
      this.loadChannel(this.channelIndex + 1, { withStatic: true, autoplay: true });
    });

    this.playBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.togglePlay();
    });

    this.videoEl?.addEventListener("click", () => {
      this.togglePlay();
    });

    this.muteBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("M");
      this.isMuted = !this.isMuted;
      if (this.videoEl) this.videoEl.muted = this.isMuted;
      this.syncControlsUI();
    });

    this.phosphorBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.phosphorMode = !this.phosphorMode;
      if (this.phosphorMode) this.hdCleanMode = false;
      this.triggerStaticBurst(180);
      this.syncPhosphorUI();
    });

    this.hdMasterBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.hdCleanMode = !this.hdCleanMode;
      if (this.hdCleanMode) this.phosphorMode = false;
      this.syncPhosphorUI();
    });

    this.showreelBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.toggleShowreelMode();
    });

    this.videoEl?.addEventListener("ended", () => {
      if (this.showreelMode) {
        this.loadChannel(this.channelIndex + 1, { withStatic: true, autoplay: true });
      }
    });

    this.progressTrack?.addEventListener("click", (e) => {
      if (!this.videoEl || !this.videoEl.duration) return;
      const rect = this.progressTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      this.videoEl.currentTime = ratio * this.videoEl.duration;
    });

    this.videoEl?.addEventListener("timeupdate", () => {
      if (!this.videoEl) return;
      const cur = this.videoEl.currentTime || 0;
      const dur = this.videoEl.duration || 0;
      if (this.progressFill && dur > 0) {
        this.progressFill.style.width = `${((cur / dur) * 100).toFixed(2)}%`;
      }
      if (this.osdTimeEl) {
        this.osdTimeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
    });

    this.videoEl?.addEventListener("play", () => this.syncControlsUI());
    this.videoEl?.addEventListener("pause", () => this.syncControlsUI());
  }

  observeVisibility() {
    if (!("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = entry.isIntersecting;
        if (!this.videoEl) return;
        if (this.isVisible) {
          this.videoEl.muted = this.isMuted;
          this.videoEl.play().catch(() => {});
        } else {
          this.videoEl.pause();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(this.stageEl);
  }

  loadChannel(index, { withStatic = true, autoplay = true } = {}) {
    const total = CRT_TV_CHANNELS.length;
    this.channelIndex = ((index % total) + total) % total;
    const ch = CRT_TV_CHANNELS[this.channelIndex];

    if (withStatic) {
      this.triggerStaticBurst(280);
    }

    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.src = ch.src;
      this.videoEl.poster = ch.poster;
      this.videoEl.muted = this.isMuted;
      this.videoEl.loop = !this.showreelMode;
      this.videoEl.playsInline = true;
      this.videoEl.classList.toggle("is-vertical-reel", Boolean(ch.isVertical));
      this.videoEl.load();
      if (autoplay) {
        this.videoEl.play().catch(() => {});
      }
    }

    if (this.osdChEl) this.osdChEl.textContent = `${ch.ch} · ${ch.shortName}`;
    if (this.osdResEl) this.osdResEl.textContent = ch.resolution;
    if (this.osdTimeEl) this.osdTimeEl.textContent = `00:00 / ${ch.durationLabel}`;
    if (this.ledChEl) this.ledChEl.textContent = String(this.channelIndex + 1).padStart(2, "0");
    if (this.dialBtn) {
      this.dialBtn.style.setProperty("--dial-deg", `${this.channelIndex * 42 - 36}deg`);
    }
    if (this.progressFill) this.progressFill.style.width = "0%";

    if (this.infoCatEl) this.infoCatEl.textContent = ch.category;
    if (this.infoTitleEl) this.infoTitleEl.textContent = ch.title;
    if (this.infoDescEl) this.infoDescEl.textContent = ch.description;
    if (this.perTextEl && ch.perSummary) this.perTextEl.innerHTML = ch.perSummary;
    if (this.infoTagsEl) {
      this.infoTagsEl.innerHTML = "";
      ch.tags.forEach((t) => {
        const s = document.createElement("span");
        s.className = "crt-spec-chip";
        s.textContent = `✦ ${t}`;
        this.infoTagsEl.append(s);
      });
    }

    this.channelBtns.forEach((btn) => {
      const active = Number(btn.getAttribute("data-crt-channel")) === this.channelIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    this.syncPhosphorUI();
    this.syncControlsUI();
  }

  toggleShowreelMode() {
    this.showreelMode = !this.showreelMode;
    if (this.showreelMode) {
      this.hdCleanMode = true;
      this.phosphorMode = false;
      this.loadChannel(0, { withStatic: true, autoplay: true });
    } else if (this.videoEl) {
      this.videoEl.loop = true;
    }
    this.syncControlsUI();
  }

  togglePlay() {
    if (!this.videoEl) return;
    if (this.videoEl.paused) {
      this.videoEl.play().catch(() => {});
    } else {
      this.videoEl.pause();
    }
    this.syncControlsUI();
  }

  syncPhosphorUI() {
    this.screenWrap?.classList.toggle("is-phosphor-green", this.phosphorMode);
    this.screenWrap?.classList.toggle("is-hd-master-clean", this.hdCleanMode);
    if (this.phosphorBtn) {
      this.phosphorBtn.classList.toggle("is-active", this.phosphorMode);
      this.phosphorBtn.textContent = this.phosphorMode
        ? "FX: GREEN ●"
        : "FX: COLOR ○";
    }
    if (this.hdMasterBtn) {
      this.hdMasterBtn.classList.toggle("is-active", this.hdCleanMode);
      this.hdMasterBtn.textContent = this.hdCleanMode
        ? "✨ MASTER HD: ON"
        : "🔍 MASTER HD";
    }
    if (this.osdModeEl) {
      this.osdModeEl.textContent = this.hdCleanMode
        ? "SIGNAL: MASTER HD LIMPIO"
        : this.phosphorMode
          ? "SIGNAL: PHOSPHOR GREEN"
          : "SIGNAL: RGB COLOR CRT";
    }
  }

  syncControlsUI() {
    const paused = this.videoEl ? this.videoEl.paused : true;
    if (this.playBtn) {
      this.playBtn.textContent = paused ? "▶" : "❚❚";
      this.playBtn.title = paused ? "Reproducir" : "Pausar";
    }
    if (this.muteBtn) {
      this.muteBtn.textContent = this.isMuted ? "🔇 OFF" : "🔊 ON";
      this.muteBtn.classList.toggle("is-active", !this.isMuted);
    }
    if (this.showreelBtn) {
      const isEn = document.documentElement.lang === "en";
      this.showreelBtn.classList.toggle("is-active", this.showreelMode);
      this.showreelBtn.textContent = this.showreelMode
        ? isEn
          ? "■ SHOWREEL: PLAYING (CH 01→04)"
          : "■ SHOWREEL ACTIVO (CH 01→04)"
        : isEn
          ? "▶ SHOWREEL 45S · AUTOPLAY"
          : "▶ SHOWREEL 45S · AUTOPLAY";
    }
  }

  triggerStaticBurst(durationMs = 260) {
    if (!this.staticCanvas || !this.staticCtx) return;
    const endAt = performance.now() + durationMs;
    this.staticCanvas.classList.add("is-visible");

    const drawNoise = (now) => {
      if (now >= endAt) {
        this.staticCanvas.classList.remove("is-visible");
        this.staticCtx.clearRect(0, 0, this.staticCanvas.width, this.staticCanvas.height);
        this.staticRaf = 0;
        return;
      }
      const w = this.staticCanvas.width;
      const h = this.staticCanvas.height;
      const img = this.staticCtx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * 255;
        if (this.phosphorMode) {
          data[i] = v * 0.45;
          data[i + 1] = Math.min(255, v * 1.15);
          data[i + 2] = v * 0.35;
        } else {
          // Luminous vintage aqua-cyan CRT broadcast snow matching living-room TV photo!
          data[i] = v * 0.64;
          data[i + 1] = Math.min(255, v * 1.06);
          data[i + 2] = Math.min(255, v * 1.12);
        }
        data[i + 3] = 215;
      }
      this.staticCtx.putImageData(img, 0, 0);
      this.staticRaf = requestAnimationFrame(drawNoise);
    };

    if (this.staticRaf) cancelAnimationFrame(this.staticRaf);
    this.staticRaf = requestAnimationFrame(drawNoise);
  }
}
