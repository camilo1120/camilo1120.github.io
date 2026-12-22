/**
 * STAGE 10: CUARTO PIXEL GAMER TOP-DOWN CON FÍSICAS 2.5D, 10 OBJETOS INTERACTIVOS,
 * DRON PIXEL VOLADOR, TEMAS RGB, CAMILO PIXEL (SACO MORADO), KIRBY & NOIR WEBLING
 *
 * - CERO LEVITACIÓN: Los pies de Camilo Pixel permanecen 100% plantados sobre el
 *   piso (`z = 0`) en estado idle y al caminar alterna físicamente el paso izquierdo
 *   y derecho.
 * - 10 ZONAS GAMER INTERACTIVAS CON RETÍCULA PIXEL HOVER + SONIDO 8-BIT:
 *   1. 🛏️ Cama Gamer RGB (trampolín elástico con gravedad real para Kirby)
 *   2. 🧊 Mini-Nevera Gamer RGB (reparte latas energéticas y activa Turbo 1.6x + estela neón)
 *   3. 🖥️ Setup Streamer Dual/Triple + Nanoleaf + Torre RTX (cambia los 5 temas RGB del cuarto)
 *   4. 🔴 Letrero "ON AIR" (activa modo Stream en Vivo con contador de espectadores)
 *   5. 🚁 Impresora 3D & Helipuerto Dron (despega el Dron Pixel por todo el cuarto)
 *   6. 🪟 Ventana Nocturna Cyberpunk (lanza estrellas fugaces en la ciudad pixel)
 *   7. 🏆 Vitrina Premios Élite Gran Prix (inspección de copas Ktronix & Alkosto)
 *   8. 🕹️ Máquina Arcade "Star Pioneer" + Tapete DDR Luminoso (combo récord + baile DDR)
 *   9. 🎮 Lounge Consola PS5 Pixel & TV Co-Op (partida VS con combos en pantalla)
 *   10. 📻 Boombox Chiptune & Vinilos (fiesta disco en la alfombra + baile Row 4 de Kirby)
 */

const GAMER_ROOM_BG_URL = "/assets/petdex/pixel-room-gamer-topdown.png";
const CLASSIC_ROOM_BG_URL = "/assets/petdex/pixel-room-topdown.png";
const CAMILO_SHEET_URL = "/assets/petdex/camilo-master-spritesheet.png";
const KIRBY_SHEET_URL = "/assets/petdex/kirby-spritesheet.png";
const NOIR_SPRITE_URL = "/assets/petdex/noir-webling/spritesheet.webp";

const CAMILO_CELL = { width: 128, height: 160 };
const KIRBY_CELL = { width: 64, height: 64 };
const NOIR_CELL = { width: 192, height: 208 };

const PIXEL_RGB_THEMES = [
  { name: "CYBER NEON", primary: "#38bdf8", secondary: "#a855f7", accent: "#f43f5e", hex: ["#f43f5e", "#a855f7", "#38bdf8", "#c084fc", "#4ade80", "#facc15", "#f43f5e"] },
  { name: "ROG CRIMSON", primary: "#ff2a6d", secondary: "#f97316", accent: "#facc15", hex: ["#ff2a6d", "#ef4444", "#f97316", "#fb7185", "#facc15", "#ef4444", "#ff2a6d"] },
  { name: "MATRIX LIME", primary: "#4ade80", secondary: "#22d3ee", accent: "#d9ff3f", hex: ["#4ade80", "#22c55e", "#d9ff3f", "#2dd4bf", "#4ade80", "#a3e635", "#22d3ee"] },
  { name: "ARCADE GOLD", primary: "#facc15", secondary: "#f43f5e", accent: "#38bdf8", hex: ["#facc15", "#fb923c", "#f43f5e", "#fde047", "#38bdf8", "#facc15", "#fb7185"] },
  { name: "ARCTIC ICE", primary: "#67e8f9", secondary: "#818cf8", accent: "#f8fafc", hex: ["#67e8f9", "#38bdf8", "#818cf8", "#e0f2fe", "#a5b4fc", "#67e8f9", "#38bdf8"] },
];

export const PIXEL_ROOM_ACTORS = [
  {
    id: "camilo",
    dexNum: "#001",
    name: "CAMILO PIXEL (SACO MORADO)",
    level: "NVL 10",
    type: "CREADOR · MERCADEO, 3D & IA",
    accent: "#a855f7",
    quote:
      "CAMILO PIXEL recorre su nuevo Cuarto Gamer Pixel: haz clic en cualquiera de los 10 objetos gamer (Nevera RGB, Dron, PS5, Boombox, Nanoleaf, Arcade o Cama) para interactuar.",
    berryQuote:
      "¡CAMILO PIXEL compartió café pixel y bebida energética con Kirby y Noir! (+50 EXP Creativa) ☕⚡",
  },
  {
    id: "kirby",
    dexNum: "#002",
    name: "KIRBY PIXEL (CUSTOM SPRITES)",
    level: "NVL 9",
    type: "COMPAÑERO ESTELAR · FÍSICA & BAILE",
    accent: "#ff4d6d",
    quote:
      "¡KIRBY salta en la cama RGB, baila en el tapete DDR, persigue el Dron Pixel y celebra cada partida con gravedad parabólica real!",
    berryQuote:
      "¡Poyo! ⭐ ¡KIRBY atrapó la Maxim Tomato en el aire, hizo un giro tornado y chocó los cinco con Camilo! 🍓⚡",
  },
  {
    id: "noir",
    dexNum: "#003",
    name: "NOIR WEBLING",
    level: "NVL 7",
    type: "DETECTIVE ARÁCNIDO · ESTRATEGIA",
    accent: "#38bdf8",
    quote:
      "NOIR WEBLING custodia la Vitrina de Trofeos Gran Prix (Ktronix & Alkosto), supervisa la impresora 3D y reta a Kirby en el Arcade.",
    berryQuote:
      "¡NOIR WEBLING atrapó una lata fría de la Mini-Nevera RGB con su telaraña! 🕸️🧊",
  },
  {
    id: "interact",
    dexNum: "GAMER HUB",
    name: "FIESTA GAMER & 10 OBJETOS VIVOS",
    level: "10 ZONAS",
    type: "PS5 · DRON · NEVERA · BOOMBOX · DDR",
    accent: "#facc15",
    quote:
      "¡Modo Fiesta Gamer activo! Pasa el mouse por cada mueble del cuarto para ver su acción interactiva y haz clic para disparar eventos.",
    berryQuote:
      "¡COMBO GAMER COMPLETO! Camilo, Kirby y Noir activan luces RGB, música chiptune y físicas reales 🎮🏆",
  },
];

// 10 Zonas Interactivas del Cuarto Pixel Gamer (coordenadas exactas sobre el canvas 1120x448)
const INTERACTIVE_SPOTS = [
  {
    id: "bed",
    x0: 62,
    y0: 74,
    x1: 304,
    y1: 250,
    icon: "🛏️",
    title: "CAMA GAMER RGB",
    hint: "CLIC: REBOTAR CON KIRBY",
    color: "#a855f7",
  },
  {
    id: "fridge",
    x0: 308,
    y0: 72,
    x1: 374,
    y1: 182,
    icon: "🧊",
    title: "MINI-NEVERA RGB",
    hint: "CLIC: BEBIDA TURBO 1.6X",
    color: "#38bdf8",
  },
  {
    id: "onair",
    x0: 584,
    y0: 28,
    x1: 674,
    y1: 58,
    icon: "🔴",
    title: "LETRero ON AIR",
    hint: "CLIC: STREAM EN VIVO",
    color: "#ff2a6d",
  },
  {
    id: "setup",
    x0: 382,
    y0: 30,
    x1: 646,
    y1: 196,
    icon: "🖥️",
    title: "SETUP & NANOLEAF RGB",
    hint: "CLIC: CAMBIAR TEMA RGB",
    color: "#c084fc",
  },
  {
    id: "drone",
    x0: 652,
    y0: 66,
    x1: 842,
    y1: 186,
    icon: "🚁",
    title: "IMPRESORA 3D & DRON",
    hint: "CLIC: DESPEGAR DRON PIXEL",
    color: "#facc15",
  },
  {
    id: "window",
    x0: 772,
    y0: 26,
    x1: 862,
    y1: 108,
    icon: "🪟",
    title: "VENTANA CYBERPUNK",
    hint: "CLIC: ESTRELLA FUGAZ",
    color: "#38bdf8",
  },
  {
    id: "trophies",
    x0: 924,
    y0: 54,
    x1: 1064,
    y1: 214,
    icon: "🏆",
    title: "VITRINA GRAN PRIX",
    hint: "CLIC: VER COPAS ÉLITE",
    color: "#facc15",
  },
  {
    id: "arcade",
    x0: 898,
    y0: 204,
    x1: 1086,
    y1: 336,
    icon: "🕹️",
    title: "ARCADE & TAPETE DDR",
    hint: "CLIC: JUGAR & BAILAR DDR",
    color: "#f43f5e",
  },
  {
    id: "console",
    x0: 38,
    y0: 252,
    x1: 178,
    y1: 408,
    icon: "🎮",
    title: "PS5 PIXEL & TV CO-OP",
    hint: "CLIC: PARTIDA VERSUS",
    color: "#38bdf8",
  },
  {
    id: "boombox",
    x0: 752,
    y0: 340,
    x1: 1088,
    y1: 422,
    icon: "📻",
    title: "BOOMBOX CHIPTUNE & VINILOS",
    hint: "CLIC: FIESTA & BAILE PIXEL",
    color: "#4ade80",
  },
];

