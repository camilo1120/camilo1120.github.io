/**
 * STAGE 10 (#stage-09-gallery): SALÓN 3D DE PREMIOS, DIPLOMAS, PÓSTERS & CONTACTO HOLOGRÁFICO
 * Escena 3D interactiva real en Three.js construida a partir de las referencias del portafolio PDF:
 *  - SALA 01 · REPISA 3D DE PREMIOS Y DIPLOMAS (5 piezas reales en marcos 3D sobre repisa iluminada):
 *      1. Premios Élite — Gran Prix Plata 2024
 *      2. Congreso Creativa Versión Estelar 2024 (UDES)
 *      3. Google AI Professional Certificate (7 Cursos)
 *      4. Congreso Creativa Versión Estelar 2025 (UDES)
 *      5. Google AI for Research & Insights
 *  - SALA 02 · MURO 3D DE PÓSTERS RETROILUMINADOS (4 cuadros 3D con aura LED púrpura y 4 focos de riel):
 *      1. Drift Kirby — Póster Cinematográfico
 *      2. Lechonas Chevo — Identidad Visual 360°
 *      3. IKAR Constructora S.A.S. — Logo 3D Metálico
 *      4. Templo IPUC — Render Arquitectónico D5
 *  - Interacción 3D real: arrastra para orbitar y ver profundidad/biseles/luces, pasa el cursor para
 *    elevar e iluminar cada cuadro, y haz clic para abrir el Lightbox en alta resolución.
 */

import * as THREE from "three";

