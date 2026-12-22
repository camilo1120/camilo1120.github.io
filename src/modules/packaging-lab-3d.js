import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const foldAmount = (p, start, end) => smooth((p - start) / Math.max(0.0001, end - start));

/**
 * Catálogo oficial de todos los troqueles 3D del Stage 08 (Packaging Lab).
 * Cada pieza usa las artes reales diseñadas por Camilo Álvarez y una geometría
 * de plegado estructural fiel a su troquel físico.
 */
export const PACKAGING_TROQUELES = [
  {
    id: "cereal",
    code: "CONCEPT 001",
    tabLabel: "01 · Cereal",
    shortName: "Cereal Toon Galaxy",
    eyebrow: "STAGE 06 · CARTOON LAB & PACKAGING 3D",
    titleLines: [
      { text: "UN EMPAQUE", accent: false },
      { text: "QUE ", inlineAccent: "ABRE UN" },
      { text: "MUNDO.", accent: true },
    ],
    description:
      "El troquel original diseñado en <strong>Adobe Illustrator (100%)</strong> se convierte en una caja 3D interactiva que puedes girar, desplegar y volver a armar en tiempo real. <strong>Cereal Toon Galaxy</strong> cruza gráfica arcade, cultura gamer, modelado estructural en <strong>Blender 3D (95%)</strong> y una exploración con código QR.",
    specs: [
      "✦ Troquel Estructural Illustrator 100%",
      "✦ Caja Plegable 3D en Tiempo Real",
      "✦ Experiencia Gamer & QR Interactivo",
    ],
    foldActionLabel: "VER LA PLANTILLA",
    unfoldActionLabel: "ARMAR CAJA 3D",
    caption:
      "Arrastra la caja para girarla 360° en 3D. Pulsa <strong>VER LA PLANTILLA / ARMAR CAJA 3D</strong> para desplegar el troquel plano y volver a armarlo.",
    modalTitle: "📐 PLANTILLA DE TROQUEL ORIGINAL — CEREAL TOON GALAXY",
    modalImages: [
      {
        label: "TROQUEL ESTRUCTURAL PLANO (CMYK / ILUSTRACIÓN)",
        src: "/assets/cereal-toon-galaxy.png",
        alt: "Plantilla plana de troquel original de Cereal Toon Galaxy diseñada por Camilo Álvarez",
      },
    ],
    pdfUrl: "/assets/source-mi-cereal.pdf",
    pdfLabel: "ABRIR PDF DEL EMPAQUE ↗",
    noirReaction: "🕵️‍♂️ Noir: «Cereal Toon Galaxy: mira cómo se pliega la caja desde su troquel plano.»",
    camiloReaction: "😎 Camilo: «¡Mi empaque gamer favorito! Puedes girarlo 360° y desplegar cada solapa.»",
  },
  {
    id: "hotdog",
    code: "CONCEPT 002",
    tabLabel: "02 · Hotdog Perro",
    shortName: "Hotdog Cinemark",
    eyebrow: "STAGE 06 · EMPAQUE TROQUELADO 3D (20 × 6 × 8 CM)",
    titleLines: [
      { text: "EMPAQUE", accent: false },
      { text: "PERRO ", inlineAccent: "HOTDOG" },
      { text: "CINEMARK.", accent: true },
    ],
    description:
      "Troquel estructural con silueta recortada de <strong>perro salchicha para hotdog Cinemark</strong> (20 × 6 × 8 cm) acompañado de su <strong>porta-salsas y bebidas troquelado</strong> con doble perforación circular de 4,3 cm. Diseñado desde cero con medidas exactas de corte, grafado y encaje sin pegamento.",
    specs: [
      "✦ Silueta Troquelada Perro Salchicha (20×6×8 cm)",
      "✦ Porta-Bebidas / Salsas Doble Perforación 4,3 cm",
      "✦ Encaje Estructural CMYK Listo para Imprenta",
    ],
    foldActionLabel: "VER EL TROQUEL PLANO",
    unfoldActionLabel: "ARMAR EMPAQUE 3D",
    caption:
      "Gira el empaque del perro salchicha para ver ambas caras troqueladas y el porta-salsas perforado. Despliega el troquel para ver el plano de corte completo.",
    modalTitle: "📐 TROQUEL CON COTAS Y ARTE CMYK — EMPAQUE HOTDOG CINEMARK",
    modalImages: [
      {
        label: "PLANO TÉCNICO CON MEDIDAS REALES (20 × 6 × 8 CM + PORTA-SALSAS)",
        src: "/assets/packaging/hotdog-cinemark-guias.png",
        alt: "Plano de troquel con medidas exactas del empaque de hotdog Cinemark con forma de perro salchicha",
      },
      {
        label: "ARTE FINAL CMYK DE CORTE Y GRAFADO",
        src: "/assets/packaging/hotdog-cinemark-dieline.png",
        alt: "Arte final CMYK del empaque de hotdog Cinemark perro salchicha",
      },
    ],
    pdfUrl: "/assets/packaging/source-hotdog-cinemark.pdf",
    pdfLabel: "ABRIR PDF DEL TROQUEL ↗",
    noirReaction: "🕵️‍♂️ Noir: «¡Qué silueta! El perro salchicha de Cinemark cobra volumen en 3D con sus 2 caras.»",
    camiloReaction: "😎 Camilo: «¡Y mira el porta-salsas con las perforaciones reales! Todo medido al milímetro.»",
  },
  {
    id: "folleto-presencia",
    code: "CONCEPT 003",
    tabLabel: "03 · Folleto Gira",
    shortName: "Folleto Averly Morillo",
    eyebrow: "STAGE 06 · DISEÑO EDITORIAL & TRÍPTICO 3D DOBLE CARA",
    titleLines: [
      { text: "FOLLETO", accent: false },
      { text: "EN BUSCA DE ", inlineAccent: "SU" },
      { text: "PRESENCIA.", accent: true },
    ],
    description:
      "Tríptico editorial a <strong>doble cara con plegado envolvente (C-Fold)</strong> creado para la gira <strong>En Busca de Su Presencia — Averly Morillo</strong>. Combina grabado en cobre sobre carbón mate, código Spotify escaneable, portada cinematográfica y tríptico interior panorámico con Cali, Bogotá y Bucaramanga.",
    specs: [
      "✦ Plegado Tríptico C-Fold Doble Cara 3D",
      "✦ Ilustración Grabado Cobre + Código Spotify",
      "✦ Panorámica Interior 3 Ciudades (Cali · Bogotá · B/manga)",
    ],
    foldActionLabel: "ABRIR FOLLETO PLANO",
    unfoldActionLabel: "PLEGAR TRÍPTICO 3D",
    caption:
      "Arrastra para girar el folleto por portada, contraportada e interior. Usa el botón para abrir las 3 caras panorámicas o volver a plegarlo en 3D.",
    modalTitle: "📐 PLIEGOS ORIGINALES EXTERIOR E INTERIOR — FOLLETO AVERLY MORILLO",
    modalImages: [
      {
        label: "CARA EXTERIOR (SOLAPA SPOTIFY · CONTRAPORTADA CORONA · PORTADA)",
        src: "/assets/packaging/folleto-presencia-ext.png",
        alt: "Cara exterior del folleto tríptico En Busca de Su Presencia",
      },
      {
        label: "CARA INTERIOR PANORÁMICA (CALI · BOGOTÁ · BUCARAMANGA)",
        src: "/assets/packaging/folleto-presencia-int.png",
        alt: "Cara interior del folleto tríptico En Busca de Su Presencia",
      },
    ],
    pdfUrl: "/assets/packaging/source-folleto-presencia.pdf",
    pdfLabel: "ABRIR PDF DEL FOLLETO ↗",
    noirReaction: "🕵️‍♂️ Noir: «Tríptico a doble cara: abre las solapas para revelar los 3 estadios bajo la luna.»",
    camiloReaction: "😎 Camilo: «Trabajé la continuidad de las nubes y la luna a través de los tres cuerpos del pliego.»",
  },
  {
    id: "folleto-tachuela",
    code: "CONCEPT 004",
    tabLabel: "04 · Folleto Refugio",
    shortName: "Folleto La Tachuela",
    eyebrow: "STAGE 06 · PIEZA EDITORIAL & TRÍPTICO 3D DOBLE CARA",
    titleLines: [
      { text: "REFUGIO", accent: false },
      { text: "SALUDANDO ", inlineAccent: "LA" },
      { text: "PROMESA.", accent: true },
    ],
    description:
      "Folleto tríptico conmemorativo diseñado para <strong>Refugio La Tachuela (IPUC)</strong>, uniendo ilustración arquitectónica en plano azul, portada nocturna narrativa y una línea de tiempo interior <strong>Antes · Ahora · Futuro</strong> integrada con render arquitectónico 3D del nuevo templo.",
    specs: [
      "✦ Tríptico Doble Cara C-Fold Interactivo",
      "✦ Narrativa Visual Antes · Ahora · Futuro",
      "✦ Integración con Render Arquitectónico 3D",
    ],
    foldActionLabel: "ABRIR FOLLETO PLANO",
    unfoldActionLabel: "PLEGAR TRÍPTICO 3D",
    caption:
      "Abre el tríptico para recorrer la historia Antes, Ahora y Futuro, o pliégalo en 3D para girar la portada Saludando la Promesa y Deuteronomio 32:48-49.",
    modalTitle: "📐 PLIEGOS ORIGINALES EXTERIOR E INTERIOR — REFUGIO LA TACHUELA",
    modalImages: [
      {
        label: "CARA EXTERIOR (DEUTERONOMIO · REFUGIO LA TACHUELA · PORTADA)",
        src: "/assets/packaging/folleto-tachuela-ext.png",
        alt: "Cara exterior del folleto tríptico Refugio La Tachuela",
      },
      {
        label: "CARA INTERIOR (ANTES · AHORA · FUTURO)",
        src: "/assets/packaging/folleto-tachuela-int.png",
        alt: "Cara interior del folleto tríptico Refugio La Tachuela",
      },
    ],
    pdfUrl: null,
    pdfLabel: "",
    noirReaction: "🕵️‍♂️ Noir: «Otro tríptico doble cara con blueprint arquitectónico y render 3D del templo.»",
    camiloReaction: "😎 Camilo: «¡El edificio del panel FUTURO también lo modelé y rendericé en 3D!»",
  },
  {
    id: "kumis",
    code: "CONCEPT 005",
    tabLabel: "05 · Vaso Kumis",
    shortName: "Kumis Alpina 80 Años",
    eyebrow: "STAGE 06 · TROQUEL CÓNICO ENVOLVENTE 3D",
    titleLines: [
      { text: "KUMIS ALPINA", accent: false },
      { text: "EDICIÓN ", inlineAccent: "80 AÑOS" },
      { text: "COLOMBIA.", accent: true },
    ],
    description:
      "Etiqueta troquelada en <strong>arco cónico desarrollable</strong> para el vaso de <strong>Kumis Alpina 200g (Edición Especial 80 Años)</strong>. Ilustración cultural colombiana de 360°, tabla nutricional, sellos normativos y geometría cónica exacta que se enrolla en tiempo real desde la plantilla curva hasta el vaso 3D.",
    specs: [
      "✦ Troquel Curvo Cónico Exacto (47,3° → 360°)",
      "✦ Ilustración Cultural Colombiana 360°",
      "✦ Etiquetado Nutricional & Normativa MINSALUD",
    ],
    foldActionLabel: "DESENROLLAR TROQUEL",
    unfoldActionLabel: "ENVOLVER VASO 3D",
    caption:
      "Mira cómo el troquel plano en abanico se curva matemáticamente sin deformarse para envolver el vaso cónico de 200g en 3D.",
    modalTitle: "📐 TROQUEL CÓNICO PLANO ORIGINAL — KUMIS ALPINA 80 AÑOS",
    modalImages: [
      {
        label: "PLANTILLA EN ABANICO CÓNICO 200G (LISTA PARA IMPRESIÓN)",
        src: "/assets/packaging/kumis-alpina-dieline.png",
        alt: "Troquel plano en arco cónico del vaso Kumis Alpina 80 Años",
      },
    ],
    pdfUrl: "/assets/packaging/source-kumis-alpina.pdf",
    pdfLabel: "ABRIR PDF DEL TROQUEL ↗",
    noirReaction: "🕵️‍♂️ Noir: «¡Física pura! Un troquel en abanico que se envuelve sin estirar un solo píxel.»",
    camiloReaction: "😎 Camilo: «Así funcionan las etiquetas cónicas reales en imprenta: pura geometría.»",
  },
  {
    id: "lechonas",
    code: "CONCEPT 006",
    tabLabel: "06 · Caja Chevo",
    shortName: "Lechonas Chevo",
    eyebrow: "STAGE 06 · PACKAGING GASTRONÓMICO & TAPA ABATIBLE",
    titleLines: [
      { text: "CAJA CLAMSHELL", accent: false },
      { text: "LECHONAS ", inlineAccent: "CHEVO" },
      { text: "3D.", accent: true },
    ],
    description:
      "Empaque estructural de <strong>una sola pieza con tapa abatible y pestañas biseladas</strong> creado para la identidad de marca <strong>Lechonas Chevo</strong>. Alto contraste rojo fuego y negro mate, iconografía de cocción lenta, laterales con llama troquelada y cierre frontal encajable.",
    specs: [
      "✦ Caja Monopieza con Tapa Abatible 3D",
      "✦ Solapas Biseladas & Laterales con Llama",
      "✦ Identidad Visual Completa Lechonas Chevo",
    ],
    foldActionLabel: "VER LA PLANTILLA",
    unfoldActionLabel: "ARMAR CAJA 3D",
    caption:
      "Despliega el troquel monopieza para ver las líneas de corte y grafado, o ármalo en 3D para inspeccionar la caja con tapa abatible.",
    modalTitle: "📐 TROQUEL MONOPIEZA Y TARJETA INTERIOR — LECHONAS CHEVO",
    modalImages: [
      {
        label: "TROQUEL DE CAJA CON TAPA ABATIBLE (CORTE Y GRAFADO)",
        src: "/assets/packaging/lechonas-chevo-dieline.png",
        alt: "Troquel estructural de la caja Lechonas Chevo con tapa abatible",
      },
      {
        label: "PIEZA EDITORIAL INTERIOR — MÁS QUE UN PLATO, UNA TRADICIÓN",
        src: "/assets/packaging/lechonas-chevo-insert.png",
        alt: "Tarjeta interior de marca Lechonas Chevo",
      },
    ],
    pdfUrl: null,
    pdfLabel: "",
    noirReaction: "🕵️‍♂️ Noir: «Caja monopieza con tapa abatible y llamas laterales. ¡Puro branding!»",
    camiloReaction: "😎 Camilo: «Forma parte de todo el manual de identidad que desarrollamos para Lechonas Chevo.»",
  },
  {
    id: "camisa-oversized",
    code: "CONCEPT 007",
    tabLabel: "07 · Camisa 3D",
    shortName: "Camisa Oversized B&N",
    eyebrow: "STAGE 06 · DISEÑO TEXTIL & MODELO 3D OVERSIZED (BLENDER)",
    titleLines: [
      { text: "CAMISA", accent: false },
      { text: "OVERSIZED ", inlineAccent: "2 CARAS" },
      { text: "ESTAMPA B&N.", accent: true },
    ],
    description:
      "Diseño textil editorial sobre <strong>camiseta oversized heavyweight en algodón crema</strong> modelada en <strong>Blender 3D</strong>. Combina fotografía en blanco y negro de alto contraste y caligrafía carmesí en <strong>doble estampado</strong>: retrato minimalista frontal (<em>«i love you»</em>) y collage fotográfico completo en espalda (<em>«Dad»</em> + dedicatoria).",
    specs: [
      "✦ Modelo 3D Heavyweight Oversized (Blender 5.2)",
      "✦ Doble Estampado DTF · Fotos B&N + Caligrafía Roja",
      "✦ Frente Minimalista + Espalda Collage Completo",
    ],
    foldActionLabel: "VER ESTAMPADOS PLANOS",
    unfoldActionLabel: "VER CAMISA OVERSIZED 3D",
    caption:
      "Arrastra la camisa 3D 360° o pulsa <strong>GIRAR 180° (FRENTE / ESPALDA)</strong> para ver ambos estampados en blanco y negro, o despliega los artes planos DTF.",
    modalTitle: "👕 ARTES DE ESTAMPADO FRONTAL, TRASERO Y MOCKUP — CAMISA OVERSIZED",
    modalImages: [
      {
        label: "MOCKUP EDITORIAL — CAMISA OVERSIZED DOBLE ESTAMPADO",
        src: "/assets/packaging/shirt-editorial-mockup.jpg",
        alt: "Mockup editorial de camisa oversized crema con estampado frontal y trasero en blanco y negro",
      },
      {
        label: "ARTE DE ESTAMPADO FRONTAL (PECHO · FOTO B&N + CALIGRAFÍA ROJA)",
        src: "/assets/packaging/shirt-print-front.png",
        alt: "Arte de estampado frontal en blanco y negro i love you diseñado por Camilo Álvarez",
      },
      {
        label: "ARTE DE ESTAMPADO TRASERO (ESPALDA · COLLAGE 3 FOTOS B&N + CORAZÓN)",
        src: "/assets/packaging/shirt-print-back.png",
        alt: "Arte de estampado trasero collage Dad con fotos en blanco y negro diseñado por Camilo Álvarez",
      },
    ],
    pdfUrl: "/assets/packaging/source-shirt-back.pdf",
    pdfLabel: "ABRIR PDF DEL ESTAMPADO ↗",
    hasBackFlip: true,
    noirReaction: "🕵️‍♂️ Noir: «Camisa oversized modelada en Blender 3D. ¡Gírala 180° para ver el collage de la espalda!»",
    camiloReaction: "😎 Camilo: «Trabajé ambos estampados con fotos en blanco y negro y tipografía carmesí lista para DTF.»",
  },
];

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function cropCanvasTexture(image, crop, width, height, { alpha = false, flipX = false, flipY = false } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha });
  if (!ctx) return null;
  const [x, y, w, h] = crop;
  ctx.save();
  if (flipX || flipY) {
    ctx.translate(flipX ? width : 0, flipY ? height : 0);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  }
  ctx.drawImage(
    image,
    Math.round(x * image.naturalWidth),
    Math.round(y * image.naturalHeight),
    Math.round(w * image.naturalWidth),
    Math.round(h * image.naturalHeight),
    0,
    0,
    width,
    height
  );
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

