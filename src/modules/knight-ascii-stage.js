/**
 * STAGE 13 · Lirio azul neón en ASCII 3D sobre el collage del portafolio.
 * Física elástica por celda, fuegos artificiales y espejo LCD local.
 */

import { loadWasmSpringEngine, allocateWasmSpringBuffers } from "./wasm-physics.js";

const TAU = Math.PI * 2;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRGB(c1, c2, t) {
  const u = clamp(t, 0, 1);
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * u),
    Math.round(c1[1] + (c2[1] - c1[1]) * u),
    Math.round(c1[2] + (c2[2] - c1[2]) * u),
  ];
}

// =============================================================================
// ATLAS UNIFICADO DE CARACTERES ASCII (41 glifos × 36 colores cobalto-neón)
// =============================================================================
// 0..14  : Rampa de luminancia continua (. : ; - ~ = + * s X 5 M # & @)
// 15..22 : Terreno, hierba, montañas, tallos y cohetes (/ \ | ^ A ' , !)
// 23..37 : Nubes, neblina, ventanas retro ASCII y estrellas (░ ▒ ▓ ┌ ┐ └ ┘ ─ │ ├ ┤ × □ ✦ ·)
// 38..40 : Pétalos flotantes y anillos lunares (( ) o)
const ATLAS_GLYPHS = [
  ".", ":", ";", "-", "~", "=", "+", "*", "s", "X", "5", "M", "#", "&", "@", // 0..14
  "/", "\\", "|", "^", "A", "'", ",", "!",                                  // 15..22
  "░", "▒", "▓", "┌", "┐", "└", "┘", "─", "│", "├", "┤", "×", "□", "✦", "·", // 23..37
  "(", ")", "o",                                                            // 38..40
];

const G = {
  DOT: 0, COLON: 1, SEMI: 2, DASH: 3, TILDE: 4, EQ: 5, PLUS: 6, STAR: 7,
  S: 8, X: 9, FIVE: 10, M: 11, HASH: 12, AMP: 13, AT: 14,
  SLASH: 15, BSLASH: 16, PIPE: 17, CARET: 18, A: 19, APOS: 20, COMMA: 21, BANG: 22,
  SHADE1: 23, SHADE2: 24, SHADE3: 25,
  BOX_TL: 26, BOX_TR: 27, BOX_BL: 28, BOX_BR: 29, BOX_H: 30, BOX_V: 31, BOX_ML: 32, BOX_MR: 33,
  CLOSE: 34, MAX: 35, SPARK: 36, MIDDOT: 37,
  LPAR: 38, RPAR: 39, O: 40,
};

// Paleta Unificada Azul Cobalto -> Cian Eléctrico -> Blanco Lunar (36 filas en Atlas)
// 0..15  -> Pétalos Flor 3D Neón (#072898 -> #0d68ff -> #1ea8ff -> #62e8ff -> #c6f8ff -> #ffffff)
// 16..23 -> Tallo, Cáliz y Hojas 3D (#06207c -> #1058ec -> #44bcff -> #aef4ff)
// 24..27 -> Estambres, Anteras & Núcleo de Fuegos Artificiales (#74ecff -> #cefaff -> #ffffff)
// 28..35 -> Paisaje Nocturno ASCII: Luna, Cráteres, Montañas, Nubes, Ventanas y Colina
//           (#091b74 -> #1130b2 -> #1f4ee8 -> #3e7eff -> #6eb4ff -> #a6daff -> #d6f2ff -> #ffffff)
const PALETTE_COLORS = (() => {
  const cols = [];

  // 0..15: Flor Pétalos Azul Neón
  const p0 = [0x08, 0x28, 0x9c];
  const p1 = [0x21, 0x45, 0xfd];
  const p2 = [0x36, 0x7c, 0xff];
  const p3 = [0x79, 0xb6, 0xff];
  const p4 = [0xcc, 0xed, 0xff];
  const p5 = [0xff, 0xff, 0xff];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    let rgb;
    if (t < 0.22) rgb = lerpRGB(p0, p1, t / 0.22);
    else if (t < 0.46) rgb = lerpRGB(p1, p2, (t - 0.22) / 0.24);
    else if (t < 0.72) rgb = lerpRGB(p2, p3, (t - 0.46) / 0.26);
    else if (t < 0.90) rgb = lerpRGB(p3, p4, (t - 0.72) / 0.18);
    else rgb = lerpRGB(p4, p5, (t - 0.90) / 0.10);
    cols.push(`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`);
  }

  // 16..23: Tallo & Hojas 3D
  const s0 = [0x06, 0x20, 0x7e];
  const s1 = [0x12, 0x5c, 0xf0];
  const s2 = [0x43, 0x98, 0xff];
  const s3 = [0xb4, 0xf4, 0xff];
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    let rgb;
    if (t < 0.34) rgb = lerpRGB(s0, s1, t / 0.34);
    else if (t < 0.72) rgb = lerpRGB(s1, s2, (t - 0.34) / 0.38);
    else rgb = lerpRGB(s2, s3, (t - 0.72) / 0.28);
    cols.push(`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`);
  }

  // 24..27: Estambres / Anteras / Fuegos Artificiales Brillantes
  const a0 = [0x73, 0xba, 0xff];
  const a1 = [0xff, 0xff, 0xff];
  for (let i = 0; i < 4; i++) {
    const rgb = lerpRGB(a0, a1, i / 3);
    cols.push(`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`);
  }

  // 28..35: Paisaje Nocturno Cobalto-Lunar (Montañas, Colina, Nubes, Ventanas y Luna ASCII)
  const wStops = [
    [0x09, 0x1e, 0x78], // 28: Sombra profunda montaña/colina
    [0x12, 0x34, 0xb8], // 29: Ladera media cobalto
    [0x22, 0x54, 0xec], // 30: Cobalto brillante / mares lunares
    [0x40, 0x82, 0xff], // 31: Neblina / hierba / nubes / ventanas
    [0x72, 0xb8, 0xff], // 32: Filos lunares / nubes iluminadas / llanuras lunares
    [0xa8, 0xdc, 0xff], // 33: Luna alta luminosidad / ventanas brillo / estrellas
    [0xd8, 0xf4, 0xff], // 34: Borde lunar / chispas fuegos artificiales
    [0xff, 0xff, 0xff], // 35: Núcleo blanco puro (luna rim, destellos, fuegos)
  ];
  for (let i = 0; i < wStops.length; i++) {
    cols.push(`rgb(${wStops[i][0]},${wStops[i][1]},${wStops[i][2]})`);
  }

  return cols;
})();

export class KnightAsciiStageController {
  constructor({ stageEl, canvasEl, soundEngine }) {
    this.stageEl = stageEl;
    this.canvas = canvasEl;
    // Alpha-transparent canvas so the curated editorial portfolio collage shines behind the Neon Blue ASCII Flower!
    this.ctx = this.canvas ? this.canvas.getContext("2d", { alpha: true }) : null;
    this.collageEl = stageEl ? stageEl.querySelector("#knight-collage-bg") : null;
    this.sound = soundEngine;

    this.points = [];
    this.bloomCenter3D = null;

    // Rotación 360° continua suave (~18s por vuelta) + arrastre manual 360°
    this.autoOmega = TAU / 18.0;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.yaw = -0.08;
    this.pitch = 0.08;
    this.targetPitch = 0.08;
    this.dragVelYaw = 0;
    this.isDragging = false;
    this.dragLastX = 0;
    this.dragLastY = 0;
    this.dragDistance = 0;
    this.lastInteractionAt = -9999;

    // Física elástica interactiva del cursor sobre los caracteres ASCII
    this.cursor = {
      x: -9999,
      y: -9999,
      nx: 0,
      ny: 0,
      active: false,
      radius: 132,
    };
    this.physicsMode = "repel";
    this.renderMode = "pure";
    this.neonMix = 0;

    // Rejilla Unificada 100% ASCII + Resortes Elásticos por Celda
    this.W = 1;
    this.H = 1;
    this.dpr = 1;
    this.scale = 1;
    this.cellX = 5.4;
    this.cellY = 7.2;
    this.cols = 1;
    this.rows = 1;

    this.bgColorBuf = new Int16Array(1);
    this.bgGlyphBuf = new Uint8Array(1);
    this.fgColorBuf = new Int16Array(1);
    this.fgGlyphBuf = new Uint8Array(1);
    this.sampleBuf = new Uint32Array(1);
    this.visibleCells = new Uint32Array(1);
    this.depthBuf = new Float32Array(1);

    this.cellDx = new Float32Array(1);
    this.cellDy = new Float32Array(1);
    this.cellVx = new Float32Array(1);
    this.cellVy = new Float32Array(1);
    this.cellEnergy = new Float32Array(1);
    this.wasmEngine = null;
    this.wasmSprings = null;
    this.atlas = null;

    // Halos atmosféricos suaves (solo luz difusa detrás del ASCII para el efecto "glow")
    this.moonGlowSprite = null;
    this.flowerGlowSprite = null;

    // Datos determinísticos del mundo ASCII (estrellas, cráteres, montañas, ventanas, pétalos, fuegos)
    this.stars = [];
    this.moonCraters = [];
    this.petals = [];
    this.fireworks = [];
    this.interactiveFireworks = [];
    this.shockwaves = [];
    this.retroWindows = [];
    this.mountainRanges = [];

    this.isVisible = false;
    this.time = 0;
    this.lastFrameAt = performance.now();
    this.fpsSmooth = 60;
    this.activeLetters = 0;
    this.bloomPulse = 0;

    // 🎥 Espejo ASCII en Vivo (100% privado en navegador — cero datos a servidores)
    this.mirrorActive = false;
    this.mirrorDemoFallback = false;
    this.mirrorSceneMode = "full"; // "full" = Espejo protagonista pantalla completa | "blend" = Espejo + Flor 3D a un lado
    this.mirrorStream = null;
    this.mirrorVideo = null;
    this.mirrorDevices = [];
    this.mirrorSelectedDeviceId = "";
    this.mirrorSampleCanvas = null;
    this.mirrorSampleCtx = null;
    this.mirrorPixels = null;
    this.mirrorSampleW = 0;
    this.mirrorSampleH = 0;
    this.mirrorLastSampleAt = 0;
    this.mirrorLcdPrevLum = null;
    this.mirrorLcdGridW = 104;
    this.mirrorLcdGridH = 62;

    this.init();
  }

  init() {
    if (!this.stageEl || !this.canvas || !this.ctx) return;

    this.physicsBtns = Array.from(this.stageEl.querySelectorAll("[data-knight-physics]"));
    this.renderBtns = Array.from(this.stageEl.querySelectorAll("[data-knight-render]"));
    this.shockwaveBtn = this.stageEl.querySelector("#btn-knight-shockwave");
    this.mirrorBtn = this.stageEl.querySelector("#btn-knight-ascii-mirror");
    this.mirrorHudEl = this.stageEl.querySelector("#knight-mirror-hud");
    this.mirrorPipVideoEl = this.stageEl.querySelector("#knight-mirror-pip");
    this.mirrorPipWrapEl = this.stageEl.querySelector("#knight-mirror-pip-wrap");
    this.mirrorCamSelectEl = this.stageEl.querySelector("#knight-mirror-cam-select");
    this.mirrorLayoutBtn = this.stageEl.querySelector("#btn-knight-mirror-layout");
    this.mirrorRetryBtn = this.stageEl.querySelector("#btn-knight-mirror-retry");
    this.mirrorStatusEl = this.stageEl.querySelector("#knight-mirror-status");
    this.mirrorSnapBtn = this.stageEl.querySelector("#btn-knight-mirror-snap");
    this.mirrorStopBtn = this.stageEl.querySelector("#btn-knight-mirror-stop");

    this.buildNeonBlueFlower3DCloud();
    this.initAsciiWorldData();
    this.bindEvents();
    this.handleResize();
    if (document.fonts?.status === "loading") document.fonts.ready.then(this.resizeHandler);
    this.observeVisibility();
    this.syncButtonsUI();
    this.startLoop();

    // Cargar núcleo WebAssembly (.wasm) de físicas elásticas en segundo plano (zero-copy linear memory)
    loadWasmSpringEngine().then((engine) => {
      if (!engine) return;
      this.wasmEngine = engine;
      this.bindWasmSpringBuffers(this.cols * this.rows);
    });
  }

  bindWasmSpringBuffers(total) {
    if (!this.wasmEngine || total <= 0) return;
    const allocated = allocateWasmSpringBuffers(this.wasmEngine, total);
    if (!allocated) return;
    this.wasmSprings = allocated;
    this.cellDx = allocated.dx;
    this.cellDy = allocated.dy;
    this.cellVx = allocated.vx;
    this.cellVy = allocated.vy;
    this.cellEnergy = allocated.energy;
  }

  // Materiales: 0 pétalo, 1 tallo u hoja, 2 filamento, 3 antera.
  addPoint(x, y, z, nx, ny, nz, kind, toneBias) {
    const len = Math.hypot(nx, ny, nz) || 1;
    this.points.push({ x, y, z, nx: nx / len, ny: ny / len, nz: nz / len, kind, toneBias });
  }