export const STAGE09_ITEMS = {
  "premio-elite": {
    room: "awards",
    shortLabel: "01 · Premios Élite",
    category: "PREMIOS ÉLITE 2024 (KTRONIX) & 2025 (ALKOSTO · KTRONIX)",
    categoryEn: "PREMIOS ÉLITE 2024 (KTRONIX) & 2025 (ALKOSTO · KTRONIX)",
    title: "PREMIOS ÉLITE — GRAN PRIX PLATA (KTRONIX 2024) & MENCIÓN BTL (ALKOSTO · KTRONIX 2025)",
    titleEn: "PREMIOS ÉLITE — GRAN PRIX SILVER (KTRONIX 2024) & WORLD BTL MENTION (ALKOSTO · KTRONIX 2025)",
    image: "/assets/stage09/award-premios-elite.jpg",
    description:
      "Con la agencia Vibra Creativa (UDES): ganador del Gran Prix Plata en Premios Élite 2024 con campaña para Ktronix ($1.200.000), y Mención Especial Mundial BTL en Premios Élite 2025 con activación 360° para Alkosto y Ktronix.",
    descriptionEn:
      "With Vibra Creativa agency (UDES): winner of Gran Prix Silver at Premios Élite 2024 for Ktronix ($1,200,000 COP), and Special World BTL Mention at Premios Élite 2025 for Alkosto & Ktronix.",
    caseBoard: {
      insight:
        "En retail tecnológico (Ktronix y Alkosto), las promociones tradicionales saturan al comprador; las personas recuerdan las experiencias interactivas BTL donde conectan emocionalmente con la marca.",
      idea:
        "Con la agencia Vibra Creativa diseñamos en 2024 la campaña Gran Prix Plata para Ktronix y en 2025 la activación BTL 360° para Alkosto y Ktronix, integrando experiencia física, dirección de arte 3D y narrativa audiovisual.",
      result:
        "Gran Prix Plata Premios Élite 2024 (Ktronix · $1.200.000) + Mención Especial Mundial BTL Premios Élite 2025 (Alkosto y Ktronix) frente a jurados internacionales.",
      role: "Agencia: Vibra Creativa · Rol de Camilo Álvarez: Estrategia Creativa, Dirección de Arte, Visuales 3D & Postproducción.",
    },
    tags: ["KTRONIX · GRAN PRIX PLATA 2024", "ALKOSTO & KTRONIX · BTL 2025", "AGENCIA VIBRA CREATIVA"],
    verifyUrl: null,
    verifyLabel: "",
  },
  "diploma-congreso-2024": {
    room: "awards",
    shortLabel: "02 · Congreso 2024",
    category: "DIPLOMA OFICIAL · UNIVERSIDAD DE SANTANDER (UDES)",
    title: "CONGRESO CREATIVA VERSIÓN ESTELAR (2024)",
    image: "/assets/stage09/diploma-congreso-2024.jpg",
    description:
      "Certificado de participación en el Congreso Creativa Versión Estelar realizado en Bucaramanga (31 de octubre al 1 de noviembre de 2024, intensidad de 12 horas) avalado por la UDES y Acreditación Internacional EQUAA. Código de verificación: 75575U1602.",
    tags: ["UDES BUCARAMANGA", "12 HORAS · OCT–NOV 2024", "CÓD. 75575U1602"],
    verifyUrl: "https://educacioncontinua.udes.edu.co/consultadiploma/validar.aspx",
    verifyLabel: "VALIDAR DIPLOMA EN UDES",
  },
  "cert-google-ai": {
    room: "awards",
    shortLabel: "03 · Google AI Pro",
    category: "CERTIFICACIÓN PROFESIONAL · GOOGLE / COURSERA",
    title: "GOOGLE AI PROFESSIONAL CERTIFICATE (7 CURSOS)",
    image: "/assets/stage09/cert-google-ai-pro.jpg",
    description:
      "Certificación profesional de Google completando los 7 cursos oficiales: AI Fundamentals, Brainstorming & Planning, Research & Insights, Writing & Communicating, Content Creation, Data Analysis y AI for App Building.",
    tags: ["7 CURSOS COMPLETADOS", "GOOGLE CAREER CERTIFICATES", "VERIFICADO"],
    verifyUrl: "https://coursera.org/verify/professional-cert/0K0XALZRN47I",
    verifyLabel: "VERIFICAR CREDENCIAL EN COURSERA",
  },
  "diploma-congreso-2025": {
    room: "awards",
    shortLabel: "04 · Congreso 2025",
    category: "DIPLOMA OFICIAL · UNIVERSIDAD DE SANTANDER (UDES)",
    title: "CONGRESO CREATIVA VERSIÓN ESTELAR 2025",
    image: "/assets/stage09/diploma-congreso-2025.jpg",
    description:
      "Certificado de participación en el Congreso Creativa Versión Estelar 2025 realizado en Bucaramanga (16 y 17 de octubre de 2025, intensidad de 12 horas) avalado por la UDES y EQUAA. Código de verificación: 86036U1806.",
    tags: ["UDES BUCARAMANGA", "12 HORAS · OCT 2025", "CÓD. 86036U1806"],
    verifyUrl: "https://educacioncontinua.udes.edu.co/consultadiploma/validar.aspx",
    verifyLabel: "VALIDAR DIPLOMA EN UDES",
  },
  "cert-google-research": {
    room: "awards",
    shortLabel: "05 · AI Research",
    category: "ESPECIALIZACIÓN IA · GOOGLE / COURSERA",
    title: "GOOGLE AI FOR RESEARCH AND INSIGHTS",
    image: "/assets/stage09/cert-google-ai-research.jpg",
    description:
      "Certificación oficial en investigación asistida por IA, análisis estratégico de mercados, síntesis de hallazgos y toma de decisiones basada en evidencia para marcas y productos digitales.",
    tags: ["INVESTIGACIÓN & INSIGHTS", "GOOGLE AI", "VERIFICADO"],
    verifyUrl: "https://coursera.org/verify/E5SJAJXHUN33",
    verifyLabel: "VERIFICAR CREDENCIAL EN COURSERA",
  },
  "poster-kirby": {
    room: "posters",
    shortLabel: "01 · Drift Kirby",
    category: "DIRECCIÓN DE ARTE & PÓSTER · PHOTOSHOP",
    title: "DRIFT KIRBY — PÓSTER CINEMATOGRÁFICO",
    image: "/assets/stage09/poster-drift-kirby.jpg",
    description:
      "Composición editorial tipo cartel japonés de cine combinando fotografía automotriz (Porsche 911 GT3 RS), color grading analógico con grano cinematográfico, tipografía display y cultura pop.",
    tags: ["PHOTOSHOP 100%", "COLOR GRADING", "CARTEL EDITORIAL"],
    verifyUrl: null,
    verifyLabel: "",
  },
  "poster-chevo": {
    room: "posters",
    shortLabel: "02 · Lechonas Chevo",
    category: "IDENTIDAD DE MARCA & BRANDBOARD · ILLUSTRATOR",
    title: "LECHONAS CHEVO — IDENTIDAD VISUAL 360°",
    image: "/assets/stage09/poster-chevo-brandboard.jpg",
    description:
      "Sistema completo de marca gastronómica: logotipo principal y versiones monocromas, paleta cálida de alto contraste, tipografía vintage, merchandising (tote bag, gorras, pines, camisetas) y empaque troquelado 3D.",
    tags: ["BRANDING 360°", "ILLUSTRATOR 100%", "MERCH & PACKAGING"],
    verifyUrl: null,
    verifyLabel: "",
  },
  "poster-ikar": {
    room: "posters",
    shortLabel: "03 · IKAR 3D",
    category: "BRANDING ARQUITECTÓNICO & 3D · IKAR S.A.S.",
    title: "IKAR CONSTRUCTORA S.A.S. — IDENTIDAD 3D",
    image: "/assets/stage09/poster-ikar-3d.jpg",
    description:
      "Diseño de logotipo arquitectónico metálico en oro cepillado y cromo para IKAR Constructora S.A.S., aplicado en señalética 3D retroiluminada, papelería y vestuario corporativo.",
    tags: ["IDENTIDAD CORPORATIVA", "LOGO 3D METÁLICO", "CLIENTE REAL"],
    verifyUrl: null,
    verifyLabel: "",
  },
  "poster-templo": {
    room: "posters",
    shortLabel: "04 · Templo IPUC",
    category: "VISUALIZACIÓN ARQUITECTÓNICA 3D · BLENDER & D5",
    title: "TEMPLO IPUC — RENDER ARQUITECTÓNICO 3D",
    image: "/assets/stage09/poster-templo-3d.jpg",
    description:
      "Modelado arquitectónico integral y render fotorrealista de iluminación interior y fachada en Blender 3D y D5 Render, integrado además en el folleto tríptico conmemorativo Refugio La Tachuela.",
    tags: ["BLENDER 95%", "D5 RENDER 100%", "ARQUITECTURA 3D"],
    verifyUrl: null,
    verifyLabel: "",
  },
  "poster-crbro": {
    room: "posters",
    shortLabel: "05 · CRBRO IA Brand",
    category: "IDENTIDAD DE MARCA & SISTEMA VISUAL · CODEX + ILLUSTRATOR",
    title: "CRBRO IA — IDENTIDAD DE MARCA & BRANDBOARD (CODEX)",
    image: "/assets/stage09/poster-crbro-brandboard.jpg",
    description:
      "Sistema integral de marca creado con Codex e Illustrator para CRBRO IA (Estudio Digital & Academy): monograma geométrico C+R en Azul Cobalto (#3245FF), Obsidian (#09090B), tipografía Space Grotesk + Inter, guía de identidad, web oficial en producción y reels motion graphics con IA.",
    tags: ["CRBRO IA", "BRANDBOARD CODEX", "IDENTIDAD 360°", "MOTION IA"],
    verifyUrl: "https://crbroia.dpdns.org/",
    verifyLabel: "VISITAR CRBRO IA EN VIVO ↗",
  },
  "poster-sip": {
    room: "posters",
    shortLabel: "06 · SIP 9 Años",
    category: "CAMPAÑA & DISEÑO CORPORATIVO · CLIENTE REAL",
    title: "SERVICIOS INMOBILIARIOS PROFESIONALES — 9 AÑOS",
    image: "/assets/stage09/poster-sip-inmobiliaria.jpg",
    description:
      "Pieza gráfica de conversión e identidad de campaña para Servicios Inmobiliarios Profesionales (9 años de experiencia): flujo visual de 5 pasos, firma digital, pasarela PSE y reel conmemorativo.",
    tags: ["CLIENTE REAL · SIP", "DISEÑO EDITORIAL", "CAMPAÑA DIGITAL"],
    verifyUrl: null,
    verifyLabel: "",
  },
};

