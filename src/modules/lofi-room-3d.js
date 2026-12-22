import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * 5 Temas Pro Gamer RGB que transforman toda la habitación en tiempo real
 */
const RGB_THEMES = [
  {
    id: "cyber",
    labelEs: "RGB: CYBER NEON",
    labelEn: "RGB: CYBER NEON",
    primary: 0xd946ef,
    secondary: 0x38bdf8,
    accent: 0xa855f7,
    nanoPalette: [0xd946ef, 0xa855f7, 0x38bdf8, 0x818cf8],
  },
  {
    id: "rog",
    labelEs: "RGB: ROG CRIMSON",
    labelEn: "RGB: ROG CRIMSON",
    primary: 0xf43f5e,
    secondary: 0xf97316,
    accent: 0xef4444,
    nanoPalette: [0xef4444, 0xf43f5e, 0xf97316, 0xfacc15],
  },
  {
    id: "matrix",
    labelEs: "RGB: MATRIX LIME",
    labelEn: "RGB: MATRIX LIME",
    primary: 0x22c55e,
    secondary: 0xd9ff3f,
    accent: 0x10b981,
    nanoPalette: [0x22c55e, 0x4ade80, 0xd9ff3f, 0x38bdf8],
  },
  {
    id: "synthwave",
    labelEs: "RGB: SYNTH SUNSET",
    labelEn: "RGB: SYNTH SUNSET",
    primary: 0xec4899,
    secondary: 0xfacc15,
    accent: 0xf43f5e,
    nanoPalette: [0xec4899, 0xf43f5e, 0xf97316, 0xfacc15],
  },
  {
    id: "arctic",
    labelEs: "RGB: ARCTIC ICE",
    labelEn: "RGB: ARCTIC ICE",
    primary: 0x38bdf8,
    secondary: 0xe0f2fe,
    accent: 0x60a5fa,
    nanoPalette: [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0x818cf8],
  },
];

/**
 * Metadatos bilingües de los 9 objetos interactivos 3D del Cuarto Gamer
 */
const INTERACT_META = {
  "pc-tower": {
    icon: "🧊",
    es: ["TORRE PC CUSTOM RTX · 3 FANS ARGB", "CLIC PARA CAMBIAR TEMA RGB DEL CUARTO"],
    en: ["CUSTOM RTX PC TOWER · 3 ARGB FANS", "CLICK TO CYCLE FULL-ROOM RGB THEME"],
  },
  nanoleaf: {
    icon: "🔺",
    es: ["PANELES NANOLEAF HEX RGB", "CLIC PARA LANZAR ONDA DE LUZ NEÓN"],
    en: ["NANOLEAF HEX RGB PANELS", "CLICK TO TRIGGER NEON LIGHT WAVE"],
  },
  window: {
    icon: "🪟",
    es: ["VENTANA CYBERPUNK NIGHT CITY", "CLIC PARA ABRIR / CERRAR PERSIANAS 3D"],
    en: ["CYBERPUNK NIGHT CITY WINDOW", "CLICK TO OPEN / CLOSE 3D BLINDS"],
  },
  monitors: {
    icon: "🖥️",
    es: ["SETUP TRIPLE PANTALLA + MIC STREAM", "CLIC PARA CAMBIAR MODO & PANTALLAS"],
    en: ["TRIPLE MONITOR + STREAM MIC SETUP", "CLICK TO SWITCH LIVE APP MODE"],
  },
  "on-air": {
    icon: "🔴",
    es: ["LETRERO NEÓN «ON AIR · STREAM»", "CLIC PARA ACTIVAR / APAGAR MODO STREAM"],
    en: ["NEON 'ON AIR · STREAM' SIGN", "CLICK TO TOGGLE LIVE STREAM LIGHT"],
  },
  arcade: {
    icon: "🕹️",
    es: ["MÁQUINA MULTIVERSE ARCADE 1999", "CLIC PARA INSERTAR MONEDA (1UP TURBO!)"],
    en: ["MULTIVERSE ARCADE CABINET 1999", "CLICK TO INSERT COIN (1UP TURBO!)"],
  },
  ps5: {
    icon: "🎮",
    es: ["ESTACIÓN CONSOLA NEXT-GEN & GAMEPAD", "CLIC PARA ACTIVAR MODO GAMING"],
    en: ["NEXT-GEN CONSOLE & NEON GAMEPAD", "CLICK TO ACTIVATE GAMING MODE"],
  },
  fridge: {
    icon: "🥤",
    es: ["MINI-NEVERA GAMER RGB (12 LATAS)", "CLIC PARA ABRIR / CERRAR PUERTA DE VIDRIO"],
    en: ["RGB GAMER MINI-FRIDGE (12 CANS)", "CLICK TO OPEN / CLOSE GLASS DOOR"],
  },
  camilo: {
    icon: "🧑‍💻",
    es: ["CAMILO ÁLVAREZ · LVL 99 CREATOR", "CLIC PARA ABRIR EXPEDIENTE ¿QUIÉN SOY?"],
    en: ["CAMILO ÁLVAREZ · LVL 99 CREATOR", "CLICK TO OPEN PLAYER DOSSIER"],
  },
};

/**
 * Cojín PlayStation ("PS") sobre la cama 3D
 */
function createPlayStationPillowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 320);
  grad.addColorStop(0, "#241d42");
  grad.addColorStop(1, "#110d22");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(192, 132, 252, 0.07)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 6) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(256, 265);
  ctx.shadowColor = "rgba(192, 132, 252, 0.85)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#f3e8ff";

  ctx.beginPath();
  ctx.roundRect(-38, -115, 34, 185, 6);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-4, -115);
  ctx.bezierCurveTo(75, -115, 78, -22, -4, -22);
  ctx.lineTo(-4, -50);
  ctx.bezierCurveTo(36, -50, 36, -86, -4, -86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#c084fc";
  ctx.beginPath();
  ctx.moveTo(-110, 42);
  ctx.lineTo(-42, 16);
  ctx.lineTo(-42, 36);
  ctx.lineTo(-76, 50);
  ctx.lineTo(78, 12);
  ctx.lineTo(112, 28);
  ctx.lineTo(36, 62);
  ctx.lineTo(36, 40);
  ctx.lineTo(68, 28);
  ctx.lineTo(-82, 64);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Horizonte Nocturno Cyberpunk detrás de la ventana con persianas 3D
 */
function createCyberpunkSkylineTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  const sky = ctx.createLinearGradient(0, 0, 0, 384);
  sky.addColorStop(0, "#050316");
  sky.addColorStop(0.45, "#140934");
  sky.addColorStop(0.82, "#2e1052");
  sky.addColorStop(1, "#0ea5e9");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 384);

  // Luna ciber-cian suave
  const moonGrad = ctx.createRadialGradient(390, 84, 6, 390, 84, 68);
  moonGrad.addColorStop(0, "#f0f9ff");
  moonGrad.addColorStop(0.35, "rgba(125, 211, 252, 0.85)");
  moonGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = moonGrad;
  ctx.fillRect(310, 10, 160, 155);

  // Estrellas
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  for (let i = 0; i < 48; i++) {
    const sx = (i * 97) % 500;
    const sy = (i * 53) % 190;
    ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.5, i % 3 === 0 ? 2 : 1.5);
  }

  // Rascacielos lejanos y cercanos con ventanas neón encendidas
  const buildings = [
    [10, 145, 58, 240, "#0c0720", "#38bdf8"],
    [62, 110, 68, 275, "#110a2a", "#e879f9"],
    [124, 162, 52, 222, "#0b061c", "#38bdf8"],
    [170, 92, 76, 292, "#130b2e", "#f43f5e"],
    [240, 136, 62, 248, "#0d0822", "#a855f7"],
    [296, 118, 70, 266, "#100928", "#38bdf8"],
    [360, 152, 58, 232, "#0c0720", "#d9ff3f"],
    [412, 98, 86, 286, "#120a2c", "#ec4899"],
  ];

  buildings.forEach(([bx, by, bw, bh, bodyCol, winCol], bIdx) => {
    ctx.fillStyle = bodyCol;
    ctx.fillRect(bx, by, bw, bh);
    // Borde superior luminoso neón
    ctx.fillStyle = winCol;
    ctx.fillRect(bx, by, bw, 3);
    // Ventanas encendidas
    for (let wy = by + 12; wy < 370; wy += 12) {
      for (let wx = bx + 7; wx < bx + bw - 8; wx += 11) {
        if ((wx * 7 + wy * 13 + bIdx * 5) % 5 !== 0) {
          ctx.fillStyle = (wx + wy) % 3 === 0 ? winCol : "rgba(224, 242, 254, 0.65)";
          ctx.fillRect(wx, wy, 5, 6);
        }
      }
    }
  });

  // Valla holográfica neón
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.strokeRect(182, 128, 52, 26);
  ctx.fillStyle = "rgba(56, 189, 248, 0.24)";
  ctx.fillRect(182, 128, 52, 26);
  ctx.fillStyle = "#f0abfc";
  ctx.font = "900 11px monospace";
  ctx.fillText("CYBER", 191, 145);

  // Lluvia diagonal sutil
  ctx.strokeStyle = "rgba(186, 230, 253, 0.18)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 65; i++) {
    const rx = (i * 79) % 512;
    const ry = (i * 61) % 360;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 24);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pantalla CRT animada para la Máquina Arcade Retro ("MULTIVERSE ARCADE")
 */
function createArcadeScreenController() {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  let lastT = -1;

  function update(time, turboUntil = 0) {
    const isTurbo = time < turboUntil;
    if (lastT >= 0 && time - lastT < (isTurbo ? 0.06 : 0.14)) return;
    lastT = time;

    ctx.fillStyle = "#080318";
    ctx.fillRect(0, 0, 192, 160);

    // Sol Synthwave
    const sunGrad = ctx.createLinearGradient(0, 22, 0, 86);
    sunGrad.addColorStop(0, "#facc15");
    sunGrad.addColorStop(1, "#ec4899");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(96, 62, 30, 0, Math.PI * 2);
    ctx.fill();

    // Franjas del sol
    ctx.fillStyle = "#080318";
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(62, 62 + s * 7, 68, 2.5);
    }

    // Rejilla perspectiva neón en movimiento
    ctx.fillStyle = "#0b0422";
    ctx.fillRect(0, 84, 192, 76);
    ctx.strokeStyle = isTurbo ? "#d9ff3f" : "#38bdf8";
    ctx.lineWidth = 1.4;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(96 + i * 7, 84);
      ctx.lineTo(96 + i * 32, 160);
      ctx.stroke();
    }
    const scroll = ((time * (isTurbo ? 3.5 : 1.4)) % 1) * 16;
    for (let y = 86 + scroll; y < 160; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(192, y);
      ctx.stroke();
    }

    // Nave pixel-art del jugador
    const shipX = 96 + Math.sin(time * (isTurbo ? 6 : 2.5)) * 34;
    ctx.fillStyle = isTurbo ? "#4ade80" : "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(shipX, 122);
    ctx.lineTo(shipX - 13, 140);
    ctx.lineTo(shipX + 13, 140);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(isTurbo ? "★ 1UP TURBO! ★" : "INSERT COIN", 96, 18);

    texture.needsUpdate = true;
  }

  update(0, 0);
  return { texture, update };
}