// ============================================================================
// BUILDER 1: CEREAL TOON GALAXY (FOLDING CARTON)
// ============================================================================
function buildCerealModel(resources) {
  const width = 2.35;
  const depth = 0.94;
  const height = 3.7;
  const totalFlatWidth = width * 2 + depth * 2;

  const root = new THREE.Group();
  const foldRoot = new THREE.Group();
  root.add(foldRoot);

  const mkMat = (color) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    resources.materials.push(m);
    return m;
  };
  const makePanel = (parent, pw, ph, color) => {
    const geo = new THREE.PlaneGeometry(pw, ph);
    resources.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mkMat(color));
    mesh.position.set(pw / 2, 0, 0);
    parent.add(mesh);
    return mesh;
  };

  const front = new THREE.Group();
  foldRoot.add(front);
  makePanel(front, width, height, 0x174746);

  const rightSide = new THREE.Group();
  rightSide.position.x = width;
  front.add(rightSide);
  makePanel(rightSide, depth, height, 0x172916);

  const back = new THREE.Group();
  back.position.x = depth;
  rightSide.add(back);
  makePanel(back, width, height, 0x152b1b);

  const leftSide = new THREE.Group();
  leftSide.position.x = width;
  back.add(leftSide);
  makePanel(leftSide, depth, height, 0x302348);

  const halfDepth = depth / 2;
  const addFlap = (parent, isTop, color) => {
    const hinge = new THREE.Group();
    hinge.position.set(0, isTop ? height / 2 : -height / 2, 0);
    parent.add(hinge);
    const geo = new THREE.PlaneGeometry(width, halfDepth);
    resources.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mkMat(color));
    mesh.position.set(width / 2, isTop ? halfDepth / 2 : -halfDepth / 2, 0);
    hinge.add(mesh);
    return hinge;
  };

  const frontTop = addFlap(front, true, 0x252026);
  const rearTop = addFlap(back, true, 0x252026);
  const frontBottom = addFlap(front, false, 0x18151d);
  const rearBottom = addFlap(back, false, 0x18151d);

  const dieline = {
    front: [0.119, 0.131, 0.302, 0.752],
    back: [0.528, 0.131, 0.285, 0.752],
    leftSide: [0.022, 0.131, 0.097, 0.752],
    rightSide: [0.421, 0.131, 0.107, 0.752],
    topFlap: [0.119, 0.031, 0.302, 0.1],
    backTopFlap: [0.528, 0.031, 0.285, 0.1],
    bottomFlap: [0.119, 0.884, 0.302, 0.099],
    backBottomFlap: [0.528, 0.884, 0.285, 0.099],
  };

  const loadTextures = async (wake) => {
    const img = await loadImage("/assets/cereal-toon-galaxy.png");
    if (resources.disposed) return;
    const mapping = [
      [front.children[0].material, dieline.front, 768, 1024],
      [rightSide.children[0].material, dieline.rightSide, 384, 1024],
      [back.children[0].material, dieline.back, 768, 1024],
      [leftSide.children[0].material, dieline.leftSide, 384, 1024],
      [frontTop.children[0].material, dieline.topFlap, 768, 192],
      [rearTop.children[0].material, dieline.backTopFlap, 768, 192],
      [frontBottom.children[0].material, dieline.bottomFlap, 768, 192],
      [rearBottom.children[0].material, dieline.backBottomFlap, 768, 192],
    ];
    for (const [mat, crop, tw, th] of mapping) {
      const tex = cropCanvasTexture(img, crop, tw, th, { alpha: false });
      if (!tex) continue;
      resources.textures.push(tex);
      mat.map = tex;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
    }
    wake();
  };

  return {
    root,
    defaultRot: { x: -0.075, y: -0.22 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(2.7, 2.15, p),
        z: THREE.MathUtils.lerp(12.2, 6.8, p),
      };
    },
    applyProgress(p) {
      const rightFold = foldAmount(p, 0, 0.45);
      const backFold = foldAmount(p, 0.12, 0.72);
      const leftFold = foldAmount(p, 0.42, 1);
      rightSide.rotation.y = (rightFold * Math.PI) / 2;
      back.rotation.y = (backFold * Math.PI) / 2;
      leftSide.rotation.y = (leftFold * Math.PI) / 2;
      const closeFlaps = (foldAmount(p, 0.65, 1) * Math.PI) / 2;
      frontTop.rotation.x = -closeFlaps;
      rearTop.rotation.x = -closeFlaps;
      frontBottom.rotation.x = closeFlaps;
      rearBottom.rotation.x = closeFlaps;

      foldRoot.position.x = THREE.MathUtils.lerp(-totalFlatWidth / 2, -width / 2, p);
      foldRoot.position.z = (depth / 2) * p;
    },
    loadTextures,
  };
}