  // Las dos tangentes de la superficie dan la normal real de cada pliegue.
  // Se calculan una sola vez, antes de proyectar la nube en la rejilla ASCII.
  addBlade(steps, halfWidth, kind, sample) {
    const first = this.points.length;
    const stride = halfWidth * 2 + 1;
    for (let i = 0; i <= steps; i++) {
      for (let j = -halfWidth; j <= halfWidth; j++) {
        const { x, y, z, tone } = sample(i / steps, j / halfWidth);
        this.points.push({ x, y, z, nx: 0, ny: 0, nz: 0, kind, toneBias: tone });
      }
    }
    for (let i = 0; i <= steps; i++) {
      for (let j = 0; j < stride; j++) {
        const k = first + i * stride + j;
        const a = this.points[i === 0 ? k : k - stride];
        const b = this.points[i === steps ? k : k + stride];
        const c = this.points[j === 0 ? k : k - 1];
        const d = this.points[j === stride - 1 ? k : k + 1];
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const ux = d.x - c.x, uy = d.y - c.y, uz = d.z - c.z;
        const nx = dy * uz - dz * uy;
        const ny = dz * ux - dx * uz;
        const nz = dx * uy - dy * ux;
        const len = Math.hypot(nx, ny, nz) || 1;
        const p = this.points[k];
        p.nx = nx / len;
        p.ny = ny / len;
        p.nz = nz / len;
      }
    }
  }

  buildNeonBlueFlower3DCloud() {
    this.points.length = 0;
    const stemX = (t) => -14 + 6 * Math.sin(t * TAU) + 7 * t * t;
    const stemZ = (t) => 7 * Math.sin(t * Math.PI);
    const stemY = (t) => -174 * (1 - t);

    // Tallo en S. El extremo superior se abre para formar el cáliz.
    for (let j = 0; j <= 112; j++) {
      const t = j / 112;
      const r = (5.4 - 1.9 * t + 7 * t ** 12) * Math.min(1, 0.20 + 12 * t);
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU;
        const x = Math.cos(a), z = Math.sin(a);
        this.addPoint(stemX(t) + r * x, stemY(t), stemZ(t) + r * z,
          x, -0.45 * t ** 11, z, 1, 0.04 - 0.42 * (1 - t) ** 18);
      }
    }

    // Dos hojas lanceoladas en planos distintos, plegadas por la nervadura.
    const leaves = [
      { node: 0.36, angle: 3.32, length: 126, rise: 74, twist: 0.80 },
      { node: 0.13, angle: -0.65, length: 127, rise: 72, twist: -0.71 },
    ];
    for (const { node, angle, length, rise, twist } of leaves) {
      const ca = Math.cos(angle), sa = Math.sin(angle);
      this.addBlade(86, 15, 1, (t, u) => {
        const f = Math.sin(Math.PI * t);
        const width = 0.3 + 19 * f ** 0.89;
        const roll = twist * (0.5 + t);
        const fold = 0.34 * Math.abs(u) * width;
        const r = length * t * (0.51 + t * 0.49);
        const h = rise * (2.49 * t - 1.49 * t * t) + width * u * Math.sin(roll) + fold;
        const w = 10 * f + width * u * Math.cos(roll);
        const vein = Math.exp(-120 * u * u);
        return {
          x: stemX(node) + r * ca - w * sa,
          y: stemY(node) + h,
          z: stemZ(node) + r * sa + w * ca,
          tone: -0.08 + 0.59 * vein + 0.26 * u ** 10 + 0.10 * t + 0.10 * u,
        };
      });
    }

    // Inclinación hacia el espectador y leve giro lateral de toda la corola.
    const ct = Math.cos(0.33), st = Math.sin(0.33);
    const cr = Math.cos(0.29), sr = Math.sin(0.29);
    const bloom = (x, y, z) => {
      const h = y * ct - z * st;
      return { x: stemX(1) + x * cr + h * sr, y: h * cr - x * sr, z: z * ct + y * st };
    };
    this.bloomCenter3D = bloom(0, 79, 0);

    // Lirio con dos verticilos alternos de tres tépalos. La curva cúbica
    // pasa de una garganta estrecha a un arco abierto con la punta vuelta.
    const petals = [
      // azimut, radio, altura, semiancho, torsión
      [-0.15, 126, 108, 43,  0.39],
      [ 0.84, 118,  95, 39, -0.43],
      [ 1.94,  93, 107, 44,  0.30],
      [ 3.12, 130,  80, 38, -0.29],
      [ 4.03, 112, 121, 42, -0.27],
      [ 5.27,  99,  80, 31,  0.26],
    ];
    for (const [angle, radius, height, width, twist] of petals) {
      const ca = Math.cos(angle), sa = Math.sin(angle);
      this.addBlade(102, 22, 0, (t, u) => {
        const s = 1 - t;
        const arc = Math.sin(Math.PI * t);
        const f = Math.sin(Math.PI * t ** 1.4);
        const w = 1.2 + width * f ** 0.58;
        const ridge = Math.exp(-95 * u * u);
        const margin = u ** 8;
        const fold = (u * u * (0.49 - t * 0.74) + twist * u * t + 0.06 * ridge) * w;
        const wave = Math.sin(20 * t + angle * 3 + u * 2) * margin * 2.4 * arc;
        const r = 3 + radius * (0.25 * s * s * t + 3.73 * s * t * t + 0.96 * t ** 3)
          - fold * s - wave;
        const h = height * (2.64 * s * s * t + 4.05 * s * t * t + 0.68 * t ** 3)
          + fold * t + wave;
        const across = w * u + twist * 32 * t * arc;
        const p = bloom(ca * r - sa * across, h, sa * r + ca * across);
        const ribs = Math.cos(u * 17 + 1.1 * t) * 0.075 * arc;
        p.tone = -0.23 * s + 0.08 * t + ribs + 0.41 * ridge * arc + 0.30 * margin;
        return p;
      });
    }