const AWARDS_ORDER = [
  "premio-elite",
  "diploma-congreso-2024",
  "cert-google-ai",
  "diploma-congreso-2025",
  "cert-google-research",
];

const POSTERS_ORDER = [
  "poster-kirby",
  "poster-chevo",
  "poster-ikar",
  "poster-templo",
  "poster-crbro",
  "poster-sip",
];

/** Creates a dark architectural concrete plaster wall texture matching the PDF gallery */
function createConcreteWallTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(256, 220, 40, 256, 256, 360);
  grad.addColorStop(0, "#24222c");
  grad.addColorStop(0.55, "#17151d");
  grad.addColorStop(1, "#0d0b12");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural concrete plaster mottling (fine grain)
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.8 + Math.random() * 3.5;
    const alpha = 0.012 + Math.random() * 0.02;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.5})`;
    ctx.fillRect(x, y, r, r);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/** Creates a rich walnut wood grain texture for the illuminated awards shelf */
function createWalnutShelfTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4c3220";
  ctx.fillRect(0, 0, 512, 128);
  for (let y = 0; y < 128; y += 2) {
    const v = Math.sin(y * 0.22) * 14 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${Math.round(74 + v)}, ${Math.round(48 + v * 0.7)}, ${Math.round(30 + v * 0.5)})`;
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft purple LED backlit halo texture mounted directly behind every 3D frame */
function createBacklightHaloTexture(rgb = "168, 85, 247") {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 28, 128, 128, 126);
  g.addColorStop(0, `rgba(${rgb}, 0.92)`);
  g.addColorStop(0.55, `rgba(${rgb}, 0.58)`);
  g.addColorStop(0.82, `rgba(${rgb}, 0.16)`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft volumetric spotlight beam gradient texture for overhead track spotlights */
function createSpotlightBeamTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255, 244, 224, 0.55)");
  g.addColorStop(0.35, "rgba(244, 236, 255, 0.18)");
  g.addColorStop(0.8, "rgba(180, 140, 255, 0.04)");
  g.addColorStop(1, "rgba(180, 140, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Loads an artwork image onto a crisp high-res canvas texture with clean museum
 * aspect handling (`contain` for certificates/logos so ZERO text ever gets cropped,
 * or `cover` for vertical posters!).
 */
function loadArtworkCanvasTexture(url, { targetW = 768, targetH = 1024, mode = "contain", bg = "#f8f5ee", pad = 22 } = {}, onReady) {
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, targetW, targetH);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, targetW, targetH);

    const iw = img.naturalWidth || targetW;
    const ih = img.naturalHeight || targetH;
    const availW = targetW - pad * 2;
    const availH = targetH - pad * 2;

    if (mode === "cover") {
      const scale = Math.max(availW / iw, availH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, availW, availH);
      ctx.clip();
      ctx.drawImage(img, pad + (availW - dw) / 2, pad + (availH - dh) / 2, dw, dh);
      ctx.restore();
    } else {
      const scale = Math.min(availW / iw, availH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, pad + (availW - dw) / 2, pad + (availH - dh) / 2, dw, dh);
    }

    // Subtle inner passe-partout hairline
    if (pad > 6) {
      ctx.strokeStyle = "rgba(18, 12, 28, 0.14)";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, availW, availH);
    }

    tex.needsUpdate = true;
    onReady?.();
  };
  img.src = url;
  return tex;
}