// ============================================================================
// BUILDER 2: HOTDOG CINEMARK — PERRO SALCHICHA + PORTA-SALSAS 2 PERFORACIONES
// Real alpha-cutout silhouette walls (20 × 6 × 8 cm) + companion 2-hole tray!
// ============================================================================
function buildHotdogCinemarkModel(resources) {
  // Normalized coordinates on 2400x1601 cutout texture:
  // Pixel scale ≈ 45.83 px/cm -> let 1 unit = 5 cm (so 20 cm = 4.0 units!)
  const W = 2400;
  const H = 1601;
  const PX_PER_UNIT = 230; // ~5 cm per unit -> 20cm boat = 4.13 units long!

  const baseX0 = 551, baseX1 = 1500;
  const dogX1 = 1564; // dog nose protrudes cleanly past the base front!
  const yTopCrease = 713, yBotCrease = 988;
  const dogYMin = 324, dogYMax = 1376;

  const backX0 = 302;
  const lockX0 = 40;
  const dustX0 = 398;
  const topDustY0 = 496;
  const botDustY1 = 1216;

  // Dimensions in Three.js units
  const baseLen = (baseX1 - baseX0) / PX_PER_UNIT;      // ~4.13
  const baseW = (yBotCrease - yTopCrease) / PX_PER_UNIT; // ~1.20
  const dogLen = (dogX1 - baseX0) / PX_PER_UNIT;        // ~4.40 (nose overhang)
  const dogH = (yTopCrease - dogYMin) / PX_PER_UNIT;    // ~1.69
  const backLen = (baseX0 - backX0) / PX_PER_UNIT;      // ~1.08
  const lockLen = (backX0 - lockX0) / PX_PER_UNIT;      // ~1.14
  const dustLen = (baseX0 - dustX0) / PX_PER_UNIT;      // ~0.66
  const dustH = (yTopCrease - topDustY0) / PX_PER_UNIT; // ~0.94

  // Companion 2-hole cup/sauce holder
  const cupX0 = 1942, cupX1 = 2224, cupTabX0 = 1914;
  const cupYTop = 584, cupYBot = 1220, cupY0 = 396, cupY1 = 1408;
  const cupDepth = (cupX1 - cupX0) / PX_PER_UNIT;        // ~1.23
  const cupMidLen = (cupYBot - cupYTop) / PX_PER_UNIT;   // ~2.77
  const cupWingH = (cupYTop - cupY0) / PX_PER_UNIT;      // ~0.82
  const cupTabW = (cupX0 - cupTabX0) / PX_PER_UNIT;      // ~0.12

  const root = new THREE.Group();
  const standGroup = new THREE.Group(); // tilts from flat XY sheet (p=0) to standing upright boat (p=1)!
  root.add(standGroup);

  // Double-sided cardboard panel helper: front = artwork (cutout alpha), back = dark matte inner cardboard masked by same alpha!
  const makeCardPanel = (parent, pw, ph, offsetX, offsetY, { alphaTest = 0.35, innerColor = 0x1b1719 } = {}) => {
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.02,
      transparent: true,
      alphaTest,
      side: THREE.FrontSide,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: innerColor,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      alphaTest,
      side: THREE.BackSide,
    });
    resources.materials.push(frontMat, backMat);
    const geo = new THREE.PlaneGeometry(pw, ph);
    resources.geometries.push(geo);

    const group = new THREE.Group();
    group.position.set(offsetX, offsetY, 0);

    const frontMesh = new THREE.Mesh(geo, frontMat);
    frontMesh.position.z = 0.004;
    const backMesh = new THREE.Mesh(geo, backMat);
    backMesh.position.z = -0.004;

    group.add(frontMesh, backMesh);
    parent.add(group);
    return { frontMat, backMat, group };
  };

  // --- MAIN HOTDOG DACHSHUND BOAT ---
  const boatGroup = new THREE.Group();
  standGroup.add(boatGroup);

  // Base floor (paw prints!) — centered around x=0 in boatGroup
  const basePanel = makeCardPanel(boatGroup, baseLen, baseW, 0, 0, { innerColor: 0x1d191b });

  // Top Dachshund Wall (hinged along y = +baseW/2)
  const topDogHinge = new THREE.Group();
  topDogHinge.position.set(-baseLen / 2, baseW / 2, 0);
  boatGroup.add(topDogHinge);
  const topDogPanel = makeCardPanel(topDogHinge, dogLen, dogH, dogLen / 2, dogH / 2, { innerColor: 0x261f22 });

  // Bottom Dachshund Wall (hinged along y = -baseW/2)
  const botDogHinge = new THREE.Group();
  botDogHinge.position.set(-baseLen / 2, -baseW / 2, 0);
  boatGroup.add(botDogHinge);
  const botDogPanel = makeCardPanel(botDogHinge, dogLen, dogH, dogLen / 2, -dogH / 2, { innerColor: 0x261f22 });

  // Rear End Wall (hinged at x = -baseLen/2, extends toward -X)
  const backWallHinge = new THREE.Group();
  backWallHinge.position.set(-baseLen / 2, 0, 0);
  boatGroup.add(backWallHinge);
  const backWallPanel = makeCardPanel(backWallHinge, backLen, baseW, -backLen / 2, 0, { innerColor: 0x211c1e });

  // Two Side Dust Flaps (attached to rear end wall's top & bottom edges!)
  const topDustHinge = new THREE.Group();
  topDustHinge.position.set(-dustLen / 2, baseW / 2, 0);
  backWallHinge.add(topDustHinge);
  const topDustPanel = makeCardPanel(topDustHinge, dustLen, dustH, 0, dustH / 2, { innerColor: 0xe6dfd7 });

  const botDustHinge = new THREE.Group();
  botDustHinge.position.set(-dustLen / 2, -baseW / 2, 0);
  backWallHinge.add(botDustHinge);
  const botDustPanel = makeCardPanel(botDustHinge, dustLen, dustH, 0, -dustH / 2, { innerColor: 0xe6dfd7 });

  // White Rear Lock Tab (attached at x = -backLen of backWallHinge)
  const lockTabHinge = new THREE.Group();
  lockTabHinge.position.set(-backLen, 0, 0);
  backWallHinge.add(lockTabHinge);
  const lockTabPanel = makeCardPanel(lockTabHinge, lockLen, baseW, -lockLen / 2, 0, { innerColor: 0xe6dfd7 });

  // --- COMPANION 2-HOLE CUP / SAUCE HOLDER TRAY ---
  const cupGroup = new THREE.Group();
  standGroup.add(cupGroup);

  const cupDeckPanel = makeCardPanel(cupGroup, cupDepth, cupMidLen, 0, 0, { innerColor: 0x181517 });

  const cupTopWingHinge = new THREE.Group();
  cupTopWingHinge.position.set(0, cupMidLen / 2, 0);
  cupGroup.add(cupTopWingHinge);
  const cupTopWingPanel = makeCardPanel(cupTopWingHinge, cupDepth, cupWingH, 0, cupWingH / 2, { innerColor: 0x1b1719 });

  const cupBotWingHinge = new THREE.Group();
  cupBotWingHinge.position.set(0, -cupMidLen / 2, 0);
  cupGroup.add(cupBotWingHinge);
  const cupBotWingPanel = makeCardPanel(cupBotWingHinge, cupDepth, cupWingH, 0, -cupWingH / 2, { innerColor: 0x1b1719 });

  const cupLeftTabHinge = new THREE.Group();
  cupLeftTabHinge.position.set(-cupDepth / 2, 0, 0);
  cupGroup.add(cupLeftTabHinge);
  const cupLeftTabPanel = makeCardPanel(cupLeftTabHinge, cupTabW, cupMidLen, -cupTabW / 2, 0, { innerColor: 0xeee8e2 });

  const loadTextures = async (wake) => {
    const img = await loadImage("/assets/packaging/hotdog-cinemark-cutout.png");
    if (resources.disposed) return;

    const assign = (panel, [x0, y0, x1, y1], tw, th) => {
      const crop = [x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H];
      const tex = cropCanvasTexture(img, crop, tw, th, { alpha: true });
      if (!tex) return;
      resources.textures.push(tex);
      panel.frontMat.map = tex;
      panel.frontMat.needsUpdate = true;
      // Use alphaMap (same RGBA texture) on inner cardboard so the dog silhouette & cup holes cut cleanly from BOTH sides!
      panel.backMat.map = tex;
      panel.backMat.needsUpdate = true;
    };

    assign(basePanel, [baseX0, yTopCrease, baseX1, yBotCrease], 1024, 384);
    assign(topDogPanel, [baseX0, dogYMin, dogX1, yTopCrease], 1024, 512);
    assign(botDogPanel, [baseX0, yBotCrease, dogX1, dogYMax], 1024, 512);
    assign(backWallPanel, [backX0, yTopCrease, baseX0, yBotCrease], 384, 384);
    assign(topDustPanel, [dustX0, topDustY0, baseX0, yTopCrease], 256, 384);
    assign(botDustPanel, [dustX0, yBotCrease, baseX0, botDustY1], 256, 384);
    assign(lockTabPanel, [lockX0, yTopCrease, backX0, yBotCrease], 384, 384);

    assign(cupDeckPanel, [cupX0, cupYTop, cupX1, cupYBot], 512, 1024);
    assign(cupTopWingPanel, [cupX0, cupY0, cupX1, cupYTop], 512, 384);
    assign(cupBotWingPanel, [cupX0, cupYBot, cupX1, cupY1], 512, 384);
    assign(cupLeftTabPanel, [cupTabX0, cupYTop, cupX0, cupYBot], 64, 512);

    wake();
  };

  return {
    root,
    defaultRot: { x: 0.34, y: -0.46 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(0.45, 1.35, p),
        z: THREE.MathUtils.lerp(15.6, 7.2, p),
      };
    },
    applyProgress(p) {
      // 1. Fold Dachshund side walls UP into -Z so printed side faces OUTWARD!
      const sideFold = foldAmount(p, 0.05, 0.58) * (Math.PI / 2);
      topDogHinge.rotation.x = -sideFold;
      botDogHinge.rotation.x = sideFold;

      // 2. Fold Rear End Wall UP (-PI/2 around Y maps -X -> -Z!) + tuck dust flaps & lock flap INSIDE the boat!
      const backFold = foldAmount(p, 0.22, 0.7) * (Math.PI / 2);
      backWallHinge.rotation.y = -backFold;

      // Over-fold dust flaps (> 90 deg) and inset hinge Y so the gray trapezoidal tabs tuck 100% INSIDE the Dachshund walls!
      const dustProgress = foldAmount(p, 0.28, 0.76);
      const dustFold = dustProgress * (Math.PI / 2 + 0.11);
      topDustHinge.rotation.x = -dustFold;
      botDustHinge.rotation.x = dustFold;
      topDustHinge.position.y = THREE.MathUtils.lerp(baseW / 2, baseW / 2 - 0.042, dustProgress);
      botDustHinge.position.y = THREE.MathUtils.lerp(-baseW / 2, -baseW / 2 + 0.042, dustProgress);

      const lockProgress = foldAmount(p, 0.48, 0.92);
      const lockFold = lockProgress * (Math.PI / 2 + 0.06);
      lockTabHinge.rotation.y = -lockFold;
      lockTabHinge.position.x = THREE.MathUtils.lerp(-backLen, -backLen + 0.025, lockProgress);

      // 3. Fold companion 2-hole sauce/cup holder wings DOWN toward +Z (table floor) to form a crisp standing cup deck!
      const wingFold = foldAmount(p, 0.18, 0.68) * (Math.PI / 2);
      cupTopWingHinge.rotation.x = wingFold;
      cupBotWingHinge.rotation.x = -wingFold;
      cupLeftTabHinge.rotation.y = -foldAmount(p, 0.32, 0.78) * (Math.PI / 2);

      // 4. Position Boat & Cup Holder cleanly in both flat & 3D states
      const arrange = foldAmount(p, 0.45, 1);
      boatGroup.position.set(
        THREE.MathUtils.lerp(-1.15, 0.05, arrange),
        THREE.MathUtils.lerp(0, 0.52, arrange),
        0
      );

      cupGroup.position.set(
        THREE.MathUtils.lerp(2.75, 0.05, arrange),
        THREE.MathUtils.lerp(0, -1.05, arrange),
        THREE.MathUtils.lerp(0, -cupWingH, arrange)
      );
      cupGroup.rotation.z = THREE.MathUtils.lerp(0, Math.PI / 2, arrange);
      cupGroup.rotation.x = 0;

      // 5. Stand the whole assembly upright so the dachshund hotdog boat rests naturally on its base!
      const standUp = foldAmount(p, 0.38, 1);
      standGroup.rotation.x = standUp * (Math.PI / 2);
      standGroup.position.y = THREE.MathUtils.lerp(0, -0.55, standUp);
    },
    loadTextures,
  };
}

