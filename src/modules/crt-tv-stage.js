/**
 * STAGE 05: ARCHIVO AUDIOVISUAL DUAL — TV CRT (16:9 HORIZONTAL) ↔ GAME BOY (9:16 REELS)
 * - Modo TV Horizontal (por defecto):
 *    CH 01 (DEFAULT #1): Night Moon Anime — Animación 2.5D After Effects
 *    CH 02: Mario × Metal Slug — Animación After Effects (animacion camilo.aep)
 *    CH 03: IKAR Constructora — Recorrido Arquitectónico 3D Interior
 *    CH 04: Entre Mitos — Animación de Portada & Identidad Podcast
 * - Modo Game Boy Reels (Vertical 9:16 — transforma el televisor en consola portátil Game Boy):
 *    R01: CRBRO IA — Marketing de principio a fin
 *    R02: CRBRO IA — ¿Qué IA usar en 2026? (Motion Graphics con IA)
 *    R03: CRBRO IA — Hablemos de Skills & Subagentes 3D (Motion Graphics con IA)
 *    R04: CRBRO IA — Web Restaurante con Realidad Aumentada (Motion + WebAR)
 *    R05: IKAR Constructora — Reel Obra Timelapse VFX
 *    R06: SIP 9 Años — Reel Corporativo Inmobiliario
 */