export class Stage09GalleryController {
  constructor({ stageEl, soundEngine } = {}) {
    this.stageEl = stageEl;
    this.sound = soundEngine;
    this.activeRoom = "awards"; // "awards" | "posters"
    this.isVisible = false;
    this.hoveredId = null;
    this.dragging = false;
    this.dragMoved = false;
    this.dragStart = { x: 0, y: 0 };
    this.orbitTarget = { x: 0, y: 0 };
    this.orbitCurrent = { x: 0, y: 0 };
    this.hoverPointer = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2(-10, -10);
    this.interactiveMeshes = [];
    this.frameControllers = new Map();
    this.rafId = 0;
    this.lastTime = performance.now();

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    this.roomBtns = Array.from(this.stageEl.querySelectorAll("[data-gallery-room]"));
    this.holoStickers = Array.from(this.stageEl.querySelectorAll(".holo-contact-sticker"));
    this.canvasHost = this.stageEl.querySelector("#stage09-3d-host");
    this.quickIndexEl = this.stageEl.querySelector("#stage09-quick-index");
    this.hoverCaptionTitle = this.stageEl.querySelector("#stage09-hover-title");
    this.hoverCaptionSub = this.stageEl.querySelector("#stage09-hover-sub");

    this.lightboxEl = document.getElementById("stage09-lightbox");
    this.lightboxImg = document.getElementById("stage09-lb-img");
    this.lightboxCat = document.getElementById("stage09-lb-cat");
    this.lightboxTitle = document.getElementById("stage09-lb-title");
    this.lightboxDesc = document.getElementById("stage09-lb-desc");
    this.lightboxTags = document.getElementById("stage09-lb-tags");
    this.lightboxVerify = document.getElementById("stage09-lb-verify");
    this.lightboxVerifyLabel = document.getElementById("stage09-lb-verify-label");
    this.lightboxClose = document.getElementById("btn-close-stage09-lb");

    this.initThreeScene();
    this.bindEvents();
    this.setRoom("awards", { silent: true });
    this.observeVisibility();
  }

  initThreeScene() {
    if (!this.canvasHost || !THREE.WebGLRenderer) return;

    this.canvas = document.createElement("canvas");
    this.canvas.className = "stage09-3d-canvas";
    this.canvasHost.append(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.handleResize();
      if (this.isVisible) this.startLoop();
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0812);
    this.scene.fog = new THREE.FogExp2(0x0b0812, 0.032);

    this.camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);
    this.camera.position.set(0, 0.32, 9.6);
    this.camera.lookAt(0, 0.1, 0);

    // Gallery Studio Lighting
    this.scene.add(new THREE.AmbientLight(0xd8c8ff, 0.62));
    const frontFill = new THREE.DirectionalLight(0xfff6ea, 1.35);
    frontFill.position.set(0.4, 3.8, 7.5);
    this.scene.add(frontFill);

    const purpleRim = new THREE.PointLight(0xa855f7, 7.5, 18);
    purpleRim.position.set(0, -1.6, 2.5);
    this.scene.add(purpleRim);

    const warmTop = new THREE.PointLight(0xffe9c8, 6.2, 22);
    warmTop.position.set(0, 4.4, 2.2);
    this.scene.add(warmTop);

    // Master showroom rig (rotates subtly when orbiting!)
    this.showroomRoot = new THREE.Group();
    this.scene.add(this.showroomRoot);