// ============================================================================
// BUILDER 3 & 4: FOLLETO TRÍPTICO DOBLE CARA (C-FOLD BROCHURE 3D)
// Shared precision engine for BOTH "En Busca de Su Presencia" & "Refugio La Tachuela"!
// ============================================================================
function buildTrifoldBrochureModel(resources, { extUrl, intUrl }) {
  // Original PDF aspect: 1360.6 x 907.1 -> 3 equal panels, each panel aspect = (1/3 * 1.5) = 0.5 (e.g. 1.78 x 3.56)
  const panelW = 1.76;
  const panelH = 3.52;
  const paperGap = 0.008;

  const root = new THREE.Group();
  const brochureGroup = new THREE.Group();
  root.add(brochureGroup);

  const makeDoublePanel = (parent, offsetX) => {
    const intMat = new THREE.MeshStandardMaterial({
      color: 0x1c1826,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.FrontSide,
    });
    const extMat = new THREE.MeshStandardMaterial({
      color: 0x1c1826,
      roughness: 0.62,
      metalness: 0.04,
      side: THREE.FrontSide,
    });
    resources.materials.push(intMat, extMat);
    const geo = new THREE.PlaneGeometry(panelW, panelH);
    resources.geometries.push(geo);

    const g = new THREE.Group();
    g.position.set(offsetX, 0, 0);

    // Interior faces +Z; Exterior faces -Z (rotated PI around Y so texture reads cleanly from outside!)
    const intMesh = new THREE.Mesh(geo, intMat);
    intMesh.position.z = paperGap * 0.5;

    const extMesh = new THREE.Mesh(geo, extMat);
    extMesh.position.z = -paperGap * 0.5;
    extMesh.rotation.y = Math.PI;

    g.add(intMesh, extMesh);
    parent.add(g);
    return { intMat, extMat };
  };

  // Center Panel (Interior = middle third, Exterior = Back Cover middle third)
  const centerPanel = makeDoublePanel(brochureGroup, 0);

  // Right Flap Hinge (x = +panelW/2): Interior = Right third, Exterior = Left third (inner tucked flap!)
  const rightHinge = new THREE.Group();
  rightHinge.position.set(panelW / 2, 0, 0);
  brochureGroup.add(rightHinge);
  const rightPanel = makeDoublePanel(rightHinge, panelW / 2);

  // Left Flap Hinge (x = -panelW/2): Interior = Left third, Exterior = Right third (FRONT COVER!)
  const leftHinge = new THREE.Group();
  leftHinge.position.set(-panelW / 2, 0, 0.022);
  brochureGroup.add(leftHinge);
  const leftPanel = makeDoublePanel(leftHinge, -panelW / 2);

  const loadTextures = async (wake) => {
    const [extImg, intImg] = await Promise.all([loadImage(extUrl), loadImage(intUrl)]);
    if (resources.disposed) return;

    const applyTex = (mat, img, thirdIdx) => {
      const tex = cropCanvasTexture(img, [thirdIdx / 3, 0, 1 / 3, 1], 768, 1536, { alpha: false });
      if (!tex) return;
      resources.textures.push(tex);
      mat.map = tex;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
    };

    // Interior (+Z side): Left=0, Center=1, Right=2
    applyTex(leftPanel.intMat, intImg, 0);
    applyTex(centerPanel.intMat, intImg, 1);
    applyTex(rightPanel.intMat, intImg, 2);

    // Exterior (-Z side, horizontally flipped relative to interior):
    // Behind Left Interior is Right Exterior (Front Cover = 2)!
    // Behind Center Interior is Center Exterior (Back Cover = 1)!
    // Behind Right Interior is Left Exterior (Inner Tucked Flap = 0)!
    applyTex(leftPanel.extMat, extImg, 2);
    applyTex(centerPanel.extMat, extImg, 1);
    applyTex(rightPanel.extMat, extImg, 0);

    wake();
  };

  return {
    root,
    defaultRot: { x: 0.05, y: -0.26 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(0.2, 0.25, p),
        z: THREE.MathUtils.lerp(9.6, 6.4, p),
      };
    },
    applyProgress(p) {
      // Exact non-intersecting physical C-Fold sequence:
      // 1. Right flap (inner tucked panel) folds tightly inward (-174° -> z_max <= 0.17)
      // 2. Left flap (FRONT COVER!) clears in front at z = 0.22 and folds cleanly over (+168° -> z >= 0.22 everywhere!)
      const rightFold = foldAmount(p, 0.0, 0.58) * (Math.PI * 0.965);
      const leftFold = foldAmount(p, 0.24, 1.0) * (Math.PI * 0.935);

      rightHinge.rotation.y = -rightFold;
      leftHinge.rotation.y = leftFold;

      // Progressive front-layer paper clearance so cover NEVER intersects inner tucked flap
      leftHinge.position.z = 0.01 + foldAmount(p, 0.24, 1.0) * 0.21;
      brochureGroup.position.z = THREE.MathUtils.lerp(0, -0.16, p);
      brochureGroup.rotation.y = THREE.MathUtils.lerp(0, 0.14, p);
    },
    loadTextures,
  };
}