export const CRT_TV_CHANNELS = [
  // ==================== FORMATO HORIZONTAL 16:9 (TV CRT) ====================
  {
    id: "moon-anime",
    format: "tv",
    ch: "CH 01",
    shortName: "NIGHT MOON 2.5D",
    title: "NIGHT MOON — ANIMACIÓN 2.5D AFTER EFFECTS",
    category: "MOTION GRAPHICS · HORIZONTAL 16:9 · AFTER EFFECTS",
    durationLabel: "00:08",
    resolution: "FULL HD 16:9 · 30 FPS",
    src: "/assets/videos/moon-anime-motion.mp4",
    poster: "/assets/videos/moon-anime-poster.jpg",
    isVertical: false,
    description:
      "Composición animada 2.5D con separación de capas, viento orgánico en la vegetación, partículas estelares y brillo atmosférico de luna llena realizada en Adobe After Effects.",
    perSummary:
      "<strong>Problema:</strong> Dar vida cinematográfica a una ilustración estática · <strong>Ejecución:</strong> Rig 2.5D parallax, partículas y optical glow en After Effects 100% · <strong>Resultado (KPI):</strong> Pieza seleccionada como <strong>Video #1 Showreel de Motion Design</strong>.",
    tags: ["AFTER EFFECTS 100%", "PARALLAX 2.5D", "OPTICAL GLOW"],
  },
  {
    id: "mario-ae",
    format: "tv",
    ch: "CH 02",
    shortName: "MARIO × SLUG AE",
    title: "MARIO × METAL SLUG — ANIMACIÓN AFTER EFFECTS",
    category: "ANIMACIÓN 2D / PIXEL MOTION · AFTER EFFECTS",
    durationLabel: "00:30",
    resolution: "HD 16:9 · 30 FPS",
    src: "/assets/videos/mario-ae-animation.mp4",
    poster: "/assets/videos/mario-ae-poster.jpg",
    isVertical: false,
    description:
      "Cortometraje animado cuadro a cuadro y rig de sprites en capas PSD dentro de Adobe After Effects: Super Mario clásico evolucionando a acción arcade tipo Metal Slug con efectos de sonido y música sincronizada.",
    perSummary:
      "<strong>Problema:</strong> Fusionar dos universos arcade en una narrativa explosiva de 30s · <strong>Ejecución:</strong> Composición multicapa PSD, expresiones, glow óptico y diseño sonoro en After Effects · <strong>Resultado (KPI):</strong> <strong>Ritmo arcade y timing cartoon de estudio</strong>.",
    tags: ["AFTER EFFECTS 100%", "SPRITES PSD CAPAS", "SOUND DESIGN"],
  },
  {
    id: "ikar-render",
    format: "tv",
    ch: "CH 03",
    shortName: "IKAR 3D INTERIOR",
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
    id: "entre-mitos",
    format: "tv",
    ch: "CH 04",
    shortName: "ENTRE MITOS INTRO",
    title: "ENTRE MITOS — ANIMACIÓN DE PORTADA",
    category: "IDENTIDAD AUDIOVISUAL · PODCAST",
    durationLabel: "00:10",
    resolution: "HD 16:9 · 24 FPS",
    src: "/assets/entre-mitos.mp4",
    poster: "/assets/entre-mitos-poster.jpg",
    isVertical: false,
    description:
      "Intro animada y sistema gráfico de portada para el podcast «Entre Mitos — ¡Ni ellos se salvan!», combinando ilustración editorial en alto contraste, tipografía cinética y diseño sonoro.",
    perSummary:
      "<strong>Problema:</strong> Crear una identidad memorable para lanzamiento de podcast · <strong>Ejecución:</strong> Dirección de arte editorial + animación cinética y diseño sonoro · <strong>Resultado (KPI):</strong> <strong>100% recordación de marca</strong> en apertura de episodios.",
    tags: ["MOTION BRANDING", "DISEÑO EDITORIAL", "PODCAST INTRO"],
  },

  // ==================== FORMATO REELS 9:16 (GAME BOY HANDHELD) ====================
  {
    id: "crbro-ia-52",
    format: "reel",
    ch: "R 01",
    shortName: "CRBRO · MARKETING",
    title: "CRBRO IA — MARKETING DE PRINCIPIO A FIN",
    category: "REEL COMERCIAL · CRBRO IA",
    durationLabel: "00:52",
    resolution: "VERTICAL 9:16 · GAME BOY",
    src: "/assets/videos/crbro-ia-52-reel.mp4",
    poster: "/assets/videos/crbro-ia-52-poster.jpg",
    isVertical: true,
    description:
      "Una campaña para Brío, desde el calendario de contenidos hasta la reserva de una mesa. Las latas de café pasan del diseño de producto a los videos y las publicaciones en redes.",
    perSummary:
      "<strong>Reto</strong> · Mostrar cómo trabaja CRBRO IA en menos de un minuto. <strong>Ejecución</strong> · Tipografía animada, producto en 3D y una demostración de la agenda digital.",
    tags: ["CRBRO IA", "MOTION GRAPHICS", "3D"],
  },
  {
    id: "crbro-que-ia",
    format: "reel",
    ch: "R 02",
    shortName: "CRBRO · ¿QUÉ IA USAR?",
    title: "CRBRO IA — ¿QUÉ IA USAR EN 2026? (MOTION IA)",
    category: "REEL MOTION GRAPHICS CON IA · CRBRO IA",
    durationLabel: "00:59",
    resolution: "VERTICAL 9:16 · GAME BOY",
    src: "/assets/videos/crbro-que-ia-reel.mp4",
    poster: "/assets/videos/crbro-que-ia-poster.jpg",
    isVertical: true,
    description:
      "Reel de motion graphics programado con IA para mi marca CRBRO IA: ranking visual de modelos de IA, tipografía cinética editorial, cámaras 3D, locución ElevenLabs v4 y cierre con monograma cobalto.",
    perSummary:
      "<strong>Problema:</strong> Explicar el mapa de IAs en menos de 60s con estética de agencia · <strong>Ejecución:</strong> Pipeline Audio-First + HyperFrames + Three.js + Codex · <strong>Resultado (KPI):</strong> <strong>Pieza insignia de autoridad para CRBRO IA</strong>.",
    tags: ["CRBRO IA", "MOTION CON IA", "ELEVENLABS V4"],
  },
  {
    id: "crbro-skills",
    format: "reel",
    ch: "R 03",
    shortName: "CRBRO · SKILLS & AGENTES",
    title: "CRBRO IA — HABLEMOS DE SKILLS Y SUBAGENTES",
    category: "REEL MOTION GRAPHICS CON IA · CRBRO IA",
    durationLabel: "00:53",
    resolution: "VERTICAL 9:16 · GAME BOY",
    src: "/assets/videos/crbro-skills-reel.mp4",
    poster: "/assets/videos/crbro-skills-poster.jpg",
    isVertical: true,
    description:
      "Motion graphics explicativo sobre arquitectura de Skills y Subagentes IA: diagramas 3D animados por código, sincronización milimétrica con voz neuronal y ritmo de retención para Reels y TikTok.",
    perSummary:
      "<strong>Problema:</strong> Hacer visual un concepto técnico de ingeniería de agentes IA · <strong>Ejecución:</strong> Motion graphics programático + 3D + subtítulos cinéticos · <strong>Resultado (KPI):</strong> <strong>Alta retención orgánica y leads a CRBRO Academy</strong>.",
    tags: ["CRBRO IA", "SKILLS & AGENTES", "MOTION PROGRAMADO"],
  },
  {
    id: "crbro-restaurante-ar",
    format: "reel",
    ch: "R 04",
    shortName: "CRBRO · RESTAURANTE AR",
    title: "CRBRO IA — WEB RESTAURANTE + REALIDAD AUMENTADA",
    category: "REEL MOTION + WEBAR 3D · CRBRO IA",
    durationLabel: "00:35",
    resolution: "VERTICAL 9:16 · GAME BOY",
    src: "/assets/videos/crbro-restaurante-ar-reel.mp4",
    poster: "/assets/videos/crbro-restaurante-ar-poster.jpg",
    isVertical: true,
    description:
      "Pieza comercial de CRBRO LAB presentando menús QR interactivos y platos 3D en Realidad Aumentada para restaurantes, producida con Blender, motion graphics asistido por IA y diseño sonoro.",
    perSummary:
      "<strong>Problema:</strong> Demostrar el valor comercial de un menú WebAR en 35s · <strong>Ejecución:</strong> Placas 3D Blender + UI animada + voz ElevenLabs · <strong>Resultado (KPI):</strong> <strong>Demo de venta directa para negocios gastronómicos</strong>.",
    tags: ["CRBRO LAB", "WEBAR 3D", "BLENDER + IA"],
  },
  {
    id: "ikar-reel",
    format: "reel",
    ch: "R 05",
    shortName: "IKAR · REEL OBRA VFX",
    title: "IKAR CONSTRUCTORA — REEL TIMELAPSE OBRA VFX",
    category: "REEL VFX COMERCIAL · PREMIERE & AFTER EFFECTS",
    durationLabel: "00:29",
    resolution: "VERTICAL 9:16 · GAME BOY",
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
    id: "sip-9-anos",
    format: "reel",
    ch: "R 06",
    shortName: "SIP · 9 AÑOS REEL",
    title: "SERVICIOS INMOBILIARIOS PROFESIONALES — 9 AÑOS",
    category: "REEL CORPORATIVO · BRANDING & MOTION",
    durationLabel: "00:59",
    resolution: "VERTICAL 9:16 · GAME BOY",
    src: "/assets/videos/sip-9-anos-reel.mp4",
    poster: "/assets/videos/sip-9-anos-poster.jpg",
    isVertical: true,
    description:
      "Reel conmemorativo de 9 años de trayectoria para Servicios Inmobiliarios Profesionales (SIP): narrativa emotiva, edición rítmica, graficación corporativa y pieza de cierre anual para clientes.",
    perSummary:
      "<strong>Problema:</strong> Celebrar 9 años de marca generando confianza digital y cercanía · <strong>Ejecución:</strong> Dirección creativa, motion graphics corporativo y piezas gráficas 360° · <strong>Resultado (KPI):</strong> <strong>Posicionamiento de autoridad en sector inmobiliario</strong>.",
    tags: ["CLIENTE REAL · SIP", "REEL ANIVERSARIO", "DIRECCIÓN CREATIVA"],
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
    this.channelIndex = 0; // Default CH 01 = NIGHT MOON (Horizontal 16:9 TV!)
    this.activeFormat = "tv"; // "tv" | "reel"
    this.phosphorMode = false;
    this.hdCleanMode = false;
    this.showreelMode = false;
    this.isMuted = true;
    this.isVisible = false;
    this.staticRaf = 0;

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    this.consoleUnit = this.stageEl.querySelector("#crt-monitor-console");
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
    this.gbCartridgeLabel = this.stageEl.querySelector("#gb-cartridge-label");

    this.infoCatEl = this.stageEl.querySelector("#crt-info-cat");
    this.infoTitleEl = this.stageEl.querySelector("#crt-info-title");
    this.infoDescEl = this.stageEl.querySelector("#crt-info-desc");
    this.infoTagsEl = this.stageEl.querySelector("#crt-info-tags");
    this.perTextEl = this.stageEl.querySelector("#crt-per-text");
    this.perBadgeEl = this.stageEl.querySelector("#crt-per-badge");

    this.progressTrack = this.stageEl.querySelector("#crt-progress-track");
    this.progressFill = this.stageEl.querySelector("#crt-progress-fill");
    this.gbProgressFill = this.stageEl.querySelector("#gb-progress-fill");

    this.playBtn = this.stageEl.querySelector("#btn-crt-play");
    this.muteBtn = this.stageEl.querySelector("#btn-crt-mute");
    this.phosphorBtn = this.stageEl.querySelector("#btn-crt-phosphor");
    this.hdMasterBtn = this.stageEl.querySelector("#btn-crt-hd-master");
    this.showreelBtn = this.stageEl.querySelector("#btn-crt-showreel");
    this.prevBtn = this.stageEl.querySelector("#btn-crt-prev");
    this.nextBtn = this.stageEl.querySelector("#btn-crt-next");

    this.modeTvBtn = this.stageEl.querySelector("#btn-crt-mode-tv");
    this.modeReelsBtn = this.stageEl.querySelector("#btn-crt-mode-reels");

    // Game Boy physical controls
    this.gbPrevBtn = this.stageEl.querySelector("#gb-dpad-prev");
    this.gbNextBtn = this.stageEl.querySelector("#gb-dpad-next");
    this.gbUpBtn = this.stageEl.querySelector("#gb-dpad-up");
    this.gbDownBtn = this.stageEl.querySelector("#gb-dpad-down");
    this.gbBtnA = this.stageEl.querySelector("#gb-btn-a");
    this.gbBtnB = this.stageEl.querySelector("#gb-btn-b");
    this.gbBtnSelect = this.stageEl.querySelector("#gb-btn-select");
    this.gbBtnStart = this.stageEl.querySelector("#gb-btn-start");

    this.channelBtns = Array.from(this.stageEl.querySelectorAll("[data-crt-channel]"));

    this.bindEvents();
    this.loadChannel(0, { withStatic: false, autoplay: false });
    this.observeVisibility();
  }

  getIndicesForFormat(fmt) {
    return CRT_TV_CHANNELS.map((c, idx) => ({ c, idx }))
      .filter((x) => x.c.format === fmt)
      .map((x) => x.idx);
  }

  stepFormatChannel(delta) {
    const list = this.getIndicesForFormat(this.activeFormat);
    if (!list.length) return;
    const pos = list.indexOf(this.channelIndex);
    const nextPos = (((pos < 0 ? 0 : pos) + delta) % list.length + list.length) % list.length;
    this.loadChannel(list[nextPos], { withStatic: true, autoplay: true });
  }

  switchFormat(fmt) {
    if (fmt !== "tv" && fmt !== "reel") return;
    this.activeFormat = fmt;
    const list = this.getIndicesForFormat(fmt);
    if (list.length && CRT_TV_CHANNELS[this.channelIndex]?.format !== fmt) {
      this.loadChannel(list[0], { withStatic: true, autoplay: true });
    } else {
      this.syncFormatUI();
    }
  }

  bindEvents() {
    this.modeTvBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.switchFormat("tv");
    });

    this.modeReelsBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.switchFormat("reel");
    });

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
      this.stepFormatChannel(-1);
    });

    this.nextBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("ArrowDown");
      this.stepFormatChannel(1);
    });

    this.dialBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("ArrowDown");
      this.stepFormatChannel(1);
    });

    // Game Boy physical controls
    const stepPrevReel = () => {
      this.sound?.playKeyDown("ArrowLeft");
      this.stepFormatChannel(-1);
    };
    const stepNextReel = () => {
      this.sound?.playKeyDown("ArrowRight");
      this.stepFormatChannel(1);
    };
    this.gbPrevBtn?.addEventListener("click", stepPrevReel);
    this.gbUpBtn?.addEventListener("click", stepPrevReel);
    this.gbNextBtn?.addEventListener("click", stepNextReel);
    this.gbDownBtn?.addEventListener("click", stepNextReel);

    this.gbBtnA?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.togglePlay();
    });

    this.gbBtnB?.addEventListener("click", () => {
      this.sound?.playKeyDown("M");
      this.toggleMute();
    });

    this.gbBtnSelect?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      // Cycle Clean HD -> Retro DMG Phosphor Green -> RGB Color
      if (!this.phosphorMode && !this.hdCleanMode) {
        this.phosphorMode = true;
        this.hdCleanMode = false;
      } else if (this.phosphorMode) {
        this.phosphorMode = false;
        this.hdCleanMode = true;
      } else {
        this.phosphorMode = false;
        this.hdCleanMode = false;
      }
      this.triggerStaticBurst(160);
      this.syncPhosphorUI();
    });

    this.gbBtnStart?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.toggleShowreelMode();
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
      this.toggleMute();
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
        this.stepFormatChannel(1);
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
      const pct = dur > 0 ? `${((cur / dur) * 100).toFixed(2)}%` : "0%";
      if (this.progressFill) this.progressFill.style.width = pct;
      if (this.gbProgressFill) this.gbProgressFill.style.width = pct;
      if (this.osdTimeEl) {
        this.osdTimeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
    });

    this.videoEl?.addEventListener("play", () => this.syncControlsUI());
    this.videoEl?.addEventListener("pause", () => this.syncControlsUI());
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.videoEl) this.videoEl.muted = this.isMuted;
    this.syncControlsUI();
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
      { threshold: 0.2 }
    );
    obs.observe(this.stageEl);
  }

  loadChannel(index, { withStatic = true, autoplay = true } = {}) {
    const total = CRT_TV_CHANNELS.length;
    this.channelIndex = ((index % total) + total) % total;
    const ch = CRT_TV_CHANNELS[this.channelIndex];
    const prevFormat = this.activeFormat;
    this.activeFormat = ch.isVertical ? "reel" : "tv";

    if (withStatic) {
      this.triggerStaticBurst(prevFormat !== this.activeFormat ? 320 : 240);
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
    if (this.gbCartridgeLabel) this.gbCartridgeLabel.textContent = `${ch.ch} · ${ch.shortName}`;
    if (this.dialBtn) {
      this.dialBtn.style.setProperty("--dial-deg", `${this.channelIndex * 42 - 36}deg`);
    }
    if (this.progressFill) this.progressFill.style.width = "0%";
    if (this.gbProgressFill) this.gbProgressFill.style.width = "0%";

    if (this.infoCatEl) this.infoCatEl.textContent = ch.category;
    if (this.infoTitleEl) this.infoTitleEl.textContent = ch.title;
    if (this.infoDescEl) this.infoDescEl.textContent = ch.description;
    if (this.perTextEl && ch.perSummary) this.perTextEl.innerHTML = ch.perSummary;
    if (this.perBadgeEl) {
      this.perBadgeEl.textContent = ch.isVertical
        ? `🎮 GAME BOY REEL CASE // ${ch.shortName}`
        : `📈 CASO P-E-R // ${ch.shortName}`;
    }
    if (this.infoTagsEl) {
      this.infoTagsEl.innerHTML = "";
      ch.tags.forEach((t) => {
        const s = document.createElement("span");
        s.className = "crt-spec-chip";
        s.textContent = `✦ ${t}`;
        this.infoTagsEl.append(s);
      });
    }

    this.syncFormatUI();
    this.syncPhosphorUI();
    this.syncControlsUI();
  }

  syncFormatUI() {
    const isGameBoy = this.activeFormat === "reel";
    this.stageEl?.classList.toggle("is-gameboy-active", isGameBoy);
    this.consoleUnit?.classList.toggle("is-gameboy-mode", isGameBoy);

    if (this.modeTvBtn) {
      this.modeTvBtn.classList.toggle("is-active", !isGameBoy);
      this.modeTvBtn.setAttribute("aria-pressed", String(!isGameBoy));
    }
    if (this.modeReelsBtn) {
      this.modeReelsBtn.classList.toggle("is-active", isGameBoy);
      this.modeReelsBtn.setAttribute("aria-pressed", String(isGameBoy));
    }

    this.channelBtns.forEach((btn) => {
      const idx = Number(btn.getAttribute("data-crt-channel"));
      const ch = CRT_TV_CHANNELS[idx];
      const matchesFormat = ch && ch.format === this.activeFormat;
      btn.hidden = !matchesFormat;
      const active = idx === this.channelIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  toggleShowreelMode() {
    this.showreelMode = !this.showreelMode;
    if (this.showreelMode) {
      this.hdCleanMode = true;
      this.phosphorMode = false;
      const list = this.getIndicesForFormat(this.activeFormat);
      this.loadChannel(list[0] ?? 0, { withStatic: true, autoplay: true });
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
      this.phosphorBtn.textContent = this.phosphorMode ? "FX: GREEN ●" : "FX: COLOR ○";
    }
    if (this.hdMasterBtn) {
      this.hdMasterBtn.classList.toggle("is-active", this.hdCleanMode);
      this.hdMasterBtn.textContent = this.hdCleanMode ? "✨ MASTER HD: ON" : "🔍 MASTER HD";
    }
    if (this.osdModeEl) {
      const isGB = this.activeFormat === "reel";
      this.osdModeEl.textContent = this.hdCleanMode
        ? isGB
          ? "REEL BOY: HD CLEAN"
          : "SIGNAL: MASTER HD LIMPIO"
        : this.phosphorMode
          ? isGB
            ? "GAME BOY DMG GREEN"
            : "SIGNAL: PHOSPHOR GREEN"
          : isGB
            ? "REEL BOY COLOR 9:16"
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
    if (this.gbBtnA) {
      this.gbBtnA.setAttribute("data-state", paused ? "PLAY" : "PAUSE");
    }
    if (this.gbBtnB) {
      this.gbBtnB.setAttribute("data-state", this.isMuted ? "MUTE" : "SFX");
      this.gbBtnB.classList.toggle("is-lit", !this.isMuted);
    }
    if (this.showreelBtn) {
      const isEn = document.documentElement.lang === "en";
      const isGB = this.activeFormat === "reel";
      this.showreelBtn.classList.toggle("is-active", this.showreelMode);
      this.showreelBtn.textContent = this.showreelMode
        ? isEn
          ? isGB
            ? "■ REELS AUTOPLAY (R01→R06)"
            : "■ SHOWREEL PLAYING (CH 01→04)"
          : isGB
            ? "■ REELS AUTOPLAY (R01→R06)"
            : "■ SHOWREEL ACTIVO (CH 01→04)"
        : isEn
          ? "▶ SHOWREEL · AUTOPLAY"
          : "▶ SHOWREEL · AUTOPLAY";
    }
  }

  triggerStaticBurst(durationMs = 260) {
    if (!this.staticCanvas || !this.staticCtx) return;
    const canvas = this.staticCanvas;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (this.staticRaf) cancelAnimationFrame(this.staticRaf);
      canvas.classList.remove("is-visible");
      this.staticRaf = 0;
      return;
    }
    // Reuse one raster and a 256-colour palette across tuning bursts.
    const w = canvas.width, h = canvas.height;
    if (!this.noise || this.noise.width !== w || this.noise.height !== h) {
      this.noise = this.staticCtx.createImageData(w, h);
      this.noisePixels = new Uint32Array(this.noise.data.buffer);
      this.noiseColors = [false, true].map(green => {
        const rgba = new Uint8ClampedArray(4 * 256);
        for (let v = 0; v < 256; v++) {
          rgba.set(green ? [v * .48, v * 1.12, v * .34, 215] : [v * .64, v * 1.06, v * 1.12, 215], v * 4);
        }
        return new Uint32Array(rgba.buffer);
      });
    }
    const colors = this.noiseColors[this.phosphorMode || this.activeFormat === "reel" ? 1 : 0];
    const endAt = performance.now() + durationMs;
    let last = -Infinity;
    canvas.classList.add("is-visible");
    this.channelSweep?.cancel();
    this.channelSweep = canvas.animate?.([
      { scale: "1 .05", opacity: .92 }, { scale: "1 1", opacity: .8, offset: .34 },
      { scale: "1 1", opacity: 0 },
    ], { duration: durationMs, easing: "ease-out" });
    const drawNoise = now => {
      if (now >= endAt || document.hidden) {
        canvas.classList.remove("is-visible");
        this.staticCtx.clearRect(0, 0, w, h);
        this.staticRaf = 0;
        return;
      }
      if (now - last >= 1000 / 30 - 1) {
        last = now;
        const pixels = this.noisePixels;
        for (let i = 0; i < pixels.length; i++) pixels[i] = colors[(Math.random() * 256) | 0];
        this.staticCtx.putImageData(this.noise, 0, 0);
      }
      this.staticRaf = requestAnimationFrame(drawNoise);
    };

    if (this.staticRaf) cancelAnimationFrame(this.staticRaf);
    this.staticRaf = requestAnimationFrame(drawNoise);
  }
}