/**
 * Letrero luminoso "ON AIR · LIVE" para la pared del Streamer
 */
function createOnAirSignTexture(isOn = true) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isOn ? "#26060d" : "#0e0a1a";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = isOn ? "#fb7185" : "#475569";
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);

  ctx.fillStyle = isOn ? "#ef4444" : "#475569";
  ctx.beginPath();
  ctx.arc(46, 48, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isOn ? "#fff1f2" : "#64748b";
  ctx.font = "900 32px 'Chakra Petch', monospace";
  ctx.textAlign = "left";
  ctx.fillText("ON AIR", 74, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Controlador de pantallas (Ultrawide Principal, Monitor Vertical de Código/Chat y Laptop)
 */
function createMonitorScreenController(variant = "main") {
  const canvas = document.createElement("canvas");
  if (variant === "vertical") {
    canvas.width = 180;
    canvas.height = 300;
  } else if (variant === "laptop") {
    canvas.width = 256;
    canvas.height = 170;
  } else {
    canvas.width = 416;
    canvas.height = 224;
  }
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  let lastDrawTime = -1;
  let lastMode = "";

  function update(time, mode = "coding", keyPulse = 0) {
    if (lastDrawTime >= 0 && mode === lastMode && time - lastDrawTime < 0.1) {
      return;
    }
    lastDrawTime = time;
    lastMode = mode;
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    if (mode === "gaming") {
      grad.addColorStop(0, "#ec4899");
      grad.addColorStop(0.5, "#6b21a8");
      grad.addColorStop(1, "#140526");
    } else if (mode === "design") {
      grad.addColorStop(0, "#0284c7");
      grad.addColorStop(0.5, "#312e81");
      grad.addColorStop(1, "#0f0724");
    } else {
      grad.addColorStop(0, "#a855f7");
      grad.addColorStop(0.55, "#4c1d95");
      grad.addColorStop(1, "#120424");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }

    if (variant === "vertical") {
      // Monitor vertical: código vivo + barras de chat/terminal
      ctx.fillStyle = "rgba(8, 5, 20, 0.72)";
      ctx.fillRect(10, 12, w - 20, h - 24);
      const colors = ["#38bdf8", "#d9ff3f", "#f472b6", "#c084fc", "#4ade80"];
      for (let i = 0; i < 14; i++) {
        const wave = Math.sin(time * 4.2 + i * 0.8) * 0.5 + 0.5;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(20, 24 + i * 18, 28 + wave * (w - 68), 7);
      }
      texture.needsUpdate = true;
      return;
    }

    const barCount = variant === "laptop" ? 7 : 10;
    ctx.fillStyle = mode === "gaming" ? "rgba(56, 189, 248, 0.46)" : "rgba(217, 255, 63, 0.36)";
    for (let i = 0; i < barCount; i++) {
      const wave = Math.sin(time * 5.2 + i * 0.9) * 0.5 + 0.5;
      const bw = (variant === "laptop" ? 54 : 108) * (0.35 + wave * 0.65 + keyPulse * 0.35);
      ctx.fillRect(22, 24 + i * 19, bw, 7);
    }

    // Logo central "G" + retícula 3D
    ctx.save();
    const pulseScale = 1 + Math.sin(time * 3) * 0.028 + keyPulse * 0.06;
    ctx.translate(w * 0.56, h * 0.48);
    ctx.scale(pulseScale, pulseScale);

    const rOuter = variant === "laptop" ? 30 : 46;
    const rInner = variant === "laptop" ? 18 : 28;
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = variant === "laptop" ? 8 : 14;
    ctx.fillStyle = "#fdf4ff";

    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0.28 * Math.PI, 1.72 * Math.PI, false);
    ctx.arc(0, 0, rInner, 1.72 * Math.PI, 0.28 * Math.PI, true);
    ctx.closePath();
    ctx.fill();

    const barW = rOuter * 0.72;
    const barH = rOuter - rInner;
    ctx.fillRect(0, -barH * 0.45, barW, barH);
    ctx.fillRect(barW - barH, -barH * 0.45, barH, rOuter * 0.68);
    ctx.restore();

    // Barra inferior de estado gamer
    ctx.fillStyle = "rgba(10, 4, 22, 0.74)";
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = mode === "gaming" ? "#f43f5e" : mode === "design" ? "#38bdf8" : "#d9ff3f";
    ctx.fillRect(14, h - 15, 76, 6);

    texture.needsUpdate = true;
  }

  update(0, "coding", 0);
  return { texture, update };
}

/**
 * STAGE 07: CUARTO PRO GAMER & CREATIVE STUDIO 3D CON 9 OBJETOS INTERACTIVOS
 */
export class LofiRoom3DController {
  constructor({ canvas, statusLabelEl, soundEngine }) {
    this.canvas = canvas;
    this.statusLabelEl = statusLabelEl;
    this.sound = soundEngine;

    this.mode = "coding"; // "coding" | "gaming" | "design"
    this.themeIdx = 0;
    this.cameraZoomed = false;
    this.bioOpen = false;
    this.windowOpen = true; // Abierta parcialmente al inicio para mostrar la ciudad Cyberpunk
    this.windowOpenProgress = 0.68;
    this.fridgeOpen = false;
    this.fridgeAngle = 0;
    this.onAirActive = true;
    this.arcadeTurboUntil = 0;
    this.nanoWaveAt = -10;

    this.keyEnergy = 0;
    this.lastFrameSwitch = 0;
    this.currentPoseKey = "typing1";
    this.nextBlinkAt = 2.4;
    this.blinkUntil = 0;

    this.pointerTarget = new THREE.Vector2(0, 0);
    this.pointerCurrent = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2(-10, -10);
    this.hoveredInteractId = null;
    this.pointerDownPos = { x: 0, y: 0 };

    this.isVisible = false;
    this.propsLoaded = false;
    this.rafId = 0;

    this.clock = new THREE.Clock();
    this.rgbKeyMeshes = [];
    this.floatingVines = [];
    this.funkoHeads = [];
    this.typingParticles = [];
    this.nanoleafPanels = [];
    this.pcFanRotors = [];
    this.windowSlats = [];
    this.interactiveTargets = [];

    this.tooltipEl = document.getElementById("lofi-interact-tooltip");
    this.tooltipIconEl = document.getElementById("lofi-tooltip-icon");
    this.tooltipTitleEl = document.getElementById("lofi-tooltip-title");
    this.tooltipActionEl = document.getElementById("lofi-tooltip-action");
    this.rgbBtnEl = document.getElementById("btn-lofi-rgb-cycle");
    this.rgbLabelEl = document.getElementById("lofi-rgb-label");

    this.initScene();
    this.buildVaultShell();
    this.buildNeonPerimeter();
    this.buildLeftBedAndGamepad();
    this.buildRetroArcadeAndConsole();
    this.buildCenterWindowAndRug();
    this.buildNanoleafAndOnAirWall();
    this.buildRightDeskAndFridge();
    this.buildAnimatedCamiloInChair();

    this.bindInteractions();
    this.motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    this.animate = this.animate.bind(this);
    this.observeVisibility();

    const prewarm = () => {
      if (document.hidden || this.isVisible || this.previousDraw || !this.renderer) return;
      // Warm shaders only. Drawing an invisible room would compete with the gallery.
      this.renderer.compileAsync?.(this.scene, this.camera).catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(prewarm, { timeout: 1800 });
    } else {
      setTimeout(prewarm, 900);
    }
  }

  tagInteractive(obj, interactId) {
    if (!obj) return obj;
    obj.userData.interactId = interactId;
    obj.traverse?.((c) => {
      c.userData.interactId = interactId;
    });
    this.interactiveTargets.push(obj);
    return obj;
  }

  startLoop() {
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(this.animate);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.hideTooltip();
  }

  observeVisibility() {
    if (!("IntersectionObserver" in window) || !this.canvas) {
      this.isVisible = true;
      if (!this.propsLoaded) {
        this.propsLoaded = true;
        this.loadDownloadedRoomProps();
      }
      this.startLoop();
      return;
    }
    const target = this.canvas.closest("section") || this.canvas;
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    const preloadObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !this.propsLoaded) {
          this.propsLoaded = true;
          this.loadDownloadedRoomProps();
          preloadObs.disconnect();
        }
      },
      { root: scrollRoot, rootMargin: "900px 0px" }
    );
    preloadObs.observe(target);

    const obs = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = entry.isIntersecting;
        if (this.isVisible && document.visibilityState === "visible") {
          this.startLoop();
        } else {
          this.stopLoop();
        }
      },
      { root: scrollRoot, threshold: 0.05 }
    );
    obs.observe(target);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.isVisible) {
        this.startLoop();
      } else {
        this.stopLoop();
      }
    });
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.stopLoop();
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.handleResize?.();
      if (this.isVisible) this.startLoop();
    });
    this.resolutionScale = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this._desiredPos = new THREE.Vector3();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06030d);
    this.scene.fog = new THREE.FogExp2(0x06030d, 0.017);

    this.camera = new THREE.PerspectiveCamera(39, 16 / 9, 0.1, 100);
    this.baseCamPos = new THREE.Vector3(0, 3.42, 11.35);
    this.baseLookAt = new THREE.Vector3(0, 3.10, -0.35);
    this.zoomCamPos = new THREE.Vector3(1.55, 2.88, 6.15);
    this.zoomLookAt = new THREE.Vector3(3.15, 2.48, -0.25);
    // Dedicated mobile presets: auto-focus directly on Camilo & his 3D desk setup!
    this.mobilePortraitCamPos = new THREE.Vector3(2.05, 3.02, 6.85);
    this.mobilePortraitLookAt = new THREE.Vector3(3.15, 2.55, -0.35);
    this.mobileLandscapeCamPos = new THREE.Vector3(1.55, 2.95, 6.35);
    this.mobileLandscapeLookAt = new THREE.Vector3(3.05, 2.48, -0.30);
    this.bioCamPos = new THREE.Vector3(-0.95, 2.95, 7.65);
    this.bioLookAt = new THREE.Vector3(0.45, 2.38, -0.15);

    this.gltfLoader = new GLTFLoader();

    const initTarget = this.getActiveCameraTarget();
    this.currentCamPos = initTarget.pos.clone();
    this.currentLookAt = initTarget.look.clone();
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);

    const loader = new THREE.TextureLoader();
    const loadTex = (url, repeatX = 1, repeatY = 1) => {
      const t = loader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX, repeatY);
      return t;
    };

    const wallBunkerTex = loadTex("/assets/room-textures/tex-wall-bunker.png", 2, 1);
    const floorTilesTex = loadTex("/assets/room-textures/tex-floor-tiles.png", 3, 2);
    const vaultSteelTex = loadTex("/assets/room-textures/tex-vault-steel.png", 2, 2);
    const shagFurTex = loadTex("/assets/room-textures/tex-shag-fur.png", 2, 2);
    const deskCarbonTex = loadTex("/assets/room-textures/tex-desk-carbon.png", 2, 2);
    this.gameOnPosterTex = loadTex("/assets/room-textures/prop-game-on-poster.png", 1, 1);

    this.mats = {
      vaultConcrete: new THREE.MeshStandardMaterial({
        map: vaultSteelTex,
        color: 0x7c7291,
        roughness: 0.82,
        metalness: 0.25,
        flatShading: true,
      }),
      vaultSteel: new THREE.MeshStandardMaterial({
        map: vaultSteelTex,
        color: 0x9b8fb2,
        roughness: 0.44,
        metalness: 0.68,
        flatShading: true,
      }),
      wallPurple: new THREE.MeshStandardMaterial({
        map: wallBunkerTex,
        color: 0xc4b5fd,
        roughness: 0.76,
        metalness: 0.1,
        flatShading: true,
      }),
      wallDark: new THREE.MeshStandardMaterial({
        map: vaultSteelTex,
        color: 0x584a70,
        roughness: 0.8,
        metalness: 0.18,
        flatShading: true,
      }),
      floorTile: new THREE.MeshStandardMaterial({
        map: floorTilesTex,
        color: 0xb8a5f8,
        roughness: 0.36,
        metalness: 0.34,
      }),
      neonPurple: new THREE.MeshStandardMaterial({
        color: 0xf0abfc,
        emissive: 0xd946ef,
        emissiveIntensity: 3.4,
        roughness: 0.2,
      }),
      neonViolet: new THREE.MeshStandardMaterial({
        color: 0xe9d5ff,
        emissive: 0xa855f7,
        emissiveIntensity: 2.9,
        roughness: 0.2,
      }),
      neonCyan: new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 3.1,
        roughness: 0.2,
      }),
      warmLamp: new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 2.2,
      }),
      bedThrow: new THREE.MeshStandardMaterial({
        map: shagFurTex,
        color: 0xd8b4fe,
        roughness: 0.94,
        metalness: 0.02,
        flatShading: true,
      }),
      rugShag: new THREE.MeshStandardMaterial({
        map: shagFurTex,
        color: 0xc4b5fd,
        roughness: 0.95,
        metalness: 0.02,
        flatShading: true,
      }),
      deskMatte: new THREE.MeshStandardMaterial({
        map: deskCarbonTex,
        color: 0x64748b,
        roughness: 0.42,
        metalness: 0.45,
        flatShading: true,
      }),
      obsidianChassis: new THREE.MeshStandardMaterial({
        color: 0x11131f,
        roughness: 0.32,
        metalness: 0.72,
      }),
      whiteConsole: new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.28,
        metalness: 0.15,
      }),
      plantPot: new THREE.MeshStandardMaterial({
        map: vaultSteelTex,
        color: 0x6b5b82,
        roughness: 0.75,
        flatShading: true,
      }),
      plantLeaf: new THREE.MeshStandardMaterial({
        color: 0x2e6f40,
        roughness: 0.72,
        flatShading: true,
      }),
      plantLeafBright: new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        roughness: 0.78,
        flatShading: true,
      }),
    };

    const hemi = new THREE.HemisphereLight(0xe9d5ff, 0x1a0e30, 1.25);
    this.scene.add(hemi);

    this.ceilingLight = new THREE.PointLight(0xe9d5ff, 14, 17, 1.5);
    this.ceilingLight.position.set(-0.2, 6.3, 0.2);
    this.ceilingLight.castShadow = false;
    this.roomGroup.add(this.ceilingLight);

    const keyShadowLight = new THREE.DirectionalLight(0xe9d5ff, 0.68);
    keyShadowLight.position.set(-1.5, 7.5, 3.2);
    keyShadowLight.castShadow = true;
    keyShadowLight.shadow.mapSize.set(512, 512);
    keyShadowLight.shadow.camera.near = 1;
    keyShadowLight.shadow.camera.far = 18;
    keyShadowLight.shadow.camera.left = -7;
    keyShadowLight.shadow.camera.right = 7;
    keyShadowLight.shadow.camera.top = 7;
    keyShadowLight.shadow.camera.bottom = -4;
    keyShadowLight.shadow.bias = -0.002;
    this.roomGroup.add(keyShadowLight);

    this.leftNeonLight = new THREE.PointLight(0xd946ef, 22, 12, 1.6);
    this.leftNeonLight.position.set(-5.6, 4.4, 0.8);
    this.roomGroup.add(this.leftNeonLight);

    this.rightDeskLight = new THREE.PointLight(0xa855f7, 26, 13, 1.6);
    this.rightDeskLight.position.set(4.2, 3.8, 0.4);
    this.roomGroup.add(this.rightDeskLight);

    this.fridgeLight = new THREE.PointLight(0x38bdf8, 16, 6.5, 1.7);
    this.fridgeLight.position.set(5.35, 1.15, 2.25);
    this.roomGroup.add(this.fridgeLight);

    this.handleResize();
  }

  addBox(mat, pos, size, parent = this.roomGroup, rot = [0, 0, 0], castShadow = true) {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  buildVaultShell() {
    const W = 14.4;
    const H = 6.9;
    const D = 7.6;

    this.addBox(this.mats.floorTile, [0, -0.15, 0], [W, 0.3, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.wallDark, [0, H + 0.15, 0], [W, 0.3, D], this.roomGroup, [0, 0, 0], false);

    // Pared trasera con paneles acústicos gamer 3D en los laterales
    this.addBox(this.mats.wallPurple, [0, H / 2, -D / 2], [W, H, 0.3], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.wallPurple, [-W / 2, H / 2, 0], [0.3, H, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.wallPurple, [W / 2, H / 2, 0], [0.3, H, D], this.roomGroup, [0, 0, 0], false);

    // Paneles acústicos estriados Pro-Studio detrás del escritorio (1 solo InstancedMesh = 1 draw call!)
    const slatGeo = new THREE.BoxGeometry(0.09, 3.8, 0.05);
    const slatInst = new THREE.InstancedMesh(slatGeo, this.mats.obsidianChassis, 18);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 18; i++) {
      dummy.position.set(2.35 + i * 0.24, 3.55, -D / 2 + 0.18);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      slatInst.setMatrixAt(i, dummy.matrix);
    }
    slatInst.instanceMatrix.needsUpdate = true;
    this.roomGroup.add(slatInst);

    const frameZ = D / 2 + 0.12;
    this.addBox(this.mats.vaultSteel, [0, H + 0.42, frameZ], [W + 1.4, 0.65, 0.55]);
    this.addBox(this.mats.vaultSteel, [0, -0.45, frameZ], [W + 1.4, 0.65, 0.55]);
    this.addBox(this.mats.vaultSteel, [-W / 2 - 0.42, H / 2, frameZ], [0.65, H + 1.5, 0.55]);
    this.addBox(this.mats.vaultSteel, [W / 2 + 0.42, H / 2, frameZ], [0.65, H + 1.5, 0.55]);

    for (const bx of [-4.4, 0, 4.4]) {
      this.addBox(this.mats.vaultConcrete, [bx, -0.62, frameZ - 0.05], [2.4, 0.26, 0.45]);
      this.addBox(this.mats.warmLamp, [bx, -0.58, frameZ + 0.04], [2.05, 0.09, 0.12]);
    }

    this.addBox(this.mats.vaultSteel, [-0.2, H - 0.18, -0.2], [2.2, 0.28, 1.1]);
    this.addBox(this.mats.warmLamp, [-0.2, H - 0.33, -0.2], [1.85, 0.05, 0.78]);

    const pipeGeo = new THREE.CylinderGeometry(0.11, 0.11, 6.2, 10);
    pipeGeo.rotateZ(Math.PI / 2);
    const pipeMesh = new THREE.Mesh(pipeGeo, this.mats.vaultSteel);
    pipeMesh.position.set(-0.6, H - 0.14, -0.85);
    this.roomGroup.add(pipeMesh);
  }

  buildNeonPerimeter() {
    const W = 14.1;
    const H = 6.72;
    const D = 7.3;

    this.addBox(this.mats.neonPurple, [0, H, -D / 2], [W, 0.09, 0.09], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-W / 2, H, 0], [0.09, 0.09, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [W / 2, H, 0], [0.09, 0.09, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0.4, 0.09, -D / 2 + 0.05], [8.8, 0.07, 0.07], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-W / 2 + 0.04, 2.1, 3.25], [0.08, 4.1, 0.08], this.roomGroup, [0, 0, 0], false);
  }

  buildLeftBedAndGamepad() {
    const padGroup = new THREE.Group();
    padGroup.position.set(-6.98, 4.95, 0.95);
    padGroup.rotation.y = Math.PI / 2;
    padGroup.rotation.z = 0.08;
    this.roomGroup.add(padGroup);

    const tubeMat = this.mats.neonPurple;
    this.addBox(tubeMat, [0, 0.52, 0], [1.25, 0.07, 0.07], padGroup, [0, 0, 0], false);
    this.addBox(tubeMat, [0, -0.22, 0], [0.58, 0.07, 0.07], padGroup, [0, 0, 0], false);
    this.addBox(tubeMat, [-0.78, 0.05, 0], [0.07, 0.95, 0.07], padGroup, [0, 0, 0.26], false);
    this.addBox(tubeMat, [-0.52, -0.38, 0], [0.07, 0.48, 0.07], padGroup, [0, 0, -0.55], false);
    this.addBox(tubeMat, [0.78, 0.05, 0], [0.07, 0.95, 0.07], padGroup, [0, 0, -0.26], false);
    this.addBox(tubeMat, [0.52, -0.38, 0], [0.07, 0.48, 0.07], padGroup, [0, 0, 0.55], false);
    this.addBox(this.mats.neonCyan, [-0.42, 0.16, 0.02], [0.28, 0.06, 0.06], padGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [-0.42, 0.16, 0.02], [0.06, 0.28, 0.06], padGroup, [0, 0, 0], false);
    for (const [bx, by] of [
      [0.42, 0.3],
      [0.56, 0.16],
      [0.42, 0.02],
      [0.28, 0.16],
    ]) {
      this.addBox(this.mats.neonCyan, [bx, by, 0.02], [0.08, 0.08, 0.06], padGroup, [0, 0, Math.PI / 4], false);
    }
    // Hitbox invisible cómodo para clic sobre el letrero Gamepad
    const padHit = this.addBox(
      new THREE.MeshBasicMaterial({ visible: false }),
      [0, 0.05, 0.05],
      [1.9, 1.3, 0.25],
      padGroup,
      [0, 0, 0],
      false
    );
    this.tagInteractive(padHit, "ps5");

    const bedGroup = new THREE.Group();
    bedGroup.position.set(-4.55, 0, 0.55);
    this.roomGroup.add(bedGroup);

    this.addBox(this.mats.neonPurple, [-2.42, 2.84, 0], [0.08, 0.08, 4.35], bedGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [0.05, 0.08, 2.15], [4.45, 0.06, 0.06], bedGroup, [0, 0, 0], false);

    this.gltfLoader.load(
      "/assets/lofi-room/bed-3d.glb",
      (gltf) => {
        const bedRoot = gltf.scene;
        bedRoot.scale.set(2.22, 2.48, 2.3);
        bedRoot.position.set(-0.06, 0.02, 0);
        bedRoot.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = false;
            child.receiveShadow = true;
          }
        });
        bedGroup.add(bedRoot);
      },
      undefined,
      () => {}
    );

    const psPillowTex = createPlayStationPillowTexture();
    const psPillowMat = new THREE.MeshStandardMaterial({
      map: psPillowTex,
      roughness: 0.68,
      metalness: 0.1,
    });
    this.addBox(psPillowMat, [-0.86, 1.72, -1.16], [0.24, 0.64, 0.72], bedGroup, [0.14, 0.42, -0.34]);

    this.buildShelfWithProps({
      pos: [-6.65, 4.4, -2.45],
      size: [0.62, 0.1, 1.75],
      funkoOffsets: [
        [0.05, -0.35, Math.PI / 2],
        [0.05, 0.28, Math.PI / 2],
      ],
      vinePos: [0.1, 0.72],
    });
    this.buildShelfWithProps({
      pos: [-4.55, 4.65, -3.42],
      size: [2.05, 0.1, 0.55],
      funkoOffsets: [
        [-0.62, 0.05, 0],
        [0.0, 0.05, 0],
        [0.62, 0.05, 0],
      ],
      vinePos: [0.85, 0.08],
    });
  }

  /**
   * Figuras coleccionables estilizadas tipo Mecha / Cyber-Bot con visores LED luminosos
   */
  buildShelfWithProps({ pos, size, funkoOffsets = [], vinePos = null }) {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);
    this.roomGroup.add(group);

    this.addBox(this.mats.obsidianChassis, [0, 0, 0], size, group);
    this.addBox(
      this.mats.neonViolet,
      [0, -size[1] * 0.65, 0],
      [size[0] * 0.92, 0.04, size[2] * 0.92],
      group,
      [0, 0, 0],
      false
    );

    const armorColors = [0x38bdf8, 0xf43f5e, 0xa855f7, 0xfacc15, 0x4ade80];
    funkoOffsets.forEach(([fx, fz, rotY], idx) => {
      const fig = new THREE.Group();
      fig.position.set(fx, size[1] * 0.5, fz);
      fig.rotation.y = rotY || 0;
      group.add(fig);

      const armorMat = new THREE.MeshStandardMaterial({
        color: armorColors[idx % armorColors.length],
        roughness: 0.35,
        metalness: 0.55,
      });
      // Pedestal + Torso + Casco Mecha con Visor Neón
      this.addBox(this.mats.obsidianChassis, [0, 0.03, 0], [0.24, 0.05, 0.24], fig, [0, 0, 0], false);
      this.addBox(armorMat, [0, 0.16, 0], [0.19, 0.22, 0.16], fig, [0, 0, 0], false);

      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.41, 0);
      fig.add(headGroup);
      this.addBox(this.mats.whiteConsole, [0, 0, 0], [0.30, 0.26, 0.26], headGroup, [0, 0, 0], false);
      // Visor ciberpunk luminoso + auriculares laterales
      this.addBox(this.mats.neonCyan, [0, 0.01, 0.135], [0.23, 0.09, 0.02], headGroup, [0, 0, 0], false);
      this.addBox(armorMat, [-0.165, 0.01, 0], [0.04, 0.14, 0.14], headGroup, [0, 0, 0], false);
      this.addBox(armorMat, [0.165, 0.01, 0], [0.04, 0.14, 0.14], headGroup, [0, 0, 0], false);

      this.funkoHeads.push({ mesh: headGroup, phase: idx * 1.4 + pos[0] });
    });

    if (vinePos) {
      const [vx, vz] = vinePos;
      const plantGroup = new THREE.Group();
      plantGroup.position.set(vx, size[1] * 0.5, vz);
      group.add(plantGroup);

      const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.26, 7), this.mats.plantPot);
      potMesh.position.y = 0.13;
      plantGroup.add(potMesh);

      const vineStrand = new THREE.Group();
      vineStrand.position.set(0, 0.18, 0.14);
      plantGroup.add(vineStrand);
      for (let v = 0; v < 6; v++) {
        this.addBox(
          v % 2 === 0 ? this.mats.plantLeaf : this.mats.plantLeafBright,
          [(v % 2 === 0 ? 1 : -1) * 0.04, -v * 0.16, 0],
          [0.12, 0.14, 0.06],
          vineStrand,
          [0.2, v * 0.4, 0],
          false
        );
      }
      this.floatingVines.push({ mesh: vineStrand, phase: pos[0] + pos[1] });
    }
  }

  /**
   * 🕹️ NUEVA MÁQUINA ARCADE RETRO 1999 + ESTACIÓN CONSOLA NEXT-GEN PS5 (INTERACTIVOS!)
   */
  buildRetroArcadeAndConsole() {
    // 1. Máquina Arcade completa junto a la ventana (izquierda-centro)
    const arcGroup = new THREE.Group();
    arcGroup.position.set(-2.95, 0, -2.92);
    arcGroup.rotation.y = 0.22;
    this.roomGroup.add(arcGroup);

    // Cuerpo lateral y gabinete arcade
    this.addBox(this.mats.obsidianChassis, [0, 1.35, 0], [1.18, 2.7, 1.05], arcGroup);
    this.addBox(this.mats.neonPurple, [-0.60, 1.35, 0.52], [0.04, 2.68, 0.05], arcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [0.60, 1.35, 0.52], [0.04, 2.68, 0.05], arcGroup, [0, 0, 0], false);

    // Marquesina superior iluminada ("MULTIVERSE ARCADE")
    this.arcadeMarqueeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd946ef,
      emissiveIntensity: 2.8,
    });
    this.addBox(this.arcadeMarqueeMat, [0, 2.52, 0.46], [1.1, 0.30, 0.16], arcGroup, [0.18, 0, 0], false);

    // Pantalla CRT animada del Arcade
    this.arcadeScreenCtrl = createArcadeScreenController();
    const arcScreenMat = new THREE.MeshBasicMaterial({ map: this.arcadeScreenCtrl.texture });
    this.addBox(arcScreenMat, [0, 1.84, 0.46], [0.92, 0.76, 0.04], arcGroup, [-0.22, 0, 0], false);

    // Panel de control con joystick rojo y 6 botones neón
    this.addBox(this.mats.deskMatte, [0, 1.28, 0.62], [1.14, 0.14, 0.48], arcGroup, [0.15, 0, 0]);
    this.addBox(this.mats.vaultSteel, [-0.28, 1.42, 0.64], [0.03, 0.16, 0.03], arcGroup, [0, 0, 0], false);
    const joyBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.6 })
    );
    joyBall.position.set(-0.28, 1.51, 0.64);
    arcGroup.add(joyBall);

    const btnCols = [0x38bdf8, 0xd9ff3f, 0xf43f5e];
    for (let b = 0; b < 6; b++) {
      const bm = new THREE.MeshStandardMaterial({
        color: btnCols[b % 3],
        emissive: btnCols[b % 3],
        emissiveIntensity: 2.0,
      });
      this.addBox(
        bm,
        [0.06 + (b % 3) * 0.12, 1.37, 0.58 + Math.floor(b / 3) * 0.11],
        [0.06, 0.04, 0.06],
        arcGroup,
        [0, 0, 0],
        false
      );
    }

    // Ranura iluminada Insert Coin
    this.addBox(
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 2.4 }),
      [0, 0.68, 0.54],
      [0.24, 0.30, 0.03],
      arcGroup,
      [0, 0, 0],
      false
    );

    this.tagInteractive(arcGroup, "arcade");

    // 2. Consola PS5 Tower + DualSense Dock junto al Arcade
    const ps5Group = new THREE.Group();
    ps5Group.position.set(-1.72, 0, -3.08);
    ps5Group.rotation.y = 0.15;
    this.roomGroup.add(ps5Group);

    // Base pedestal + Aletas blancas externas + Núcleo negro brillante con LED azul
    this.addBox(this.mats.obsidianChassis, [0, 0.42, 0], [0.68, 0.84, 0.52], ps5Group);
    this.addBox(this.mats.whiteConsole, [-0.14, 1.24, 0], [0.045, 0.82, 0.46], ps5Group, [0, 0, -0.03]);
    this.addBox(this.mats.whiteConsole, [0.14, 1.24, 0], [0.045, 0.82, 0.46], ps5Group, [0, 0, 0.03]);
    this.addBox(this.mats.obsidianChassis, [0, 1.22, 0], [0.21, 0.78, 0.42], ps5Group);
    this.addBox(this.mats.neonCyan, [-0.105, 1.24, 0.21], [0.02, 0.72, 0.02], ps5Group, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0.105, 1.24, 0.21], [0.02, 0.72, 0.02], ps5Group, [0, 0, 0], false);

    this.tagInteractive(ps5Group, "ps5");
  }

  /**
   * 🪟 VENTANA CYBERPUNK INTERACTIVA + ALFOMBRA INSTANCEDMESH
   */
  buildCenterWindowAndRug() {
    const winGroup = new THREE.Group();
    winGroup.position.set(-0.25, 4.18, -3.62);
    this.roomGroup.add(winGroup);

    const winW = 3.85;
    const winH = 2.95;

    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [winW + 0.28, winH + 0.28, 0.18], winGroup);
    // Marco LED exterior alrededor de la ventana
    this.addBox(this.mats.neonCyan, [0, winH / 2 + 0.16, 0.11], [winW + 0.34, 0.05, 0.05], winGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0, -winH / 2 - 0.16, 0.11], [winW + 0.34, 0.05, 0.05], winGroup, [0, 0, 0], false);

    // Horizonte Cyberpunk luminoso en primer plano dentro del marco (z > 0.09)
    const cityTex = createCyberpunkSkylineTexture();
    this.windowCityMat = new THREE.MeshBasicMaterial({ map: cityTex });
    this.addBox(this.windowCityMat, [0, 0, 0.105], [winW - 0.06, winH - 0.06, 0.02], winGroup, [0, 0, 0], false);

    // 7 Lamas 3D de persiana interactivas: abiertas arriba dejan ver todo el horizonte Cyberpunk luminoso!
    this.windowSlats = [];
    for (let s = 0; s < 7; s++) {
      const closedY = -1.05 + s * 0.36;
      const openY = 1.12 + s * 0.042; // Recogidas arriba bajo la galería al abrir la ventana!
      const slat = this.addBox(
        this.mats.obsidianChassis,
        [0, openY, 0.145],
        [winW + 0.04, 0.26, 0.045],
        winGroup,
        [Math.PI / 2 - 0.15, 0, 0],
        false
      );
      this.windowSlats.push({ mesh: slat, closedY, openY, idx: s });
    }
    this.addBox(this.mats.obsidianChassis, [0, winH / 2 + 0.06, 0.17], [winW + 0.32, 0.22, 0.22], winGroup);

    this.tagInteractive(winGroup, "window");

    // Alfombra 3D Shag agrupada en 1 solo InstancedMesh (1 draw call!)
    const rugGroup = new THREE.Group();
    rugGroup.position.set(1.05, 0.01, 0.95);
    this.roomGroup.add(rugGroup);

    const rugW = 4.35;
    const rugD = 3.45;
    this.addBox(this.mats.rugShag, [0, 0.02, 0], [rugW, 0.04, rugD], rugGroup, [0, 0, 0], false);

    const tuftCoords = [];
    for (let rx = -1.95; rx <= 1.95; rx += 0.42) {
      for (let rz = -1.5; rz <= 1.5; rz += 0.42) {
        const jitterX = Math.sin(rx * 12.3 + rz * 7.1) * 0.08;
        const jitterZ = Math.cos(rx * 8.7 - rz * 11.4) * 0.08;
        tuftCoords.push([rx + jitterX, 0.045, rz + jitterZ, jitterZ * 0.5, (rx + rz) * 0.4, jitterX * 0.5]);
      }
    }
    const tuftGeo = new THREE.BoxGeometry(0.32, 0.03, 0.3);
    const tuftInst = new THREE.InstancedMesh(tuftGeo, this.mats.bedThrow, tuftCoords.length);
    tuftInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    tuftCoords.forEach(([x, y, z, rotX, rotY, rotZ], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(rotX, rotY, rotZ);
      dummy.updateMatrix();
      tuftInst.setMatrixAt(i, dummy.matrix);
    });
    tuftInst.instanceMatrix.needsUpdate = true;
    rugGroup.add(tuftInst);
  }

  /**
   * 🔺 CONSTELACIÓN DE 9 PANELES NANOLEAF HEXAGONALES RGB + 🔴 LETRERO "ON AIR" STREAMER
   */
  buildNanoleafAndOnAirWall() {
    const nanoGroup = new THREE.Group();
    nanoGroup.position.set(3.55, 5.28, -3.56);
    this.roomGroup.add(nanoGroup);

    // 1 geometría hexagonal compartida para los 9 paneles
    const hexGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.05, 6);
    hexGeo.rotateX(Math.PI / 2);

    const hexOffsets = [
      [-1.18, 0.32],
      [-0.59, 0.66],
      [-0.59, -0.02],
      [0.0, 0.32],
      [0.0, -0.36],
      [0.59, 0.66],
      [0.59, -0.02],
      [1.18, 0.32],
      [1.18, -0.36],
    ];

    const theme = RGB_THEMES[this.themeIdx];
    hexOffsets.forEach(([hx, hy], i) => {
      const col = theme.nanoPalette[i % theme.nanoPalette.length];
      // Marco negro delgado detrás de cada hexágono + cara neón saturada sin quemarse a blanco
      const backMesh = new THREE.Mesh(hexGeo, this.mats.obsidianChassis);
      backMesh.position.set(hx, hy, -0.02);
      backMesh.scale.set(1.08, 1.08, 1);
      nanoGroup.add(backMesh);

      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.15,
        roughness: 0.28,
      });
      const mesh = new THREE.Mesh(hexGeo, mat);
      mesh.position.set(hx, hy, 0.01);
      nanoGroup.add(mesh);
      this.nanoleafPanels.push({ mesh, mat, idx: i, hx, hy });
    });

    const nanoHit = this.addBox(
      new THREE.MeshBasicMaterial({ visible: false }),
      [0, 0.15, 0.05],
      [3.1, 1.65, 0.2],
      nanoGroup,
      [0, 0, 0],
      false
    );
    this.tagInteractive(nanoHit, "nanoleaf");

    // Letrero luminoso "🔴 ON AIR" en la pared derecha sobre el póster GAME ON
    const onAirGroup = new THREE.Group();
    onAirGroup.position.set(6.94, 5.88, -1.55);
    onAirGroup.rotation.y = -Math.PI / 2;
    this.roomGroup.add(onAirGroup);

    this.onAirTexOn = createOnAirSignTexture(true);
    this.onAirTexOff = createOnAirSignTexture(false);
    this.onAirMat = new THREE.MeshStandardMaterial({
      map: this.onAirTexOn,
      emissive: 0xef4444,
      emissiveMap: this.onAirTexOn,
      emissiveIntensity: 2.2,
      roughness: 0.3,
    });
    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [1.36, 0.54, 0.10], onAirGroup);
    this.addBox(this.onAirMat, [0, 0, 0.06], [1.28, 0.46, 0.02], onAirGroup, [0, 0, 0], false);
    this.tagInteractive(onAirGroup, "on-air");
  }

  /**
   * 🖥️ BATTLESTATION PRO GAMER: TRIPLE PANTALLA, TORRE PC RTX CON FANS GIRATORIOS, MICRÓFONO BRAZO & MINI-NEVERA ABATIBLE
   */
  buildRightDeskAndFridge() {
    this.buildShelfWithProps({
      pos: [6.72, 4.35, -1.55],
      size: [0.56, 0.1, 2.25],
      funkoOffsets: [
        [-0.05, -0.65, -Math.PI / 2],
        [-0.05, 0.0, -Math.PI / 2],
        [-0.05, 0.65, -Math.PI / 2],
      ],
      vinePos: [-0.08, 0.98],
    });

    // Póster enmarcado "GAME ON"
    const posterMat = new THREE.MeshStandardMaterial({
      map: this.gameOnPosterTex,
      emissive: 0x7e22ce,
      emissiveMap: this.gameOnPosterTex,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const posterGroup = new THREE.Group();
    posterGroup.position.set(6.96, 5.05, 0.65);
    posterGroup.rotation.y = -Math.PI / 2;
    this.roomGroup.add(posterGroup);
    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [1.45, 1.92, 0.1], posterGroup);
    this.addBox(posterMat, [0, 0, 0.06], [1.28, 1.74, 0.02], posterGroup, [0, 0, 0], false);

    // Escritorio Gamer en fibra de carbono con tira LED perimetral RGB
    const deskGroup = new THREE.Group();
    deskGroup.position.set(4.55, 0, -0.15);
    this.roomGroup.add(deskGroup);

    this.addBox(this.mats.deskMatte, [0, 2.04, -0.35], [2.48, 0.12, 4.65], deskGroup);
    this.addBox(this.mats.neonCyan, [-1.24, 2.04, -0.35], [0.045, 0.055, 4.65], deskGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [1.20, 2.1, -0.35], [0.06, 0.06, 4.65], deskGroup, [0, 0, 0], false);
    this.addBox(this.mats.obsidianChassis, [0.48, 2.22, -0.25], [0.95, 0.08, 3.35], deskGroup);

    this.addBox(this.mats.obsidianChassis, [-0.95, 1.0, -2.45], [0.16, 2.0, 0.16], deskGroup);
    this.addBox(this.mats.obsidianChassis, [0.25, 0.9, -2.05], [0.85, 1.8, 1.25], deskGroup);

    // Cajonera frontal con acento neón
    this.addBox(this.mats.obsidianChassis, [0.1, 1.0, 1.25], [2.15, 2.0, 1.35], deskGroup);
    for (let d = 0; d < 3; d++) {
      const dy = 0.42 + d * 0.55;
      this.addBox(this.mats.vaultSteel, [-0.52, dy, 1.94], [0.78, 0.48, 0.04], deskGroup);
    }
    this.addBox(this.mats.neonCyan, [0.35, 1.0, 1.93], [0.68, 1.62, 0.03], deskGroup, [0, 0, 0], false);

    // --- 🧊 TORRE PC GAMER PANORÁMICA (ESTILO FISH-TANK DOBLE VIDRIO TEMPLADO, RTX GPU & 4 VENTILADORES ARGB) ---
    const pcGroup = new THREE.Group();
    pcGroup.position.set(0.50, 2.94, 1.36);
    pcGroup.rotation.y = 0.24; // Esquina panorámica (-X y +Z de vidrio templado) orientada directo a la cámara!
    deskGroup.add(pcGroup);

    // Chasis negro mate superior, inferior, trasero (-Z) y bandeja derecha (+X); caras -X y +Z abiertas en vidrio!
    this.addBox(this.mats.obsidianChassis, [0, 0.64, 0], [0.78, 0.06, 1.28], pcGroup);
    this.addBox(this.mats.obsidianChassis, [0, -0.64, 0], [0.78, 0.06, 1.28], pcGroup);
    this.addBox(this.mats.obsidianChassis, [0.36, 0, 0], [0.06, 1.28, 1.28], pcGroup);
    this.addBox(this.mats.obsidianChassis, [0, 0, -0.61], [0.78, 1.28, 0.06], pcGroup);
    // Tiras LED internas superior e inferior del gabinete panorámico
    this.addBox(this.mats.neonCyan, [-0.34, 0.59, 0.02], [0.035, 0.03, 1.18], pcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-0.34, -0.59, 0.02], [0.035, 0.03, 1.18], pcGroup, [0, 0, 0], false);

    // Bloque AIO líquido infinito + 4 sticks RAM DDR5 RGB + Tarjeta Gráfica RTX iluminada
    this.addBox(this.mats.neonViolet, [0.22, 0.22, 0.04], [0.12, 0.24, 0.24], pcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0.20, 0.24, 0.24], [0.06, 0.36, 0.03], pcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [0.20, 0.24, 0.30], [0.06, 0.36, 0.03], pcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0.20, 0.24, 0.36], [0.06, 0.36, 0.03], pcGroup, [0, 0, 0], false);
    // GPU RTX horizontal con barra LED brillante visible desde ambos vidrios (-X y +Z)
    this.addBox(this.mats.vaultSteel, [0.02, -0.16, 0.06], [0.46, 0.15, 0.86], pcGroup);
    this.addBox(this.mats.neonCyan, [-0.22, -0.14, 0.06], [0.04, 0.065, 0.82], pcGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [0.02, -0.14, 0.49], [0.44, 0.065, 0.04], pcGroup, [0, 0, 0], false);

    // 3 Ventiladores ARGB laterales giratorios (radiador derecho mirando a -X) + 1 Ventilador trasero mirando a +Z!
    const fanRingSideGeo = new THREE.TorusGeometry(0.15, 0.026, 8, 18);
    fanRingSideGeo.rotateY(Math.PI / 2);
    for (let f = 0; f < 3; f++) {
      const fy = -0.37 + f * 0.37;
      const ringMesh = new THREE.Mesh(fanRingSideGeo, f % 2 === 0 ? this.mats.neonPurple : this.mats.neonCyan);
      ringMesh.position.set(0.28, fy, -0.30);
      pcGroup.add(ringMesh);

      const rotor = new THREE.Group();
      rotor.position.set(0.27, fy, -0.30);
      this.addBox(this.mats.neonCyan, [0, 0, 0], [0.02, 0.24, 0.055], rotor, [0, 0, 0], false);
      this.addBox(this.mats.neonPurple, [0, 0, 0], [0.02, 0.055, 0.24], rotor, [0, 0, 0], false);
      pcGroup.add(rotor);
      this.pcFanRotors.push(rotor);
    }

    const fanRingRearGeo = new THREE.TorusGeometry(0.17, 0.028, 8, 18);
    const rearRing = new THREE.Mesh(fanRingRearGeo, this.mats.neonCyan);
    rearRing.position.set(-0.02, 0.26, -0.54);
    pcGroup.add(rearRing);
    const rearRotor = new THREE.Group();
    rearRotor.position.set(-0.02, 0.26, -0.53);
    rearRotor.userData.spinZ = true;
    this.addBox(this.mats.neonPurple, [0, 0, 0], [0.26, 0.055, 0.02], rearRotor, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [0, 0, 0], [0.055, 0.26, 0.02], rearRotor, [0, 0, 0], false);
    pcGroup.add(rearRotor);
    this.pcFanRotors.push(rearRotor);

    // Doble panel panorámico de vidrio templado (-X lateral + +Z frontal)
    const pcGlassMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.18,
    });
    this.addBox(pcGlassMat, [-0.38, 0, 0], [0.018, 1.22, 1.22], pcGroup, [0, 0, 0], false);
    this.addBox(pcGlassMat, [0, 0, 0.62], [0.74, 1.22, 0.018], pcGroup, [0, 0, 0], false);
    this.tagInteractive(pcGroup, "pc-tower");

    // --- 🖥️ SETUP TRIPLE PANTALLA (ULTRAWIDE + VERTICAL CÓDIGO/CHAT + LAPTOP) + SOUNDBAR + MICRÓFONO STREAM ---
    this.mainMonitorCtrl = createMonitorScreenController("main");
    this.vertMonitorCtrl = createMonitorScreenController("vertical");
    this.laptopMonitorCtrl = createMonitorScreenController("laptop");

    const screensCluster = new THREE.Group();
    deskGroup.add(screensCluster);

    // 1. Monitor Principal Ultrawide
    const monGroup = new THREE.Group();
    monGroup.position.set(0.45, 3.16, -0.32);
    monGroup.rotation.y = -Math.PI / 2 - 0.08;
    screensCluster.add(monGroup);

    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [2.28, 1.32, 0.09], monGroup);
    this.addBox(this.mats.neonPurple, [0, 0, -0.05], [2.10, 1.16, 0.02], monGroup, [0, 0, 0], false);
    const monScreenMat = new THREE.MeshBasicMaterial({ map: this.mainMonitorCtrl.texture });
    this.addBox(monScreenMat, [0, 0, 0.052], [2.16, 1.20, 0.01], monGroup, [0, 0, 0], false);
    this.addBox(this.mats.vaultSteel, [0, -0.75, -0.06], [0.18, 0.45, 0.12], monGroup);
    this.addBox(this.mats.obsidianChassis, [0, -0.88, 0.10], [1.15, 0.09, 0.14], monGroup); // Soundbar RGB
    this.addBox(this.mats.neonCyan, [0, -0.91, 0.175], [1.08, 0.025, 0.02], monGroup, [0, 0, 0], false);

    // 2. Monitor Vertical de Código / Discord (a la izquierda-fondo del principal)
    const vertGroup = new THREE.Group();
    vertGroup.position.set(0.18, 3.24, -1.96);
    vertGroup.rotation.y = -Math.PI / 2 + 0.36;
    screensCluster.add(vertGroup);

    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [0.92, 1.54, 0.08], vertGroup);
    const vertScreenMat = new THREE.MeshBasicMaterial({ map: this.vertMonitorCtrl.texture });
    this.addBox(vertScreenMat, [0, 0, 0.048], [0.84, 1.44, 0.01], vertGroup, [0, 0, 0], false);

    // 3. Laptop Gamer sobre base elevada
    const lapGroup = new THREE.Group();
    lapGroup.position.set(-0.38, 2.38, -1.78);
    lapGroup.rotation.y = -0.62;
    screensCluster.add(lapGroup);

    this.addBox(this.mats.vaultSteel, [0, 0, 0.12], [0.96, 0.05, 0.66], lapGroup, [0.22, 0, 0]);
    const lapScreenMat = new THREE.MeshBasicMaterial({ map: this.laptopMonitorCtrl.texture });
    this.addBox(this.mats.obsidianChassis, [0, 0.44, -0.20], [0.96, 0.66, 0.05], lapGroup, [-0.15, 0, 0]);
    this.addBox(lapScreenMat, [0, 0.44, -0.17], [0.88, 0.58, 0.01], lapGroup, [-0.15, 0, 0], false);

    // 4. Micrófono Podcast con Brazo Articulado Pro Streamer
    const micGroup = new THREE.Group();
    micGroup.position.set(-0.55, 2.12, 0.98);
    screensCluster.add(micGroup);
    this.addBox(this.mats.obsidianChassis, [0, 0.45, 0], [0.05, 0.9, 0.05], micGroup, [-0.32, 0, 0.25], false);
    this.addBox(this.mats.obsidianChassis, [-0.18, 0.96, -0.22], [0.045, 0.58, 0.045], micGroup, [-0.85, 0, -0.2], false);
    const micCapsule = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10),
      this.mats.vaultSteel
    );
    micCapsule.position.set(-0.26, 1.02, -0.46);
    micGroup.add(micCapsule);
    this.addBox(this.mats.neonPurple, [-0.26, 1.08, -0.46], [0.14, 0.03, 0.14], micGroup, [0, 0, 0], false);

    this.tagInteractive(screensCluster, "monitors");

    // --- TECLADO MECÁNICO RGB 40 TECLAS + MOUSEPAD XXL ILUMINADO ---
    // Alfombrilla XXL con borde LED neón
    this.addBox(this.mats.obsidianChassis, [-0.72, 2.105, 0.18], [0.86, 0.018, 1.88], deskGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [-1.15, 2.11, 0.18], [0.022, 0.022, 1.88], deskGroup, [0, 0, 0], false);

    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.78, 2.14, -0.18);
    kbGroup.rotation.y = -Math.PI / 2 - 0.06;
    kbGroup.rotation.x = 0.12;
    deskGroup.add(kbGroup);

    this.addBox(this.mats.obsidianChassis, [0, 0, 0], [1.18, 0.08, 0.46], kbGroup);
    this.addBox(this.mats.neonPurple, [0, -0.02, 0], [1.22, 0.03, 0.5], kbGroup, [0, 0, 0], false);

    const rgbPalette = [0x4ade80, 0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 10; c++) {
        const keyColor = rgbPalette[(r + c) % rgbPalette.length];
        const keyMat = new THREE.MeshStandardMaterial({
          color: keyColor,
          emissive: keyColor,
          emissiveIntensity: 1.9,
          roughness: 0.3,
        });
        const keyMesh = this.addBox(
          keyMat,
          [-0.48 + c * 0.106, 0.055, -0.14 + r * 0.09],
          [0.082, 0.04, 0.072],
          kbGroup,
          [0, 0, 0],
          false
        );
        this.rgbKeyMeshes.push({ mesh: keyMesh, mat: keyMat, baseY: 0.055, idx: r * 10 + c });
      }
    }

    this.mouseMesh = this.addBox(this.mats.vaultSteel, [-0.66, 2.15, 0.76], [0.28, 0.09, 0.18], deskGroup);
    this.addBox(this.mats.neonViolet, [-0.66, 2.16, 0.76], [0.3, 0.03, 0.19], deskGroup, [0, 0, 0], false);

    // --- 🥤 MINI-NEVERA GAMER RGB CON PUERTA DE VIDRIO ABATIBLE ---
    const fridgeGroup = new THREE.Group();
    fridgeGroup.position.set(5.55, 0, 2.32);
    fridgeGroup.rotation.y = -0.32;
    this.roomGroup.add(fridgeGroup);

    this.addBox(this.mats.obsidianChassis, [0, 1.05, 0], [1.45, 2.08, 1.38], fridgeGroup);
    const fridgeInsideMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.1,
      roughness: 0.3,
    });
    this.addBox(fridgeInsideMat, [-0.08, 1.05, 0], [1.22, 1.84, 1.18], fridgeGroup, [0, 0, 0], false);

    const canColors = [0xf43f5e, 0x4ade80, 0x38bdf8, 0xa855f7, 0xfacc15];
    const canGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.28, 10);
    for (let s = 0; s < 3; s++) {
      const sy = 0.45 + s * 0.55;
      this.addBox(this.mats.vaultSteel, [-0.35, sy, 0], [0.7, 0.03, 1.12], fridgeGroup);
      for (let c = 0; c < 4; c++) {
        const canMat = new THREE.MeshStandardMaterial({
          color: canColors[(s + c) % canColors.length],
          roughness: 0.25,
          metalness: 0.72,
        });
        const canMesh = new THREE.Mesh(canGeo, canMat);
        canMesh.position.set(-0.55, sy + 0.16, -0.38 + c * 0.25);
        fridgeGroup.add(canMesh);
      }
    }

    // Bisagra real para abrir la puerta de vidrio con clic!
    this.fridgeDoorPivot = new THREE.Group();
    this.fridgeDoorPivot.position.set(-0.74, 1.05, 0.62);
    fridgeGroup.add(this.fridgeDoorPivot);

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.18,
    });
    this.addBox(glassMat, [0, 0, -0.62], [0.04, 1.86, 1.22], this.fridgeDoorPivot, [0, 0, 0], false);
    this.addBox(this.mats.neonCyan, [-0.02, 0, -1.18], [0.05, 0.52, 0.05], this.fridgeDoorPivot, [0, 0, 0], false);

    this.tagInteractive(fridgeGroup, "fridge");
  }

  loadDownloadedRoomProps() {
    const gltfLoader = new GLTFLoader();
    const props = [
      {
        url: "/assets/models-3d/potted-plant.glb",
        pos: [5.48, 2.09, 2.24],
        targetHeight: 0.88,
        rotY: -0.45,
      },
      {
        url: "/assets/models-3d/desk-lamp.glb",
        pos: [5.08, 2.30, -1.72],
        targetHeight: 1.02,
        rotY: -2.15,
      },
      {
        url: "/assets/models-3d/boombox.glb",
        pos: [-0.72, 0.04, -3.02],
        targetHeight: 0.66,
        rotY: 0.18,
      },
      {
        url: "/assets/models-3d/cinema-camera.glb",
        pos: [6.52, 4.42, -1.48],
        targetHeight: 0.42,
        rotY: -1.45,
      },
    ];

    props.forEach(({ url, pos, targetHeight, rotY }, idx) => {
      setTimeout(() => {
        gltfLoader.load(
          url,
          (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const scale = targetHeight / Math.max(0.001, size.y);
            model.scale.setScalar(scale);

            const holder = new THREE.Group();
            model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = false;
                child.receiveShadow = false;
              }
            });
            holder.add(model);
            holder.position.set(pos[0], pos[1], pos[2]);
            holder.rotation.y = rotY;
            this.roomGroup.add(holder);
          },
          undefined,
          () => {}
        );
      }, idx * 180);
    });
  }

  buildAnimatedCamiloInChair() {
    const loader = new THREE.TextureLoader();
    const loadSprite = (url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    };

    this.camiloTextures = {
      typing1: loadSprite("/assets/lofi-camilo/camilo-chair-typing-1.png"),
      typingAlt: loadSprite("/assets/lofi-camilo/camilo-chair-typing-alt.png"),
      typingBlink: loadSprite("/assets/lofi-camilo/camilo-chair-typing-2.png"),
      gaming: loadSprite("/assets/lofi-camilo/camilo-chair-gaming.png"),
      thinking: loadSprite("/assets/lofi-camilo/camilo-chair-thinking.png"),
    };

    const charHeight = 3.56;
    const charWidth = charHeight * (399 / 675);
    const charGeo = new THREE.PlaneGeometry(charWidth, charHeight);

    this.camiloMat = new THREE.MeshStandardMaterial({
      map: this.camiloTextures.typing1,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.65,
      metalness: 0.05,
      emissive: new THREE.Color(0x581c87),
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });

    this.camiloMesh = new THREE.Mesh(charGeo, this.camiloMat);
    this.camiloBasePos = new THREE.Vector3(2.58, 1.94, 0.28);
    this.camiloMesh.position.copy(this.camiloBasePos);
    this.camiloMesh.castShadow = true;
    this.camiloMesh.renderOrder = 15;
    this.roomGroup.add(this.camiloMesh);
    this.tagInteractive(this.camiloMesh, "camilo");

    const sparkColors = [0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15, 0x4ade80];
    for (let i = 0; i < 10; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: sparkColors[i % sparkColors.length],
        transparent: true,
        opacity: 0,
      });
      const sMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), sMat);
      sMesh.position.set(3.55, 2.35, -0.15);
      this.roomGroup.add(sMesh);
      this.typingParticles.push({
        mesh: sMesh,
        mat: sMat,
        age: i * 0.25,
        speed: 0.8 + (i % 3) * 0.25,
        offsetX: ((i % 5) - 2) * 0.14,
        offsetZ: ((i % 3) - 1) * 0.16,
      });
    }
  }

  /**
   * Cambia el tema RGB completo del cuarto gamer (Torre PC, tiras LED, Nanoleaf, luces 3D)
   */
  cycleRgbTheme() {
    this.themeIdx = (this.themeIdx + 1) % RGB_THEMES.length;
    const th = RGB_THEMES[this.themeIdx];

    this.mats.neonPurple.emissive.setHex(th.primary);
    this.mats.neonCyan.emissive.setHex(th.secondary);
    this.mats.neonViolet.emissive.setHex(th.accent);

    this.leftNeonLight.color.setHex(th.primary);
    this.rightDeskLight.color.setHex(th.accent);
    this.fridgeLight.color.setHex(th.secondary);

    this.nanoleafPanels.forEach((p, idx) => {
      const c = th.nanoPalette[idx % th.nanoPalette.length];
      p.mat.color.setHex(c);
      p.mat.emissive.setHex(c);
    });

    this.nanoWaveAt = this.clock.getElapsedTime();
    this.triggerKeyActivity();

    const isEn = document.documentElement.lang === "en";
    if (this.rgbLabelEl) {
      this.rgbLabelEl.textContent = isEn ? th.labelEn : th.labelEs;
    }
    if (this.statusLabelEl) {
      this.statusLabelEl.textContent = isEn ? `⚡ ${th.labelEn} ACTIVE` : `⚡ ${th.labelEs} ACTIVO`;
    }
    return th;
  }

  handleObjectInteraction(interactId) {
    this.sound?.playKeyDown("Enter");
    const isEn = document.documentElement.lang === "en";

    if (interactId === "pc-tower") {
      this.cycleRgbTheme();
    } else if (interactId === "nanoleaf") {
      this.nanoWaveAt = this.clock.getElapsedTime();
      this.cycleRgbTheme();
    } else if (interactId === "window") {
      this.windowOpen = !this.windowOpen;
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.windowOpen
          ? isEn
            ? "🪟 CYBERPUNK SKYLINE: BLINDS OPEN"
            : "🪟 VENTANA CYBERPUNK: ABIERTA"
          : isEn
            ? "🪟 STEALTH BUNKER: BLINDS CLOSED"
            : "🪟 PERSIANAS MODO BÚNKER: CERRADAS";
      }
    } else if (interactId === "monitors") {
      this.cycleMode();
    } else if (interactId === "on-air") {
      this.onAirActive = !this.onAirActive;
      if (this.onAirMat) {
        const tex = this.onAirActive ? this.onAirTexOn : this.onAirTexOff;
        this.onAirMat.map = tex;
        this.onAirMat.emissiveMap = tex;
        this.onAirMat.emissiveIntensity = this.onAirActive ? 2.4 : 0.25;
        this.onAirMat.needsUpdate = true;
      }
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.onAirActive
          ? isEn
            ? "🔴 ON AIR · STREAMING LIVE"
            : "🔴 ON AIR · MODO STREAMING ACTIVO"
          : isEn
            ? "⚪ STREAMING PAUSED"
            : "⚪ SEÑAL ON AIR EN PAUSA";
      }
    } else if (interactId === "arcade") {
      this.arcadeTurboUntil = this.clock.getElapsedTime() + 5.5;
      this.triggerKeyActivity();
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = isEn
          ? "🕹️ MULTIVERSE ARCADE · 1UP TURBO!"
          : "🕹️ MULTIVERSE ARCADE · ¡MONEDA 1UP TURBO!";
      }
    } else if (interactId === "ps5") {
      this.setMode("gaming");
      document.getElementById("btn-mode-gaming")?.click();
    } else if (interactId === "fridge") {
      this.fridgeOpen = !this.fridgeOpen;
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.fridgeOpen
          ? isEn
            ? "🥤 GAMER FRIDGE OPEN · ENERGY RELOADED!"
            : "🥤 MINI-NEVERA ABIERTA · ¡ENERGÍA LISTA!"
          : isEn
            ? "🥤 GAMER FRIDGE CLOSED"
            : "🥤 MINI-NEVERA CERRADA";
      }
    } else if (interactId === "camilo") {
      this.triggerKeyActivity();
      document.getElementById("btn-toggle-bio")?.click();
    }
  }

  hideTooltip() {
    this.hoveredInteractId = null;
    if (this.canvas) this.canvas.style.cursor = "";
    if (this.tooltipEl) this.tooltipEl.hidden = true;
  }

  updateRaycastHover(clientX, clientY) {
    if (!this.canvas || !this.isVisible || this.bioOpen) {
      this.hideTooltip();
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      this.hideTooltip();
      return;
    }

    this.ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const hits = this.raycaster.intersectObjects(this.interactiveTargets, true);
    let foundId = null;
    for (const h of hits) {
      if (h.object?.userData?.interactId) {
        foundId = h.object.userData.interactId;
        break;
      }
    }

    if (!foundId) {
      this.hideTooltip();
      return;
    }

    if (this.hoveredInteractId !== foundId) {
      this.hoveredInteractId = foundId;
      this.sound?.playHoverBlip();
      const meta = INTERACT_META[foundId];
      if (meta && this.tooltipEl) {
        const isEn = document.documentElement.lang === "en";
        const [title, action] = isEn ? meta.en : meta.es;
        if (this.tooltipIconEl) this.tooltipIconEl.textContent = meta.icon;
        if (this.tooltipTitleEl) this.tooltipTitleEl.textContent = title;
        if (this.tooltipActionEl) this.tooltipActionEl.textContent = action;
      }
    }

    this.canvas.style.cursor = "pointer";
    if (this.tooltipEl) {
      this.tooltipEl.hidden = false;
      const tx = Math.min(window.innerWidth - 290, clientX + 16);
      const ty = Math.max(16, clientY - 52);
      this.tooltipEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
  }

  bindInteractions() {
    let hoverFrame = 0, x = 0, y = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.canvas?.addEventListener("pointermove", e => {
      if (!this.isVisible || this.bioOpen || e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      if (hoverFrame) return;
      hoverFrame = requestAnimationFrame(() => {
        hoverFrame = 0;
        if (!this.isVisible || this.bioOpen) return;
        const rect = this.canvas.getBoundingClientRect();
        if (!reduced.matches && rect.width && rect.height) {
          this.pointerTarget.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2);
        }
        this.updateRaycastHover(x, y);
      });
    }, { passive: true });
    this.canvas?.addEventListener("pointerleave", () => {
      cancelAnimationFrame(hoverFrame);
      hoverFrame = 0;
      this.pointerTarget.set(0, 0);
      this.hideTooltip();
    });

    this.canvas?.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas?.addEventListener("click", (e) => {
      if (!this.isVisible || this.bioOpen) return;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 10) return;
      this.updateRaycastHover(e.clientX, e.clientY);
      if (this.hoveredInteractId) {
        this.handleObjectInteraction(this.hoveredInteractId);
      }
    });

    this.rgbBtnEl?.addEventListener("click", () => {
      this.sound?.playKeyDown("R");
      this.cycleRgbTheme();
    });

    window.addEventListener("keydown", (e) => {
      if (!this.isVisible || this.bioOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "r" || e.key === "R") {
        this.cycleRgbTheme();
      }
    });

    window.addEventListener("resize", () => this.handleResize());
  }

  isMobileMode() {
    return (
      document.documentElement.classList.contains("is-mobile-device") ||
      window.innerWidth <= 900 ||
      window.innerHeight <= 540
    );
  }

  getActiveCameraTarget() {
    if (this.bioOpen) {
      return { pos: this.bioCamPos, look: this.bioLookAt, tight: true };
    }
    if (this.isMobileMode()) {
      const isPortrait = window.innerHeight > window.innerWidth;
      return isPortrait
        ? { pos: this.mobilePortraitCamPos, look: this.mobilePortraitLookAt, tight: true }
        : { pos: this.mobileLandscapeCamPos, look: this.mobileLandscapeLookAt, tight: true };
    }
    if (this.cameraZoomed) {
      return { pos: this.zoomCamPos, look: this.zoomLookAt, tight: true };
    }
    return { pos: this.baseCamPos, look: this.baseLookAt, tight: false };
  }

  handleResize() {
    if (!this.canvas) return;
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    const aspect = width / height;
    this.camera.aspect = aspect;
    const isMob = this.isMobileMode();
    this.camera.fov = isMob
      ? (aspect < 0.85 ? 48 : 42)
      : (aspect < 0.85 ? 50 : aspect < 1.2 ? 44 : 39);
    this.camera.updateProjectionMatrix();
    this.basePixelRatio = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(2200000 / (width * height)));
    this.renderer.setDrawingBufferSize(width, height, this.basePixelRatio * this.resolutionScale);
    this.slowFrames = 0;
    this.fastFrames = 0;
  }

  setMode(mode) {
    this.mode = mode;
    this.triggerKeyActivity();
    if (this.statusLabelEl) {
      const isEn = document.documentElement.lang === "en";
      const labels = isEn
        ? {
            coding: "MODE: CODING & VIBE CODING",
            gaming: "MODE: PRO GAMING & RGB",
            design: "MODE: 3D DESIGN & MOTION",
          }
        : {
            coding: "MODO: PROGRAMANDO & ESCRIBIENDO",
            gaming: "MODO: GAMING & MOUSE RGB",
            design: "MODO: DISEÑO CREATIVO & 3D",
          };
      this.statusLabelEl.textContent = labels[mode] || labels.coding;
    }
  }

  cycleMode() {
    const order = ["coding", "gaming", "design"];
    const next = order[(order.indexOf(this.mode) + 1) % order.length];
    this.setMode(next);
    return next;
  }

  toggleCameraZoom() {
    this.cameraZoomed = !this.cameraZoomed;
    return this.cameraZoomed;
  }

  setBioOpen(isOpen) {
    this.bioOpen = Boolean(isOpen);
    if (this.bioOpen) this.hideTooltip();
    this.triggerKeyActivity();
    return this.bioOpen;
  }

  triggerKeyActivity() {
    this.keyEnergy = Math.min(1.6, this.keyEnergy + 0.5);
  }

  updateCamiloAnimation(elapsed) {
    if (!this.camiloMesh || !this.camiloTextures) return;

    const beatFreq = this.mode === "gaming" ? 5.2 : 3.6;
    const grooveWave = Math.sin(elapsed * beatFreq);
    const bounceY = Math.abs(grooveWave) * 0.03;
    const scaleY = 1 + grooveWave * 0.011;
    const scaleX = 1 - grooveWave * 0.007;
    const tiltZ = Math.sin(elapsed * (beatFreq * 0.5)) * 0.014;

    this.camiloMesh.position.y = this.camiloBasePos.y + bounceY;
    this.camiloMesh.scale.set(scaleX, scaleY, 1);
    this.camiloMesh.rotation.z = tiltZ;

    if (elapsed > this.nextBlinkAt) {
      this.blinkUntil = elapsed + 0.22;
      this.nextBlinkAt = elapsed + 2.4 + Math.random() * 2.2;
    }
    const isBlinking = elapsed < this.blinkUntil;

    const switchInterval = this.mode === "gaming" ? 0.14 : 0.17 - Math.min(0.07, this.keyEnergy * 0.04);

    if (elapsed - this.lastFrameSwitch > switchInterval) {
      this.lastFrameSwitch = elapsed;

      if (this.mode === "coding") {
        this.currentPoseKey = isBlinking
          ? "typingBlink"
          : this.currentPoseKey === "typing1"
            ? "typingAlt"
            : "typing1";
      } else if (this.mode === "gaming") {
        if (isBlinking) {
          this.currentPoseKey = "typingBlink";
        } else {
          const cycle = Math.floor(elapsed * 3.5) % 4;
          this.currentPoseKey = cycle < 2 ? "gaming" : cycle === 2 ? "typing1" : "typingAlt";
        }
      } else {
        const cycle = Math.floor(elapsed * 0.8) % 3;
        if (cycle === 0) {
          this.currentPoseKey = "thinking";
        } else if (isBlinking) {
          this.currentPoseKey = "typingBlink";
        } else {
          this.currentPoseKey = this.currentPoseKey === "typing1" ? "typingAlt" : "typing1";
        }
      }

      const nextTex = this.camiloTextures[this.currentPoseKey] || this.camiloTextures.typing1;
      if (this.camiloMat.map !== nextTex) {
        this.camiloMat.map = nextTex;
        this.camiloMat.needsUpdate = true;
      }
    }

    for (const p of this.typingParticles) {
      p.age += 0.016 * p.speed * (1 + this.keyEnergy * 0.8);
      const t = p.age % 1;
      p.mesh.position.set(
        3.55 + p.offsetX + Math.sin(elapsed * 4 + p.age * 6) * 0.06,
        2.28 + t * 0.85,
        -0.15 + p.offsetZ
      );
      p.mesh.rotation.x += 0.06;
      p.mesh.rotation.y += 0.08;
      p.mat.opacity = this.currentPoseKey === "thinking" ? 0.15 * (1 - t) : Math.sin(t * Math.PI) * 0.85;
    }
  }

  animate(now) {
    if (!this.isVisible || document.visibilityState !== "visible") {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);

    const reduced = this.motionPreference.matches;
    const delta = now - (this.previousDraw || 0);
    if (delta < 1000 / (reduced ? 20 : 60) - 1) return;
    this.previousDraw = now;
    // Downshift only after persistent slow frames. The longer recovery window
    // avoids changing sharpness on brief scroll or texture upload spikes.
    if (!reduced && delta < 160 && !this.isMobileMode()) {
      this.slowFrames = delta > 32 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      this.fastFrames = delta < 21 ? this.fastFrames + 1 : 0;
      if (this.resolutionScale === 1 && this.slowFrames >= 18) {
        this.resolutionScale = .85;
        this.handleResize();
      } else if (this.resolutionScale < 1 && this.fastFrames >= 150) {
        this.resolutionScale = 1;
        this.handleResize();
      }
    }
    const elapsed = this.clock.getElapsedTime();
    const frames = Math.min(3, Math.max(.4, delta / (1000 / 60)));
    const decay = Math.pow(.93, frames);
    this.pointerCurrent.lerp(this.pointerTarget, 1 - decay);
    this.keyEnergy *= decay;

    const camTarget = this.getActiveCameraTarget();
    const targetPos = camTarget.pos;
    const targetLook = camTarget.look;

    this._desiredPos.copy(targetPos);
    const swayScaleX = camTarget.tight ? 0.55 : 1.15;
    const swayScaleY = camTarget.tight ? 0.28 : 0.52;
    this._desiredPos.x += this.pointerCurrent.x * swayScaleX;
    this._desiredPos.y += this.pointerCurrent.y * swayScaleY;

    const follow = reduced ? 1 : 1 - Math.pow(.94, frames);
    this.currentCamPos.lerp(this._desiredPos, follow);
    this.currentLookAt.lerp(targetLook, follow);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Monitor textures are much smaller than the scene. Upload their animated
    // content at 20 Hz while the camera keeps its own cadence.
    if (!this.lastScreenDraw || now - this.lastScreenDraw >= (reduced ? 120 : 49) || this.screenMode !== this.mode) {
      this.lastScreenDraw = now;
      this.screenMode = this.mode;
      this.mainMonitorCtrl?.update(elapsed, this.mode, this.keyEnergy);
      this.vertMonitorCtrl?.update(elapsed * 1.1, this.mode, this.keyEnergy);
      this.laptopMonitorCtrl?.update(elapsed * 1.15, this.mode, this.keyEnergy);
      this.arcadeScreenCtrl?.update(elapsed, this.arcadeTurboUntil);
    }

    if (this.arcadeMarqueeMat) {
      this.arcadeMarqueeMat.emissiveIntensity =
        elapsed < this.arcadeTurboUntil ? 3.8 + Math.sin(elapsed * 22) * 1.2 : 2.5;
    }

    // Ventiladores ARGB girando en la Torre PC RTX
    for (let i = 0; i < this.pcFanRotors.length; i++) {
      const fan = this.pcFanRotors[i];
      if (fan.userData.spinZ) {
        fan.rotation.z = elapsed * (8.2 + i * 0.6);
      } else {
        fan.rotation.x = elapsed * (7.5 + i * 0.8);
      }
    }

    // Animación suave de las persianas 3D: al abrir se recogen hacia arriba revelando la ciudad Cyberpunk!
    const targetWin = this.windowOpen ? 1.0 : 0.0;
    this.windowOpenProgress += (targetWin - this.windowOpenProgress) * (reduced ? 1 : 1 - Math.pow(.91, frames));
    for (const s of this.windowSlats) {
      s.mesh.rotation.x = 0.08 + this.windowOpenProgress * (Math.PI / 2 - 0.18);
      s.mesh.position.y = s.closedY + (s.openY - s.closedY) * this.windowOpenProgress;
    }

    // Animación suave de la puerta de vidrio de la Mini-Nevera RGB
    const targetFridgeAng = this.fridgeOpen ? -1.32 : 0;
    this.fridgeAngle += (targetFridgeAng - this.fridgeAngle) * (reduced ? 1 : 1 - Math.pow(.89, frames));
    if (this.fridgeDoorPivot) {
      this.fridgeDoorPivot.rotation.y = this.fridgeAngle;
    }
    this.fridgeLight.intensity = this.fridgeOpen ? 28 : 15;

    // Onda luminosa sobre los 9 paneles hexagonales Nanoleaf
    const sinceWave = elapsed - this.nanoWaveAt;
    for (const p of this.nanoleafPanels) {
      const idlePulse = Math.sin(elapsed * 2.4 + p.idx * 0.65) * 0.55;
      const waveBoost =
        sinceWave < 1.8
          ? Math.max(0, 1 - Math.abs(sinceWave * 2.4 - p.idx * 0.32)) * 2.6
          : 0;
      p.mat.emissiveIntensity = 1.05 + idlePulse * 0.35 + waveBoost * 0.65;
    }

    this.updateCamiloAnimation(elapsed);

    const typingSpeed = this.mode === "gaming" ? 18 : 14;
    for (const k of this.rgbKeyMeshes) {
      const wave = Math.sin(elapsed * typingSpeed + k.idx * 1.7);
      const isPressed = wave > 0.76 && this.currentPoseKey !== "thinking";
      k.mesh.position.y = isPressed ? k.baseY - 0.024 : k.baseY;
      k.mat.emissiveIntensity = isPressed ? 3.6 + this.keyEnergy : 1.4;
    }

    if (this.mouseMesh) {
      const mRange = this.mode === "gaming" ? 0.12 : 0.04;
      this.mouseMesh.position.z = 0.76 + Math.sin(elapsed * 5.2) * mRange;
      this.mouseMesh.position.x = -0.66 + Math.cos(elapsed * 3.8) * (mRange * 0.6);
    }

    for (const fh of this.funkoHeads) {
      fh.mesh.rotation.z = Math.sin(elapsed * 2.2 + fh.phase) * 0.05;
    }
    for (const vine of this.floatingVines) {
      vine.mesh.rotation.z = Math.sin(elapsed * 1.6 + vine.phase) * 0.04;
    }

    this.leftNeonLight.intensity = 21 + Math.sin(elapsed * 2.8) * 2.2;
    this.rightDeskLight.intensity =
      (this.onAirActive ? 27 : 21) + Math.cos(elapsed * 3.4) * 2.5 + this.keyEnergy * 6;

    this.renderer.render(this.scene, this.camera);
  }
}