// ============================================================================
// BUILDER 5: KUMIS ALPINA 80 AÑOS — DEVELOPABLE CONE MORPHING (FLAT FAN -> 3D CUP!)
// Exact isometric paper bending: zero UV distortion!
// ============================================================================
function buildKumisConeModel(resources) {
  // Exact polar parameters extracted from kumis-alpina-cutout.png (2200 x 1328):
  const W = 2200;
  const H = 1328;
  const cx = 1212.8;
  const cy = 2391.3;
  const rInPx = 1435.0;
  const rOutPx = 2128.0;
  const aMin = (-115.2 * Math.PI) / 180;
  const aMax = (-67.2 * Math.PI) / 180;
  const thetaFlat = aMax - aMin; // ~0.8378 rad (48°)

  const SCALE = 0.0046; // maps slant height ~693 px -> ~3.18 Three.js units!
  const rIn = rInPx * SCALE;
  const rOut = rOutPx * SCALE;
  const slant = rOut - rIn;
  const arcTop = rOut * thetaFlat;
  const arcBot = rIn * thetaFlat;

  const segU = 64;
  const segV = 12;

  const root = new THREE.Group();
  const cupAssembly = new THREE.Group();
  root.add(cupAssembly);

  // Build parametric developable mesh with exact UVs pointing directly at the fan cutout PNG!
  const positions = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = bottom rim, 1 = top rim
    const rPx = THREE.MathUtils.lerp(rInPx, rOutPx, v);
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0 = left edge, 1 = right edge
      const ang = THREE.MathUtils.lerp(aMin, aMax, u);
      const px = cx + rPx * Math.cos(ang);
      const py = cy + rPx * Math.sin(ang);
      const idx = iv * (segU + 1) + iu;
      uvs[idx * 2] = px / W;
      uvs[idx * 2 + 1] = 1 - py / H;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const labelGeo = new THREE.BufferGeometry();
  labelGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  labelGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  labelGeo.setIndex(indices);
  resources.geometries.push(labelGeo);

  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.05,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
  resources.materials.push(labelMat);

  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  cupAssembly.add(labelMesh);

  // Subtle white molded yogurt cup interior + lip + foil lid that fade in when assembled (p > 0.72)!
  const finalRTop = arcTop / (Math.PI * 2);
  const finalRBot = arcBot / (Math.PI * 2);
  const finalH = Math.sqrt(Math.max(0.01, slant * slant - Math.pow(finalRTop - finalRBot, 2)));

  const innerCupGeo = new THREE.CylinderGeometry(finalRTop * 0.985, finalRBot * 0.985, finalH * 1.01, 48, 1, false);
  const rimGeo = new THREE.TorusGeometry(finalRTop * 1.01, 0.055, 16, 56);
  const lidGeo = new THREE.CircleGeometry(finalRTop * 1.02, 48);
  resources.geometries.push(innerCupGeo, rimGeo, lidGeo);

  const cupBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6fb,
    roughness: 0.28,
    metalness: 0.04,
    transparent: true,
    opacity: 0,
  });
  const foilLidMat = new THREE.MeshStandardMaterial({
    color: 0xdbe7ff,
    roughness: 0.22,
    metalness: 0.65,
    transparent: true,
    opacity: 0,
  });
  resources.materials.push(cupBodyMat, foilLidMat);

  const innerCupMesh = new THREE.Mesh(innerCupGeo, cupBodyMat);
  const rimMesh = new THREE.Mesh(rimGeo, cupBodyMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = finalH / 2;
  const lidMesh = new THREE.Mesh(lidGeo, foilLidMat);
  lidMesh.rotation.x = -Math.PI / 2;
  lidMesh.position.y = finalH / 2 + 0.045;

  const cupShellGroup = new THREE.Group();
  cupShellGroup.add(innerCupMesh, rimMesh, lidMesh);
  cupShellGroup.visible = false;
  cupAssembly.add(cupShellGroup);

  const updateConeGeometry = (p) => {
    // Smoothly wrap angular span from thetaFlat (flat plane fan) -> 2*PI (complete closed 3D cone)!
    const wrap = smooth(p);
    const omega = THREE.MathUtils.lerp(thetaFlat, Math.PI * 2, wrap);
    const rTop = arcTop / omega;
    const rBot = arcBot / omega;
    const dr = rTop - rBot;
    const hCone = Math.sqrt(Math.max(0, slant * slant - dr * dr));

    // At p=0 (flat fan): we want the fan standing vertically on XY facing +Z!
    // In cylindrical/conical coordinates around vertical Y axis:
    // Center of front label is at u = 0.5 -> phi = 0 -> (x=0, z=+r(v))!
    // Wait: at omega = thetaFlat, hCone = 0 and r = r_flat, so radial lies in XZ!
    // Therefore we tilt the cone by (1 - wrap) * (PI/2) around X so flat fan faces +Z, and at wrap=1 cup stands vertically upright on Y!
    const rMid = 0.5 * (rTop + rBot);
    const posAttr = labelGeo.getAttribute("position");
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const r = THREE.MathUtils.lerp(rBot, rTop, v);
      const y = (v - 0.5) * hCone;
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        // Center front Alpina logo (u ≈ 0.52) facing +Z!
        const phi = (u - 0.5) * omega;
        const x = r * Math.sin(phi);
        const z = r * Math.cos(phi) - rMid * (1 - wrap);
        const idx = iv * (segU + 1) + iu;
        posAttr.setXYZ(idx, x, y, z);
      }
    }
    posAttr.needsUpdate = true;
    labelGeo.computeVertexNormals();

    // Tilt from right-side-up vertical flat sheet (p=0, rotated -90° around X so +Z top arc moves to +Y!) -> upright 3D cup (p=1, rotX=0)!
    cupAssembly.rotation.x = -(1 - wrap) * (Math.PI / 2);

    // Fade in molded white yogurt cup core & foil lid once cup closes!
    const shellAlpha = foldAmount(p, 0.78, 1.0);
    cupShellGroup.visible = shellAlpha > 0.02;
    cupBodyMat.opacity = shellAlpha;
    foilLidMat.opacity = shellAlpha * 0.94;
  };

  const loadTextures = async (wake) => {
    const img = await loadImage("/assets/packaging/kumis-alpina-cutout.png");
    if (resources.disposed) return;
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    resources.textures.push(tex);
    labelMat.map = tex;
    labelMat.needsUpdate = true;
    wake();
  };

  updateConeGeometry(0);

  return {
    root,
    defaultRot: { x: 0.22, y: -0.14 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(0.2, 1.35, p),
        z: THREE.MathUtils.lerp(10.8, 6.2, p),
      };
    },
    applyProgress(p) {
      updateConeGeometry(p);
    },
    loadTextures,
  };
}