    // Seis filamentos curvos con anteras elipsoidales y un pistilo central.
    for (let i = 0; i < 7; i++) {
      const angle = i * TAU / 6 + 0.33;
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const reach = i === 6 ? 6 : 41 + (i % 2) * 14;
      const top = i === 6 ? 155 : 124 + (i % 3) * 10;
      for (let j = 0; j <= 92; j++) {
        const t = j / 92;
        const r = 3 + (reach - 3) * t ** 1.85;
        const p = bloom(ca * r, 14 + t * (top - 14), sa * r);
        this.addPoint(p.x, p.y, p.z, 0, 1, 0, 2, t);
      }
      for (let j = -4; j <= 4; j++) {
        const r = 2.5 * Math.sqrt(1 - (j / 4) ** 2);
        for (let k = 0; k < 12; k++) {
          const a = k * TAU / 12;
          const along = reach + r * Math.cos(a);
          const p = bloom(ca * along - sa * j, top + r * Math.sin(a) + j * 0.46, sa * along + ca * j);
          this.addPoint(p.x, p.y, p.z, 0, 1, 0, 3, 0);
        }
      }
    }
  }

  /**
   * Inicializa datos determinísticos para todo el mundo ASCII:
   * Luna con mares y cráteres, nubes, 3 cordilleras de montañas, 4 ventanas retro,
   * estrellas, pétalos y fuegos artificiales.
   */
  initAsciiWorldData() {
    let seed = 1120;
    const rand = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 1. Halos de luz atmosférica difusa (solo resplandor luminoso detrás del ASCII, cero formas sólidas!)
    const makeGlow = (size, stops) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const gctx = c.getContext("2d");
      const g = gctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, size * 0.5);
      stops.forEach(([pos, col]) => g.addColorStop(pos, col));
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, size, size);
      return c;
    };

    this.moonGlowSprite = makeGlow(256, [
      [0.0, "rgba(130, 214, 255, 0.34)"],
      [0.36, "rgba(44, 122, 255, 0.22)"],
      [0.68, "rgba(14, 52, 210, 0.08)"],
      [1.0, "rgba(2, 8, 42, 0)"],
    ]);

    this.flowerGlowSprite = makeGlow(220, [
      [0.0, "rgba(128, 237, 255, 0.36)"],
      [0.35, "rgba(24, 146, 255, 0.18)"],
      [0.72, "rgba(10, 48, 195, 0.06)"],
      [1.0, "rgba(2, 8, 42, 0)"],
    ]);

    // 2. Cráteres y Mares Lunares para la Luna 100% ASCII (coordenadas normalizadas -1..+1)
    this.moonMaria = [
      { x: 0.24, y: -0.26, rx: 0.42, ry: 0.30, depth: 0.40 },
      { x: -0.32, y: -0.16, rx: 0.36, ry: 0.26, depth: 0.34 },
      { x: 0.36, y: 0.22, rx: 0.30, ry: 0.40, depth: 0.36 },
      { x: -0.10, y: 0.38, rx: 0.38, ry: 0.24, depth: 0.28 },
      { x: 0.06, y: -0.58, rx: 0.26, ry: 0.16, depth: 0.26 },
      { x: -0.44, y: 0.22, rx: 0.22, ry: 0.22, depth: 0.25 },
    ];
    this.moonCraters = Array.from({ length: 26 }, () => {
      const ang = rand() * TAU;
      const dist = Math.sqrt(rand()) * 0.84;
      return {
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist,
        r: 0.045 + rand() * 0.09,
        depth: 0.20 + rand() * 0.22,
      };
    });

    // 3. Estrellas ASCII del cielo nocturno
    this.stars = Array.from({ length: 125 }, () => ({
      nx: rand(),
      ny: rand() * 0.68,
      tier: rand(),
      phase: rand() * TAU,
      speed: 0.7 + rand() * 1.4,
    }));

    // 4. Fuegos Artificiales ASCII automáticos sobre las montañas
    this.fireworks = [
      { phase: 0.8, x: 0.20, y: 0.23 },
      { phase: 3.5, x: 0.81, y: 0.21 },
      { phase: 6.3, x: 0.31, y: 0.34 },
      { phase: 9.1, x: 0.73, y: 0.33 },
    ];

    // 5. Pétalos azules neón cayendo en ASCII
    this.petals = Array.from({ length: 28 }, (_, i) => ({
      phase: i / 28,
      speed: 0.024 + rand() * 0.018,
      x: 0.05 + rand() * 0.90,
      turn: rand() * TAU,
      depth: rand(),
    }));

    // 6. 4 Ventanas Wireframe Retro en las esquinas (100% caracteres Box-Drawing ASCII)
    this.retroWindows = [
      { x: 0.024, y: 0.14, w: 0.205, h: 0.175, depth: 0.65, title: "MOON_OS // CAM.SYS" },
      { x: 0.782, y: 0.135, w: 0.185, h: 0.185, depth: 0.80, title: "FLOR_3D.EXE" },
      { x: 0.878, y: 0.435, w: 0.102, h: 0.095, depth: 0.45, title: "SCAN" },
      { x: 0.032, y: 0.70, w: 0.098, h: 0.155, depth: 0.55, title: "NEON" },
    ];

    // 7. Tres cordilleras de montañas ASCII (silueta exacta de la referencia)
    this.mountainRanges = [
      {
        // Cordillera lejana (pico izquierdo agudo + montañas derechas)
        pts: [
          [0.0, 0.56], [0.09, 0.52], [0.18, 0.44], [0.26, 0.50], [0.34, 0.49],
          [0.44, 0.57], [0.59, 0.58], [0.71, 0.53], [0.79, 0.49], [0.87, 0.54], [1.0, 0.51],
        ],
        parallax: 0.26,
        baseColor: 29,
        rimColor: 33,
        mistColor: 31,
        cragFreq: 0.22,
      },
      {
        // Cordillera media
        pts: [
          [0.0, 0.62], [0.12, 0.57], [0.23, 0.54], [0.36, 0.61], [0.51, 0.67],
          [0.68, 0.63], [0.83, 0.57], [0.94, 0.61], [1.0, 0.58],
        ],
        parallax: 0.48,
        baseColor: 28,
        rimColor: 32,
        mistColor: 31,
        cragFreq: 0.17,
      },
      {
        // Cordillera cercana baja
        pts: [
          [0.0, 0.68], [0.16, 0.72], [0.34, 0.76], [0.66, 0.74], [0.85, 0.64], [1.0, 0.67],
        ],
        parallax: 0.74,
        baseColor: 28,
        rimColor: 31,
        mistColor: 30,
        cragFreq: 0.13,
      },
    ];
  }

  rebuildCharacterAtlas() {
    const dpr = this.dpr;
    const atlas = document.createElement("canvas");
    atlas.width = ATLAS_GLYPHS.length * Math.round(this.cellX * dpr);
    atlas.height = PALETTE_COLORS.length * Math.round(this.cellY * dpr);
    const ac = atlas.getContext("2d");
    ac.scale(dpr, dpr);
    ac.font = `700 ${(this.cellY + 0.85).toFixed(1)}px "JetBrains Mono", monospace`;
    ac.textAlign = "center";
    ac.textBaseline = "middle";

    PALETTE_COLORS.forEach((color, rowIdx) => {
      ac.fillStyle = color;
      ATLAS_GLYPHS.forEach((ch, colIdx) => {
        ac.fillText(ch, (colIdx + 0.5) * this.cellX, (rowIdx + 0.5) * this.cellY);
      });
    });

    this.atlas = atlas;
  }

  // En reposo las celdas coinciden con los píxeles del atlas. Agruparlas
  // en una sola capa evita miles de drawImage por fotograma. Los símbolos
  // que mueve el cursor se siguen dibujando con precisión subpíxel.
  prepareFlowerLayer() {
    const size = Math.ceil(392 * this.scale * this.dpr);
    this.flowerLayer = null;
    if (size > 1600) return; // Acotar el búfer adicional a unos 10 MB.
    const layer = document.createElement("canvas");
    layer.width = layer.height = size;
    const ctx = layer.getContext("2d");
    const frame = ctx.createImageData(size, size);
    const { width, height } = this.atlas;
    const source = this.atlas.getContext("2d").getImageData(0, 0, width, height);
    this.flowerLayer = {
      layer, ctx, frame, size,
      dest: new Uint32Array(frame.data.buffer),
      src: new Uint32Array(source.data.buffer),
    };
  }

  bindEvents() {
    this.resizeHandler = () => this.handleResize();
    window.addEventListener("resize", this.resizeHandler, { passive: true });

    this.canvas.style.touchAction = "pan-y pinch-zoom";
    this.canvas.addEventListener("pointercancel", () => {
      this.isDragging = false;
      this.cursor.active = false;
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.isDragging = true;
      this.dragLastX = e.clientX - rect.left;
      this.dragLastY = e.clientY - rect.top;
      this.dragDistance = 0;
      this.lastInteractionAt = performance.now();
    });

    this.canvas.addEventListener("pointermove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.cursor.x = x;
      this.cursor.y = y;
      this.cursor.nx = (x / Math.max(1, this.W) - 0.5) * 2;
      this.cursor.ny = (y / Math.max(1, this.H) - 0.5) * 2;
      this.cursor.active = true;

      if (this.isDragging) {
        const dx = x - this.dragLastX;
        const dy = y - this.dragLastY;
        this.dragLastX = x;
        this.dragLastY = y;
        this.dragDistance += Math.hypot(dx, dy);
        this.yaw += dx * 0.0095;
        this.targetPitch = clamp(this.targetPitch + dy * 0.006, -0.58, 0.65);
        this.dragVelYaw = dx * 0.04;
        this.lastInteractionAt = performance.now();
      }
    });

    window.addEventListener("pointerup", () => {
      this.isDragging = false;
    });

    this.canvas.addEventListener("pointerleave", () => {
      this.cursor.active = false;
      this.cursor.x = -9999;
      this.cursor.y = -9999;
    });

    this.canvas.addEventListener("click", (e) => {
      if (this.dragDistance > 8) return;
      const rect = this.canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      this.launchFirework(cx / Math.max(1, this.W), Math.min(0.54, cy / Math.max(1, this.H)));
      this.triggerShockwave(cx, cy);
      this.sound?.playKeyDown(" ");
    });

    this.physicsBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-knight-physics");
        if (!mode) return;
        this.physicsMode = mode;
        this.sound?.playKeyDown("Enter");
        this.syncButtonsUI();
      });
    });

    this.renderBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-knight-render");
        if (!mode) return;
        this.renderMode = mode;
        if (!this.reducedMotion.matches) this.bloomPulse = Math.max(.36, this.bloomPulse);
        this.sound?.playKeyDown("Enter");
        this.syncButtonsUI();
      });
    });

    this.shockwaveBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.bloomPulse = 1.0;
      this.launchFirework(0.22, 0.23);
      this.launchFirework(0.79, 0.21);
      this.launchFirework(0.49, 0.17);
      this.triggerShockwave(this.W * 0.5, this.H * 0.50);
    });

    this.mirrorBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.toggleAsciiMirror();
    });

    this.mirrorStopBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Escape");
      this.stopAsciiMirror();
    });

    this.mirrorSnapBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.captureAsciiPostcard();
    });

    this.mirrorRetryBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.startAsciiMirror(this.mirrorSelectedDeviceId || "");
    });

    this.mirrorCamSelectEl?.addEventListener("change", (e) => {
      const devId = e.target.value || "";
      this.mirrorSelectedDeviceId = devId;
      this.startAsciiMirror(devId);
    });

    this.mirrorLayoutBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.mirrorSceneMode = this.mirrorSceneMode === "full" ? "blend" : "full";
      this.syncMirrorUI();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.mirrorActive) {
        this.stopAsciiMirror();
      }
    });
  }

  async toggleAsciiMirror() {
    if (this.mirrorActive) {
      this.stopAsciiMirror();
    } else {
      await this.startAsciiMirror(this.mirrorSelectedDeviceId || "");
    }
  }

  async openCameraStreamWithFallbacks(preferredDeviceId = "") {
    const attempts = [];
    if (preferredDeviceId) {
      attempts.push({
        video: {
          deviceId: { exact: preferredDeviceId },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
    }
    // En PC de escritorio NO forzamos facingMode:"user" como único intento (muchas webcams USB fallan o abren cámaras virtuales)
    attempts.push(
      { video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
      { video: true, audio: false }
    );

    let lastErr = null;
    for (const constraints of attempts) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Camera unavailable");
  }

  async startAsciiMirror(preferredDeviceId = "") {
    const isEn = document.documentElement.lang === "en";
    this.mirrorDemoFallback = false;

    // Mostrar el HUD inmediatamente mientras solicita acceso a la cámara del PC
    this.mirrorActive = true;
    this.syncMirrorUI(
      isEn
        ? "🎥 ACTIVATING PC CAMERA... ACCEPT BROWSER PERMISSION ABOVE"
        : "🎥 ACTIVANDO CÁMARA DEL PC... ACEPTA EL PERMISO DEL NAVEGADOR ARRIBA"
    );

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      this.activateMirrorDemoFallback(
        isEn
          ? "⚠️ CAMERA API UNAVAILABLE IN THIS VIEWER · OPEN THIS PORTFOLIO IN CHROME / EDGE (HTTPS)"
          : "⚠️ ESTE VISOR NO TIENE API DE CÁMARA · ABRE ESTA WEB EN CHROME O EDGE (HTTPS)"
      );
      return;
    }

    try {
      // Detener stream previo si estamos cambiando de cámara en el selector
      if (this.mirrorStream) {
        this.mirrorStream.getTracks().forEach((tr) => tr.stop());
        this.mirrorStream = null;
      }

      let stream = await this.openCameraStreamWithFallbacks(preferredDeviceId);

      // En PC con OBS / cámaras virtuales instaladas, Windows suele abrir primero "OBS Virtual Camera" (en negro y sin encender tu cámara física!).
      // Detectamos todas las cámaras y, si no elegiste una manualmente y cayó en una cámara virtual teniendo una cámara física real, cambiamos automáticamente a tu webcam física!
      try {
        const allDevs = await navigator.mediaDevices.enumerateDevices();
        const videoDevs = allDevs.filter((d) => d.kind === "videoinput");
        this.mirrorDevices = videoDevs;

        const currentTrack = stream.getVideoTracks()[0];
        const currentSettingsId = currentTrack?.getSettings?.()?.deviceId || "";
        const currentLabel = currentTrack?.label || "";
        const isVirtualCam = /obs|virtual|vcam|manycam|xsplit|droidcam|ndi|snap camera/i.test(currentLabel);

        if (!preferredDeviceId && isVirtualCam && videoDevs.length > 1) {
          const physicalCam = videoDevs.find(
            (d) => d.deviceId && !/obs|virtual|vcam|manycam|xsplit|droidcam|ndi|snap camera/i.test(d.label || "")
          );
          if (physicalCam) {
            stream.getTracks().forEach((tr) => tr.stop());
            stream = await this.openCameraStreamWithFallbacks(physicalCam.deviceId);
            this.mirrorSelectedDeviceId = physicalCam.deviceId;
          } else {
            this.mirrorSelectedDeviceId = currentSettingsId;
          }
        } else {
          this.mirrorSelectedDeviceId = preferredDeviceId || currentSettingsId;
        }

        this.populateCameraSelect(videoDevs, this.mirrorSelectedDeviceId);
      } catch (_enumErr) {
        // Ignorar si enumerateDevices no está disponible
      }

      // Usar el elemento <video id="knight-mirror-pip"> montado en el DOM para garantizar decodificación hardware en Windows/Chromium!
      const video = this.mirrorPipVideoEl || document.createElement("video");
      video.muted = true;
      video.defaultMuted = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("autoplay", "");
      video.srcObject = stream;

      await new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        video.onloadedmetadata = () => {
          video.play().then(finish).catch(finish);
        };
        video.play().then(() => {
          if (video.readyState >= 2) finish();
        }).catch(() => {});
        setTimeout(finish, 1200);
      });

      if (!this.mirrorSampleCanvas) {
        this.mirrorSampleCanvas = document.createElement("canvas");
        this.mirrorSampleCtx = this.mirrorSampleCanvas.getContext("2d", { willReadFrequently: true });
      }

      const activeLabel = stream.getVideoTracks()[0]?.label || "Webcam PC";
      this.mirrorStream = stream;
      this.mirrorVideo = video;
      this.mirrorActive = true;
      this.mirrorDemoFallback = false;
      this.mirrorPixels = null;
      this.bloomPulse = 0.95;

      if (this.mirrorPipWrapEl) this.mirrorPipWrapEl.hidden = false;
      if (this.mirrorRetryBtn) this.mirrorRetryBtn.hidden = true;

      this.syncMirrorUI(
        isEn
          ? `🟢 LIVE: ${activeLabel} · 100% LOCAL IN YOUR BROWSER`
          : `🟢 CÁMARA ACTIVA (${activeLabel}) · 100% PRIVADO EN TU NAVEGADOR`
      );
    } catch (err) {
      if (this.mirrorPipWrapEl) this.mirrorPipWrapEl.hidden = true;
      if (this.mirrorRetryBtn) this.mirrorRetryBtn.hidden = false;
      const errName = err?.name || "";
      const blockedByWebview =
        errName === "NotAllowedError" || errName === "PermissionDeniedError" || errName === "SecurityError";
      this.activateMirrorDemoFallback(
        blockedByWebview
          ? isEn
            ? "⚠️ CAMERA PERMISSION BLOCKED · ALLOW CAMERA IN THE URL LOCK ICON OR OPEN IN CHROME / EDGE"
            : "⚠️ PERMISO DE CÁMARA BLOQUEADO · HABILÍTALO EN EL CANDADO DE LA BARRA URL O ABRE EN CHROME / EDGE"
          : isEn
            ? `⚠️ PC CAMERA BUSY OR NOT FOUND (${errName || "Check USB/Settings"}) · DEMO SILHOUETTE ACTIVE`
            : `⚠️ CÁMARA OCUPADA POR OTRA APP O NO DETECTADA (${errName || "Revisa USB/Privacidad de Windows"}) · DEMO ACTIVA`
      );
    }
  }

  populateCameraSelect(videoDevs, selectedId) {
    if (!this.mirrorCamSelectEl) return;
    if (!Array.isArray(videoDevs) || videoDevs.length <= 1) {
      this.mirrorCamSelectEl.hidden = true;
      return;
    }
    this.mirrorCamSelectEl.innerHTML = "";
    videoDevs.forEach((dev, idx) => {
      const opt = document.createElement("option");
      opt.value = dev.deviceId;
      opt.textContent = `🎥 ${dev.label || `Cámara ${idx + 1}`}`;
      if (dev.deviceId === selectedId) opt.selected = true;
      this.mirrorCamSelectEl.appendChild(opt);
    });
    this.mirrorCamSelectEl.hidden = false;
  }

  activateMirrorDemoFallback(statusMsg) {
    this.mirrorActive = true;
    this.mirrorDemoFallback = true;
    this.bloomPulse = 0.7;
    this.syncMirrorUI(statusMsg);
  }

  stopAsciiMirror() {
    if (this.mirrorStream) {
      this.mirrorStream.getTracks().forEach((tr) => tr.stop());
      this.mirrorStream = null;
    }
    if (this.mirrorVideo) {
      this.mirrorVideo.pause();
      this.mirrorVideo.srcObject = null;
      if (this.mirrorVideo !== this.mirrorPipVideoEl) {
        this.mirrorVideo = null;
      }
    }
    if (this.mirrorPipWrapEl) this.mirrorPipWrapEl.hidden = true;
    if (this.mirrorCamSelectEl) this.mirrorCamSelectEl.hidden = true;
    if (this.mirrorRetryBtn) this.mirrorRetryBtn.hidden = true;
    this.mirrorActive = false;
    this.mirrorDemoFallback = false;
    this.mirrorPixels = null;
    this.syncMirrorUI("");
  }

  syncMirrorUI(statusText = "") {
    const isEn = document.documentElement.lang === "en";
    if (this.mirrorBtn) {
      this.mirrorBtn.classList.toggle("is-active", this.mirrorActive);
      const labelSpan = this.mirrorBtn.querySelector("span:last-child");
      if (labelSpan) {
        labelSpan.textContent = this.mirrorActive
          ? isEn
            ? "LCD MIRROR: ON"
            : "ESPEJO LCD: ON"
          : isEn
            ? "LCD MIRROR"
            : "ESPEJO LCD";
      }
    }
    if (this.mirrorLayoutBtn) {
      this.mirrorLayoutBtn.textContent =
        this.mirrorSceneMode === "full"
          ? isEn
            ? "🌸 SHOW WITH 3D FLOWER"
            : "🌸 VER CON FLOR 3D"
          : isEn
            ? "👤 FULL-SCREEN MIRROR"
            : "👤 ESPEJO PANTALLA COMPLETA";
    }
    if (this.mirrorHudEl) {
      this.mirrorHudEl.hidden = !this.mirrorActive;
    }
    if (this.mirrorStatusEl && statusText) {
      this.mirrorStatusEl.textContent = statusText;
    }
  }

  captureAsciiPostcard() {
    if (!this.canvas) return;
    try {
      const snapCanvas = document.createElement("canvas");
      snapCanvas.width = this.canvas.width;
      snapCanvas.height = this.canvas.height;
      const sc = snapCanvas.getContext("2d");
      sc.drawImage(this.canvas, 0, 0);

      // Sello retro Nokia LCD para compartir en LinkedIn / TikTok / Instagram
      const dpr = this.dpr || 1;
      sc.save();
      sc.scale(dpr, dpr);
      const stamp = "✦ NOKIA LCD 1-BIT MIRROR · @camilo.ascii · CAMILO ÁLVAREZ 2026";
      sc.font = '800 12px "JetBrains Mono", monospace';
      const tw = sc.measureText(stamp).width;
      sc.fillStyle = "rgba(4, 18, 4, 0.90)";
      sc.fillRect(16, 16, tw + 22, 26);
      sc.strokeStyle = "#39ff14";
      sc.lineWidth = 1.6;
      sc.strokeRect(16, 16, tw + 22, 26);
      sc.fillStyle = "#86ff6b";
      sc.fillText(stamp, 27, 33);
      sc.restore();

      const link = document.createElement("a");
      link.download = `camilo-nokia-lcd-mirror-${Date.now()}.png`;
      link.href = snapCanvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();

      const isEn = document.documentElement.lang === "en";
      if (this.mirrorStatusEl) {
        this.mirrorStatusEl.textContent = isEn
          ? "✓ POSTCARD SAVED! READY TO SHARE ON LINKEDIN / TIKTOK"
          : "✓ ¡POSTAL GUARDADA! LISTA PARA COMPARTIR EN LINKEDIN / TIKTOK";
      }
    } catch (_e) {
      // Ignore snapshot errors
    }
  }

  /**
   * 9. ESPEJO RETRO NOKIA 3310 LCD VERDE NEÓN (1-BIT ORDERED BAYER 4x4 DITHERING)
   * 100% local en navegador: convierte la webcam en tiempo real a pantalla LCD retroiluminada
   * verde fósforo con trama Bayer 4x4 nítida, icono de antena, batería y tipografía pixel "Menu".
   */
  renderNokiaLcdMirror(ctx, W, H, t, nowMs) {
    if (!this.mirrorActive) return;

    const isBlend = this.mirrorSceneMode === "blend";
    const gridW = this.mirrorLcdGridW; // 104 dot-matrix columns
    const gridH = this.mirrorLcdGridH; // 62 dot-matrix rows

    // 1. Fondo oscuro cinematográfico en modo pantalla completa para que el verde LCD brille al máximo
    ctx.save();
    if (!isBlend) {
      ctx.fillStyle = "rgba(2, 6, 3, 0.88)";
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Geometría del visor LCD curvo estilo Nokia 3310 (proporción 1.66:1, respetando topbar y HUD inferior)
    const topSafe = W < 640 ? 116 : 138;
    const botSafe = W < 640 ? 156 : 134;
    const availH = Math.max(180, H - topSafe - botSafe);
    const availW = isBlend ? Math.max(240, W * 0.56) : Math.max(260, W - (W < 640 ? 28 : 140));

    let lcdW = Math.min(availW, availH * 1.66, isBlend ? 640 : 820);
    let lcdH = lcdW / 1.66;
    if (lcdH > availH) {
      lcdH = availH;
      lcdW = lcdH * 1.66;
    }

    const lcdX = isBlend ? Math.max(20, W * 0.34 - lcdW * 0.5) : (W - lcdW) * 0.5;
    const lcdY = topSafe + (availH - lcdH) * 0.46;

    // Trazo curvo clásico de pantalla Nokia LCD retroiluminada (arcos suaves en los 4 lados)
    const traceCurvedLcd = (x, y, w, h, bowY = h * 0.022, bowX = w * 0.012, r = Math.min(w, h) * 0.03) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y + bowY);
      ctx.quadraticCurveTo(x + w * 0.5, y - bowY * 0.55, x + w - r, y + bowY);
      ctx.quadraticCurveTo(x + w, y + bowY, x + w - bowX * 0.25, y + r + bowY);
      ctx.quadraticCurveTo(x + w + bowX, y + h * 0.5, x + w - bowX * 0.25, y + h - r - bowY);
      ctx.quadraticCurveTo(x + w, y + h - bowY, x + w - r, y + h - bowY);
      ctx.quadraticCurveTo(x + w * 0.5, y + h + bowY * 0.65, x + r, y + h - bowY);
      ctx.quadraticCurveTo(x, y + h - bowY, x + bowX * 0.25, y + h - r - bowY);
      ctx.quadraticCurveTo(x - bowX, y + h * 0.5, x + bowX * 0.25, y + r + bowY);
      ctx.quadraticCurveTo(x, y + bowY, x + r, y + bowY);
      ctx.closePath();
    };

    // 3. Halo verde fósforo exterior (resplandor de retroiluminación LCD contra carcasa oscura)
    ctx.save();
    traceCurvedLcd(lcdX, lcdY, lcdW, lcdH);
    ctx.shadowColor = "rgba(57, 255, 20, 0.78)";
    ctx.shadowBlur = W < 640 ? 28 : 48;
    const bgGrad = ctx.createRadialGradient(
      lcdX + lcdW * 0.5,
      lcdY + lcdH * 0.46,
      lcdW * 0.06,
      lcdX + lcdW * 0.5,
      lcdY + lcdH * 0.5,
      lcdW * 0.72
    );
    bgGrad.addColorStop(0, "#49ff1c");
    bgGrad.addColorStop(0.68, "#39eb14");
    bgGrad.addColorStop(1, "#2ac90d");
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    // Clip al área interna curva del LCD
    ctx.save();
    traceCurvedLcd(lcdX, lcdY, lcdW, lcdH);
    ctx.clip();

    // 4. Obtener mapa de luminancia (0 = tinta oscura LCD, 1 = verde brillante de fondo) en rejilla 104x62
    const totalCells = gridW * gridH;
    if (!this.mirrorLcdPrevLum || this.mirrorLcdPrevLum.length !== totalCells) {
      this.mirrorLcdPrevLum = new Float32Array(totalCells);
      this.mirrorLcdPrevLum.fill(1.0);
    }
    const prevLum = this.mirrorLcdPrevLum;
    const hasLiveCam =
      !this.mirrorDemoFallback &&
      this.mirrorVideo &&
      this.mirrorVideo.readyState >= 2 &&
      this.mirrorVideo.videoWidth > 0;

    if (hasLiveCam) {
      if (
        !this.mirrorPixels ||
        this.mirrorSampleW !== gridW ||
        this.mirrorSampleH !== gridH ||
        nowMs - this.mirrorLastSampleAt >= 33
      ) {
        this.mirrorSampleW = gridW;
        this.mirrorSampleH = gridH;
        this.mirrorSampleCanvas.width = gridW;
        this.mirrorSampleCanvas.height = gridH;
        const mctx = this.mirrorSampleCtx;
        const vw = this.mirrorVideo.videoWidth;
        const vh = this.mirrorVideo.videoHeight;
        // Recorte cover centrado (preserva proporciones del rostro sin estirar)
        const targetRatio = gridW / gridH;
        const vidRatio = vw / Math.max(1, vh);
        let sx = 0, sy = 0, sw = vw, sh = vh;
        if (vidRatio > targetRatio) {
          sw = vh * targetRatio;
          sx = (vw - sw) * 0.5;
        } else {
          sh = vw / targetRatio;
          sy = (vh - sh) * 0.42;
        }
        mctx.save();
        mctx.translate(gridW, 0);
        mctx.scale(-1, 1); // Efecto espejo natural
        mctx.drawImage(this.mirrorVideo, sx, sy, sw, sh, 0, 0, gridW, gridH);
        mctx.restore();
        this.mirrorPixels = mctx.getImageData(0, 0, gridW, gridH).data;
        this.mirrorLastSampleAt = nowMs;
      }
    }

    // Matriz ordenada Bayer 4x4 (trama checkerboard 1-bit icónica de Nokia 3310 / Game Boy Camera)
    const BAYER4 = [
      0 / 16,  8 / 16,  2 / 16, 10 / 16,
      12 / 16, 4 / 16, 14 / 16,  6 / 16,
      3 / 16, 11 / 16,  1 / 16,  9 / 16,
      15 / 16, 7 / 16, 13 / 16,  5 / 16,
    ];

    // Área de render de la matriz LCD dentro de la pantalla con márgenes internos auténticos
    const padX = lcdW * 0.055;
    const padY = lcdH * 0.068;
    const innerW = lcdW - padX * 2;
    const innerH = lcdH - padY * 2;
    const pixW = innerW / gridW;
    const pixH = innerH / gridH;
    const dotW = Math.max(1.2, pixW * 0.88);
    const dotH = Math.max(1.2, pixH * 0.88);

    // 5. Calcular mapa binario 1-bit del retrato (Webcam real o Silueta Retro Demo con Bayer Dither)
    const inkBits = new Uint8Array(totalCells);
    const portraitBottomRow = gridH - 13; // Deja zona inferior limpia para "Menu" (idéntico a Nokia 3310!)

    if (hasLiveCam && this.mirrorPixels) {
      const px = this.mirrorPixels;
      // Histograma rápido (64 bins) para percentiles p12..p88 -> contraste perfecto en cuartos oscuros o con luz!
      const hist = new Uint32Array(64);
      const lumRaw = new Float32Array(totalCells);
      for (let i = 0; i < totalCells; i++) {
        const o = i * 4;
        const l = (px[o] * 0.299 + px[o + 1] * 0.587 + px[o + 2] * 0.114) / 255;
        lumRaw[i] = l;
        hist[Math.min(63, (l * 63) | 0)]++;
      }
      const loTarget = totalCells * 0.10;
      const hiTarget = totalCells * 0.88;
      let acc = 0, pLo = 0.08, pHi = 0.92;
      for (let b = 0; b < 64; b++) {
        acc += hist[b];
        if (acc >= loTarget) { pLo = b / 63; break; }
      }
      acc = 0;
      for (let b = 0; b < 64; b++) {
        acc += hist[b];
        if (acc >= hiTarget) { pHi = b / 63; break; }
      }
      const span = Math.max(0.20, pHi - pLo);

      for (let y = 0; y < portraitBottomRow; y++) {
        const ny = (y / portraitBottomRow) * 2 - 1;
        for (let x = 0; x < gridW; x++) {
          const i = y * gridW + x;
          const nx = (x / gridW) * 2 - 1;

          // Normalización + curva S nítida para retrato de alto contraste
          let v = clamp((lumRaw[i] - pLo) / span, 0, 1);
          v = Math.pow(v, 0.94);

          // Realce sutil de bordes (ojos, gafas, sonrisa, cabello, sombrero) en tinta oscura LCD
          if (x > 0 && x < gridW - 1 && y > 0 && y < portraitBottomRow - 1) {
            const gx = Math.abs(lumRaw[i + 1] - lumRaw[i - 1]);
            const gy = Math.abs(lumRaw[i + gridW] - lumRaw[i - gridW]);
            const edge = Math.min(1, (gx + gy) * 2.2);
            v = clamp(v - edge * 0.28, 0, 1);
          }

          // Suave claridad periférica para despejar esquinas (como retrato Nokia sobre fondo verde limpio)
          const radial = Math.hypot(nx * 0.86, (ny - 0.14) * 0.88);
          if (radial > 0.78) {
            v = clamp(v + (radial - 0.78) * 0.95, 0, 1);
          }

          // Persistencia pasiva STN LCD (efecto auténtico de cristal líquido)
          const smooth = prevLum[i] * 0.18 + v * 0.82;
          prevLum[i] = smooth;

          const bayer = BAYER4[((y & 3) << 2) | (x & 3)];
          if (smooth < bayer + 0.04) {
            inkBits[i] = 1;
          }
        }
      }
    } else {
      // Fallback interactivo con retrato retro 1-bit Bayer Dither (gorra, gafas, sonrisa + sigue el cursor!)
      const cx = gridW * (0.5 + this.cursor.nx * 0.06);
      const cy = portraitBottomRow * (0.44 + Math.sin(t * 2.1) * 0.015 + this.cursor.ny * 0.04);
      const headR = portraitBottomRow * 0.27;

      for (let y = 0; y < portraitBottomRow; y++) {
        for (let x = 0; x < gridW; x++) {
          const i = y * gridW + x;
          const dx = (x - cx) / headR;
          const dy = (y - cy) / headR;

          // Cabeza, cuello y hombros con iluminación lateral realista para dithering Bayer 4x4
          const headDist = Math.hypot(dx * 1.04, dy * 0.88);
          const capRim = Math.hypot(dx * 0.66, (dy + 0.76) * 2.45) < 1.0 && dy < -0.35;
          const capDome = Math.hypot(dx * 0.94, (dy + 0.56) * 1.25) < 1.05 && dy < -0.22;
          const neck = Math.abs(dx) < 0.42 && dy >= 0.75 && dy < 1.38;
          const shoulders = Math.hypot(dx * 0.44, (dy - 1.98) * 0.72) < 1.05 && dy > 1.08;

          let lum = 1.0; // Fondo verde LCD brillante limpio
          if (capDome || capRim) {
            // Gorra/sombrero oscuro con reflejo superior dithered
            lum = clamp(0.14 + (dx + 0.8) * 0.18 + (capRim ? -0.08 : 0.06), 0.02, 0.52);
          } else if (headDist < 1.0) {
            // Rostro con sombreado 3D (luz desde derecha -> sombra Bayer izquierda)
            const shade = 0.58 + dx * 0.34 - Math.abs(dy) * 0.14;
            lum = clamp(shade, 0.18, 0.92);
            // Gafas cuadradas oscuras + ojos
            const inLeftGlass = Math.abs(dx + 0.36) < 0.28 && Math.abs(dy + 0.06) < 0.22;
            const inRightGlass = Math.abs(dx - 0.36) < 0.28 && Math.abs(dy + 0.06) < 0.22;
            const glassFrame =
              ((Math.abs(Math.abs(dx + 0.36) - 0.25) < 0.06 || Math.abs(Math.abs(dy + 0.06) - 0.19) < 0.06) && inLeftGlass) ||
              ((Math.abs(Math.abs(dx - 0.36) - 0.25) < 0.06 || Math.abs(Math.abs(dy + 0.06) - 0.19) < 0.06) && inRightGlass) ||
              (Math.abs(dx) < 0.12 && Math.abs(dy + 0.09) < 0.05);
            const inEyes =
              Math.hypot(dx + 0.34 - this.cursor.nx * 0.08, dy + 0.06 - this.cursor.ny * 0.05) < 0.11 ||
              Math.hypot(dx - 0.34 - this.cursor.nx * 0.08, dy + 0.06 - this.cursor.ny * 0.05) < 0.11;
            const inSmile = Math.abs(dy - (0.36 + dx * dx * 0.35)) < 0.075 && Math.abs(dx) < 0.34;
            const hairCurls = dy < -0.28 && Math.sin(dx * 11 + t * 0.8) > -0.2;
            if (glassFrame || inEyes || inSmile || hairCurls) {
              lum = 0.05;
            }
          } else if (shoulders || neck) {
            const wave = 0.06 * Math.sin(x * 0.35 + y * 0.2);
            lum = shoulders ? clamp(0.32 + dx * 0.22 + wave, 0.08, 0.68) : clamp(0.42 + dx * 0.25, 0.18, 0.72);
          }

          const bayer = BAYER4[((y & 3) << 2) | (x & 3)];
          if (lum < bayer + 0.03) {
            inkBits[i] = 1;
          }
        }
      }
    }

    // 6. Estampar HUD 1-bit auténtico de Nokia 3310 en la MISMA rejilla dot-matrix (Antena + Batería + "Menu")!
    const setDot = (gx, gy) => {
      if (gx >= 0 && gx < gridW && gy >= 0 && gy < gridH) {
        inkBits[gy * gridW + gx] = 1;
      }
    };
    const drawBitmap = (ox, oy, rowsStr) => {
      for (let r = 0; r < rowsStr.length; r++) {
        const line = rowsStr[r];
        for (let c = 0; c < line.length; c++) {
          if (line[c] === "#") setDot(ox + c, oy + r);
        }
      }
    };

    // Despejar pequeño margen verde limpio detrás de los iconos de antena y batería (100% legibles incluso en cuartos oscuros!)
    const clearRectDots = (x0, y0, w, h) => {
      for (let yy = Math.max(0, y0); yy < Math.min(gridH, y0 + h); yy++) {
        for (let xx = Math.max(0, x0); xx < Math.min(gridW, x0 + w); xx++) {
          inkBits[yy * gridW + xx] = 0;
        }
      }
    };
    clearRectDots(2, gridH - 20, 9, 11);
    clearRectDots(gridW - 11, gridH - 20, 9, 11);

    // Icono de Antena Nokia (abajo izquierda)
    drawBitmap(4, gridH - 18, [
      "#.#.#",
      "#####",
      ".###.",
      "..#..",
      "..#..",
      "..#..",
      "..#..",
    ]);

    // Icono de Batería Nokia (abajo derecha)
    const battPulse = Math.floor((t * 1.4) % 4);
    drawBitmap(gridW - 9, gridH - 18, [
      ".###.",
      "#####",
      battPulse >= 3 ? "#####" : "#...#",
      battPulse >= 2 ? "#####" : "#...#",
      battPulse >= 1 ? "#####" : "#...#",
      "#####",
      "#####",
    ]);

    // Tipografía pixelada gruesa Nokia "Menu" centrada abajo (idéntica a la referencia!)
    const menuGlyphs = [
      // M (7x8)
      [
        "##...##",
        "###.###",
        "#######",
        "##.#.##",
        "##...##",
        "##...##",
        "##...##",
        "##...##",
      ],
      // e (6x8)
      [
        "......",
        "......",
        ".####.",
        "##..##",
        "######",
        "##....",
        "##..##",
        ".####.",
      ],
      // n (6x8)
      [
        "......",
        "......",
        "#####.",
        "##..##",
        "##..##",
        "##..##",
        "##..##",
        "##..##",
      ],
      // u (6x8)
      [
        "......",
        "......",
        "##..##",
        "##..##",
        "##..##",
        "##..##",
        "##..##",
        ".#####",
      ],
    ];
    const totalMenuW = 7 + 2 + 6 + 2 + 6 + 2 + 6; // 31 px
    let mx = Math.floor((gridW - totalMenuW) * 0.5);
    const my = gridH - 9;
    for (const g of menuGlyphs) {
      drawBitmap(mx, my, g);
      mx += g[0].length + 2;
    }

    // 7. Dibujar la matriz LCD completa (sombra sutil STN + píxeles negros-oliva nítidos!)
    // Sombra de profundidad física del cristal líquido (+1px desplazamiento suave)
    ctx.fillStyle = "rgba(10, 42, 6, 0.22)";
    for (let y = 0; y < gridH; y++) {
      const py = padY + lcdY + y * pixH + 1.2;
      for (let x = 0; x < gridW; x++) {
        if (inkBits[y * gridW + x]) {
          ctx.fillRect(padX + lcdX + x * pixW + 1.0, py, dotW, dotH);
        }
      }
    }

    // Píxeles LCD activos (tinta verde-negro Nokia 3310 ultra nítida)
    ctx.fillStyle = "#0b2406";
    for (let y = 0; y < gridH; y++) {
      const py = padY + lcdY + y * pixH;
      for (let x = 0; x < gridW; x++) {
        if (inkBits[y * gridW + x]) {
          ctx.fillRect(padX + lcdX + x * pixW, py, dotW, dotH);
        }
      }
    }

    // Rejilla sutil de píxeles apagados LCD + ligera viñeta interior del vidrio retroiluminado
    ctx.fillStyle = "rgba(18, 72, 10, 0.055)";
    for (let y = 0; y < gridH; y += 2) {
      ctx.fillRect(lcdX, padY + lcdY + y * pixH, lcdW, 1);
    }
    const glassVig = ctx.createRadialGradient(
      lcdX + lcdW * 0.5,
      lcdY + lcdH * 0.5,
      lcdW * 0.34,
      lcdX + lcdW * 0.5,
      lcdY + lcdH * 0.5,
      lcdW * 0.72
    );
    glassVig.addColorStop(0, "rgba(0, 0, 0, 0)");
    glassVig.addColorStop(1, "rgba(6, 28, 4, 0.26)");
    ctx.fillStyle = glassVig;
    ctx.fillRect(lcdX, lcdY, lcdW, lcdH);

    ctx.restore(); // Fin del clip curvo LCD

    // Borde interior sutil oscuro de carcasa Nokia alrededor del LCD encendido
    traceCurvedLcd(lcdX, lcdY, lcdW, lcdH);
    ctx.strokeStyle = "rgba(12, 48, 8, 0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  rasterAsciiMirror(_t, _nowMs) {
    // Reemplazado por renderNokiaLcdMirror() en la fase final de composición 2D para nitidez 1-bit real
  }

  syncButtonsUI() {
    this.physicsBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-knight-physics") === this.physicsMode);
    });
    this.renderBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-knight-render") === this.renderMode);
    });
  }

  launchFirework(nx, ny) {
    this.interactiveFireworks.push({
      x: clamp(nx, 0.08, 0.92),
      y: clamp(ny, 0.12, 0.55),
      age: 0,
    });
  }

  triggerShockwave(x, y) {
    this.bloomPulse = 1.0;
    this.shockwaves.push({
      x,
      y,
      radius: 14,
      maxRadius: Math.max(this.W, this.H) * 0.65,
      speed: 620,
      life: 1,
    });
  }

  observeVisibility() {
    if (!("IntersectionObserver" in window)) {
      this.isVisible = true;
      return;
    }
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible && document.visibilityState === "visible") {
            this.lastFrameAt = performance.now();
            this.startLoop();
          } else {
            if (this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = 0;
            }
            if (this.mirrorActive) {
              this.stopAsciiMirror();
            }
          }
        });
      },
      { root: scrollRoot, threshold: 0.04 }
    );
    this.observer.observe(this.stageEl);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.isVisible) {
        this.lastFrameAt = performance.now();
        this.startLoop();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });
  }

  handleResize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.stageEl.getBoundingClientRect();
    this.W = Math.max(320, rect.width || window.innerWidth);
    this.H = Math.max(320, rect.height || window.innerHeight);
    const isMobile = this.W < 900;
    this.dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Dejar aire sobre la flor incluso si los controles ocupan varias filas.
    const header = this.stageEl.querySelector(".knight-ascii-topbar");
    const top = header ? header.getBoundingClientRect().bottom - rect.top : 0;
    const bottom = this.H - (this.W < 560 ? 72 : 94);
    const room = Math.max(64, bottom - top);
    this.scale = Math.min(this.W / 350, this.H / 552, room / 372);
    this.flowerCenterY = clamp(this.H * 0.51, top + 182 * this.scale, bottom - 184 * this.scale);

    // Rejilla acotada, con celdas de píxeles enteros en el atlas.
    const cell = Math.max(3, this.scale * 2.35, Math.sqrt(this.W * this.H / 110000));
    this.cellX = Math.round(cell * this.dpr) / this.dpr;
    this.cellY = Math.round(cell * 1.45 * this.dpr) / this.dpr;
    this.cols = Math.ceil(this.W / this.cellX);
    this.rows = Math.ceil(this.H / this.cellY);

    const total = this.cols * this.rows;
    this.bgColorBuf = new Int16Array(total);
    this.bgGlyphBuf = new Uint8Array(total);
    this.fgColorBuf = new Int16Array(total);
    this.fgGlyphBuf = new Uint8Array(total);
    this.sampleBuf = new Uint32Array(total);
    this.visibleCells = new Uint32Array(total);
    this.depthBuf = new Float32Array(total);

    if (this.wasmEngine) this.bindWasmSpringBuffers(total);
    if (this.wasmSprings?.totalCells !== total) {
      this.cellDx = new Float32Array(total);
      this.cellDy = new Float32Array(total);
      this.cellVx = new Float32Array(total);
      this.cellVy = new Float32Array(total);
      this.cellEnergy = new Float32Array(total);
    }

    this.glowMap = document.createElement("canvas");
    this.glowMap.width = this.cols;
    this.glowMap.height = this.rows;
    this.glowCtx = this.glowMap.getContext("2d");
    this.glowPixels = this.glowCtx.createImageData(this.cols, this.rows);
    this.rebuildCharacterAtlas();
    this.prepareFlowerLayer();
  }

  startLoop() {
    if (this.rafId || !this.isVisible) return;
    const tick = (now) => {
      if (!this.isVisible || document.visibilityState !== "visible") {
        this.rafId = 0;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      const hz = this.isDragging ? 60 : this.mirrorActive ? 30 : this.reducedMotion.matches ? 20 : 60;
      if (now - this.lastFrameAt < 1000 / hz - 1) return;
      const dt = clamp((now - this.lastFrameAt) / 1000, 0.004, 0.055);
      this.lastFrameAt = now;
      this.time += dt;
      this.fpsSmooth = this.fpsSmooth * 0.88 + (1 / dt) * 0.12;
      this.updateAndDraw(dt, now);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  // Helper seguro para escribir una celda en el búfer de fondo ASCII
  setBgCell(col, row, colorIdx, glyphIdx) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;
    const idx = row * this.cols + col;
    this.bgColorBuf[idx] = colorIdx;
    this.bgGlyphBuf[idx] = glyphIdx;
  }

  // Escribe solo si es más brillante que el contenido actual en el cielo (ideal para estrellas/fuegos)
  setBgBrighter(col, row, colorIdx, glyphIdx) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return;
    const idx = row * this.cols + col;
    if (this.bgColorBuf[idx] < colorIdx) {
      this.bgColorBuf[idx] = colorIdx;
      this.bgGlyphBuf[idx] = glyphIdx;
    }
  }

  /**
   * 1. ESTRELLAS Y DESTELLOS EN CRUZ (+) — 100% ASCII
   */
  rasterStarsAscii(t, parX, parY) {
    const cols = this.cols;
    const rows = this.rows;
    const invCX = 1 / this.cellX;
    const invCY = 1 / this.cellY;

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const pulse = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 2.5);
      const col = Math.floor((s.nx * this.W - parX * 0.14) * invCX);
      const row = Math.floor((s.ny * this.H - parY * 0.08) * invCY);
      if (col < 1 || col >= cols - 1 || row < 1 || row >= rows - 1) continue;

      if (s.tier > 0.86 && pulse > 0.62) {
        this.setBgCell(col, row, pulse > 0.84 ? 35 : 34, G.SPARK);
        this.setBgBrighter(col - 1, row, 32, G.DASH);
        this.setBgBrighter(col + 1, row, 32, G.DASH);
        this.setBgBrighter(col, row - 1, 32, G.COLON);
        this.setBgBrighter(col, row + 1, 32, G.COLON);
      } else if (s.tier > 0.56) {
        this.setBgCell(col, row, pulse > 0.68 ? 33 : 31, pulse > 0.68 ? G.PLUS : G.STAR);
      } else {
        this.setBgCell(col, row, pulse > 0.55 ? 32 : 30, pulse > 0.55 ? G.MIDDOT : G.DOT);
      }
    }
  }

  /**
   * 2. LUNA LLENA GIGANTE CON CRÁTERES, MARES LUNARES Y CORONA GLOW — 100% ASCII
   */
  rasterMoonAscii(t, parX, parY) {
    const mx = this.W * 0.568 - parX * 0.24;
    const my = this.H * 0.392 - parY * 0.16;
    const mR = Math.min(this.W * 0.155, this.H * 0.215) * (1 + this.bloomPulse * 0.025);
    const outerR = mR * 1.44;

    const minCol = Math.max(0, Math.floor((mx - outerR) / this.cellX));
    const maxCol = Math.min(this.cols - 1, Math.ceil((mx + outerR) / this.cellX));
    const minRow = Math.max(0, Math.floor((my - outerR) / this.cellY));
    const maxRow = Math.min(this.rows - 1, Math.ceil((my + outerR) / this.cellY));

    const invR = 1 / mR;
    const maria = this.moonMaria;
    const craters = this.moonCraters;

    for (let row = minRow; row <= maxRow; row++) {
      const py = (row + 0.5) * this.cellY;
      const dy = py - my;
      const ny = dy * invR;
      const ny2 = ny * ny;

      for (let col = minCol; col <= maxCol; col++) {
        const px = (col + 0.5) * this.cellX;
        const dx = px - mx;
        const nx = dx * invR;
        const r2 = nx * nx + ny2;

        if (r2 > 1.44 * 1.44) continue;

        const r = Math.sqrt(r2);

        if (r > 1.0) {
          // Corona externa brillante en caracteres ASCII titilando (. · : + *)
          const fall = 1 - (r - 1.0) / 0.44;
          const ang = Math.atan2(ny, nx);
          const wave = 0.5 + 0.5 * Math.sin(t * 2.1 + ang * 7 - r * 9 + col * 0.3);
          const haloVal = fall * fall * (0.45 + 0.55 * wave) + this.bloomPulse * 0.15 * fall;
          if (haloVal > 0.14) {
            const cIdx = haloVal > 0.58 ? 33 : haloVal > 0.34 ? 32 : haloVal > 0.22 ? 31 : 29;
            const gIdx = haloVal > 0.62 ? G.PLUS : haloVal > 0.40 ? G.COLON : haloVal > 0.24 ? G.MIDDOT : G.DOT;
            this.setBgBrighter(col, row, cIdx, gIdx);
          }
          continue;
        }

        // Disco Lunar 3D esférico
        const nz = Math.sqrt(Math.max(0, 1 - r2));
        // Iluminación lunar intensa desde arriba-derecha (fiel a la referencia)
        const sunDot = clamp(nx * 0.46 + (-ny) * 0.44 + nz * 0.76, 0, 1);

        // Textura orgánica de mares lunares (manchas azul cobalto oscuro sobre el disco)
        let shade = 0.36 + sunDot * 0.56;
        for (let m = 0; m < maria.length; m++) {
          const mr = maria[m];
          const mxD = (nx - mr.x) / mr.rx;
          const myD = (ny - mr.y) / mr.ry;
          const md2 = mxD * mxD + myD * myD;
          if (md2 < 1.0) {
            shade -= (1 - md2) * mr.depth;
          }
        }

        // Ruido mineral fino lunar
        const micro = Math.sin(nx * 14.5 + ny * 9.2) * Math.cos(nx * 11.3 - ny * 16.4) * 0.08;
        shade += micro;

        // Cráteres con interior oscuro y borde superior-derecho brillante
        let craterRing = false;
        for (let c = 0; c < craters.length; c++) {
          const cr = craters[c];
          const cdx = nx - cr.x;
          const cdy = ny - cr.y;
          const cd = Math.hypot(cdx, cdy);
          if (cd < cr.r) {
            shade -= (1 - cd / cr.r) * cr.depth;
            if (cd > cr.r * 0.68 && cdx * 0.6 - cdy * 0.6 > 0) {
              shade += 0.18;
              craterRing = true;
            }
          }
        }

        // Brillo especular en el contorno (rim crescent glow arriba-derecha)
        if (r > 0.86 && nx * 0.55 - ny * 0.55 > -0.18) {
          shade += (r - 0.86) * 2.4;
        }

        // Suave titileo vivo en los caracteres de la luna
        shade += Math.sin(t * 2.0 + col * 0.24 + row * 0.19) * 0.045 + this.bloomPulse * 0.12;
        const lum = clamp(shade, 0.08, 1.0);

        const cIdx = 28 + Math.min(7, Math.floor(lum * 7.99));
        let gIdx;
        if (craterRing && lum > 0.62) {
          gIdx = G.O;
        } else {
          gIdx = Math.min(14, Math.max(1, Math.floor(lum * 14.99)));
        }
        this.setBgCell(col, row, cIdx, gIdx);
      }
    }
  }

  /**
   * 3. NUBES TRANSLÚCIDAS FLOTANDO JUNTO A LA LUNA — 100% ASCII (░ ▒ ~ = : .)
   */
  rasterCloudsAscii(t, parX, parY) {
    const drift = Math.sin(t * 0.16) * 24;
    const clouds = [
      // Nube izquierda junto a la luna
      { cx: this.W * 0.30 + drift - parX * 0.34, cy: this.H * 0.345 - parY * 0.18, rx: this.W * 0.095, ry: this.H * 0.042, puffs: [[-0.55, 0.18, 0.65], [0, -0.22, 0.88], [0.58, 0.12, 0.72]] },
      // Nube derecha
      { cx: this.W * 0.83 - drift * 0.85 - parX * 0.32, cy: this.H * 0.365 - parY * 0.16, rx: this.W * 0.090, ry: this.H * 0.038, puffs: [[-0.52, 0.14, 0.70], [0.06, -0.20, 0.85], [0.60, 0.15, 0.65]] },
      // Nube sutil alta izquierda
      { cx: this.W * 0.15 + drift * 0.6 - parX * 0.22, cy: this.H * 0.25 - parY * 0.12, rx: this.W * 0.065, ry: this.H * 0.025, puffs: [[-0.4, 0.1, 0.7], [0.3, -0.1, 0.8]] },
    ];

    clouds.forEach((cl) => {
      const minCol = Math.max(0, Math.floor((cl.cx - cl.rx * 1.4) / this.cellX));
      const maxCol = Math.min(this.cols - 1, Math.ceil((cl.cx + cl.rx * 1.4) / this.cellX));
      const minRow = Math.max(0, Math.floor((cl.cy - cl.ry * 1.4) / this.cellY));
      const maxRow = Math.min(this.rows - 1, Math.ceil((cl.cy + cl.ry * 1.4) / this.cellY));

      for (let row = minRow; row <= maxRow; row++) {
        const py = (row + 0.5) * this.cellY;
        for (let col = minCol; col <= maxCol; col++) {
          const px = (col + 0.5) * this.cellX;
          let d = 0;
          for (let p = 0; p < cl.puffs.length; p++) {
            const [ox, oy, rad] = cl.puffs[p];
            const ux = (px - (cl.cx + ox * cl.rx)) / (cl.rx * rad);
            const uy = (py - (cl.cy + oy * cl.ry)) / (cl.ry * rad);
            const v = 1 - (ux * ux + uy * uy);
            if (v > d) d = v;
          }
          if (d <= 0.06) continue;
          const shimmer = 0.85 + 0.15 * Math.sin(t * 1.4 + col * 0.35 + row * 0.5);
          const val = d * shimmer;
          const gIdx = val > 0.62 ? G.SHADE2 : val > 0.36 ? G.SHADE1 : val > 0.20 ? G.TILDE : G.DOT;
          const cIdx = val > 0.58 ? 33 : val > 0.32 ? 32 : 31;
          this.setBgBrighter(col, row, cIdx, gIdx);
        }
      }
    });
  }

  /**
   * 4. FUEGOS ARTIFICIALES RADIALES EN EL CIELO — 100% CARACTERES ASCII
   */
  rasterFireworkAscii(nx, ny, age, maxRadPx) {
    if (age < 0 || age > 3.1) return;
    const fx = nx * this.W;
    const fy = ny * this.H;
    const invCX = 1 / this.cellX;
    const invCY = 1 / this.cellY;

    if (age < 0.62) {
      // Estela ascendente del cohete en ASCII (^ | ! : .)
      const p = age / 0.62;
      const headY = fy + 95 * (1 - p);
      const col = Math.floor(fx * invCX);
      const headRow = Math.floor(headY * invCY);
      this.setBgBrighter(col, headRow, 35, G.CARET);
      this.setBgBrighter(col, headRow + 1, 34, G.BANG);
      this.setBgBrighter(col, headRow + 2, 33, G.PIPE);
      this.setBgBrighter(col, headRow + 3, 32, G.COLON);
      this.setBgBrighter(col, headRow + 4, 31, G.DOT);
      return;
    }

    const a = age - 0.62;
    const spread = maxRadPx * (1 - Math.exp(-a * 1.95));
    const fade = Math.max(0, 1 - a / 2.48);
    if (fade <= 0.05) return;

    // Flash central de detonación
    if (a < 0.42) {
      const cc = Math.floor(fx * invCX);
      const cr = Math.floor(fy * invCY);
      this.setBgBrighter(cc, cr, 35, G.AT);
      this.setBgBrighter(cc - 1, cr, 34, G.SPARK);
      this.setBgBrighter(cc + 1, cr, 34, G.SPARK);
      this.setBgBrighter(cc, cr - 1, 34, G.STAR);
      this.setBgBrighter(cc, cr + 1, 34, G.STAR);
    }

    // 40 rayos radiales de chispas ASCII con gravedad suave + doble anillo luminoso
    const rays = 40;
    for (let j = 0; j < rays; j++) {
      const ang = (j / rays) * TAU + (j % 2) * 0.05;
      const ring = j % 3 === 0 ? 0.56 : 1.0;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      for (let trail = 0; trail < 4; trail++) {
        const rDist = Math.max(0, spread * ring - trail * 9.5);
        const sx = fx + ca * rDist;
        const sy = fy + sa * rDist + a * a * 18;
        const col = Math.floor(sx * invCX);
        const row = Math.floor(sy * invCY);

        const intensity = fade * (1 - trail * 0.24);
        if (intensity < 0.12) continue;

        let gIdx;
        if (trail === 0) {
          gIdx = intensity > 0.58 ? G.SPARK : intensity > 0.36 ? G.STAR : G.PLUS;
        } else if (trail === 1) {
          gIdx = intensity > 0.42 ? G.STAR : G.PLUS;
        } else if (trail === 2) {
          gIdx = G.COLON;
        } else {
          gIdx = G.DOT;
        }
        const cIdx =
          intensity > 0.68 ? 27 : intensity > 0.46 ? 25 : intensity > 0.28 ? 34 : 32;
        this.setBgBrighter(col, row, cIdx, gIdx);
      }
    }
  }

  /**
   * 5. VENTANAS WIREFRAME RETRO FANTASMA — 100% ASCII BOX-DRAWING (┌ ─ ┐ │ └ ┘ ░ ▒)
   */
  rasterRetroWindowsAscii(t, parX, parY) {
    const invCX = 1 / this.cellX;
    const invCY = 1 / this.cellY;

    this.retroWindows.forEach((rw, idx) => {
      const c0 = Math.floor((rw.x * this.W - parX * rw.depth * 0.55) * invCX);
      const r0 = Math.floor((rw.y * this.H - parY * rw.depth * 0.35) * invCY);
      const cw = Math.max(10, Math.floor(rw.w * this.W * invCX));
      const ch = Math.max(6, Math.floor(rw.h * this.H * invCY));
      const c1 = c0 + cw;
      const r1 = r0 + ch;
      const shimmer = 0.5 + 0.5 * Math.sin(t * 1.4 + idx * 1.7);
      const borderCol = shimmer > 0.55 ? 33 : 32;

      // Dither interior suave estilo pantalla fantasma retro (solo zonas iluminadas diagonales)
      for (let r = r0 + 2; r < r1; r++) {
        const vn = (r - r0) / ch;
        for (let c = c0 + 1; c < c1; c++) {
          const hn = (c - c0) / cw;
          // Halo diagonal difuso como las ventanas de la imagen de referencia
          const diagGlow = Math.max(0, 1 - Math.hypot(hn - (idx % 2 === 0 ? 0.25 : 0.78), vn - 0.78) * 1.45);
          if (diagGlow > 0.48) {
            this.setBgBrighter(c, r, 32, G.SHADE2);
          } else if (diagGlow > 0.24) {
            this.setBgBrighter(c, r, 31, G.SHADE1);
          } else if ((c + r) % 4 === 0 && vn < 0.35) {
            this.setBgBrighter(c, r, 30, G.DOT);
          }
        }
      }

      // Barra superior, bordes y controles [ □ × ] en box-drawing ASCII
      this.setBgCell(c0, r0, borderCol, G.BOX_TL);
      this.setBgCell(c1, r0, borderCol, G.BOX_TR);
      this.setBgCell(c0, r1, borderCol, G.BOX_BL);
      this.setBgCell(c1, r1, borderCol, G.BOX_BR);

      for (let c = c0 + 1; c < c1; c++) {
        this.setBgCell(c, r0, borderCol, G.BOX_H);
        this.setBgCell(c, r1, borderCol, G.BOX_H);
        // Separador de barra de título
        if (ch >= 7) {
          this.setBgCell(c, r0 + 2, 31, G.BOX_H);
          // Relleno sutil barra de título
          if (c < c1 - 4) {
            this.setBgCell(c, r0 + 1, 31, c % 2 === 0 ? G.SHADE1 : G.DASH);
          }
        }
      }

      // Botoncitos de ventana retro [- □ ×] arriba a la derecha
      if (ch >= 7 && cw >= 10) {
        this.setBgCell(c1 - 3, r0 + 1, 33, G.DASH);
        this.setBgCell(c1 - 2, r0 + 1, 33, G.MAX);
        this.setBgCell(c1 - 1, r0 + 1, 34, G.CLOSE);
        this.setBgCell(c0, r0 + 2, borderCol, G.BOX_ML);
        this.setBgCell(c1, r0 + 2, borderCol, G.BOX_MR);
      }

      for (let r = r0 + 1; r < r1; r++) {
        if (ch >= 7 && r === r0 + 2) continue;
        this.setBgCell(c0, r, borderCol, G.BOX_V);
        this.setBgCell(c1, r, borderCol, G.BOX_V);
      }
    });
  }

  /**
   * 6. TRES CORDILLERAS DE MONTAÑAS + NEBLINA DE VALLES — 100% CARACTERES ASCII
   */
  rasterMountainsAscii(t, parX) {
    const cols = this.cols;
    const rows = this.rows;

    const samplePoly = (pts, u) => {
      if (u <= pts[0][0]) return pts[0][1];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        if (u >= x0 && u <= x1) {
          const f = (u - x0) / Math.max(0.0001, x1 - x0);
          return lerp(y0, y1, f);
        }
      }
      return pts[pts.length - 1][1];
    };

    const moonCol = (this.W * 0.565) / this.cellX;

    this.mountainRanges.forEach((range, rIdx) => {
      const shiftCols = (-parX * range.parallax) / this.cellX;

      for (let col = 0; col < cols; col++) {
        const u = clamp((col - shiftCols) / cols, 0, 1);
        // Altura de la cresta + rugosidad alpina sutil
        const baseY = samplePoly(range.pts, u);
        const crag =
          Math.sin(col * range.cragFreq + rIdx * 3.1) * 0.008 +
          Math.cos(col * range.cragFreq * 2.3 - rIdx) * 0.004;
        const ridgeRow = Math.floor((baseY + crag) * rows);

        // Pendiente para elegir caracteres direccionales (/ \ ^ A) y lado iluminado por la luna
        const nextU = clamp((col + 1 - shiftCols) / cols, 0, 1);
        const slope = samplePoly(range.pts, nextU) - baseY;
        const towardsMoon = (col < moonCol && slope > 0) || (col > moonCol && slope < 0);

        for (let row = Math.max(0, ridgeRow); row < rows; row++) {
          const depth = row - ridgeRow;

          if (depth === 0) {
            // Filo de la montaña besado por la luz lunar
            const gIdx =
              Math.abs(slope) < 0.003 ? G.CARET : slope < 0 ? G.SLASH : G.BSLASH;
            this.setBgCell(col, row, towardsMoon ? range.rimColor : range.rimColor - 1, gIdx);
          } else if (depth <= 2) {
            // Sub-cresta luminosa
            const gIdx = towardsMoon ? (depth === 1 ? G.HASH : G.M) : (depth === 1 ? G.X : G.SEMI);
            this.setBgCell(col, row, towardsMoon ? range.rimColor - 1 : range.baseColor + 1, gIdx);
          } else if (rIdx < 2 && depth > 7 && depth < 14) {
            // Neblina luminosa flotando en los valles entre cordilleras (~ ░ : .)
            const mistWave = 0.5 + 0.5 * Math.sin(t * 0.6 + col * 0.14 + rIdx * 2.1);
            const gIdx = mistWave > 0.65 ? G.TILDE : mistWave > 0.35 ? G.SHADE1 : G.COLON;
            this.setBgCell(col, row, mistWave > 0.55 ? range.mistColor : range.baseColor + 1, gIdx);
          } else {
            // Cuerpo sombreado de la cordillera en caracteres ASCII con textura rocosa
            const rock = Math.sin(col * 0.45 + row * 0.72 + rIdx * 5) * 0.5 + 0.5;
            const gIdx =
              towardsMoon && rock > 0.62
                ? G.SLASH
                : rock > 0.75
                  ? G.X
                  : rock > 0.48
                    ? G.SEMI
                    : rock > 0.25
                      ? G.COLON
                      : G.DOT;
            const cIdx = towardsMoon && rock > 0.58 ? range.baseColor + 1 : range.baseColor;
            this.setBgCell(col, row, cIdx, gIdx);
          }
        }
      }
    });
  }

  /**
   * 7. COLINA CURVA EN PRIMER PLANO + PIEDRAS + HIERBA MECIÉNDOSE — 100% ASCII
   */
  rasterHillAndGrassAscii(t) {
    const cols = this.cols;
    const rows = this.rows;
    const peakY = 0.805;
    const edgeY = 0.975;

    for (let col = 0; col < cols; col++) {
      const u = col / Math.max(1, cols - 1);
      // Parábola exacta de la colina curva donde nace el tallo de la flor
      const dCenter = (u - 0.5) * 2; // -1 .. +1
      const hillNormY = peakY + (edgeY - peakY) * (dCenter * dCenter);
      const crestRow = Math.floor(hillNormY * rows);
      const nearStem = Math.max(0, 1 - Math.abs(dCenter) * 1.45);

      // Briznas de hierba ASCII brotando 1-2 filas sobre la cresta y meciéndose con la brisa
      const grassSeed = Math.sin(col * 12.9898) * 43758.5453;
      const frac = grassSeed - Math.floor(grassSeed);
      if (frac > 0.22 && crestRow > 2) {
        const sway = Math.sin(t * 2.2 + col * 0.34);
        const bladeGlyph = sway > 0.32 ? G.SLASH : sway < -0.32 ? G.BSLASH : G.PIPE;
        const bladeCol = nearStem > 0.42 ? 34 : nearStem > 0.15 ? 32 : 31;
        this.setBgCell(col, crestRow - 1, bladeCol, bladeGlyph);
        if (frac > 0.66 && nearStem > 0.2) {
          this.setBgCell(col, crestRow - 2, nearStem > 0.55 ? 33 : 31, sway > 0 ? G.APOS : G.COMMA);
        }
      }

      // Superficie de la colina llena de textura ASCII iluminada desde la cima bajo la flor
      for (let row = Math.max(0, crestRow); row < rows; row++) {
        const depth = row - crestRow;
        const lightFall = clamp(nearStem * 0.85 + 0.22 - depth * 0.055, 0.05, 1.0);
        const tex = 0.5 + 0.5 * Math.sin(col * 0.65 + row * 1.15);

        // Dos rocas/piedras ASCII sutiles en las laderas izquierda y derecha (como en la ref)
        const stoneL = Math.hypot((u - 0.305) * 14, (row - (crestRow + 4)) * 0.7);
        const stoneR = Math.hypot((u - 0.695) * 15, (row - (crestRow + 5)) * 0.7);
        if (stoneL < 1.35 || stoneR < 1.25) {
          const isTop = row <= crestRow + 4;
          this.setBgCell(col, row, isTop ? 31 : 28, isTop ? G.HASH : G.M);
          continue;
        }

        if (depth === 0) {
          // Cresta iluminada por la flor neón
          this.setBgCell(col, row, nearStem > 0.45 ? 34 : 32, nearStem > 0.45 ? G.HASH : G.CARET);
        } else {
          const lum = clamp(lightFall * 0.78 + tex * 0.22, 0.08, 1.0);
          const cIdx = 28 + Math.min(5, Math.floor(lum * 5.6));
          const gIdx =
            depth <= 2 && tex > 0.55
              ? G.SLASH
              : lum > 0.72
                ? G.HASH
                : lum > 0.52
                  ? G.X
                  : lum > 0.34
                    ? G.SEMI
                    : lum > 0.18
                      ? G.COLON
                      : G.DOT;
          this.setBgCell(col, row, cIdx, gIdx);
        }
      }
    }
  }

  /**
   * 8. PÉTALOS CAYENDO EN LA BRISA NOCTURNA — 100% ASCII
   */
  rasterFallingPetalsAscii(t) {
    const invCX = 1 / this.cellX;
    const invCY = 1 / this.cellY;
    const petalCycleGlyphs = [G.LPAR, G.TILDE, G.RPAR, G.STAR, G.O, G.COMMA];

    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      const cycle = (p.phase + t * p.speed) % 1;
      const py = cycle * (this.H + 30) - 15;
      const px = p.x * this.W + Math.sin(t * 0.75 + p.turn) * 32;
      const col = Math.floor(px * invCX);
      const row = Math.floor(py * invCY);
      if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) continue;

      const idx = row * this.cols + col;
      if (this.fgColorBuf[idx] >= 0) continue; // No tapar la flor principal

      const gIdx = petalCycleGlyphs[Math.floor((t * 3.2 + i) % petalCycleGlyphs.length)];
      this.fgColorBuf[idx] = p.depth > 0.55 ? 14 : 11;
      this.fgGlyphBuf[idx] = gIdx;
    }
  }

  updateAndDraw(dt, nowMs) {
    const ctx = this.ctx;
    const W = this.W;
    const H = this.H;
    const t = this.time;

    // 1. Rotación continua 360° + arrastre manual con retorno suave
    if (!this.isDragging) {
      const sinceDrag = (nowMs - this.lastInteractionAt) * 0.001;
      const blend = clamp(sinceDrag / 1.4, 0, 1);
      this.dragVelYaw *= Math.pow(0.12, dt);
      const auto = this.reducedMotion.matches ? 0 : this.autoOmega * clamp((t - 1.1) / 1.6, 0, 1);
      const omega = this.dragVelYaw * (1 - blend) + auto * blend;
      this.yaw = (this.yaw + omega * dt) % TAU;
      this.targetPitch = this.targetPitch * Math.pow(0.35, dt) + 0.08 * (1 - Math.pow(0.35, dt));
    }
    this.pitch += (this.targetPitch - this.pitch) * 0.14;
    this.bloomPulse *= Math.pow(0.08, dt);

    const parX = this.cursor.active ? this.cursor.nx * 14 : Math.sin(t * 0.28) * 6;
    const parY = this.cursor.active ? this.cursor.ny * 9 : Math.cos(t * 0.24) * 4;

    if (this.collageEl) {
      this.collageEl.style.transform = `translate3d(${(-parX * 0.55).toFixed(1)}px, ${(-parY * 0.45).toFixed(1)}px, 0)`;
    }

    // Blend illumination, not geometry. Rapid reversals start at the current brightness.
    const target = this.renderMode === "hybrid" ? 1 : 0;
    this.neonMix += (target - this.neonMix) * (this.reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 13));
    if (Math.abs(this.neonMix - target) < .003) this.neonMix = target;
    const glowBoost = .92 + .53 * this.neonMix + this.bloomPulse * .45;
    const isMirrorFull = this.mirrorActive && this.mirrorSceneMode === "full";
    const isMirrorBlend = this.mirrorActive && this.mirrorSceneMode === "blend";

    // 2. Canvas transparente sobre el Collage Editorial (solo oscurece fondo sólido en Espejo Pantalla Completa)
    ctx.clearRect(0, 0, W, H);
    if (isMirrorFull) {
      ctx.fillStyle = "rgba(2, 6, 28, 0.92)";
      ctx.fillRect(0, 0, W, H);
    }

    // Resplandor centrado en la corola, incluso al inclinar la flor.
    const centerX = isMirrorBlend ? W * 0.81 : W * 0.5;
    const centerY = this.flowerCenterY;
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    const sc = isMirrorBlend ? Math.min(this.scale * 0.84, W / 890) : this.scale;

    if (this.flowerGlowSprite && !isMirrorFull) {
      const bc = this.bloomCenter3D;
      const bx = centerX + (bc.x * cy + bc.z * sy) * sc;
      const by = centerY - (bc.y * cp - (bc.z * cy - bc.x * sy) * sp) * sc;
      const fGlowR = (195 + this.bloomPulse * 48) * sc;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(0.68 * glowBoost, 0.34, 0.96);
      ctx.drawImage(this.flowerGlowSprite, bx - fGlowR, by - fGlowR, fGlowR * 2, fGlowR * 2);
      ctx.restore();
    }

    // 3. Limpiar búferes de la rejilla ASCII (solo Flor 3D + Pétalos + Fuegos Artificiales + Espejo opcional -> 6x más rápido!)
    this.bgColorBuf.fill(-1);
    this.fgColorBuf.fill(-1);
    this.depthBuf.fill(-Infinity);

    // 4. Fuegos artificiales sutiles e interactivos en ASCII (sin montañas, nubes ni ventanas saturadas)
    const fwRad = Math.min(W * 0.16, 132);
    for (let i = 0; i < Math.min(2, this.fireworks.length); i++) {
      const b = this.fireworks[i];
      const age = (t + b.phase) % 12.4;
      this.rasterFireworkAscii(b.x, b.y, age, fwRad);
    }
    for (let i = this.interactiveFireworks.length - 1; i >= 0; i--) {
      const fw = this.interactiveFireworks[i];
      fw.age += dt;
      if (fw.age > 3.1) {
        this.interactiveFireworks.splice(i, 1);
      } else {
        this.rasterFireworkAscii(fw.x, fw.y, fw.age, fwRad * 1.18);
      }
    }

    // 5. Proyección a la rejilla. Solo se ilumina la muestra visible de
    // cada celda, aunque coincidan varios pliegues o pétalos en ella.
    const invCellX = 1 / this.cellX;
    const invCellY = 1 / this.cellY;
    const cols = this.cols;
    const rows = this.rows;
    const fgColorBuf = this.fgColorBuf;
    const fgGlyphBuf = this.fgGlyphBuf;
    if (!isMirrorFull) {
      const wind = this.reducedMotion.matches ? 0 : Math.sin(t * 1.15) * 3.4;
      const boost = (.065 * this.neonMix) + this.bloomPulse * 0.14;
      const { points, depthBuf, sampleBuf, visibleCells } = this;
      let count = 0;
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const x = p.x + wind * ((p.y + 174) / 320) ** 2;
        const z1 = p.z * cy - x * sy;
        const y = p.y * cp - z1 * sp;
        const z = p.y * sp + z1 * cp;
        const k = sc * 980 / (980 - z);
        const col = Math.floor((centerX + (x * cy + p.z * sy) * k) * invCellX);
        const row = Math.floor((centerY - y * k) * invCellY);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
        const idx = row * cols + col;
        if (z <= depthBuf[idx]) continue;
        if (depthBuf[idx] === -Infinity) visibleCells[count++] = idx;
        depthBuf[idx] = z;
        sampleBuf[idx] = i;
      }

      for (let i = 0; i < count; i++) {
        const idx = visibleCells[i];
        const p = points[sampleBuf[idx]];
        if (p.kind >= 2) {
          const tip = p.kind === 3;
          fgColorBuf[idx] = tip ? 27 : 24 + Math.round(2 * p.toneBias);
          fgGlyphBuf[idx] = tip ? G.AT : G.X;
          continue;
        }
        const nx = p.nx * cy + p.nz * sy;
        const nz1 = p.nz * cy - p.nx * sy;
        const ny = p.ny * cp - nz1 * sp;
        const nz = p.ny * sp + nz1 * cp;

        // Luz fría superior, transmisión por el reverso y filo a contraluz.
        const key = (nx * 0.52 + ny * 0.79 + nz * 0.32) * Math.sign(nz);
        const rim = (1 - Math.abs(nz)) ** 2;
        const diffuse = 0.27 * Math.max(key, 0) + 0.19 * Math.abs(key);
        const specular = Math.abs(nx * 0.32 + ny * 0.49 + nz * 0.81) ** 18;
        // Separar los bordes próximos de los pétalos ocultos por detrás.
        const z = depthBuf[idx];
        const above = depthBuf[idx - cols] ?? -Infinity;
        const below = depthBuf[idx + cols] ?? -Infinity;
        const left = depthBuf[idx - 1] ?? -Infinity;
        const right = depthBuf[idx + 1] ?? -Infinity;
        const litEdge = z - Math.min(above, right) > 16;
        const darkEdge = Math.max(above, left, right, below) - z > 20;
        const outline = litEdge ? 0.43 : z - Math.min(below, left) > 19 ? 0.20 : 0;
        const light = 0.21 + diffuse + 0.23 * rim + 0.19 * specular + p.toneBias + boost;
        const depthLight = p.kind === 0 ? clamp(z * 0.0013, -0.10, 0.10) : 0;
        const lum = clamp(light + depthLight + outline - (darkEdge ? 0.32 : 0), 0.16, 1);
        fgColorBuf[idx] = p.kind === 0 ? Math.round(lum * 15) : 16 + Math.round(lum * 7);
        const grain = ((idx * 157 + (idx % cols) * 79) % 97) / 97;
        fgGlyphBuf[idx] = Math.floor(3 + lum * 10 + grain * 1.95);
      }

      // Halo difuso calculado a resolución ASCII. Un píxel por glifo.
      const pixels = this.glowPixels.data;
      pixels.fill(0);
      for (let j = 0; j < count; j++) {
        const i = visibleCells[j];
        const c = fgColorBuf[i];
        const v = c < 16 ? c / 15 : c < 24 ? (c - 16) / 7 : 1;
        pixels[i * 4] = 24 + 52 * v;
        pixels[i * 4 + 1] = 56 + 82 * v;
        pixels[i * 4 + 2] = 255;
        pixels[i * 4 + 3] = 22 + 186 * v * v;
      }
      this.glowCtx.putImageData(this.glowPixels, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = .47 + this.neonMix * .27;
      ctx.drawImage(this.glowMap, 0, 0, cols * this.cellX, rows * this.cellY);
      if (this.neonMix > 0) {
        // Difusión amplia en el modo neón, siempre a baja resolución.
        this.glowCtx.filter = "blur(2px)";
        this.glowCtx.drawImage(this.glowMap, 0, 0);
        this.glowCtx.filter = "none";
        ctx.globalAlpha = .34 * this.neonMix;
        ctx.drawImage(this.glowMap, 0, 0, cols * this.cellX, rows * this.cellY);
      }
      ctx.restore();
    }

    // Pétalos azules cayendo en primer plano + Espejo ASCII en primer plano absoluto (jamás tapado por montañas o luna!)
    if (!isMirrorFull) {
      this.rasterFallingPetalsAscii(t);
    }
    if (this.mirrorActive) {
      this.rasterAsciiMirror(t, nowMs);
    }

    // 6. Ondas expansivas en caracteres ASCII (anillo de chispas + impulso físico)
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += sw.speed * dt;
      sw.life = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
      } else {
        const steps = 48;
        for (let k = 0; k < steps; k++) {
          const ang = (k / steps) * TAU + t;
          const scCol = Math.floor((sw.x + Math.cos(ang) * sw.radius) * invCellX);
          const scRow = Math.floor((sw.y + Math.sin(ang) * sw.radius) * invCellY);
          this.setBgBrighter(scCol, scRow, sw.life > 0.45 ? 34 : 32, sw.life > 0.45 ? G.PLUS : G.DOT);
        }
      }
    }

    // 7. Composición ASCII y física elástica del cursor.
    const atlas = this.atlas;
    const sw = Math.round(this.cellX * this.dpr);
    const sh = Math.round(this.cellY * this.dpr);
    const cX = this.cellX;
    const cY = this.cellY;
    const curActive = this.cursor.active;
    const curX = this.cursor.x;
    const curY = this.cursor.y;
    const curR = this.cursor.radius;
    const pMode = this.physicsMode;
    const hasShock = this.shockwaves.length > 0;
    const damp = Math.pow(0.05, dt);

    const bgColorBuf = this.bgColorBuf;
    const bgGlyphBuf = this.bgGlyphBuf;
    const cellDx = this.cellDx;
    const cellDy = this.cellDy;
    const cellVx = this.cellVx;
    const cellVy = this.cellVy;
    const cellEnergy = this.cellEnergy;

    const batch = !isMirrorFull && this.flowerLayer;
    const originX = batch ? Math.round(centerX * this.dpr - batch.size / 2) : 0;
    const originY = batch ? Math.round(centerY * this.dpr - batch.size / 2) : 0;
    if (batch) batch.dest.fill(0);
    let letters = 0;
    if (atlas) {
      const total = cols * rows;
      const useWasm = Boolean(this.wasmSprings && this.wasmSprings.totalCells === total);
      let usedWasmCursor = false;
      // ⚡ Núcleo Rust-ABI WebAssembly (.wasm): cursor radial + resortes elásticos en memoria lineal sin GC!
      if (useWasm) {
        if (curActive && this.wasmSprings.hasCursorKernel) {
          const modeCode = pMode === "vortex" ? 1 : pMode === "magnet" ? 2 : 0;
          usedWasmCursor = this.wasmSprings.applyCursor(cols, rows, cX, cY, curX, curY, curR, modeCode, dt);
        }
        this.wasmSprings.step(dt, damp);
      }

      for (let idx = 0; idx < total; idx++) {
        const isFg = fgColorBuf[idx] >= 0;
        let cIdx = isFg ? fgColorBuf[idx] : bgColorBuf[idx];
        if (cIdx < 0) {
          if (!useWasm && (cellDx[idx] !== 0 || cellDy[idx] !== 0)) {
            cellDx[idx] *= 0.8;
            cellDy[idx] *= 0.8;
            cellVx[idx] *= 0.8;
            cellVy[idx] *= 0.8;
          }
          continue;
        }

        let gIdx = isFg ? fgGlyphBuf[idx] : bgGlyphBuf[idx];

        const col = idx % cols;
        const row = (idx - col) / cols;
        const baseX = col * cX;
        const baseY = row * cY;

        const physMult = isFg ? 1.0 : 0.45;

        if (curActive && !usedWasmCursor) {
          const dx = baseX + cellDx[idx] - curX;
          const dy = baseY + cellDy[idx] - curY;
          const dist = Math.hypot(dx, dy);
          if (dist < curR && dist > 0.2) {
            const factor = Math.pow(1 - dist / curR, 1.55) * physMult;
            const ux = dx / dist;
            const uy = dy / dist;
            if (pMode === "repel") {
              cellVx[idx] += ux * 265 * factor * dt;
              cellVy[idx] += uy * 265 * factor * dt;
            } else if (pMode === "vortex") {
              cellVx[idx] += (-uy * 310 + ux * 55) * factor * dt;
              cellVy[idx] += (ux * 310 + uy * 55) * factor * dt;
            } else if (pMode === "magnet") {
              cellVx[idx] -= ux * 225 * factor * dt;
              cellVy[idx] -= uy * 225 * factor * dt;
            }
            cellEnergy[idx] = Math.min(1, cellEnergy[idx] + factor * 0.55);
          }
        }

        if (hasShock) {
          for (let s = 0; s < this.shockwaves.length; s++) {
            const wave = this.shockwaves[s];
            const sdx = baseX - wave.x;
            const sdy = baseY - wave.y;
            const sdist = Math.hypot(sdx, sdy);
            const band = Math.abs(sdist - wave.radius);
            if (band < 48 && sdist > 0.2) {
              const push = (1 - band / 48) * wave.life * 260 * physMult * dt;
              cellVx[idx] += (sdx / sdist) * push;
              cellVy[idx] += (sdy / sdist) * push;
              cellEnergy[idx] = Math.min(1, cellEnergy[idx] + 0.45 * physMult);
            }
          }
        }

        // Integración JS solo como fallback si WASM aún está cargando
        if (!useWasm) {
          if (cellDx[idx] !== 0 || cellDy[idx] !== 0 || cellVx[idx] !== 0 || cellVy[idx] !== 0) {
            cellVx[idx] = (cellVx[idx] - cellDx[idx] * 26 * dt) * damp;
            cellVy[idx] = (cellVy[idx] - cellDy[idx] * 26 * dt) * damp;
            cellDx[idx] += cellVx[idx] * dt * 10;
            cellDy[idx] += cellVy[idx] * dt * 10;
            if (Math.abs(cellDx[idx]) < 0.05 && Math.abs(cellVx[idx]) < 0.05) {
              cellDx[idx] = 0;
              cellVx[idx] = 0;
            }
            if (Math.abs(cellDy[idx]) < 0.05 && Math.abs(cellVy[idx]) < 0.05) {
              cellDy[idx] = 0;
              cellVy[idx] = 0;
            }
          }
          if (cellEnergy[idx] > 0) {
            cellEnergy[idx] = Math.max(0, cellEnergy[idx] - dt * 2.2);
          }
        }

        if (cellEnergy[idx] > 0.14) {
          if (isFg && cIdx < 15) {
            cIdx = Math.min(15, cIdx + Math.round(cellEnergy[idx] * 4));
          } else if (!isFg && cIdx >= 28 && cIdx < 35) {
            cIdx = Math.min(35, cIdx + Math.round(cellEnergy[idx] * 3));
          }
          if (gIdx <= 14) {
            gIdx = Math.min(14, gIdx + Math.round(cellEnergy[idx] * 3));
          }
        }

        const px = col * sw - originX;
        const py = row * sh - originY;
        if (batch && isFg && px >= 0 && px + sw <= batch.size && py >= 0 && py + sh <= batch.size
          && Math.abs(cellDx[idx]) < 0.1 && Math.abs(cellDy[idx]) < 0.1) {
          const { src, dest, size } = batch;
          let source = cIdx * sh * atlas.width + gIdx * sw;
          let target = py * size + px;
          for (let y = 0; y < sh; y++) {
            for (let x = 0; x < sw; x++) dest[target + x] = src[source + x];
            source += atlas.width;
            target += size;
          }
        } else {
          ctx.drawImage(atlas, gIdx * sw, cIdx * sh, sw, sh,
            baseX + cellDx[idx], baseY + cellDy[idx], cX, cY);
        }
        letters++;
      }
      if (batch) {
        batch.ctx.putImageData(batch.frame, 0, 0);
        ctx.drawImage(batch.layer, originX / this.dpr, originY / this.dpr,
          batch.size / this.dpr, batch.size / this.dpr);
      }
    }
    this.activeLetters = letters;

    // 7.5 ESPEJO RETRO NOKIA 3310 LCD VERDE NEÓN (1-bit Ordered Bayer Dithering)
    if (this.mirrorActive) {
      this.renderNokiaLcdMirror(ctx, W, H, t, nowMs);
    }

    // 8. Telemetría minimalista ASCII con fondo translúcido cobalto (oculta durante el espejo LCD para limpieza total)
    if (!this.mirrorActive) {
      ctx.save();
      ctx.font = W < 560 ? '700 9.5px "JetBrains Mono", monospace' : '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      const deg = (((this.yaw * 180) / Math.PI) % 360 + 360) % 360;
      const wasmTag = this.wasmSprings ? "  ·  ⚡ wasm physics" : "";
      const label =
        W < 560
          ? `🦀 ${this.wasmSprings ? "rust/wasm" : "js"} · ${this.activeLetters.toLocaleString()} glyphs · ${Math.round(this.fpsSmooth)} fps`
          : `@camilo.ascii  ·  collage editorial + flor ascii 3D${wasmTag}  ·  ${deg.toFixed(1)}°  ·  glyphs ${this.activeLetters.toLocaleString()}  ·  ${Math.round(this.fpsSmooth)} fps`;
      const tw = ctx.measureText(label).width;
      const barY = W < 560 ? H - 64 : H - 86;
      ctx.fillStyle = "rgba(2, 8, 38, 0.78)";
      ctx.fillRect(12, barY, Math.min(W - 24, tw + 16), 20);
      ctx.strokeStyle = "rgba(114, 214, 255, 0.32)";
      ctx.lineWidth = 1;
      ctx.strokeRect(12, barY, Math.min(W - 24, tw + 16), 20);
      ctx.fillStyle = "rgba(186, 242, 255, 0.94)";
      ctx.fillText(label, 20, barY + 14);
      ctx.restore();
    }
  }
}