// Obstáculos físicos del cuarto para colisiones suaves en el piso
const ROOM_COLLIDERS = [
  { id: "bed", x0: 62, y0: 85, x1: 306, y1: 250, isTrampoline: true },
  { id: "fridge", x0: 306, y0: 80, x1: 376, y1: 184, isTrampoline: false },
  { id: "desk", x0: 378, y0: 60, x1: 856, y1: 196, isTrampoline: false },
  { id: "shelf", x0: 918, y0: 60, x1: 1068, y1: 220, isTrampoline: false },
  { id: "arcade", x0: 985, y0: 215, x1: 1090, y1: 336, isTrampoline: false },
  { id: "boombox", x0: 752, y0: 344, x1: 1090, y1: 432, isTrampoline: false },
  { id: "console", x0: 36, y0: 252, x1: 178, y1: 422, isTrampoline: false },
];

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

export class PetdexStageController {
  constructor({ stageEl, soundEngine } = {}) {
    this.servicesStageEl = stageEl;
    this.sound = soundEngine;

    const legacyOverlay = document.getElementById("petdex-overlay-canvas");
    if (legacyOverlay) legacyOverlay.remove();
    const legacyDock = document.getElementById("petdex-toggle-dock");
    if (legacyDock) legacyDock.remove();

    this.pokemonStageEl = document.getElementById("stage-pokemon-petdex");
    this.canvas = document.getElementById("pokemon-petdex-canvas");
    this.ctx = this.canvas?.getContext("2d");

    this.selectedId = "camilo";
    this.rgbThemeIdx = 0;
    this.useClassicWoodRoom = false;
    this.hoveredSpot = null;

    // Estados interactivos de los nuevos objetos Gamer
    this.streamOnAir = true;
    this.streamViewers = 1420;
    this.partyModeUntil = 0;
    this.turboUntil = 0;
    this.consoleVsUntil = 0;
    this.arcadeComboUntil = 0;
    this.shootingStars = [];
    this.trailDots = [];

    // Dron Pixel Cuadricóptero (estacionado en el helipuerto H en x=814, y=126)
    this.drone = {
      homeX: 814,
      homeY: 126,
      x: 814,
      y: 126,
      z: 0,
      flyingUntil: 0,
      phase: 0,
    };

    this.particles = [];
    this.specialPulseUntil = 0;
    this.lastFrameTime = performance.now();
    this.nextAutonomousEventAt = performance.now() + 2800;

    this.actors = {
      camilo: {
        id: "camilo",
        x: 490,
        y: 288,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        targetX: 490,
        targetY: 288,
        speed: 150,
        facing: 1,
        dir: "down",
        isRunning: false,
        emote: "wave",
        emoteUntil: performance.now() + 2600,
        animTime: 0,
        bubble: "🎮 «¡Bienvenido a mi Cuarto Gamer Pixel! Haz clic en los 10 objetos.»",
        bubbleUntil: performance.now() + 5400,
      },
      kirby: {
        id: "kirby",
        x: 585,
        y: 304,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        targetX: 585,
        targetY: 304,
        speed: 180,
        facing: -1,
        animRow: 3,
        animTime: 0,
        spinUntil: 0,
        danceUntil: 0,
        onBed: false,
        bubble: "⭐ Kirby: «¡Poyo! ¡Probemos el Arcade, el Dron y la Nevera RGB!»",
        bubbleUntil: performance.now() + 5500,
      },
      noir: {
        id: "noir",
        x: 700,
        y: 284,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        targetX: 700,
        targetY: 284,
        speed: 155,
        facing: -1,
        animTime: 0,
        bubble: "🕵️‍♂️ «10 estaciones gamer activas en el radar.»",
        bubbleUntil: performance.now() + 4500,
      },
    };

    // Cargar fondos del cuarto (Gamer Pro por defecto + Clásico de respaldo)
    this.roomImg = new Image();
    this.roomLoaded = false;
    this.roomImg.onload = () => {
      this.roomLoaded = true;
    };
    this.roomImg.src = GAMER_ROOM_BG_URL;

    this.classicRoomImg = new Image();
    this.classicRoomLoaded = false;
    this.classicRoomImg.onload = () => {
      this.classicRoomLoaded = true;
    };
    this.classicRoomImg.src = CLASSIC_ROOM_BG_URL;

    this.camiloSheet = new Image();
    this.camiloLoaded = false;
    this.camiloSheet.onload = () => {
      this.camiloLoaded = true;
    };
    this.camiloSheet.src = CAMILO_SHEET_URL;

    this.kirbySheet = new Image();
    this.kirbyLoaded = false;
    this.kirbySheet.onload = () => {
      this.kirbyLoaded = true;
    };
    this.kirbySheet.src = KIRBY_SHEET_URL;

    this.noirImg = new Image();
    this.noirLoaded = false;
    this.noirImg.onload = () => {
      this.noirLoaded = true;
    };
    this.noirImg.src = NOIR_SPRITE_URL;

    this.bindUI();
    this.bindStationPicker();
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.isVisible = false;
    this.rafId = 0;
    const pokemonSection =
      document.getElementById("stage-pokemon-petdex") || this.canvas?.parentElement;
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    const resumeLoop = () => {
      if (!this.rafId && this.isVisible && document.visibilityState === "visible") {
        this.lastFrameTime = performance.now();
        this.rafId = requestAnimationFrame((now) => this.loop(now));
      }
    };
    if ("IntersectionObserver" in window && pokemonSection) {
      new IntersectionObserver(
        ([entry]) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible) {
            resumeLoop();
          } else if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
          }
        },
        { root: scrollRoot, threshold: 0.03 }
      ).observe(pokemonSection);
    } else {
      this.isVisible = true;
      resumeLoop();
    }
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        resumeLoop();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });
  }

  get activeActorMeta() {
    return (
      PIXEL_ROOM_ACTORS.find((c) => c.id === this.selectedId) ||
      PIXEL_ROOM_ACTORS[0]
    );
  }

  get currentTheme() {
    return PIXEL_RGB_THEMES[this.rgbThemeIdx % PIXEL_RGB_THEMES.length];
  }

  reactToPackagingPiece(meta) {
    if (!meta) return;
    const now = performance.now();
    this.actors.camilo.bubble = `😎 «Troquel 3D listo: ${meta.shortLabel || meta.title || "Pieza 3D"}»`;
    this.actors.camilo.bubbleUntil = now + 4000;
  }

  findSpotAt(cx, cy) {
    // Prioridad a "onair" y "window" que están encima del escritorio
    for (const spot of INTERACTIVE_SPOTS) {
      if (cx >= spot.x0 && cx <= spot.x1 && cy >= spot.y0 && cy <= spot.y1) {
        return spot;
      }
    }
    return null;
  }

  // The ten scene targets also work without precision pointing or hover.
  bindStationPicker() {
    const holder = this.dialogTextEl?.parentElement;
    if (!holder) return;
    const row = document.createElement("div");
    row.className = "studio-spot";
    const select = document.createElement("select");
    const button = document.createElement("button");
    button.type = "button";
    const captions = ["RGB bed","Mini fridge","On air","Desk lights","Drone","Window","Awards","Arcade","Console","Boombox"];
    INTERACTIVE_SPOTS.forEach(spot => select.add(new Option(spot.title, spot.id)));
    const update = () => {
      const en = document.documentElement.lang === "en";
      select.setAttribute("aria-label", en ? "Studio station" : "Estación del estudio");
      [...select.options].forEach((opt, i) => {
        opt.textContent = String(i + 1).padStart(2,"0") + " · " + (en ? captions[i] : INTERACTIVE_SPOTS[i].title.toUpperCase());
      });
      button.textContent = en ? "Activate" : "Activar";
    };
    update();
    window.addEventListener("portfolio-lang-change", update);
    button.addEventListener("click", () => this.activateInteractiveSpot(select.value));
    row.append(select, button);
    holder.append(row);
    this.dialogTextEl.setAttribute("aria-live", "polite");
  }

  bindUI() {
    this.dexBadgeEl = document.getElementById("pokemon-dex-badge");
    this.dexNameEl = document.getElementById("pokemon-dex-name");
    this.dexTypeEl = document.getElementById("pokemon-dex-type");
    this.dialogTextEl = document.getElementById("pokemon-dialog-text");

    this.creatureBtns = Array.from(
      document.querySelectorAll("[data-pokemon-creature]")
    );
    this.btnBerry = document.getElementById("btn-pokemon-berry");
    this.btnSkill = document.getElementById("btn-pokemon-skill");
    this.btnPixelRgb = document.getElementById("btn-pokemon-rgb");
    this.btnPixelDrone = document.getElementById("btn-pokemon-drone");

    this.creatureBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-pokemon-creature");
        if (!id) return;
        this.selectActor(id, { playCry: true });
      });
    });

    this.btnBerry?.addEventListener("click", () => {
      this.feedPixelBerry();
    });

    this.btnSkill?.addEventListener("click", () => {
      this.triggerGroupInteraction();
    });

    this.btnPixelRgb?.addEventListener("click", () => {
      this.cyclePixelRgbTheme();
    });

    this.btnPixelDrone?.addEventListener("click", () => {
      this.launchPixelDrone();
    });

    // Hover sobre el canvas: muestra retícula pixelada sobre cualquiera de los 10 objetos interactivos
    this.canvas?.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const cy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.hoveredSpot = this.findSpotAt(cx, cy);
    });

    this.canvas?.addEventListener("mouseleave", () => {
      this.hoveredSpot = null;
    });

    // Clic en el cuarto: personajes -> 10 objetos gamer -> caminar al punto del suelo
    this.canvas?.addEventListener("click", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const cy = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      const now = performance.now();

      // 1. Verificar si hizo clic directo sobre Kirby, Noir o Camilo
      for (const key of ["kirby", "noir", "camilo"]) {
        const a = this.actors[key];
        if (Math.hypot(cx - a.x, cy - (a.y - a.z)) < 44) {
          this.selectActor(key, { playCry: true });
          a.vz = key === "kirby" ? 315 : 215;
          if (key === "kirby") a.spinUntil = now + 1100;
          this.spawnParticles(a.x, a.y - 45, key === "kirby" ? "#ff4d6d" : "#a855f7", "✦");
          return;
        }
      }

      // 2. Verificar si hizo clic sobre alguno de los 10 Objetos Gamer Interactivos
      const spot = this.findSpotAt(cx, cy);
      if (spot) {
        this.activateInteractiveSpot(spot.id);
        return;
      }

      // 3. Caminar libremente al punto del piso respetando muebles
      const safe = this.clampToWalkableFloor(cx, cy);
      const activeKey =
        this.selectedId === "kirby" || this.selectedId === "noir"
          ? this.selectedId
          : "camilo";
      const actor = this.actors[activeKey];
      actor.onBed = false;
      actor.targetX = safe.x;
      actor.targetY = safe.y;
      actor.facing = safe.x >= actor.x ? 1 : -1;
      if (activeKey === "kirby") {
        actor.vz = 190;
        actor.bubble = "⭐ Kirby: «¡Poyo! ¡Voy corriendo!»";
      } else if (activeKey === "noir") {
        actor.bubble = "🕵️‍♂️ «Desplazándome por el estudio gamer...»";
      } else {
        actor.bubble = "😎 «Explorando el setup pixel.»";
      }
      actor.bubbleUntil = now + 3400;
      this.spawnParticles(safe.x, safe.y, this.activeActorMeta.accent, "🐾");
      this.sound?.playKeyDown(" ");
    });
  }

  activateInteractiveSpot(spotId) {
    const now = performance.now();
    switch (spotId) {
      case "bed": {
        const k = this.actors.kirby;
        k.targetX = 185;
        k.targetY = 195;
        k.vz = 365;
        k.onBed = true;
        k.bubble = "⭐ Kirby: «¡Boing! ¡Rebotando en la Cama Gamer RGB! ♪»";
        k.bubbleUntil = now + 4600;
        this.actors.camilo.targetX = 338;
        this.actors.camilo.targetY = 236;
        this.actors.camilo.facing = -1;
        this.actors.camilo.emote = "celebrate";
        this.actors.camilo.emoteUntil = now + 2200;
        this.actors.camilo.bubble = "😎 «¡Esa cama con LED neón tiene suspensión gamer!»";
        this.actors.camilo.bubbleUntil = now + 4600;
        this.setDialogStatus("🛏️ CAMA GAMER RGB", "TRAMPOLÍN NEÓN ACTIVO", "¡Kirby está rebotando sobre la cama gamer con iluminación LED inferior y gravedad parabólica real!", "#a855f7");
        this.spawnParticles(185, 172, "#a855f7", "⭐");
        this.playPokemonChime("kirby");
        break;
      }
      case "fridge": {
        this.turboUntil = now + 8500;
        const c = this.actors.camilo;
        const k = this.actors.kirby;
        const n = this.actors.noir;
        c.onBed = false;
        c.targetX = 342;
        c.targetY = 212;
        c.dir = "up";
        c.bubble = "⚡ «¡Bebidas frías de la Mini-Nevera RGB! ¡Velocidad Turbo 1.6x!»";
        c.bubbleUntil = now + 4800;
        k.onBed = false;
        k.targetX = 415;
        k.targetY = 225;
        k.vz = 310;
        k.spinUntil = now + 1100;
        k.bubble = "⭐ Kirby: «¡Súper energía cian al 1000%! ⚡🧊»";
        k.bubbleUntil = now + 4800;
        n.targetX = 290;
        n.targetY = 258;
        n.vz = 195;
        n.bubble = "🕵️‍♂️ «Refresco pixel servido. ¡Modo Turbo activado!»";
        n.bubbleUntil = now + 4800;
        this.setDialogStatus("🧊 MINI-NEVERA RGB", "TURBO 1.6X POR 8 SEG", "¡Puerta de cristal abierta! Camilo, Kirby y Noir recibieron latas energéticas con velocidad 1.6x y estela neón.", "#38bdf8");
        this.spawnParticles(340, 130, "#38bdf8", "🧊");
        this.spawnParticles(340, 150, "#facc15", "⚡");
        this.playPokemonChime("interact");
        break;
      }
      case "onair": {
        this.streamOnAir = !this.streamOnAir;
        this.streamViewers = 1280 + Math.floor(Math.random() * 900);
        this.actors.camilo.emote = "wave";
        this.actors.camilo.emoteUntil = now + 2600;
        this.actors.camilo.dir = "down";
        this.actors.camilo.bubble = this.streamOnAir
          ? `🔴 «¡ESTAMOS EN VIVO! Saludando a ${this.streamViewers} viewers en el chat.»`
          : "⏸️ «Stream en pausa — preparando el siguiente render 3D.»";
        this.actors.camilo.bubbleUntil = now + 4500;
        this.setDialogStatus(
          "🔴 STREAM STUDIO",
          this.streamOnAir ? `EN VIVO · ${this.streamViewers} VIEWERS` : "OFF AIR · PAUSA",
          this.streamOnAir
            ? "¡Cartel ON AIR encendido! Las luces del escritorio suben de intensidad y el contador de espectadores está activo."
            : "Cartel ON AIR en modo descanso de estudio. Haz clic de nuevo para volver a transmitir.",
          "#ff2a6d"
        );
        this.spawnParticles(628, 44, "#ff2a6d", "🔴");
        this.playPokemonChime("camilo");
        break;
      }
      case "setup": {
        this.cyclePixelRgbTheme();
        this.triggerDeskInteraction();
        break;
      }
      case "drone": {
        this.launchPixelDrone();
        break;
      }
      case "window": {
        for (let s = 0; s < 3; s++) {
          this.shootingStars.push({
            x: 782 + s * 16,
            y: 34 + s * 6,
            vx: 46 + s * 12,
            vy: 22 + s * 6,
            life: 0,
            maxLife: 38,
          });
        }
        this.actors.noir.targetX = 805;
        this.actors.noir.targetY = 212;
        this.actors.noir.bubble = "🌃 «Estrellas fugaces cruzando el horizonte Cyberpunk.»";
        this.actors.noir.bubbleUntil = now + 4400;
        this.setDialogStatus("🪟 VENTANA CYBERPUNK", "LLUVIA DE ESTRELLAS", "¡Tres estrellas fugaces acaban de cruzar los rascacielos nocturnos por la ventana del estudio!", "#38bdf8");
        this.spawnParticles(815, 62, "#fde047", "🌠");
        this.playPokemonChime("noir");
        break;
      }
      case "trophies": {
        const c = this.actors.camilo;
        const n = this.actors.noir;
        c.onBed = false;
        c.targetX = 875;
        c.targetY = 222;
        c.dir = "up";
        c.emote = "celebrate";
        c.emoteUntil = now + 2400;
        c.bubble = "🏆 «Gran Prix Plata 2024 (Ktronix) & Mención BTL 2025 (Alkosto).»";
        c.bubbleUntil = now + 5000;
        n.targetX = 795;
        n.targetY = 228;
        n.vz = 190;
        n.bubble = "🕵️‍♂️ «Dos trofeos reales brillando en la vitrina.»";
        n.bubbleUntil = now + 5000;
        this.setDialogStatus("🏆 VITRINA GRAN PRIX", "KTRONIX & ALKOSTO", "Premios Élite Publicitarios: Gran Prix Plata 2024 (Ktronix) y Mención Mundial BTL 2025 (Alkosto & Ktronix).", "#facc15");
        this.spawnParticles(995, 112, "#facc15", "🏆");
        this.playPokemonChime("interact");
        break;
      }
      case "arcade": {
        this.arcadeComboUntil = now + 6200;
        this.triggerArcadeInteraction();
        break;
      }
      case "console": {
        this.consoleVsUntil = now + 6500;
        const c = this.actors.camilo;
        const k = this.actors.kirby;
        c.onBed = false;
        c.targetX = 208;
        c.targetY = 328;
        c.facing = -1;
        c.dir = "left";
        c.bubble = "🎮 «¡Partida Co-Op en la PS5 Pixel contra Kirby!»";
        c.bubbleUntil = now + 4800;
        k.onBed = false;
        k.targetX = 216;
        k.targetY = 376;
        k.facing = -1;
        k.vz = 290;
        k.bubble = "⭐ Kirby: «¡Poyo! ¡Combo especial con el DualSense rosa! 🔥»";
        k.bubbleUntil = now + 4800;
        this.setDialogStatus("🎮 LOUNGE PS5 & TV", "MODO VERSUS CO-OP", "¡Camilo y Kirby encendieron la consola PS5 Pixel para una partida versus llena de combos en pantalla!", "#38bdf8");
        this.spawnParticles(92, 315, "#38bdf8", "🎮");
        this.spawnParticles(148, 368, "#f43f5e", "⚡");
        this.playPokemonChime("kirby");
        break;
      }
      case "boombox": {
        this.partyModeUntil = now + 7500;
        const c = this.actors.camilo;
        const k = this.actors.kirby;
        const n = this.actors.noir;
        c.onBed = false;
        c.targetX = 520;
        c.targetY = 296;
        c.emote = "celebrate";
        c.emoteUntil = now + 4500;
        c.bubble = "🎶 «¡Subiendo el beat Chiptune en el Boombox! ¡A bailar!»";
        c.bubbleUntil = now + 5000;

        k.onBed = false;
        k.targetX = 610;
        k.targetY = 304;
        k.vz = 320;
        k.danceUntil = now + 7200;
        k.bubble = "⭐ Kirby: «¡Baile estelar activado al ritmo del sintetizador! ♪♫»";
        k.bubbleUntil = now + 5000;

        n.targetX = 710;
        n.targetY = 315;
        n.vz = 210;
        n.bubble = "🕵️‍♂️ «¡Pista holográfica encendida en la alfombra!»";
        n.bubbleUntil = now + 5000;

        this.setDialogStatus("📻 BOOMBOX CHIPTUNE", "FIESTA DISCO EN VIVO", "¡El Boombox encendió la pista holográfica en la alfombra gamer y puso a Kirby, Camilo y Noir a bailar!", "#4ade80");
        this.spawnParticles(802, 362, "#4ade80", "♪");
        this.spawnParticles(565, 290, "#facc15", "♫");
        this.playChiptunePartyRiff();
        break;
      }
      default:
        break;
    }
  }

  setDialogStatus(name, badge, text, accent) {
    if (this.dexBadgeEl) {
      this.dexBadgeEl.textContent = badge;
      this.dexBadgeEl.style.background = accent;
    }
    if (this.dexNameEl) this.dexNameEl.textContent = name;
    if (this.dialogTextEl) this.dialogTextEl.textContent = `▶ ${text}`;
  }

  cyclePixelRgbTheme() {
    this.rgbThemeIdx = (this.rgbThemeIdx + 1) % PIXEL_RGB_THEMES.length;
    const theme = this.currentTheme;
    if (this.btnPixelRgb) {
      this.btnPixelRgb.innerHTML = `<span>🎨 RGB: ${theme.name}</span>`;
    }
    this.setDialogStatus(
      `🔷 RGB: ${theme.name}`,
      "ILUMINACIÓN GAMER",
      `¡Paneles Nanoleaf, tira LED del techo, cama y escritorio sincronizados en modo ${theme.name}!`,
      theme.primary
    );
    this.spawnParticles(470, 56, theme.primary, "✦");
    this.playPokemonChime("interact");
  }

  launchPixelDrone() {
    const now = performance.now();
    this.drone.flyingUntil = now + 8200;
    this.actors.kirby.onBed = false;
    this.actors.kirby.targetX = 640;
    this.actors.kirby.targetY = 252;
    this.actors.kirby.vz = 295;
    this.actors.kirby.bubble = "⭐ Kirby: «¡Mira cómo vuela el Dron Pixel por el cuarto! 🚁»";
    this.actors.kirby.bubbleUntil = now + 4800;

    this.actors.camilo.targetX = 695;
    this.actors.camilo.targetY = 224;
    this.actors.camilo.dir = "up";
    this.actors.camilo.bubble = "🚁 «¡Dron despejado desde el helipuerto H + Impresora 3D al 99%!»";
    this.actors.camilo.bubbleUntil = now + 4800;

    this.setDialogStatus(
      "🚁 DRON PIXEL & LAB 3D",
      "VUELO AUTÓNOMO",
      "¡El cuadricóptero pixel acaba de despegar desde la plataforma H y está escaneando todo el cuarto gamer!",
      "#facc15"
    );
    this.spawnParticles(this.drone.homeX, this.drone.homeY, "#facc15", "🚁");
    this.playPokemonChime("camilo");
  }

  clampToWalkableFloor(x, y) {
    let tx = clamp(x, 192, 885);
    let ty = clamp(y, 208, 392);
    if (tx < 335 && ty < 256) tx = 342;
    if (tx > 745 && ty > 335) ty = 330;
    return { x: tx, y: ty };
  }

  selectActor(id, { playCry = true } = {}) {
    const meta =
      PIXEL_ROOM_ACTORS.find((item) => item.id === id) || PIXEL_ROOM_ACTORS[0];
    this.selectedId = meta.id;

    this.creatureBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.pokemonCreature === meta.id));
      btn.classList.toggle(
        "is-active",
        btn.getAttribute("data-pokemon-creature") === meta.id
      );
    });

    if (this.dexBadgeEl) {
      this.dexBadgeEl.textContent = `${meta.dexNum} · ${meta.level}`;
      this.dexBadgeEl.style.background = meta.accent;
    }
    if (this.dexNameEl) this.dexNameEl.textContent = meta.name;
    if (this.dexTypeEl) this.dexTypeEl.textContent = meta.type;
    if (this.dialogTextEl) this.dialogTextEl.textContent = `▶ ${meta.quote}`;

    const now = performance.now();
    if (meta.id === "interact") {
      this.triggerGroupInteraction();
      return;
    }

    const a = this.actors[meta.id];
    if (a) {
      a.onBed = false;
      if (meta.id === "kirby") {
        a.vz = 285;
        a.spinUntil = now + 950;
        a.bubble = "⭐ Kirby: «¡Poyo! ¡Giro estelar activado!»";
      } else if (meta.id === "camilo") {
        a.dir = "down";
        a.emote = "wave";
        a.emoteUntil = now + 2000;
        a.bubble = "😎 «¡Bienvenido a mi estudio gamer en pixel-art!»";
      } else if (meta.id === "noir") {
        a.vz = 175;
        a.bubble = "🕵️‍♂️ «Noir Webling patrullando las 10 zonas.»";
      }
      a.bubbleUntil = now + 4200;
      if (playCry) {
        this.playPokemonChime(meta.id);
        this.spawnParticles(a.x, a.y - 42, meta.accent, "✦");
      }
    }
  }

  triggerDeskInteraction() {
    const now = performance.now();
    const c = this.actors.camilo;
    const k = this.actors.kirby;
    const n = this.actors.noir;

    c.onBed = false;
    c.targetX = 495;
    c.targetY = 214;
    c.dir = "up";
    c.bubble = `😎 «Setup RGB en modo ${this.currentTheme.name} + Shaders WebGL.»`;
    c.bubbleUntil = now + 4800;

    k.onBed = false;
    k.targetX = 595;
    k.targetY = 224;
    k.vz = 250;
    k.bubble = "⭐ Kirby: «¡Los ventiladores ARGB de la Torre RTX brillan brutal!»";
    k.bubbleUntil = now + 4800;

    n.targetX = 705;
    n.targetY = 220;
    n.bubble = "🕵️‍♂️ «Impresora 3D calibrada y lista para despegar el dron.»";
    n.bubbleUntil = now + 4800;

    this.spawnParticles(520, 130, this.currentTheme.primary, "💻");
    this.spawnParticles(612, 118, this.currentTheme.secondary, "⚡");
    this.playPokemonChime("camilo");
  }

  triggerArcadeInteraction() {
    const now = performance.now();
    const c = this.actors.camilo;
    const k = this.actors.kirby;
    const n = this.actors.noir;

    c.onBed = false;
    c.targetX = 875;
    c.targetY = 278;
    c.facing = 1;
    c.dir = "right";
    c.bubble = "🕹️ «¡Nuevo récord 99,990 PTS en Star Pioneer Arcade!»";
    c.bubbleUntil = now + 4800;

    // Kirby salta directo al Tapete de Baile DDR (x=934, y=292)!
    k.onBed = false;
    k.targetX = 932;
    k.targetY = 292;
    k.facing = 1;
    k.vz = 300;
    k.danceUntil = now + 5200;
    k.bubble = "⭐ Kirby: «¡Combo Perfecto x50 en el tapete DDR! ♪⚡»";
    k.bubbleUntil = now + 4800;

    n.targetX = 815;
    n.targetY = 242;
    n.facing = 1;
    n.bubble = "🕵️‍♂️ «Kirby no falla ni una flecha del tapete luminoso.»";
    n.bubbleUntil = now + 4800;

    this.setDialogStatus("🕹️ ARCADE & DDR PAD", "COMBO X50 PERFECT!", "¡Camilo rompe el récord en Star Pioneer mientras Kirby baila sobre las 4 flechas luminosas del tapete DDR!", "#f43f5e");
    this.spawnParticles(934, 275, "#facc15", "🕹️");
    this.spawnParticles(1015, 238, "#f43f5e", "⭐");
    this.playPokemonChime("kirby");
  }

  triggerGroupInteraction() {
    const now = performance.now();
    this.specialPulseUntil = now + 2600;
    const presets = ["boombox", "drone", "arcade", "fridge", "console"];
    const chosen = presets[Math.floor(Math.random() * presets.length)];
    this.activateInteractiveSpot(chosen);
  }

  feedPixelBerry() {
    const now = performance.now();
    const meta = this.activeActorMeta;
    this.specialPulseUntil = now + 2200;

    this.actors.camilo.facing = this.actors.kirby.x >= this.actors.camilo.x ? 1 : -1;
    this.actors.camilo.emote = "celebrate";
    this.actors.camilo.emoteUntil = now + 2200;
    this.actors.camilo.bubble = "😎 «¡Café espresso pixel y bayas para todo el escuadrón!»";
    this.actors.camilo.bubbleUntil = now + 4400;

    this.actors.kirby.vz = 330;
    this.actors.kirby.spinUntil = now + 1000;
    this.actors.kirby.bubble = "⭐ Kirby: «¡Ñam! ¡Maxim Tomato recargada! ♥»";
    this.actors.kirby.bubbleUntil = now + 4400;

    this.actors.noir.vz = 185;
    this.actors.noir.bubble = "🕵️‍♂️ «¡Energía táctica al 100%!»";
    this.actors.noir.bubbleUntil = now + 4400;

    this.spawnParticles(this.actors.kirby.x, this.actors.kirby.y - 45, "#ff4d6d", "♥");
    this.spawnParticles(this.actors.camilo.x, this.actors.camilo.y - 50, "#a855f7", "🍓");
    this.spawnParticles(this.actors.noir.x, this.actors.noir.y - 45, "#38bdf8", "✦");

    if (this.dialogTextEl) {
      this.dialogTextEl.textContent = `▶ ${meta.berryQuote}`;
    }
    this.playPokemonChime("kirby");
  }

  spawnParticles(x, y, color, glyph = "✦") {
    for (let i = 0; i < 7; i++) {
      this.particles.push({
        x: x + (Math.random() * 34 - 17),
        y: y + (Math.random() * 18 - 9),
        vx: (Math.random() - 0.5) * 2.3,
        vy: -1.4 - Math.random() * 1.5,
        color,
        glyph,
        life: 0,
        maxLife: 44 + Math.floor(Math.random() * 16),
      });
    }
  }

  playChiptunePartyRiff() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const actx = this.sound?.ctx || new AudioCtx();
      if (actx.state === "suspended") actx.resume().catch(() => {});
      const now = actx.currentTime;
      const riff = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
      riff.forEach((freq, idx) => {
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = idx % 2 === 0 ? "square" : "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.032, now + idx * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.06);
        osc.connect(gain);
        gain.connect(actx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.065);
      });
    } catch (_) {
      // ignore if audio locked
    }
  }

  playPokemonChime(id) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const actx = this.sound?.ctx || new AudioCtx();
      if (actx.state === "suspended") actx.resume().catch(() => {});

      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = "square";

      const freqMap = {
        camilo: [587.33, 783.99, 987.77],
        kirby: [659.25, 880.0, 1174.66, 1318.51],
        noir: [523.25, 659.25, 783.99],
        interact: [523.25, 659.25, 783.99, 1046.5],
      };
      const notes = freqMap[id] || freqMap.camilo;

      osc.connect(gain);
      gain.connect(actx.destination);
      gain.gain.setValueAtTime(0.038, now);

      notes.forEach((f, idx) => {
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
      });
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch (_) {
      // ignore if audio locked
    }
  }

  updatePhysics(dt, now) {
    const GRAVITY = 960;
    const speedMult = now < this.turboUntil ? 1.62 : 1.0;

    // Actualizar vuelo del Dron Pixel Cuadricóptero
    this.drone.phase += dt * 4.2;
    if (now < this.drone.flyingUntil) {
      const targetX = 560 + Math.cos(this.drone.phase * 0.55) * 235;
      const targetY = 238 + Math.sin(this.drone.phase * 1.1) * 68;
      this.drone.x += (targetX - this.drone.x) * Math.min(1, dt * 4.2);
      this.drone.y += (targetY - this.drone.y) * Math.min(1, dt * 4.2);
      this.drone.z += (42 - this.drone.z) * Math.min(1, dt * 5.0);
    } else {
      this.drone.x += (this.drone.homeX - this.drone.x) * Math.min(1, dt * 4.5);
      this.drone.y += (this.drone.homeY - this.drone.y) * Math.min(1, dt * 4.5);
      this.drone.z += (0 - this.drone.z) * Math.min(1, dt * 5.0);
    }

    // Comportamiento autónomo vivo cada pocos segundos
    if (now > this.nextAutonomousEventAt) {
      this.nextAutonomousEventAt = now + 4200 + Math.random() * 2500;
      const roll = Math.random();
      const c = this.actors.camilo;
      const k = this.actors.kirby;
      const n = this.actors.noir;

      if (roll < 0.24) {
        k.onBed = false;
        k.targetX = clamp(c.x + (Math.random() > 0.5 ? 74 : -74), 340, 820);
        k.targetY = clamp(c.y + (Math.random() * 26 - 13), 220, 355);
        k.vz = 260;
        k.bubble = "⭐ Kirby: «¡Poyo! ¿Probamos otro juego o shader, Camilo?»";
        k.bubbleUntil = now + 3500;
        c.facing = k.targetX >= c.x ? 1 : -1;
        c.dir = "down";
        c.emote = "wave";
        c.emoteUntil = now + 2200;
        c.bubble = "👋 «¡Dale Kirby! Este cuarto gamer quedó épico.»";
        c.bubbleUntil = now + 3500;
      } else if (roll < 0.48) {
        k.onBed = true;
        k.targetX = 185 + (Math.random() * 28 - 14);
        k.targetY = 192 + (Math.random() * 18 - 9);
        k.vz = 330;
        k.bubble = "⭐ Kirby: «¡Boing! ¡Cama con luces RGB!»";
        k.bubbleUntil = now + 3500;
      } else if (roll < 0.74) {
        n.targetX = 835 + (Math.random() * 48 - 24);
        n.targetY = 268 + (Math.random() * 34 - 17);
        k.onBed = false;
        k.targetX = 930;
        k.targetY = 290;
        k.danceUntil = now + 2800;
        n.bubble = "🕵️‍♂️ «Kirby entrenando en el tapete DDR.»";
        n.bubbleUntil = now + 3400;
      } else {
        const goDesk = Math.hypot(c.x - 495, c.y - 216) > 45;
        c.targetX = goDesk ? 495 : 490;
        c.targetY = goDesk ? 216 : 292;
        c.isRunning = Math.random() < 0.45;
        c.speed = c.isRunning ? 215 : 150;
        c.dir = goDesk ? "up" : "down";
      }
    }

    const keys = ["camilo", "kirby", "noir"];
    for (const key of keys) {
      const a = this.actors[key];
      const dx = a.targetX - a.x;
      const dy = a.targetY - a.y;
      const dist = Math.hypot(dx, dy);

      a.isWalking = dist > 2.5;
      if (a.isWalking) {
        const baseSpeed = key === "camilo" && dist > 155 ? 215 : a.speed;
        const moveSpeed = baseSpeed * speedMult;
        if (key === "camilo") a.isRunning = moveSpeed >= 190;
        const step = Math.min(dist, moveSpeed * dt);
        a.vx = (dx / dist) * moveSpeed;
        a.vy = (dy / dist) * moveSpeed;
        a.x += (dx / dist) * step;
        a.y += (dy / dist) * step;
        a.facing = dx >= 0 ? 1 : -1;
        a.animTime += dt * speedMult;

        if (now < this.turboUntil && Math.random() < 0.45) {
          this.trailDots.push({
            x: a.x,
            y: a.y + 28,
            color: key === "kirby" ? "#ff4d6d" : key === "noir" ? "#38bdf8" : "#a855f7",
            life: 0,
            maxLife: 16,
          });
        }

        if (key === "camilo") {
          if (Math.abs(dx) > Math.abs(dy) * 0.85) {
            a.dir = dx >= 0 ? "right" : "left";
          } else if (dy < -1.5) {
            a.dir = "up";
          } else {
            a.dir = "down";
          }
        }
      } else {
        a.vx *= 0.7;
        a.vy *= 0.7;
        if (key === "camilo") a.isRunning = false;
        a.animTime += dt * 0.45;
        if (key === "camilo" && a.y < 228 && a.x > 380 && a.x < 700) {
          a.dir = "up";
        }
      }

      const floorZ = key === "kirby" && a.onBed && a.x < 315 && a.y < 258 ? 18 : 0;
      if (a.z > floorZ || a.vz !== 0) {
        a.vz -= GRAVITY * dt;
        a.z += a.vz * dt;
        if (a.z <= floorZ) {
          a.z = floorZ;
          if (key === "kirby" && a.onBed && Math.abs(a.vz) > 80) {
            a.vz = 230;
          } else {
            a.vz = 0;
          }
        }
      }

      const onDdrPad = key === "kirby" && a.x > 895 && a.x < 970 && a.y > 250 && a.y < 325;
      if (!(key === "kirby" && a.onBed) && !onDdrPad) {
        for (const col of ROOM_COLLIDERS) {
          if (a.x > col.x0 && a.x < col.x1 && a.y > col.y0 && a.y < col.y1) {
            const dLeft = Math.abs(a.x - col.x0);
            const dRight = Math.abs(col.x1 - a.x);
            const dBottom = Math.abs(col.y1 - a.y);
            if (dBottom <= dLeft && dBottom <= dRight) {
              a.y = col.y1 + 2;
            } else if (dLeft < dRight) {
              a.x = col.x0 - 2;
            } else {
              a.x = col.x1 + 2;
            }
          }
        }
      }

      a.x = clamp(a.x, 184, 945);
      a.y = clamp(a.y, 194, 392);
    }

    // Separación elástica entre personajes
    const pairs = [
      ["camilo", "kirby"],
      ["camilo", "noir"],
      ["kirby", "noir"],
    ];
    for (const [k1, k2] of pairs) {
      const a1 = this.actors[k1];
      const a2 = this.actors[k2];
      const dx = a2.x - a1.x;
      const dy = a2.y - a1.y;
      const dist = Math.hypot(dx, dy);
      const minSep = 52;
      if (dist > 0.1 && dist < minSep) {
        const push = (minSep - dist) * 0.5;
        const nx = dx / dist;
        const ny = dy / dist;
        a1.x -= nx * push;
        a1.y -= ny * push;
        a2.x += nx * push;
        a2.y += ny * push;
        a1.facing = dx >= 0 ? 1 : -1;
        a2.facing = dx >= 0 ? -1 : 1;
      }
    }
  }

  loop(now) {
    if (!this.isVisible || document.visibilityState !== "visible") {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    if (!this.ctx || !this.canvas) return;
    const hz = this.motion.matches ? 20 : 60;
    if (now - this.lastFrameTime < 1000 / hz - 1) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.updatePhysics(dt, now);
    this.drawPixelRoom(now, dt);
  }

  drawPixelRoom(now, dt) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const t = now * 0.001;
    const theme = this.currentTheme;

    ctx.clearRect(0, 0, W, H);

    // 1. Fondo del Cuarto Pixel Gamer Top-Down
    const bgImg = this.useClassicWoodRoom && this.classicRoomLoaded ? this.classicRoomImg : this.roomImg;
    if (this.roomLoaded || this.classicRoomLoaded) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgImg, 0, 0, W, H);
    } else {
      ctx.fillStyle = "#120b24";
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Animaciones Pixel-Art en Vivo de las 10 Estaciones Gamer
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // A) Tira LED superior del techo + LED bajo la cama + borde RGB del escritorio sincronizados con el Tema RGB!
    ctx.fillStyle = theme.primary;
    ctx.fillRect(36, 24, 840, 4);
    ctx.fillRect(382, 138, 258, 4);
    ctx.fillStyle = theme.secondary;
    ctx.fillRect(62, 244, 242, 4);

    // B) 7 Hexágonos Nanoleaf animados sobre los monitores
    const hexCoords = [
      [420, 42], [444, 36], [468, 42], [492, 36], [516, 42], [456, 52], [480, 52],
    ];
    hexCoords.forEach(([hx, hy], idx) => {
      const pulse = 0.72 + 0.28 * Math.sin(t * 4.5 + idx * 0.9);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = theme.hex[idx % theme.hex.length];
      ctx.fillRect(hx - 8, hy - 6, 16, 12);
    });
    ctx.globalAlpha = 1;

    // C) Cartel "ON AIR" parpadeante + badge en vivo cuando está transmitiendo
    if (this.streamOnAir) {
      const blink = Math.floor(t * 2.6) % 2 === 0;
      ctx.fillStyle = blink ? "#ff2a6d" : "#fb7185";
      ctx.fillRect(596, 40, 8, 8);
    } else {
      ctx.fillStyle = "#334155";
      ctx.fillRect(596, 40, 8, 8);
    }

    // D) Brillo vivo en Monitores Curvos + Ventiladores ARGB de la Torre RTX
    const screenPulse = 0.14 + 0.10 * Math.sin(t * 5);
    ctx.fillStyle = theme.primary;
    ctx.globalAlpha = screenPulse;
    ctx.fillRect(392, 62, 186, 52);
    ctx.globalAlpha = 1;
    // Dos ventiladores ARGB giratorios dentro de la Torre RTX
    ctx.fillStyle = Math.floor(t * 10) % 2 === 0 ? theme.primary : theme.accent;
    ctx.fillRect(614, 86, 10, 10);
    ctx.fillStyle = Math.floor(t * 10) % 2 === 0 ? theme.secondary : theme.primary;
    ctx.fillRect(614, 102, 10, 8);

    // E) Impresora 3D imprimiendo en vivo
    const printHeadX = 696 + Math.round(Math.sin(t * 4.2) * 14);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(printHeadX, 88, 8, 8);
    ctx.fillStyle = Math.floor(t * 4) % 2 === 0 ? "#4ade80" : "#22d3ee";
    ctx.fillRect(700, 126, 10, 4);

    // F) Estrellas fugaces en la Ventana Cyberpunk
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.life += 1;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      if (st.life >= st.maxLife || st.x > 854 || st.y > 90) {
        this.shootingStars.splice(i, 1);
        continue;
      }
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(Math.round(st.x), Math.round(st.y), 6, 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(Math.round(st.x - 6), Math.round(st.y - 2), 6, 2);
    }

    // G) Brillo de las Copas Gran Prix + Pantalla Arcade + Tapete DDR de 4 flechas
    if (Math.floor(t * 3) % 2 === 0) {
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(1024, 96, 6, 6);
      ctx.fillRect(1026, 134, 6, 6);
    }
    const arcadeFast = now < this.arcadeComboUntil ? 16 : 7;
    ctx.fillStyle = `rgba(56, 189, 248, ${0.22 + 0.18 * Math.sin(t * arcadeFast)})`;
    ctx.fillRect(988, 224, 34, 48);

    // Tapete DDR luminoso frente al Arcade
    const ddrActive = Math.floor(t * (now < this.arcadeComboUntil || now < this.partyModeUntil ? 9 : 3)) % 4;
    const ddrArrows = [
      [928, 262, "#f43f5e"],
      [944, 278, "#facc15"],
      [928, 296, "#4ade80"],
      [912, 278, "#38bdf8"],
    ];
    ddrArrows.forEach(([ax, ay, acol], idx) => {
      ctx.fillStyle = idx === ddrActive ? "#ffffff" : acol;
      ctx.fillRect(ax, ay, 12, 10);
    });

    // H) Consola PS5 Pixel & TV Co-Op (barras de vida y destellos VS)
    if (now < this.consoleVsUntil) {
      ctx.fillStyle = Math.floor(t * 12) % 2 === 0 ? "#facc15" : "#f43f5e";
      ctx.fillRect(58, 292, 34, 26);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(62, 298, 12, 14);
    }

    // I) Ecualizador animado del Boombox Chiptune + Pista Disco en la Alfombra Central!
    const eqSpeed = now < this.partyModeUntil ? 15 : 4.5;
    const eqCols = ["#4ade80", "#facc15", "#f43f5e"];
    for (let b = 0; b < 3; b++) {
      const bh = 4 + Math.round(Math.abs(Math.sin(t * eqSpeed + b * 1.3)) * 14);
      ctx.fillStyle = eqCols[b];
      ctx.fillRect(794 + b * 6, 382 - bh, 4, bh);
    }

    if (now < this.partyModeUntil) {
      const discoColors = ["#38bdf8", "#a855f7", "#f43f5e", "#4ade80", "#facc15"];
      for (let gx = 414; gx < 698; gx += 48) {
        for (let gy = 244; gy < 328; gy += 28) {
          const ci = (Math.floor(gx / 48) + Math.floor(gy / 28) + Math.floor(t * 6)) % discoColors.length;
          ctx.fillStyle = discoColors[ci];
          ctx.globalAlpha = 0.22;
          ctx.fillRect(gx, gy, 44, 24);
        }
      }
      ctx.globalAlpha = 1;
    }

    // J) Estelas neón en el suelo cuando el modo Turbo de la Mini-Nevera está activo
    for (let i = this.trailDots.length - 1; i >= 0; i--) {
      const td = this.trailDots[i];
      td.life += 1;
      if (td.life >= td.maxLife) {
        this.trailDots.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = (1 - td.life / td.maxLife) * 0.65;
      ctx.fillStyle = td.color;
      ctx.fillRect(Math.round(td.x - 6), Math.round(td.y), 12, 5);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 3. Ordenar los 3 personajes por profundidad Y (Y-Sorting)
    const renderOrder = [
      this.actors.camilo,
      this.actors.kirby,
      this.actors.noir,
    ].sort((a, b) => a.y - b.y);

    for (const actor of renderOrder) {
      if (actor.id === "camilo") {
        this.drawCamiloGrounded(ctx, actor, now);
      } else if (actor.id === "kirby") {
        this.drawKirbyAnimated(ctx, actor, now);
      } else {
        this.drawNoirAnimated(ctx, actor, now);
      }
    }

    // 4. Dron Pixel Cuadricóptero (dibuja sombra en el suelo + hélices giratorias + haz escáner si vuela)
    this.drawPixelDrone(ctx, now);

    // 5. Retícula Pixel-Art de Hover cuando el usuario apunta a cualquiera de los 10 objetos!
    if (this.hoveredSpot) {
      this.drawSpotHoverReticle(ctx, this.hoveredSpot, now);
    }

    // 6. Partículas Pixel-Art
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += 1;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      ctx.save();
      ctx.font = '900 16px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#090612";
      ctx.strokeText(p.glyph, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.glyph, p.x, p.y);
      ctx.restore();
    }
  }

  drawPixelDrone(ctx, now) {
    const d = this.drone;
    const dx = Math.round(d.x);
    const dy = Math.round(d.y);
    const dz = Math.round(d.z);
    const flying = dz > 3 || now < d.flyingUntil;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (flying) {
      // Haz de escaneo cian bajo el dron y sombra en el piso
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      ctx.moveTo(dx - 6, dy - dz + 6);
      ctx.lineTo(dx + 6, dy - dz + 6);
      ctx.lineTo(dx + 22, dy + 16);
      ctx.lineTo(dx - 22, dy + 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(9, 6, 18, 0.45)";
      ctx.fillRect(dx - 10, dy + 10, 20, 5);
    }

    const by = dy - dz;
    // Brazos y chasis pixel del dron
    ctx.fillStyle = "#090612";
    ctx.fillRect(dx - 14, by - 6, 28, 12);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(dx - 8, by - 4, 16, 8);
    ctx.fillStyle = Math.floor(now * 0.008) % 2 === 0 ? "#38bdf8" : "#ff2a6d";
    ctx.fillRect(dx - 3, by - 2, 6, 4);

    // 4 hélices pixeladas animadas
    const bladeSpan = flying && Math.floor(now * 0.04) % 2 === 0 ? 10 : 5;
    ctx.fillStyle = "#facc15";
    ctx.fillRect(dx - 14 - Math.floor(bladeSpan / 2), by - 7, bladeSpan, 2);
    ctx.fillRect(dx + 14 - Math.floor(bladeSpan / 2), by - 7, bladeSpan, 2);
    ctx.fillRect(dx - 14 - Math.floor(bladeSpan / 2), by + 5, bladeSpan, 2);
    ctx.fillRect(dx + 14 - Math.floor(bladeSpan / 2), by + 5, bladeSpan, 2);
    ctx.restore();
  }

  drawSpotHoverReticle(ctx, spot, now) {
    const pulse = Math.round(Math.sin(now * 0.008) * 2);
    const x0 = spot.x0 - pulse;
    const y0 = spot.y0 - pulse;
    const x1 = spot.x1 + pulse;
    const y1 = spot.y1 + pulse;
    const L = 12;

    ctx.save();
    ctx.strokeStyle = spot.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    // 4 esquinas gamer pixeladas
    ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
    ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x0, y1 - L); ctx.lineTo(x0, y1); ctx.lineTo(x0 + L, y1);
    ctx.moveTo(x1 - L, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - L);
    ctx.stroke();

    // Etiqueta flotante sobre el objeto
    const label = `${spot.icon} ${spot.title} · ${spot.hint}`;
    ctx.font = '900 11px "Chakra Petch", monospace';
    const bw = ctx.measureText(label).width + 18;
    const bx = clamp((x0 + x1) / 2 - bw / 2, 10, this.canvas.width - bw - 10);
    const by = y0 > 38 ? y0 - 28 : y1 + 8;

    ctx.fillStyle = "#090612";
    ctx.fillRect(bx + 3, by + 3, bw, 22);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(bx, by, bw, 22);
    ctx.strokeStyle = spot.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, 22);

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + bw / 2, by + 11);
    ctx.restore();
  }

  drawCamiloGrounded(ctx, a, now) {
    const cx = Math.round(a.x);
    const cy = Math.round(a.y);
    const z = Math.round(a.z);

    const shadowScale = Math.max(0.6, 1 - z * 0.004);
    ctx.save();
    ctx.fillStyle = "rgba(9, 6, 18, 0.56)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, 23 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let row = 4;
    let col = 0;
    const dir = a.dir || "down";

    if (z > 6) {
      row = 4;
      col = 4;
    } else if (a.isWalking) {
      if (a.isRunning) {
        const f = Math.floor(a.animTime * 11.5) % 3;
        if (dir === "down") { row = 2; col = f; }
        else if (dir === "up") { row = 2; col = 3 + f; }
        else if (dir === "left") { row = 3; col = f; }
        else { row = 3; col = 3 + f; }
      } else {
        const walkSeq = [0, 1, 0, 2];
        const f = walkSeq[Math.floor(a.animTime * 8.5) % walkSeq.length];
        if (dir === "down") { row = 0; col = f; }
        else if (dir === "up") { row = 0; col = 3 + f; }
        else if (dir === "left") { row = 1; col = f; }
        else { row = 1; col = 3 + f; }
      }
    } else if ((a.emote && now < (a.emoteUntil || 0)) || now < this.partyModeUntil) {
      if (a.emote === "wave" && now >= this.partyModeUntil) {
        row = 5;
        col = Math.floor(now * 0.004) % 2 === 0 ? 4 : 3;
      } else {
        row = 5;
        col = Math.floor(now * 0.006) % 2 === 0 ? 5 : 4;
      }
    } else if (dir === "up") {
      row = 0;
      col = 3;
    } else if (dir === "left") {
      row = 1;
      col = 0;
    } else if (dir === "right") {
      row = 1;
      col = 3;
    } else {
      row = 4;
      const blinkCycle = now % 3400;
      col = blinkCycle > 3180 ? 2 : Math.floor(now * 0.0018) % 2;
    }

    const drawW = 86;
    const drawH = 108;

    ctx.save();
    ctx.translate(cx, cy - z);
    ctx.imageSmoothingEnabled = false;
    if (this.camiloLoaded) {
      ctx.drawImage(
        this.camiloSheet,
        col * CAMILO_CELL.width,
        row * CAMILO_CELL.height,
        CAMILO_CELL.width,
        CAMILO_CELL.height,
        -drawW / 2,
        -drawH + 40,
        drawW,
        drawH
      );
    }
    ctx.restore();

    const showBubble = now < a.bubbleUntil || this.selectedId === "camilo";
    this.drawPixelActorTag(
      ctx,
      cx,
      cy - z - 78,
      now < this.turboUntil ? "CAMILO · ⚡ TURBO" : "CAMILO · NVL 10",
      "#a855f7",
      showBubble ? a.bubble : null
    );
  }

  drawKirbyAnimated(ctx, a, now) {
    const kx = Math.round(a.x);
    const ky = Math.round(a.y);
    const kz = Math.round(a.z);

    const shadowScale = clamp(1 - kz / 140, 0.45, 1);
    ctx.save();
    ctx.fillStyle = "rgba(9, 6, 18, 0.50)";
    ctx.beginPath();
    ctx.ellipse(kx, ky + 32, 19 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let row = 3;
    let fps = 5;
    if (now < a.spinUntil) {
      row = 5;
      fps = 14;
    } else if (kz > 6) {
      row = 2;
      fps = 9;
    } else if (a.isWalking) {
      row = 0;
      fps = 11;
    } else if (now < (a.danceUntil || 0) || now < this.partyModeUntil) {
      row = 4; // Row 4 = Baile oficial de Kirby!
      fps = 9.5;
    } else {
      row = 3;
      fps = 4.5;
    }

    const col = Math.floor((now * 0.001) * fps) % 8;
    const drawSize = 54;

    ctx.save();
    ctx.translate(kx, ky - kz);
    if (a.facing < 0) {
      ctx.scale(-1, 1);
    }
    ctx.imageSmoothingEnabled = false;
    if (this.kirbyLoaded) {
      ctx.drawImage(
        this.kirbySheet,
        col * KIRBY_CELL.width,
        row * KIRBY_CELL.height,
        KIRBY_CELL.width,
        KIRBY_CELL.height,
        -drawSize / 2,
        -drawSize + 35,
        drawSize,
        drawSize
      );
    }
    ctx.restore();

    const showBubble = now < a.bubbleUntil || this.selectedId === "kirby";
    this.drawPixelActorTag(
      ctx,
      kx,
      ky - kz - 42,
      "KIRBY · NVL 9 ⭐",
      "#ff4d6d",
      showBubble ? a.bubble : null
    );
  }

  drawNoirAnimated(ctx, a, now) {
    const nx = Math.round(a.x);
    const ny = Math.round(a.y);
    const nz = Math.round(a.z);

    ctx.save();
    ctx.fillStyle = "rgba(9, 6, 18, 0.52)";
    ctx.beginPath();
    ctx.ellipse(nx, ny + 36, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (this.noirLoaded) {
      const row = a.isWalking
        ? a.facing >= 0
          ? 1
          : 2
        : this.selectedId === "noir" || now < this.partyModeUntil
          ? 3
          : 0;
      const framesInRow = a.isWalking ? 8 : 6;
      const col = Math.floor((now * 0.001) * (a.isWalking ? 10 : 6)) % framesInRow;
      const drawW = 84;
      const drawH = 90;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        this.noirImg,
        col * NOIR_CELL.width,
        row * NOIR_CELL.height,
        NOIR_CELL.width,
        NOIR_CELL.height,
        Math.round(nx - drawW / 2),
        Math.round(ny - nz - drawH + 40),
        drawW,
        drawH
      );
      ctx.restore();
    }

    const showBubble = now < a.bubbleUntil || this.selectedId === "noir";
    this.drawPixelActorTag(
      ctx,
      nx,
      ny - nz - 58,
      "NOIR · NVL 7 🕷️",
      "#38bdf8",
      showBubble ? a.bubble : null
    );
  }

  drawPixelActorTag(ctx, x, y, badgeText, accentColor, bubbleText) {
    ctx.save();
    ctx.font = '900 10px "Chakra Petch", monospace';
    const tw = ctx.measureText(badgeText).width + 12;
    const bx = Math.round(x - tw / 2);
    const by = Math.round(y);

    ctx.fillStyle = "#090612";
    ctx.fillRect(bx - 2, by - 2, tw + 4, 17);
    ctx.fillStyle = accentColor;
    ctx.fillRect(bx, by, tw, 13);
    ctx.fillStyle = "#090612";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, x, by + 6.5);

    if (bubbleText) {
      ctx.font = '800 11px "Chakra Petch", sans-serif';
      const bw = Math.min(315, ctx.measureText(bubbleText).width + 18);
      const gx = Math.max(
        10,
        Math.min(this.canvas.width - bw - 10, x - bw / 2)
      );
      const gy = Math.max(8, by - 26);

      ctx.fillStyle = "#090612";
      ctx.fillRect(gx + 3, gy + 3, bw, 21);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(gx, gy, bw, 21);
      ctx.strokeStyle = "#090612";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(gx, gy, bw, 21);

      ctx.fillStyle = "#090612";
      ctx.textAlign = "center";
      ctx.fillText(bubbleText, gx + bw / 2, gy + 10.5);
    }
    ctx.restore();
  }
}