// ============================================================================
// BUILDER 6: CAJA LECHONAS CHEVO — HINGED CLAMSHELL BOX (MONOPIEZA)
// Exact crease dimensions from lechonas-chevo-cutout.png (2200 x 1467)
// ============================================================================
function buildLechonasChevoModel(resources) {
  const W = 2200;
  const H = 1467;
  const PX_PER_UNIT = 320;

  // Exact pixel creases detected earlier:
  const x0 = 58, x1 = 270, x2 = 927, x3 = 1204, x4 = 1861, x5 = 2140;
  const y0 = 54, y1 = 96, y2 = 334, y3 = 1132, y4 = 1370, y5 = 1412;

  const boxD = (x4 - x3) / PX_PER_UNIT;      // Base depth = Lid depth (657px -> ~2.05)
  const boxW = (y3 - y2) / PX_PER_UNIT;      // Box width (798px -> ~2.49)
  const boxH = (x3 - x2) / PX_PER_UNIT;      // Wall height = Spine height (277px -> ~0.87)
  const tuckW = (x1 - x0) / PX_PER_UNIT;     // Lid front tuck flap (212px -> ~0.66)
  const lidFlapH = (y2 - y1) / PX_PER_UNIT;  // Lid side flaps (238px -> ~0.74)
  const sideFlapH = (y2 - y0) / PX_PER_UNIT; // Base side flame walls & dust tabs (280px -> ~0.875)

  const root = new THREE.Group();
  const standGroup = new THREE.Group();
  root.add(standGroup);

  const makeBoxPanel = (parent, pw, ph, ox, oy) => {
    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.04,
      transparent: true,
      alphaTest: 0.3,
      side: THREE.FrontSide,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x181519,
      roughness: 0.88,
      metalness: 0.0,
      transparent: true,
      alphaTest: 0.3,
      side: THREE.BackSide,
    });
    resources.materials.push(frontMat, backMat);
    const geo = new THREE.PlaneGeometry(pw, ph);
    resources.geometries.push(geo);

    const g = new THREE.Group();
    g.position.set(ox, oy, 0);
    const fm = new THREE.Mesh(geo, frontMat);
    fm.position.z = 0.004;
    const bm = new THREE.Mesh(geo, backMat);
    bm.position.z = -0.004;
    g.add(fm, bm);
    parent.add(g);
    return { frontMat, backMat };
  };

  // Base Panel (x3..x4, y2..y3) centered at origin of baseGroup
  const baseGroup = new THREE.Group();
  standGroup.add(baseGroup);
  const basePanel = makeBoxPanel(baseGroup, boxD, boxW, 0, 0);

  // Base Top & Bottom Side Flame Walls (y0..y2 & y3..y5)
  const baseTopWallHinge = new THREE.Group();
  baseTopWallHinge.position.set(0, boxW / 2, 0);
  baseGroup.add(baseTopWallHinge);
  const baseTopWall = makeBoxPanel(baseTopWallHinge, boxD, sideFlapH, 0, sideFlapH / 2);

  const baseBotWallHinge = new THREE.Group();
  baseBotWallHinge.position.set(0, -boxW / 2, 0);
  baseGroup.add(baseBotWallHinge);
  const baseBotWall = makeBoxPanel(baseBotWallHinge, boxD, sideFlapH, 0, -sideFlapH / 2);

  // Front Wall ("PERFECTA PARA CUALQUIER OCASIÓN @LECHONASCHEVO") at x = +boxD/2
  const frontWallHinge = new THREE.Group();
  frontWallHinge.position.set(boxD / 2, 0, 0);
  baseGroup.add(frontWallHinge);
  const frontWall = makeBoxPanel(frontWallHinge, boxH, boxW, boxH / 2, 0);

  const frontTopTabHinge = new THREE.Group();
  frontTopTabHinge.position.set(boxH / 2, boxW / 2, 0);
  frontWallHinge.add(frontTopTabHinge);
  const frontTopTab = makeBoxPanel(frontTopTabHinge, boxH, sideFlapH, 0, sideFlapH / 2);

  const frontBotTabHinge = new THREE.Group();
  frontBotTabHinge.position.set(boxH / 2, -boxW / 2, 0);
  frontWallHinge.add(frontBotTabHinge);
  const frontBotTab = makeBoxPanel(frontBotTabHinge, boxH, sideFlapH, 0, -sideFlapH / 2);

  // Back Spine Wall (small centered logo) at x = -boxD/2
  const spineHinge = new THREE.Group();
  spineHinge.position.set(-boxD / 2, 0, 0);
  baseGroup.add(spineHinge);
  const spinePanel = makeBoxPanel(spineHinge, boxH, boxW, -boxH / 2, 0);

  const spineTopTabHinge = new THREE.Group();
  spineTopTabHinge.position.set(-boxH / 2, boxW / 2, 0);
  spineHinge.add(spineTopTabHinge);
  const spineTopTab = makeBoxPanel(spineTopTabHinge, boxH, sideFlapH, 0, sideFlapH / 2);

  const spineBotTabHinge = new THREE.Group();
  spineBotTabHinge.position.set(-boxH / 2, -boxW / 2, 0);
  spineHinge.add(spineBotTabHinge);
  const spineBotTab = makeBoxPanel(spineBotTabHinge, boxH, sideFlapH, 0, -sideFlapH / 2);

  // Hinged Main Lid ("LECHONAS CHEVO" big hero logo!) at x = -boxH of spineHinge
  const lidHinge = new THREE.Group();
  lidHinge.position.set(-boxH, 0, 0);
  spineHinge.add(lidHinge);
  const lidPanel = makeBoxPanel(lidHinge, boxD, boxW, -boxD / 2, 0);

  // Lid Top & Bottom Pattern Side Flaps + Front Tuck Flap
  const lidTopFlapHinge = new THREE.Group();
  lidTopFlapHinge.position.set(-boxD / 2, boxW / 2, 0);
  lidHinge.add(lidTopFlapHinge);
  const lidTopFlap = makeBoxPanel(lidTopFlapHinge, boxD, lidFlapH, 0, lidFlapH / 2);

  const lidBotFlapHinge = new THREE.Group();
  lidBotFlapHinge.position.set(-boxD / 2, -boxW / 2, 0);
  lidHinge.add(lidBotFlapHinge);
  const lidBotFlap = makeBoxPanel(lidBotFlapHinge, boxD, lidFlapH, 0, -lidFlapH / 2);

  const lidFrontTuckHinge = new THREE.Group();
  lidFrontTuckHinge.position.set(-boxD, 0, 0);
  lidHinge.add(lidFrontTuckHinge);
  const lidFrontTuck = makeBoxPanel(lidFrontTuckHinge, tuckW, boxW, -tuckW / 2, 0);

  const loadTextures = async (wake) => {
    const img = await loadImage("/assets/packaging/lechonas-chevo-cutout.png");
    if (resources.disposed) return;

    const assign = (panel, [cx0, cy0, cx1, cy1], tw, th) => {
      const crop = [cx0 / W, cy0 / H, (cx1 - cx0) / W, (cy1 - cy0) / H];
      const tex = cropCanvasTexture(img, crop, tw, th, { alpha: true });
      if (!tex) return;
      resources.textures.push(tex);
      panel.frontMat.map = tex;
      panel.frontMat.needsUpdate = true;
      panel.backMat.map = tex;
      panel.backMat.needsUpdate = true;
    };

    assign(basePanel, [x3, y2, x4, y3], 512, 640);
    assign(baseTopWall, [x3, y0, x4, y2], 512, 256);
    assign(baseBotWall, [x3, y3, x4, y5], 512, 256);
    assign(frontWall, [x4, y2, x5, y3], 256, 640);
    assign(frontTopTab, [x4, y0, x5, y2], 256, 256);
    assign(frontBotTab, [x4, y3, x5, y5], 256, 256);
    assign(spinePanel, [x2, y2, x3, y3], 256, 640);
    assign(spineTopTab, [x2, y0, x3, y2], 256, 256);
    assign(spineBotTab, [x2, y3, x3, y5], 256, 256);
    assign(lidPanel, [x1, y2, x2, y3], 768, 896);
    assign(lidTopFlap, [x1, y1, x2, y2], 512, 256);
    assign(lidBotFlap, [x1, y3, x2, y4], 512, 256);
    assign(lidFrontTuck, [x0, y2, x1, y3], 256, 640);
    wake();
  };

  return {
    root,
    defaultRot: { x: 0.56, y: -0.48 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(0.25, 1.55, p),
        z: THREE.MathUtils.lerp(12.2, 5.7, p),
      };
    },
    applyProgress(p) {
      // Fold ALL tray walls UP into -Z so every printed exterior face faces OUTWARD!
      const trayFold = foldAmount(p, 0.0, 0.46) * (Math.PI / 2);
      baseTopWallHinge.rotation.x = -trayFold;
      baseBotWallHinge.rotation.x = trayFold;
      frontWallHinge.rotation.y = trayFold;   // +PI/2 maps +X -> -Z (UP!)
      spineHinge.rotation.y = -trayFold;      // -PI/2 maps -X -> -Z (UP!)

      // Tuck corner dust tabs cleanly INSIDE the tray walls!
      const tabFold = foldAmount(p, 0.14, 0.56) * (Math.PI / 2 - 0.05);
      frontTopTabHinge.rotation.x = -tabFold;
      frontBotTabHinge.rotation.x = tabFold;
      spineTopTabHinge.rotation.x = -tabFold;
      spineBotTabHinge.rotation.x = tabFold;

      // Close hinged lid cleanly ON TOP of the box with hero LECHONAS CHEVO logo facing UP!
      const lidClose = foldAmount(p, 0.42, 0.96) * (Math.PI / 2);
      lidHinge.rotation.y = -lidClose;

      const lidFlapFold = foldAmount(p, 0.56, 1.0) * (Math.PI / 2 - 0.04);
      lidTopFlapHinge.rotation.x = -lidFlapFold;
      lidBotFlapHinge.rotation.x = lidFlapFold;
      lidFrontTuckHinge.rotation.y = -foldAmount(p, 0.65, 1.0) * (Math.PI / 2 - 0.04);

      // Center whole flat dieline at p=0 vs centered box at p=1
      baseGroup.position.x = THREE.MathUtils.lerp(1.15, 0, p);

      // Stand flat sheet upright into horizontal tabletop orientation with Lid facing UP!
      const standUp = foldAmount(p, 0.35, 1.0);
      standGroup.rotation.x = standUp * (Math.PI / 2);
      standGroup.rotation.z = standUp * (Math.PI / 2);
      standGroup.position.y = THREE.MathUtils.lerp(0, -boxH * 0.45, standUp);
    },
    loadTextures,
  };
}