    // Shared Concrete Gallery Back Wall
    const wallTex = createConcreteWallTexture();
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.92,
      metalness: 0.04,
    });
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallMat);
    wallMesh.position.set(0, 0.2, -0.55);
    this.showroomRoot.add(wallMesh);

    this.haloTexPurple = createBacklightHaloTexture("168, 85, 247");
    this.haloTexGold = createBacklightHaloTexture("217, 255, 63");
    this.beamTex = createSpotlightBeamTexture();
    this.woodTex = createWalnutShelfTexture();

    this.awardsGroup = new THREE.Group();
    this.postersGroup = new THREE.Group();
    this.showroomRoot.add(this.awardsGroup, this.postersGroup);

    this.buildAwardsShelf3D();
    this.buildPostersWall3D();
    this.resize();
  }

  /** Builds a physical 3D overhead matte-black lighting rail with N angled track spotlights & light cones */
  buildTrackLights(parent, xPositions, railY = 2.65) {
    const railMat = new THREE.MeshStandardMaterial({ color: 0x111015, roughness: 0.42, metalness: 0.65 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
    const span = Math.abs(xPositions[xPositions.length - 1] - xPositions[0]) + 1.4;

    const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 0.075, 0.09), railMat);
    rail.position.set(0, railY, 0.95);
    parent.add(rail);

    const beamMat = new THREE.MeshBasicMaterial({
      map: this.beamTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    xPositions.forEach((x) => {
      const fixture = new THREE.Group();
      fixture.position.set(x, railY - 0.06, 0.95);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 10), railMat);
      stem.position.y = -0.07;
      fixture.add(stem);

      const head = new THREE.Group();
      head.position.set(0, -0.17, 0);
      head.rotation.x = -0.36;
      fixture.add(head);

      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.24, 16), railMat);
      head.add(can);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.078, 16), bulbMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.y = -0.122;
      head.add(lens);

      // Soft volumetric light cone shining onto the frame below
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.18, 3.3, 24, 1, true), beamMat);
      cone.position.y = -1.78;
      head.add(cone);

      parent.add(fixture);
    });
  }

  /** Builds a real extruded 3D gallery frame with beveled molding, glass sheen, artwork & glowing LED back-halo */
  build3DArtworkFrame({
    itemId,
    parent,
    x,
    y,
    z,
    width,
    height,
    depth = 0.12,
    border = 0.085,
    tiltX = 0,
    frameColor = 0x121018,
    accentColor = 0xa855f7,
    artOptions = {},
    haloScale = 1.48,
    haloOpacity = 0.85,
  }) {
    const item = STAGE09_ITEMS[itemId];
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.x = tiltX;
    parent.add(group);

    // 1. Vivid Backlit LED Halo behind frame on wall
    const haloMat = new THREE.MeshBasicMaterial({
      map: this.haloTexPurple,
      color: accentColor,
      transparent: true,
      opacity: haloOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(width * haloScale, height * haloScale), haloMat);
    halo.position.set(0, 0, -depth * 0.5 - 0.06);
    group.add(halo);

    // 2. Real 3D Extruded Frame Box + Beveled Outer Molding Bars
    const frameMat = new THREE.MeshStandardMaterial({
      color: frameColor,
      roughness: 0.34,
      metalness: 0.45,
    });
    const backing = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth * 0.72), frameMat);
    backing.position.z = -depth * 0.14;
    group.add(backing);

    const railDepth = depth;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, railDepth), frameMat);
    topBar.position.set(0, height / 2 + border / 2, 0);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, railDepth), frameMat);
    botBar.position.set(0, -height / 2 - border / 2, 0);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, railDepth), frameMat);
    leftBar.position.set(-width / 2 - border / 2, 0, 0);
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, railDepth), frameMat);
    rightBar.position.set(width / 2 + border / 2, 0, 0);
    group.add(topBar, botBar, leftBar, rightBar);

    // Subtle metallic trim bevel sitting cleanly BEHIND the artwork plane!
    const trimMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.7,
    });
    const trimRing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.012), trimMat);
    trimRing.position.z = depth * 0.14;
    group.add(trimRing);

    // 3. Crisp High-Res Artwork Canvas Surface (proud in front of trimRing, recessed inside outer molding!)
    const artTex = loadArtworkCanvasTexture(item.image, artOptions, () => this.renderOnce());
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.38,
      metalness: 0.0,
    });
    const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), artMat);
    artPlane.position.z = depth * 0.35;
    artPlane.userData.galleryItemId = itemId;
    group.add(artPlane);

    // 4. Museum Glass Coat (subtle specular reflection in front of artPlane)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.055,
      roughness: 0.08,
      metalness: 0.08,
      reflectivity: 0.85,
    });
    const glassPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glassMat);
    glassPlane.position.z = depth * 0.44;
    glassPlane.userData.galleryItemId = itemId;
    group.add(glassPlane);

    this.interactiveMeshes.push(artPlane, glassPlane);
    this.frameControllers.set(itemId, {
      group,
      haloMat,
      trimMat,
      baseZ: z,
      baseY: y,
      baseHaloOpacity: haloOpacity,
      currentLift: 0,
    });
  }

  /** SALA 01: REPISA 3D DE PREMIOS Y DIPLOMAS (5 piezas reales sobre repisa flotante con luz LED) */
  buildAwardsShelf3D() {
    const xCoords = [-4.25, -2.14, 0, 2.14, 4.25];
    this.buildTrackLights(this.awardsGroup, xCoords, 2.48);

    // Floating Walnut Wood Gallery Shelf Ledge
    const shelfW = 10.9;
    const shelfH = 0.22;
    const shelfD = 1.05;
    const shelfY = -1.28;

    const shelfMat = new THREE.MeshStandardMaterial({
      map: this.woodTex,
      roughness: 0.52,
      metalness: 0.08,
    });
    const shelfMesh = new THREE.Mesh(new THREE.BoxGeometry(shelfW, shelfH, shelfD), shelfMat);
    shelfMesh.position.set(0, shelfY, -0.02);
    this.awardsGroup.add(shelfMesh);

    // Purple LED under-shelf glow bar & wall spill
    const ledBarMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(shelfW - 0.35, 0.04, 0.05), ledBarMat);
    ledBar.position.set(0, shelfY - shelfH / 2 - 0.02, -0.46);
    this.awardsGroup.add(ledBar);

    const underGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(shelfW * 1.08, 1.65),
      new THREE.MeshBasicMaterial({
        map: this.haloTexPurple,
        color: 0x9333ea,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    underGlow.position.set(0, shelfY - 0.15, -0.52);
    this.awardsGroup.add(underGlow);

    // Mount all 5 real framed awards & UDES Congress Diplomas standing on the wooden shelf!
    const specs = [
      { id: "premio-elite", x: xCoords[0], w: 1.76, h: 1.38, yOff: 0, frameCol: 0x1b1526, accent: 0xfacc15 },
      { id: "diploma-congreso-2024", x: xCoords[1], w: 1.76, h: 1.38, yOff: 0.04, frameCol: 0x151824, accent: 0x38bdf8 },
      { id: "cert-google-ai", x: xCoords[2], w: 2.02, h: 1.58, yOff: 0.1, frameCol: 0x1d162a, accent: 0xd9ff3f },
      { id: "diploma-congreso-2025", x: xCoords[3], w: 1.76, h: 1.38, yOff: 0.04, frameCol: 0x151824, accent: 0x38bdf8 },
      { id: "cert-google-research", x: xCoords[4], w: 1.76, h: 1.38, yOff: 0, frameCol: 0x1b1526, accent: 0xc084fc },
    ];

    specs.forEach((s) => {
      const frameCenterY = shelfY + shelfH / 2 + s.h / 2 + 0.08 + s.yOff;
      this.build3DArtworkFrame({
        itemId: s.id,
        parent: this.awardsGroup,
        x: s.x,
        y: frameCenterY,
        z: -0.14,
        width: s.w,
        height: s.h,
        depth: 0.11,
        border: 0.075,
        tiltX: -0.075, // Leaning naturally back against the gallery wall on the wooden shelf
        frameColor: s.frameCol,
        accentColor: s.accent,
        haloScale: 1.42,
        haloOpacity: 0.56,
        artOptions: {
          targetW: 1024,
          targetH: 790,
          mode: "contain",
          bg: "#faf7f0",
          pad: 26,
        },
      });
    });
  }

  /** SALA 02: MURO 3D DE PÓSTERS E IDENTIDADES RETROILUMINADAS (6 cuadros 3D) */
  buildPostersWall3D() {
    const xCoords = [-4.68, -2.81, -0.94, 0.94, 2.81, 4.68];
    this.buildTrackLights(this.postersGroup, xCoords, 2.55);

    const posterConfigs = [
      { id: "poster-kirby", mode: "cover", bg: "#100c14", pad: 8, accent: 0xa855f7 },
      { id: "poster-chevo", mode: "cover", bg: "#120c14", pad: 8, accent: 0xf97316 },
      { id: "poster-ikar", mode: "contain", bg: "#17110e", pad: 14, accent: 0xfacc15 },
      { id: "poster-templo", mode: "cover", bg: "#0f0d14", pad: 8, accent: 0x38bdf8 },
      { id: "poster-crbro", mode: "contain", bg: "#09090b", pad: 12, accent: 0x3245ff },
      { id: "poster-sip", mode: "cover", bg: "#140b0d", pad: 8, accent: 0xef4444 },
    ];

    posterConfigs.forEach((cfg, idx) => {
      this.build3DArtworkFrame({
        itemId: cfg.id,
        parent: this.postersGroup,
        x: xCoords[idx],
        y: -0.04,
        z: -0.24,
        width: 1.58,
        height: 2.34,
        depth: 0.14,
        border: 0.075,
        tiltX: 0,
        frameColor: 0x0c0a10,
        accentColor: cfg.accent,
        haloScale: 1.54,
        haloOpacity: 0.94,
        artOptions: {
          targetW: 768,
          targetH: 1024,
          mode: cfg.mode,
          bg: cfg.bg,
          pad: cfg.pad,
        },
      });
    });
  }

  renderQuickIndex() {
    if (!this.quickIndexEl) return;
    const ids = this.activeRoom === "awards" ? AWARDS_ORDER : POSTERS_ORDER;
    this.quickIndexEl.innerHTML = "";
    ids.forEach((id) => {
      const item = STAGE09_ITEMS[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "stage09-index-chip";
      btn.setAttribute("data-gallery-item", id);
      btn.textContent = item.shortLabel;
      btn.addEventListener("mouseenter", () => {
        this.sound?.playHoverBlip();
        this.setHoveredItem(id);
      });
      btn.addEventListener("mouseleave", () => {
        if (this.hoveredId === id) this.setHoveredItem(null);
      });
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Enter");
        this.openLightbox(id);
      });
      this.quickIndexEl.append(btn);
    });
  }

  setHoveredItem(itemId) {
    this.hoveredId = itemId;
    if (this.canvas) {
      this.canvas.style.cursor = itemId ? "pointer" : this.dragging ? "grabbing" : "grab";
    }
    if (itemId && STAGE09_ITEMS[itemId]) {
      const item = STAGE09_ITEMS[itemId];
      if (this.hoverCaptionTitle) this.hoverCaptionTitle.textContent = item.title;
      if (this.hoverCaptionSub) this.hoverCaptionSub.textContent = `${item.category} · CLIC PARA AMPLIAR ↗`;
    } else {
      if (this.hoverCaptionTitle) {
        this.hoverCaptionTitle.textContent =
          this.activeRoom === "awards"
            ? "REPISA 3D · 5 PREMIOS, DIPLOMAS UDES & CERTIFICADOS GOOGLE"
            : "MURO 3D · 6 PÓSTERS, IDENTIDADES (CRBRO IA, CHEVO, IKAR, SIP) & RENDERS";
      }
      if (this.hoverCaptionSub) {
        this.hoverCaptionSub.textContent =
          "Arrastra para explorar el ángulo 3D · Haz clic en cualquier cuadro para verlo en alta resolución";
      }
    }
  }

  bindEvents() {
    this.roomBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        const room = btn.getAttribute("data-gallery-room") || "awards";
        this.sound?.playKeyDown("Enter");
        this.setRoom(room);
      });
    });

    if (this.canvas) {
      this.canvas.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.dragMoved = false;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.canvas.style.cursor = "grabbing";
      });

      window.addEventListener("pointermove", (e) => {
        if (!this.canvas || !this.isVisible) return;
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        if (this.dragging) {
          const dx = e.clientX - this.dragStart.x;
          const dy = e.clientY - this.dragStart.y;
          if (Math.hypot(dx, dy) > 5) this.dragMoved = true;
          this.dragStart = { x: e.clientX, y: e.clientY };
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y + dx * 0.0045, -0.58, 0.58);
          this.orbitTarget.x = THREE.MathUtils.clamp(this.orbitTarget.x + dy * 0.003, -0.22, 0.22);
          return;
        }

        // Hover raycast + gentle parallax
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          this.hoverPointer.x = this.ndc.x;
          this.hoverPointer.y = this.ndc.y;
          this.updateRaycast();
        }
      });

      window.addEventListener("pointerup", () => {
        if (!this.dragging) return;
        this.dragging = false;
        this.canvas.style.cursor = this.hoveredId ? "pointer" : "grab";
      });

      this.canvas.addEventListener("click", (e) => {
        if (this.dragMoved) return;
        const rect = this.canvas.getBoundingClientRect();
        this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        const hitId = this.pickItemAtNdc();
        if (hitId) {
          this.sound?.playKeyDown("Enter");
          this.openLightbox(hitId);
        }
      });

      this.canvas.addEventListener("pointerleave", () => {
        this.hoverPointer.x = 0;
        this.hoverPointer.y = 0;
        if (!this.dragging) this.setHoveredItem(null);
      });
    }

    window.addEventListener("resize", () => this.resize(), { passive: true });
    if ("ResizeObserver" in window && this.canvasHost) {
      new ResizeObserver(() => this.resize()).observe(this.canvasHost);
    }

    this.lightboxClose?.addEventListener("click", () => {
      this.sound?.playKeyDown("Escape");
      this.closeLightbox();
    });

    this.lightboxEl?.addEventListener("click", (e) => {
      if (e.target === this.lightboxEl) {
        this.sound?.playKeyDown("Escape");
        this.closeLightbox();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.lightboxEl && !this.lightboxEl.hidden) {
        this.closeLightbox();
      }
    });

    // Iridescent holographic foil tilt on the peel-corner social stickers
    this.holoStickers.forEach((sticker) => {
      sticker.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      sticker.addEventListener("pointermove", (e) => {
        const rect = sticker.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        sticker.style.setProperty("--holo-x", `${x.toFixed(1)}%`);
        sticker.style.setProperty("--holo-y", `${y.toFixed(1)}%`);
      });
    });
  }

  pickItemAtNdc() {
    if (!this.camera) return null;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const activeGroup = this.activeRoom === "awards" ? this.awardsGroup : this.postersGroup;
    const hits = this.raycaster.intersectObjects(activeGroup.children, true);
    for (const h of hits) {
      if (h.object.userData?.galleryItemId) {
        return h.object.userData.galleryItemId;
      }
    }
    return null;
  }

  updateRaycast() {
    const hitId = this.pickItemAtNdc();
    if (hitId !== this.hoveredId) {
      if (hitId) this.sound?.playHoverBlip();
      this.setHoveredItem(hitId);
    }
  }

  setRoom(room, { silent = false } = {}) {
    this.activeRoom = room;
    this.stageEl?.setAttribute("data-active-room", room);
    this.roomBtns.forEach((btn) => {
      const active = btn.getAttribute("data-gallery-room") === room;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (this.awardsGroup && this.postersGroup) {
      this.awardsGroup.visible = room === "awards";
      this.postersGroup.visible = room === "posters";
    }

    // Subtle cinematic angle reset on room switch
    this.orbitTarget.x = 0;
    this.orbitTarget.y = room === "awards" ? 0.04 : -0.04;
    this.setHoveredItem(null);
    this.renderQuickIndex();

    if (!silent) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        this.roomTransition?.cancel();
        this.roomTransition = this.canvasHost?.animate?.([
          { opacity: .45, translate: room === "awards" ? "-10px 0" : "10px 0" },
          { opacity: 1, translate: "0 0" },
        ], { duration: 320, easing: "cubic-bezier(.2,.85,.3,1)" });
      }
      this.renderOnce();
    }
  }

  resize() {
    if (!this.canvasHost || !this.renderer || !this.camera) return;
    const rect = this.canvasHost.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Automatically pull camera slightly back on narrow viewports so all 5 frames fit cleanly
    const aspectBoost = this.camera.aspect < 1.9 ? (1.9 - this.camera.aspect) * 3.8 : 0;
    this.baseCamZ = 9.4 + aspectBoost;
    this.camera.updateProjectionMatrix();
    this.renderOnce();
  }

  observeVisibility() {
    if (!("IntersectionObserver" in window)) {
      this.isVisible = true;
      this.startLoop();
      return;
    }
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    const obs = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = entry.isIntersecting;
        if (this.isVisible && document.visibilityState === "visible") {
          this.lastTime = performance.now();
          this.startLoop();
        } else if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = 0;
        }
      },
      { root: scrollRoot, threshold: 0.06 }
    );
    obs.observe(this.stageEl);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.isVisible) {
        this.lastTime = performance.now();
        this.startLoop();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });
  }

  startLoop() {
    if (this.rafId || document.visibilityState !== "visible") return;
    const loop = (now) => {
      this.rafId = requestAnimationFrame(loop);
      this.tick(now);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  renderOnce() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  tick(now) {
    if (!this.renderer || !this.scene || !this.camera) return;
    const dt = Math.min(0.05, Math.max(0.008, (now - this.lastTime) / 1000));
    // Once the camera and lighting have settled, only sample for texture loads.
    if (this.resting && now - this.lastTime < 100 && this.hoveredId === this.lastHover &&
        this.previousTargetX === this.orbitTarget.x && this.previousTargetY === this.orbitTarget.y &&
        this.previousPointerX === this.hoverPointer.x && this.previousPointerY === this.hoverPointer.y) return;
    this.lastTime = now;
    this.previousTargetX = this.orbitTarget.x;
    this.previousTargetY = this.orbitTarget.y;
    this.previousPointerX = this.hoverPointer.x;
    this.previousPointerY = this.hoverPointer.y;
    this.lastHover = this.hoveredId;

    // Smooth 3D showroom orbit + pointer parallax
    const targetRotY = this.orbitTarget.y + this.hoverPointer.x * 0.075;
    const targetRotX = this.orbitTarget.x - this.hoverPointer.y * 0.04;
    this.orbitCurrent.y = THREE.MathUtils.damp(this.orbitCurrent.y, targetRotY, 5.5, dt);
    this.orbitCurrent.x = THREE.MathUtils.damp(this.orbitCurrent.x, targetRotX, 5.5, dt);

    this.showroomRoot.rotation.y = this.orbitCurrent.y;
    this.showroomRoot.rotation.x = this.orbitCurrent.x;

    const targetZ = this.activeRoom === "awards" ? (this.baseCamZ || 9.4) + 0.55 : (this.baseCamZ || 9.4) - 0.15;
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetZ, 5.5, dt);
    this.camera.lookAt(0, 0.08, 0);

    this.resting = Math.abs(this.orbitCurrent.x - targetRotX) < .0004 &&
      Math.abs(this.orbitCurrent.y - targetRotY) < .0004 && Math.abs(this.camera.position.z - targetZ) < .001;
    // Smooth hover lift & purple LED boost per 3D frame
    this.frameControllers.forEach((ctrl, id) => {
      const isHov = id === this.hoveredId;
      ctrl.currentLift = THREE.MathUtils.damp(ctrl.currentLift, isHov ? 1 : 0, 8.5, dt);
      if (Math.abs(ctrl.currentLift - Number(isHov)) > .001) this.resting = false;
      ctrl.group.position.z = ctrl.baseZ + ctrl.currentLift * 0.34;
      ctrl.group.position.y = ctrl.baseY + ctrl.currentLift * 0.09;
      ctrl.haloMat.opacity = ctrl.baseHaloOpacity + ctrl.currentLift * 0.32;
      ctrl.trimMat.emissiveIntensity = 0.28 + ctrl.currentLift * 0.9;
    });

    this.renderer.render(this.scene, this.camera);
  }

  openLightbox(itemId) {
    const item = STAGE09_ITEMS[itemId];
    if (!item || !this.lightboxEl) return;

    if (this.lightboxImg) {
      this.lightboxImg.src = item.image;
      this.lightboxImg.alt = item.title;
    }
    const isEnModal = document.documentElement.lang === "en";
    if (this.lightboxCat) {
      this.lightboxCat.textContent =
        isEnModal && item.categoryEn ? item.categoryEn : item.category;
    }
    if (this.lightboxTitle) {
      this.lightboxTitle.textContent =
        isEnModal && item.titleEn ? item.titleEn : item.title;
    }
    if (this.lightboxDesc) {
      this.lightboxDesc.textContent =
        isEnModal && item.descriptionEn ? item.descriptionEn : item.description;
    }

    // Renderizar Case Board de Agencia (Insight / Idea BTL / Resultado / Rol) en ES o EN
    const caseBoardEl = this.lightboxEl.querySelector("#stage09-lb-caseboard");
    if (caseBoardEl) {
      if (item.caseBoard) {
        const isEn = document.documentElement.lang === "en";
        const cb = isEn
          ? {
              l1: "01 · THE INSIGHT",
              l2: "02 · THE BTL IDEA",
              l3: "03 · THE OUTCOME",
              l4: "AGENCY & EXACT ROLE",
              insight:
                "In consumer tech retail (Ktronix & Alkosto), conventional promotions blur together; shoppers remember interactive BTL experiences that make them part of the story.",
              idea:
                "With Vibra Creativa agency we crafted the 2024 Gran Prix Silver campaign for Ktronix and the 2025 360° BTL activation for Alkosto & Ktronix, combining physical experience, 3D art direction, and audiovisual storytelling.",
              result:
                "Gran Prix Silver at Premios Élite 2024 (Ktronix · $1,200,000 COP) + Special World BTL Mention at Premios Élite 2025 (Alkosto & Ktronix) before international juries.",
              role:
                "Agency: Vibra Creativa · Camilo Álvarez's Role: Creative Strategy, Art Direction, 3D Visuals & Post-Production.",
            }
          : {
              l1: "01 · EL INSIGHT",
              l2: "02 · LA IDEA BTL",
              l3: "03 · EL RESULTADO",
              l4: "AGENCIA Y ROL EXACTO",
              insight: item.caseBoard.insight,
              idea: item.caseBoard.idea,
              result: item.caseBoard.result,
              role: item.caseBoard.role,
            };
        caseBoardEl.innerHTML = `
          <div class="brand-logos-row brand-logos-row--compact" style="margin-bottom: 10px;">
            <img src="/assets/brands/logo-ktronix.svg" alt="Ktronix" class="brand-logo-img brand-logo-img--sm" draggable="false" />
            <img src="/assets/brands/logo-alkosto.svg" alt="Alkosto" class="brand-logo-img brand-logo-img--sm" draggable="false" />
            <span class="brand-agency-badge">${isEn ? "⚡ VIBRA CREATIVA AGENCY" : "⚡ AGENCIA VIBRA CREATIVA"}</span>
          </div>
          <div class="caseboard-grid">
            <div class="caseboard-cell"><strong>${cb.l1}</strong><span>${cb.insight}</span></div>
            <div class="caseboard-cell"><strong>${cb.l2}</strong><span>${cb.idea}</span></div>
            <div class="caseboard-cell"><strong>${cb.l3}</strong><span>${cb.result}</span></div>
            <div class="caseboard-cell caseboard-cell--role"><strong>${cb.l4}</strong><span>${cb.role}</span></div>
          </div>
        `;
        caseBoardEl.hidden = false;
      } else {
        caseBoardEl.innerHTML = "";
        caseBoardEl.hidden = true;
      }
    }

    if (this.lightboxTags) {
      this.lightboxTags.innerHTML = "";
      item.tags.forEach((t) => {
        const span = document.createElement("span");
        span.className = "stage09-lb-tag";
        span.textContent = `✦ ${t}`;
        this.lightboxTags.append(span);
      });
    }
    if (this.lightboxVerify) {
      if (item.verifyUrl) {
        this.lightboxVerify.href = item.verifyUrl;
        if (this.lightboxVerifyLabel) {
          this.lightboxVerifyLabel.textContent = item.verifyLabel || "VERIFICAR CREDENCIAL";
        }
        this.lightboxVerify.hidden = false;
      } else {
        this.lightboxVerify.hidden = true;
      }
    }

    this.lightboxEl.hidden = false;
  }

  closeLightbox() {
    if (this.lightboxEl) this.lightboxEl.hidden = true;
  }
}