// ============================================================================
// BUILDER 7: CAMISA OVERSIZED 3D (BLENDER 5.2 GLB + DOBLE ESTAMPADO B&N)
// p = 1 -> Camiseta oversized 3D modelada en Blender girable 360° (Frente & Espalda)
// p = 0 -> Planchas planas DTF de ambos estampados lado a lado ("i love you" + "Dad")
// ============================================================================
function buildOversizedShirtModel(resources) {
  const root = new THREE.Group();

  // 1. 3D Sculpted Oversized T-Shirt container (loaded from /assets/packaging/oversized-tee.glb)
  const teeGroup = new THREE.Group();
  root.add(teeGroup);

  // 2. Flat Print Tech-Pack Sheet Group (Front print board left + Back collage board right!)
  const flatSheetsGroup = new THREE.Group();
  root.add(flatSheetsGroup);

  const makePrintCard = (width, height, posX) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf1eadf,
      roughness: 0.85,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    resources.materials.push(mat);
    const geo = new THREE.PlaneGeometry(width, height);
    resources.geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(posX, 0, 0);

    // Subtle dark backing border card behind each print swatch
    const frameGeo = new THREE.PlaneGeometry(width + 0.14, height + 0.14);
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x160d26,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    resources.geometries.push(frameGeo);
    resources.materials.push(frameMat);
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.set(posX, 0, -0.02);

    flatSheetsGroup.add(frameMesh, mesh);
    return mat;
  };

  const frontCardMat = makePrintCard(2.15, 2.75, -1.32);
  const backCardMat = makePrintCard(2.15, 2.75, 1.32);

  const loadTextures = async (wake) => {
    const loader = new GLTFLoader();

    const loadGlb = new Promise((resolve) => {
      loader.load(
        "/assets/packaging/oversized-tee.glb",
        (gltf) => {
          if (resources.disposed) return resolve();
          const model = gltf.scene;
          model.scale.setScalar(2.45);
          model.traverse((child) => {
            if (child.isMesh) {
              if (child.geometry) resources.geometries.push(child.geometry);
              if (child.material) {
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                mats.forEach((m) => {
                  if (m.map) {
                    m.map.colorSpace = THREE.SRGBColorSpace;
                    m.map.anisotropy = 8;
                    resources.textures.push(m.map);
                  }
                  if (m.normalMap) {
                    m.normalMap.anisotropy = 4;
                    resources.textures.push(m.normalMap);
                  }
                  if (m.color) m.color.setHex(0xffffff);
                  m.roughness = 0.88;
                  m.metalness = 0.0;
                  m.needsUpdate = true;
                  resources.materials.push(m);
                });
              }
            }
          });
          teeGroup.add(model);
          wake();
          resolve();
        },
        undefined,
        () => resolve()
      );
    });

    const loadAtlasCards = loadImage("/assets/packaging/shirt-oversized-atlas.png")
      .then((img) => {
        if (resources.disposed) return;
        const frontTex = cropCanvasTexture(img, [0.08, 0.06, 0.34, 0.88], 768, 1024, { alpha: false });
        const backTex = cropCanvasTexture(img, [0.56, 0.06, 0.38, 0.88], 768, 1024, { alpha: false });
        if (frontTex) {
          resources.textures.push(frontTex);
          frontCardMat.map = frontTex;
          frontCardMat.color.set(0xffffff);
          frontCardMat.needsUpdate = true;
        }
        if (backTex) {
          resources.textures.push(backTex);
          backCardMat.map = backTex;
          backCardMat.color.set(0xffffff);
          backCardMat.needsUpdate = true;
        }
        wake();
      })
      .catch(() => {});

    await Promise.all([loadGlb, loadAtlasCards]);
    wake();
  };

  return {
    root,
    defaultRot: { x: 0.04, y: -0.22 },
    cameraForProgress(p) {
      return {
        y: THREE.MathUtils.lerp(0.15, 0.2, p),
        z: THREE.MathUtils.lerp(8.2, 6.8, p),
      };
    },
    applyProgress(p) {
      // Smoothly transition between flat dual DTF print boards (p=0) and full 3D Oversized Tee (p=1)
      const teeT = foldAmount(p, 0.25, 1.0);
      const flatT = 1.0 - foldAmount(p, 0.0, 0.55);

      teeGroup.visible = teeT > 0.01;
      teeGroup.scale.setScalar(0.01 + teeT * 0.99);
      teeGroup.rotation.y = (1 - teeT) * -0.9;

      flatSheetsGroup.visible = flatT > 0.01;
      flatSheetsGroup.scale.setScalar(0.01 + flatT * 0.99);
      flatSheetsGroup.position.z = (1 - flatT) * -1.4;
    },
    loadTextures,
  };
}

// ============================================================================
// MAIN UNIFIED STAGE 08 PACKAGING LAB 3D CONTROLLER
// ============================================================================
export class PackagingLab3DController {
  constructor(host, { initialPieceId = "cereal", onPieceChange = null, onFoldStateChange = null } = {}) {
    this.host = host;
    this.onPieceChange = onPieceChange;
    this.onFoldStateChange = onFoldStateChange;
    this.disposed = false;
    this.activePieceId = null;
    this.activeModel = null;
    this.activeResources = null;

    if (!host || !THREE.WebGLRenderer) return;

    this.motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

    this.canvas = document.createElement("canvas");
    this.canvas.className = "cereal-assembly-canvas";
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Visor 3D interactivo de troqueles y empaques");

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (this.frameRequest) {
        cancelAnimationFrame(this.frameRequest);
        this.frameRequest = 0;
      }
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.resize();
      this.wake();
    });

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    this.camera.position.set(0, 2.2, 8.5);
    this.camera.lookAt(0, 0, 0);

    // Balanced 360° studio lighting so front & back prints read equally crisply!
    this.scene.add(new THREE.HemisphereLight(0xf6f0ff, 0x261a30, 1.9));
    const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.05);
    keyLight.position.set(-4.2, 6.8, 6.5);
    this.scene.add(keyLight);
    const backKeyLight = new THREE.DirectionalLight(0xf6f2ff, 1.75);
    backKeyLight.position.set(4.5, 4.5, -6.5);
    this.scene.add(backKeyLight);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLight.position.set(0, -3.5, 5);
    this.scene.add(rimLight);

    this.pivotGroup = new THREE.Group();
    this.scene.add(this.pivotGroup);

    // Controls bar inside canvas host: fold/unfold + optional 180° Front/Back flip for 3D Shirt
    this.toggleBtn = document.createElement("button");
    this.toggleBtn.className = "cereal-assembly-toggle";
    this.toggleBtn.type = "button";
    this.toggleBtn.setAttribute("aria-pressed", "true");
    this.toggleBtn.textContent = "VER LA PLANTILLA";

    this.flipBackBtn = document.createElement("button");
    this.flipBackBtn.className = "cereal-assembly-flip";
    this.flipBackBtn.type = "button";
    this.flipBackBtn.textContent = "↻ GIRAR ESPALDA / FRENTE";
    this.flipBackBtn.hidden = true;

    this.host.append(this.canvas, this.toggleBtn, this.flipBackBtn);

    this.progress = this.motionPreference.matches ? 1 : 0;
    this.targetProgress = 1;
    this.animationFrom = this.progress;
    this.animationStart = 0;
    this.animationDuration = 2100;
    this.hasPlayedInitial = this.motionPreference.matches;
    this.isVisible = false;

    this.dragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragBaseX = -0.075;
    this.dragBaseY = -0.22;
    this.targetRotationX = this.dragBaseX;
    this.targetRotationY = this.dragBaseY;
    this.frameRequest = 0;
    this.lastRenderTime = performance.now();

    this.bindEvents();
    this.selectPiece(initialPieceId, { silent: true });
    this.resize();
  }

  getPieceMeta(id = this.activePieceId) {
    return PACKAGING_TROQUELES.find((p) => p.id === id) || PACKAGING_TROQUELES[0];
  }

  disposeActiveModel() {
    if (this.activeModel?.root) {
      this.pivotGroup.remove(this.activeModel.root);
    }
    if (this.activeResources) {
      this.activeResources.disposed = true;
      this.activeResources.geometries.forEach((g) => g.dispose());
      this.activeResources.textures.forEach((t) => t.dispose());
      this.activeResources.materials.forEach((m) => m.dispose());
    }
    this.activeModel = null;
    this.activeResources = null;
  }

  selectPiece(pieceId, { silent = false } = {}) {
    if (this.disposed || !this.renderer) return;
    const meta = this.getPieceMeta(pieceId);
    if (this.activePieceId === meta.id && this.activeModel) return;

    this.disposeActiveModel();
    this.activePieceId = meta.id;

    const resources = {
      disposed: false,
      geometries: [],
      textures: [],
      materials: [],
    };
    this.activeResources = resources;

    let built;
    if (meta.id === "hotdog") {
      built = buildHotdogCinemarkModel(resources);
    } else if (meta.id === "folleto-presencia") {
      built = buildTrifoldBrochureModel(resources, {
        extUrl: "/assets/packaging/folleto-presencia-ext.png",
        intUrl: "/assets/packaging/folleto-presencia-int.png",
      });
    } else if (meta.id === "folleto-tachuela") {
      built = buildTrifoldBrochureModel(resources, {
        extUrl: "/assets/packaging/folleto-tachuela-ext.png",
        intUrl: "/assets/packaging/folleto-tachuela-int.png",
      });
    } else if (meta.id === "kumis") {
      built = buildKumisConeModel(resources);
    } else if (meta.id === "lechonas") {
      built = buildLechonasChevoModel(resources);
    } else if (meta.id === "camisa-oversized") {
      built = buildOversizedShirtModel(resources);
    } else {
      built = buildCerealModel(resources);
    }

    if (this.flipBackBtn) {
      this.flipBackBtn.hidden = !meta.hasBackFlip;
    }

    this.activeModel = built;
    this.pivotGroup.add(built.root);

    // Reset viewing angle smoothly to best showcase pose for this troquel
    this.dragBaseX = built.defaultRot.x;
    this.dragBaseY = built.defaultRot.y;
    this.targetRotationX = built.defaultRot.x;
    this.targetRotationY = built.defaultRot.y;
    this.pivotGroup.rotation.set(built.defaultRot.x, built.defaultRot.y - 0.32, 0);

    // Animate crisp fold-up entrance from flat dieline -> 3D assembled piece!
    if (this.motionPreference.matches) {
      this.progress = 1;
      this.targetProgress = 1;
    } else {
      this.progress = 0;
      this.animationFrom = 0;
      this.targetProgress = 1;
      this.animationStart = performance.now();
      this.animationDuration = silent ? 1450 : 1080;
    }

    this.updateToggleLabel();
    this.canvas.setAttribute("aria-label", `Visor 3D interactivo: ${meta.shortName}`);
    built.applyProgress(this.progress);
    built.loadTextures(() => this.wake()).catch(() => this.wake());
    this.wake();

    if (!silent) {
      this.onPieceChange?.(meta);
    }
  }

  updateToggleLabel() {
    if (!this.toggleBtn) return;
    const meta = this.getPieceMeta();
    const isAssembled = this.targetProgress > 0.5;
    this.toggleBtn.textContent = isAssembled ? meta.foldActionLabel : meta.unfoldActionLabel;
    this.toggleBtn.setAttribute("aria-pressed", String(isAssembled));
  }

  setTarget(value) {
    this.targetProgress = clamp01(value);
    this.animationFrom = this.progress;
    this.animationStart = performance.now();
    this.animationDuration = this.motionPreference.matches
      ? 0
      : Math.max(270, 1150 * Math.abs(this.targetProgress - this.progress));

    // When unfolding to flat template / DTF boards, face straight at camera cleanly
    if (this.targetProgress < 0.5 && this.activePieceId === "camisa-oversized") {
      this.dragBaseY = Math.round(this.dragBaseY / (Math.PI * 2)) * Math.PI * 2;
      this.dragBaseX = 0;
      this.targetRotationY = this.dragBaseY;
      this.targetRotationX = 0;
    }

    this.updateToggleLabel();
    this.onFoldStateChange?.(this.targetProgress > 0.5, this.getPieceMeta());
    this.wake();
  }

  toggleFold() {
    this.setTarget(this.targetProgress > 0.5 ? 0 : 1);
    return this.targetProgress > 0.5;
  }

  assemble() {
    this.setTarget(1);
  }

  unfold() {
    this.setTarget(0);
  }

  /**
   * Exporta la pieza 3D activa en formato binario .GLB lista para WebAR (<model-viewer> / Quick Look / Scene Viewer).
   * - Para `camisa-oversized` reutiliza directamente el modelo real `/assets/packaging/oversized-tee.glb`.
   * - Para los otros 6 troqueles (Cereal, Hotdog, Folletos, Kumis, Lechonas) exporta la geometría armada en tiempo real con GLTFExporter.
   */
  async exportActivePieceGLB() {
    const meta = this.getPieceMeta();
    if (meta.id === "camisa-oversized") {
      return {
        url: "/assets/packaging/oversized-tee.glb",
        isBlob: false,
        filename: "camisa-oversized-camilo-ar.glb",
        meta,
      };
    }

    if (!this.activeModel?.root) {
      throw new Error("Modelo 3D aún cargando");
    }

    const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");
    const prevProgress = this.progress;
    const prevTarget = this.targetProgress;

    // Asegurar pieza completamente armada en 3D para exhibición sobre escritorio AR
    this.activeModel.applyProgress(1);
    this.activeModel.root.updateMatrixWorld(true);

    // Clonar en un grupo normalizado a escala física realista (~0.28m de altura sobre el escritorio)
    const exportWrap = new THREE.Group();
    const cloned = this.activeModel.root.clone(true);
    exportWrap.add(cloned);
    exportWrap.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.01);
    const targetMeters = 0.28; // ~28 cm de altura real sobre el escritorio
    const scale = targetMeters / maxDim;
    cloned.scale.multiplyScalar(scale);
    cloned.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );
    exportWrap.updateMatrixWorld(true);

    const exporter = new GLTFExporter();
    const arrayBuffer = await new Promise((resolve, reject) => {
      exporter.parse(
        exportWrap,
        (result) => {
          if (result instanceof ArrayBuffer) resolve(result);
          else reject(new Error("GLTFExporter no retornó binario GLB"));
        },
        (err) => reject(err),
        { binary: true, onlyVisible: true }
      );
    });

    // Restaurar estado original si el usuario tenía desplegado el troquel plano
    if (prevProgress !== 1) {
      this.progress = prevProgress;
      this.targetProgress = prevTarget;
      this.activeModel.applyProgress(this.progress);
      this.wake();
    }

    const blob = new Blob([arrayBuffer], { type: "model/gltf-binary" });
    const url = URL.createObjectURL(blob);
    return {
      url,
      isBlob: true,
      filename: `${meta.id}-camilo-ar.glb`,
      meta,
    };
  }

  wake() {
    if (!this.frameRequest && !this.disposed && this.isVisible && document.visibilityState === "visible") {
      this.frameRequest = requestAnimationFrame((now) => this.render(now));
    }
  }

  render(now = performance.now()) {
    if (this.disposed || !this.renderer) return;

    const dt = Math.min(0.06, Math.max(0.008, (now - (this.lastRenderTime || now)) / 1000));
    this.lastRenderTime = now;

    if (this.progress !== this.targetProgress) {
      const elapsed = this.animationStart ? (now - this.animationStart) / Math.max(1, this.animationDuration) : 1;
      const t = smooth(elapsed);
      this.progress = this.animationFrom + (this.targetProgress - this.animationFrom) * t;
      if (elapsed >= 1) this.progress = this.targetProgress;
    }

    if (this.activeModel) {
      this.activeModel.applyProgress(this.progress);
      const cam = this.activeModel.cameraForProgress(this.progress);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, cam.y, 7.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, cam.z, 7.5, dt);
      this.camera.lookAt(0, 0, 0);
    }

    this.pivotGroup.rotation.x = THREE.MathUtils.damp(
      this.pivotGroup.rotation.x,
      this.targetRotationX,
      7.2,
      dt
    );
    this.pivotGroup.rotation.y = THREE.MathUtils.damp(
      this.pivotGroup.rotation.y,
      this.targetRotationY,
      7.2,
      dt
    );

    this.renderer.render(this.scene, this.camera);

    const needsMore =
      this.progress !== this.targetProgress ||
      Math.abs(this.pivotGroup.rotation.x - this.targetRotationX) > 0.0008 ||
      Math.abs(this.pivotGroup.rotation.y - this.targetRotationY) > 0.0008 ||
      (this.activeModel &&
        Math.abs(this.camera.position.z - this.activeModel.cameraForProgress(this.progress).z) > 0.005);

    if (this.isVisible && !document.hidden && needsMore) {
      this.frameRequest = requestAnimationFrame((t) => this.render(t));
    } else {
      this.frameRequest = 0;
    }
  }

  resize() {
    if (!this.host || !this.renderer) return;
    const bounds = this.host.getBoundingClientRect();
    const w = Math.max(1, bounds.width);
    const h = Math.max(1, bounds.height);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  bindEvents() {
    this._onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(this.frameRequest);
        this.frameRequest = 0;
      } else this.wake();
    };
    document.addEventListener("visibilitychange", this._onVisibility);
    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize, { passive: true });

    this._resizeObserver = "ResizeObserver" in window ? new ResizeObserver(this._onResize) : null;
    this._resizeObserver?.observe(this.host);

    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    this._intersectionObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              this.isVisible = entry.isIntersecting;
              if (this.isVisible) {
                if (!this.hasPlayedInitial && !this.motionPreference.matches) {
                  this.hasPlayedInitial = true;
                  this.progress = 0;
                  this.setTarget(1);
                }
                this.wake();
              } else if (this.frameRequest && this.progress === this.targetProgress) {
                cancelAnimationFrame(this.frameRequest);
                this.frameRequest = 0;
              }
            },
            { root: scrollRoot, threshold: 0.06 }
          )
        : null;
    this._intersectionObserver?.observe(this.host);
    if (!this._intersectionObserver) {
      this.isVisible = true;
      this.hasPlayedInitial = true;
    }

    this.toggleBtn.addEventListener("click", () => this.toggleFold());
    this.flipBackBtn?.addEventListener("click", () => {
      if (this.targetProgress < 0.5) {
        this.setTarget(1);
      }
      this.dragBaseY += Math.PI;
      this.targetRotationY = this.dragBaseY;
      this.wake();
    });

    this._pointerDown = (e) => {
      if (e.button !== 0 && e.pointerType !== "touch") return;
      this.dragging = true;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragBaseX = this.targetRotationX;
      this.dragBaseY = this.targetRotationY;
      this.canvas.setPointerCapture?.(e.pointerId);
      this.canvas.classList.add("is-dragging");
    };

    this._pointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = clamp01((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = clamp01((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      if (this.dragging) {
        this.targetRotationY = this.dragBaseY + (e.clientX - this.dragStartX) * 0.0095;
        this.targetRotationX = THREE.MathUtils.clamp(
          this.dragBaseX + (e.clientY - this.dragStartY) * 0.0065,
          -1.15,
          1.15
        );
      } else if (!this.motionPreference.matches) {
        this.targetRotationY = this.dragBaseY + nx * 0.22;
        this.targetRotationX = this.dragBaseX + ny * 0.12;
      }
      this.wake();
    };

    this._pointerUp = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.dragBaseX = this.targetRotationX;
      this.dragBaseY = this.targetRotationY;
      this.canvas.classList.remove("is-dragging");
      if (this.canvas.hasPointerCapture?.(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    };

    this._pointerLeave = () => {
      if (!this.dragging && !this.motionPreference.matches) {
        this.targetRotationX = this.dragBaseX;
        this.targetRotationY = this.dragBaseY;
        this.wake();
      }
    };

    this.canvas.addEventListener("pointerdown", this._pointerDown);
    this.canvas.addEventListener("pointermove", this._pointerMove);
    this.canvas.addEventListener("pointerup", this._pointerUp);
    this.canvas.addEventListener("pointercancel", this._pointerUp);
    this.canvas.addEventListener("pointerleave", this._pointerLeave);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.frameRequest) cancelAnimationFrame(this.frameRequest);
    this._intersectionObserver?.disconnect();
    this._resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", this._onVisibility);
    window.removeEventListener("resize", this._onResize);
    this.canvas?.removeEventListener("pointerdown", this._pointerDown);
    this.canvas?.removeEventListener("pointermove", this._pointerMove);
    this.canvas?.removeEventListener("pointerup", this._pointerUp);
    this.canvas?.removeEventListener("pointercancel", this._pointerUp);
    this.canvas?.removeEventListener("pointerleave", this._pointerLeave);
    this.disposeActiveModel();
    this.renderer?.dispose();
    this.canvas?.remove();
    this.toggleBtn?.remove();
    this.flipBackBtn?.remove();
  }
}
