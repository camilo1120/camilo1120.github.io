// Stage 14 · Archivo CRT de marcas y herramientas.
export const LEVITATING_LOGOS = [
  // ================= MARCAS & CLIENTES =================
  {
    id: "brand-alkosto",
    cat: "brands",
    catLabel: "MARCA · CLIENTE",
    name: "ALKOSTO",
    role: "Campaña BTL 360° · Premios Élite 2025 (Mención Especial Mundial)",
    accent: "#f97316",
    img: "/assets/brands/logo-alkosto.svg",
  },
  {
    id: "brand-ktronix",
    cat: "brands",
    catLabel: "MARCA · CLIENTE",
    name: "KTRONIX",
    role: "Campaña Retail · Ganador Gran Prix Plata Premios Élite 2024",
    accent: "#38bdf8",
    img: "/assets/brands/logo-ktronix.svg",
  },
  {
    id: "brand-crbro",
    cat: "brands",
    catLabel: "MARCA PROPIA · IA",
    name: "CRBRO IA",
    role: "Fundador · Identidad de Marca (Codex), Web Oficial, Academy & Reels IA",
    accent: "#3245ff",
    img: "/assets/brands/symbol-crbro-blanco.svg",
  },
  {
    id: "brand-ikar",
    cat: "brands",
    catLabel: "CLIENTE REAL",
    name: "IKAR CONSTRUCTORA",
    role: "Identidad 3D Metálica, Recorridos D5 Render & Reels VFX Timelapse",
    accent: "#facc15",
    svg: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 52V14l10-8v46M30 52V20l10 6v26M44 52V28l8 5v19M10 52h46" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 20v6M21 31v6M35 28v6M35 38v6" stroke="#facc15" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  },
  {
    id: "brand-chevo",
    cat: "brands",
    catLabel: "CLIENTE REAL",
    name: "LECHONAS CHEVO",
    role: "Manual de Identidad Visual 360°, Merchandising & Packaging Troquelado 3D",
    accent: "#ea580c",
    svg: `<svg viewBox="0 0 64 64" fill="none"><path d="M33 8c4 9-5 14-3 22 2 6 9 6 11 1 5 6 4 17-5 22-11 5-22-3-21-15 1-10 11-16 18-30z" fill="#ea580c"/><path d="M24 44c0-5 5-8 8-13 2 5 7 7 7 13 0 5-4 8-8 8s-7-3-7-8z" fill="#fde9c4"/></svg>`,
  },
  {
    id: "brand-sip",
    cat: "brands",
    catLabel: "CLIENTE REAL",
    name: "SIP · 9 AÑOS",
    role: "Servicios Inmobiliarios Profesionales · Reel 9 Años & Piezas Digitales",
    accent: "#ef4444",
    svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="24" stroke="#ef4444" stroke-width="3"/><path d="M18 35l14-14 14 14M23 35v13h18V35" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="29" y="39" width="6" height="9" fill="#ef4444"/></svg>`,
  },
  {
    id: "brand-mitos",
    cat: "brands",
    catLabel: "PROYECTO AUDIOVISUAL",
    name: "ENTRE MITOS",
    role: "Dirección de Arte Editorial, Identidad Sonora & Intro Animada Podcast",
    accent: "#c084fc",
    svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="23" y="10" width="18" height="28" rx="9" stroke="#c084fc" stroke-width="3.4"/><path d="M16 30c0 9 7 16 16 16s16-7 16-16M32 46v8M23 54h18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  },
  {
    id: "brand-vibra",
    cat: "brands",
    catLabel: "AGENCIA · UDES",
    name: "VIBRA CREATIVA",
    role: "Dirección de Arte, Estrategia 360° & Premios Élite 2024–2025",
    accent: "#d9ff3f",
    svg: `<svg viewBox="0 0 64 64" fill="none"><path d="M14 16l18 34 18-34" stroke="#d9ff3f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="18" r="5" fill="currentColor"/></svg>`,
  },
  {
    id: "brand-udes",
    cat: "brands",
    catLabel: "ACADEMIA · UDES",
    name: "UDES · CREATIVA",
    role: "Mercadeo y Publicidad · Congresos Creativa Versión Estelar 2024 & 2025",
    accent: "#22d3ee",
    svg: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 25l22-11 22 11-22 11-22-11z" stroke="#22d3ee" stroke-width="3.2" stroke-linejoin="round"/><path d="M18 30v14c0 4 6 8 14 8s14-4 14-8V30" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  },

  // ================= HERRAMIENTAS DE IA =================
  {
    id: "ai-openai",
    cat: "ai",
    catLabel: "IA · CODEX & GPT",
    name: "OPENAI / CODEX",
    role: "Branding CRBRO IA, Automatización con Agentes & Vibe Coding",
    accent: "#10b981",
    img: "/assets/brands/ai/openai.svg",
    invertMono: true,
  },
  {
    id: "ai-claude",
    cat: "ai",
    catLabel: "IA · ANTHROPIC",
    name: "CLAUDE AI",
    role: "Arquitectura Creativa, Guiones Audio-First & Revisión de Código",
    accent: "#f59e0b",
    img: "/assets/brands/ai/claude.svg",
  },
  {
    id: "ai-gemini",
    cat: "ai",
    catLabel: "IA · GOOGLE",
    name: "GOOGLE GEMINI",
    role: "Google AI Professional Certified · Antigravity, Visión & Multimodal",
    accent: "#60a5fa",
    img: "/assets/brands/ai/gemini.svg",
  },
  {
    id: "ai-elevenlabs",
    cat: "ai",
    catLabel: "IA · VOZ NEURONAL",
    name: "ELEVENLABS V4",
    role: "Voz Real de MOON IA & Locuciones Emocionales para Reels CRBRO IA",
    accent: "#f8fafc",
    svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="20" y="14" width="8" height="36" rx="2.5" fill="currentColor"/><rect x="36" y="14" width="8" height="36" rx="2.5" fill="currentColor"/></svg>`,
  },
  {
    id: "ai-midjourney",
    cat: "ai",
    catLabel: "IA · ARTE VISUAL",
    name: "MIDJOURNEY",
    role: "Exploración de Dirección de Arte, Concept Art & Referencias 3D",
    accent: "#38bdf8",
    img: "/assets/brands/ai/midjourney.svg",
    invertMono: true,
  },
  {
    id: "ai-kling",
    cat: "ai",
    catLabel: "IA · VIDEO GEN",
    name: "KLING AI",
    role: "Generación de Planos Cinematográficos IA para Reels & Comerciales",
    accent: "#a855f7",
    img: "/assets/brands/ai/kling.svg",
  },
  {
    id: "ai-flux",
    cat: "ai",
    catLabel: "IA · IMAGEN PRO",
    name: "FLUX PRO",
    role: "Generación Fotorrealista, Mockups de Packaging & Texturas PBR",
    accent: "#e2e8f0",
    img: "/assets/brands/ai/flux.svg",
    invertMono: true,
  },
  {
    id: "ai-deepseek",
    cat: "ai",
    catLabel: "IA · RAZONAMIENTO",
    name: "DEEPSEEK",
    role: "Análisis Técnico, Optimización de Scripts & Flujos Locales",
    accent: "#3b82f6",
    img: "/assets/brands/ai/deepseek.svg",
  },
  {
    id: "ai-grok",
    cat: "ai",
    catLabel: "IA · REAL-TIME",
    name: "GROK AI",
    role: "Tendencias Sociales en Tiempo Real & Investigación de Campañas",
    accent: "#f1f5f9",
    img: "/assets/brands/ai/grok.svg",
    invertMono: true,
  },
  {
    id: "ai-github",
    cat: "ai",
    catLabel: "DEV · PIPELINES",
    name: "GITHUB / CI",
    role: "Repositorios Open-Source, GitHub Pages & Despliegue Automatizado",
    accent: "#c084fc",
    img: "/assets/brands/ai/github.svg",
    invertMono: true,
  },

  // ================= DISEÑO, 3D, VFX & CÓDIGO =================
  {
    id: "tool-ae",
    cat: "design",
    catLabel: "MOTION & VFX · 91%",
    name: "AFTER EFFECTS",
    role: "Animación 2.5D (Night Moon), Mario × Metal Slug, Optical Glow & VFX",
    accent: "#9999ff",
    badgeText: "Ae",
    badgeBg: "#00005b",
    badgeFg: "#9999ff",
  },
  {
    id: "tool-pr",
    cat: "design",
    catLabel: "EDICIÓN · 89%",
    name: "PREMIERE PRO",
    role: "Montaje Comercial, Ritmo de Reels, Color & Mastering Audiovisual",
    accent: "#c084fc",
    badgeText: "Pr",
    badgeBg: "#1a0033",
    badgeFg: "#d896ff",
  },
  {
    id: "tool-ps",
    cat: "design",
    catLabel: "DIRECCIÓN ARTE · 94%",
    name: "PHOTOSHOP",
    role: "Pósters Cinematográficos (Drift Kirby), Retoque & Capas 2.5D",
    accent: "#31a8ff",
    badgeText: "Ps",
    badgeBg: "#001e36",
    badgeFg: "#31a8ff",
  },
  {
    id: "tool-ai",
    cat: "design",
    catLabel: "BRANDING · 93%",
    name: "ILLUSTRATOR",
    role: "Identidades 360° (CRBRO IA, Chevo, IKAR), Vectores & Troqueles",
    accent: "#ff9a00",
    badgeText: "Ai",
    badgeBg: "#330000",
    badgeFg: "#ff9a00",
  },
  {
    id: "tool-blender",
    cat: "design",
    catLabel: "3D & MODELADO · 88%",
    name: "BLENDER 3D",
    role: "Packaging 3D, Escenarios Lo-Fi, Arquitectura & Exportación GLB",
    accent: "#f97316",
    svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="37" cy="36" r="14" stroke="#f97316" stroke-width="5"/><circle cx="37" cy="36" r="5.5" fill="#38bdf8"/><path d="M12 31h16M19 20l14 7M17 44l10-6" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: "tool-d5",
    cat: "design",
    catLabel: "RAYTRACING · 92%",
    name: "D5 RENDER",
    role: "Recorridos Arquitectónicos Fotorrealistas (IKAR & Templo IPUC)",
    accent: "#22d3ee",
    badgeText: "D5",
    badgeBg: "#042331",
    badgeFg: "#22d3ee",
  },
  {
    id: "tool-three",
    cat: "design",
    catLabel: "WEB 3D & AR",
    name: "THREE.JS / WEBGL",
    role: "Escenarios 3D Interactivos en Vivo, Shaders GLSL & WebAR",
    accent: "#d9ff3f",
    svg: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 50L30 10l22 30-40 10z" stroke="#d9ff3f" stroke-width="3.2" stroke-linejoin="round"/><path d="M21 30l11 15 9-20-20 5z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "tool-rust",
    cat: "design",
    catLabel: "PERFORMANCE 60 FPS",
    name: "RUST + WASM",
    role: "Motor de Físicas Compilado a WebAssembly (1.36 KB Zero-Alloc)",
    accent: "#fb923c",
    svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="18" stroke="#fb923c" stroke-width="4" stroke-dasharray="6 4"/><circle cx="32" cy="32" r="10" stroke="currentColor" stroke-width="3"/><text x="32" y="37" text-anchor="middle" fill="#fb923c" font-size="14" font-weight="900" font-family="monospace">Rs</text></svg>`,
  },
  {
    id: "tool-hf",
    cat: "design",
    catLabel: "MOTION PROGRAMADO",
    name: "HYPERFRAMES",
    role: "Pipeline HTML/GSAP/Three.js → MP4 para Reels de Agencia CRBRO IA",
    accent: "#ff4d6d",
    svg: `<svg viewBox="0 0 64 64" fill="none"><rect x="10" y="14" width="44" height="36" rx="6" stroke="#ff4d6d" stroke-width="3.4"/><path d="M27 24l15 8-15 8V24z" fill="#d9ff3f"/></svg>`,
  },
];

const english = {
  "brand-alkosto": ["Brand · Client", "360° BTL campaign · Special worldwide mention at Premios Élite 2025."],
  "brand-ktronix": ["Brand · Client", "Retail campaign · Gran Prix Plata at Premios Élite 2024."],
  "brand-crbro": ["Own brand · AI", "Founder. Brand identity, website, Academy and AI reels."],
  "brand-ikar": ["Client", "Metallic 3D identity, architectural walkthroughs and VFX time-lapse reels."],
  "brand-chevo": ["Client", "Brand guidelines, merchandise and die-cut packaging in 3D."],
  "brand-sip": ["Client", "Ninth anniversary reel and digital advertising for Servicios Inmobiliarios Profesionales."],
  "brand-mitos": ["Audiovisual project", "Editorial art direction, sonic identity and animated podcast intro."],
  "brand-vibra": ["Agency · UDES", "Art direction and integrated campaigns for Premios Élite 2024–2025."],
  "brand-udes": ["Academia · UDES", "Marketing and advertising for the 2024 and 2025 Creativa conferences."],
  "ai-openai": ["AI · Codex & GPT", "CRBRO IA branding, agent automation and creative coding."],
  "ai-claude": ["AI · Anthropic", "Creative planning, audio scripts and code reviews."],
  "ai-gemini": ["AI · Google", "Google AI Professional Certificate, Antigravity and multimodal work."],
  "ai-elevenlabs": ["AI · Voice", "MOON’s voice and voice-overs for CRBRO IA reels."],
  "ai-midjourney": ["AI · Visual art", "Art direction, concept art and visual references for 3D."],
  "ai-kling": ["AI · Video", "Cinematic shots for reels and commercials."],
  "ai-flux": ["AI · Images", "Photorealistic images, packaging mockups and PBR textures."],
  "ai-deepseek": ["AI · Reasoning", "Technical analysis, script optimization and local workflows."],
  "ai-grok": ["AI · Real time", "Social trends and campaign research."],
  "ai-github": ["Dev · Pipelines", "Open source, GitHub Pages and automated deployments."],
  "tool-ae": ["Motion & VFX · 91%", "2.5D animation for Night Moon, optical glow and visual effects."],
  "tool-pr": ["Editing · 89%", "Commercial edits, pacing, color and mastering for reels."],
  "tool-ps": ["Art direction · 94%", "Cinematic posters, retouching and 2.5D layers."],
  "tool-ai": ["Branding · 93%", "Brand identities, vector artwork and packaging dielines."],
  "tool-blender": ["3D modeling · 88%", "Packaging, lo-fi environments, architecture and GLB exports."],
  "tool-d5": ["Ray tracing · 92%", "Photorealistic architectural walkthroughs for IKAR and IPUC."],
  "tool-three": ["3D web & AR", "Interactive 3D scenes, GLSL shaders and WebAR."],
  "tool-rust": ["Performance", "Spring physics compiled to WebAssembly."],
  "tool-hf": ["Motion design", "HTML, GSAP and Three.js animations for CRBRO IA reels."],
};

const shortNames = {
  "brand-ikar": "IKAR", "brand-chevo": "CHEVO", "brand-sip": "SIP",
  "brand-vibra": "VIBRA", "brand-udes": "UDES", "ai-openai": "OPENAI",
  "ai-claude": "CLAUDE", "ai-gemini": "GEMINI", "ai-elevenlabs": "ELEVENLABS",
  "ai-github": "GITHUB", "tool-three": "THREE.JS", "tool-rust": "RUST",
};

// Las siluetas provienen de los mismos SVG e iniciales del portafolio.
// Solo se muestrean al cargar el logo o cambiar el del monitor grande.
const pad = 2;
const levels = 16;

function surface(width, height = width) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d");
}

async function maskFor(item) {
  const ctx = surface(288);
  if (item.img || item.svg) {
    const img = new Image();
    img.src = item.img || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      item.svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" color="#fff" ')
    );
    try {
      await img.decode();
      const ratio = img.naturalWidth / img.naturalHeight;
      const width = 288 * Math.min(1, ratio);
      const height = 288 * Math.min(1, 1 / ratio);
      ctx.drawImage(img, (288 - width) / 2, (288 - height) / 2, width, height);
      const pixels = ctx.getImageData(0, 0, 288, 288).data;
      let x0 = 288, x1 = 0, y0 = 288, y1 = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 40) continue;
        const x = (i / 4) % 288, y = Math.floor(i / 1152);
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 > x0 && y1 > y0) return { image: ctx.canvas, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    } catch {
      // Si una imagen falla, las iniciales y la ficha siguen disponibles.
      ctx.clearRect(0, 0, 288, 288);
    }
  }

  const letters = item.badgeText || item.name.slice(0, 2);
  ctx.lineWidth = 13;
  ctx.strokeStyle = "#ea4748";
  ctx.beginPath();
  ctx.roundRect(14, 14, 260, 260, 44);
  ctx.stroke();
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 160px Arial, sans-serif";
  ctx.fillText(letters, 144, 153, 220);
  return { image: ctx.canvas, x0: 0, y0: 0, w: 288, h: 288, fallback: !item.badgeText };
}

// Cada fila del atlas es un nivel de encendido. Las columnas recorren
// el color del fósforo hasta el blanco cálido del frente de barrido.
const atlases = new Map();
function atlasFor(color, cell) {
  const key = color + "/" + cell;
  if (atlases.has(key)) return atlases.get(key);
  const ctx = surface(cell * levels);
  const rgb = color.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16));
  for (let i = 0; i < levels; i++) {
    const t = i / (levels - 1);
    const tint = rgb.map((v, k) => Math.round(v * (1 - t) + [255, 249, 239][k] * t));
    for (let j = 0; j < levels; j++) {
      const exposure = (j + 1) / levels;
      const x = (i + .5) * cell, y = (j + .5) * cell;
      const light = ctx.createRadialGradient(x, y, 0, x, y, cell / 2);
      light.addColorStop(0, `rgba(${tint},${exposure})`);
      light.addColorStop(.62, `rgba(${tint},${exposure * .94})`);
      light.addColorStop(.81, `rgba(${tint},${exposure * (cell === 4 ? .48 : .22)})`);
      light.addColorStop(1, `rgba(${tint},${cell === 4 ? exposure * .3 : 0})`);
      ctx.fillStyle = light;
      ctx.fillRect(i * cell, j * cell, cell, cell);
    }
  }
  const pixels = ctx.getImageData(0, 0, cell * levels, cell * levels);
  const atlas = new Uint32Array(pixels.data.buffer);
  atlases.set(key, atlas);
  return atlas;
}

// En la cuadrícula se usa el emblema de cada marca horizontal. El monitor
// conserva el SVG completo y tiene resolución para mostrar la palabra.
function emblem(id) {
  const ctx = surface(64);
  ctx.fillStyle = "#ff3636";
  if (id === "brand-alkosto") {
    ctx.fill(new Path2D("M6 2H63L49 62H6Q1 62 1 57V7Q1 2 6 2Z"));
    ctx.font = "900 50px Arial, sans-serif";
    ctx.fillStyle = "white";
    ctx.fillText("A", 11, 49);
  } else {
    ctx.fill(new Path2D("M1 4H22L34 32L22 60H1L13 32Z"));
    ctx.fillStyle = "white";
    ctx.fill(new Path2D("M42 4H63L51 32L63 60H42L30 32Z"));
  }
  return { image: ctx.canvas, x0: 0, y0: 0, w: 64, h: 64 };
}

function matrixFor(canvas, source, item, large = false, smallScreen = false) {
  const compact = !large && !source.fallback && ["brand-alkosto", "brand-ktronix"].includes(item.id);
  const mask = compact ? emblem(item.id) : source;
  const wide = mask.w / mask.h > 2;
  const n = wide ? 105 : (large ? 46 : 23);
  const dim = n + pad * 2;
  const grid = surface(dim);
  const fit = n / Math.max(mask.w, mask.h);
  const w = mask.w * fit, h = mask.h * fit;
  grid.imageSmoothingQuality = "high";
  grid.drawImage(mask.image, mask.x0, mask.y0, mask.w, mask.h, (dim - w) / 2, (dim - h) / 2, w, h);
  const pixels = grid.getImageData(0, 0, dim, dim).data;
  // Al reducir una marca horizontal a ~100 px, varios puntos caen en un
  // mismo píxel. Muestra su color central para evitar muaré en las letras.
  const pitch = wide && smallScreen ? 1 : (!large && smallScreen && devicePixelRatio < 1.5 ? 4 : 8);
  const trim = wide ? Math.max(0, Math.floor((dim - h) / 2) - pad) : 0;
  const dots = [];
  for (let i = 0; i < dim * dim; i++) {
    const alpha = pixels[i * 4 + 3] / 255;
    if (alpha < .105) continue;
    const x = i % dim, y = Math.floor(i / dim);
    const dx = (x + .5 - dim / 2) / n, dy = (y + .5 - dim / 2) / n;
    const white = Math.min(pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]) > (wide ? 145 : 202);
    const contrast = wide && !white ? .34 : 1;
    const ink = white && (wide || compact || !!item.svg || !!item.badgeText) ||
      (item.id === "brand-chevo" && pixels[i * 4 + 1] > 175) ||
      (item.id === "tool-blender" && pixels[i * 4 + 2] > 190) ||
      (item.id === "brand-crbro" && dx > .14 && dy < 0);
    dots.push({
      x: x * pitch, y: (y - trim) * pitch, gain: Math.sqrt(alpha) * contrast,
      ink, dx, dy, radius: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) / (2 * Math.PI) + .5
    });
  }
  canvas.width = dim * pitch;
  canvas.height = (dim - trim * 2) * pitch;
  canvas.classList.toggle("lev-wide", wide);
  canvas.dataset.source = mask.fallback ? "fallback" : "logo";
  const ctx = canvas.getContext("2d");
  const frame = ctx.createImageData(canvas.width, canvas.height);
  return { ctx, dots, item, large, frame, pitch, pixels: new Uint32Array(frame.data.buffer) };
}

// Barrido diagonal, radar, ondas y espejo vertical. El desplazamiento y
// la cadencia varían por logo, sin mover el área de interacción.
function illuminate(matrix, index, seconds, color, pulse, active) {
  const { ctx, dots, item, large, frame, pitch, pixels } = matrix;
  const cell = pitch === 1 ? 4 : pitch;
  const atlas = atlasFor(color ? item.accent : "#ff2938", cell);
  const period = 1.75 + (index % 4) * .28;
  const phase = (seconds / period + index * .379) % 1;
  const mode = index % 5;
  const base = active || large ? .94 : .77;
  const breath = Math.sin(phase * Math.PI * 2) * .08;
  const stride = frame.width;
  pixels.fill(0);
  // Un ciclo corto por logo. Los destellos cierran el dibujo por filas,
  // alternan dos campos o desplazan una franja sin mover la retícula.
  const flick = Math.max(0, 1 - Math.abs(phase - .58) * 8);
  const rows = Math.round((large ? 8 : 4) * flick * flick);
  for (const d of dots) {
    let position;
    switch (mode) {
      case 0: position = d.dy * .24 + d.dx * .74 + .5; break;
      case 1: position = d.angle; break;
      case 2: position = d.dx * .6 - d.dy * .32 + .5; break;
      case 3: position = d.radius * 1.25; break;
      default: position = Math.abs(d.dy) * 1.45 + .09;
    }
    const distance = Math.abs(position - phase);
    const front = Math.max(0, 1 - Math.min(distance, 1 - distance) * 5.2);
    // Breve caída de intensidad detrás del barrido, como el decaimiento del fósforo.
    const trail = Math.max(0, 1 - Math.abs((phase - position + 1) % 1 - .22) * 7);
    const signal = Math.max(front, pulse);
    const brightness = Math.min(1, base + breath + signal * .45 - trail * .24);
    const ink = d.ink ? .85 + .15 * signal : .98 * signal ** 1.45;
    const light = Math.round(ink * (levels - 1));
    const exposure = Math.round(brightness * d.gain * (levels - 1));
    let x = d.x, y = d.y;
    if (rows) {
      if (mode === 1) y -= Math.round(rows * d.dy) * pitch;
      if (mode === 3 && Math.abs(d.dy - .08) < .09) x -= Math.ceil(rows / 2) * pitch;
      if (mode === 4) x -= Math.round(rows * d.dx) * pitch;
    }
    // Un volcado por logo, sin llamadas al compositor por cada punto.
    let src = (exposure * cell * levels + light) * cell;
    if (x < 0 || x >= stride) continue;
    let dest = y * stride + x;
    if (pitch === 1) {
      pixels[dest] = atlas[src + (cell / 2) * (cell * levels + 1)];
      continue;
    }
    for (let row = 0; row < cell; row++) {
      for (let j = 0; j < cell; j++) pixels[dest + j] = atlas[src + j];
      src += cell * levels;
      dest += stride;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

const number = value => String(value).padStart(2, "0");

export class LevitatingLogosStageController {
  constructor({ stageEl, soundEngine } = {}) {
    if (!stageEl) return;
    this.root = stageEl;
    this.sound = soundEngine;
    const find = selector => stageEl.querySelector(selector);
    this.field = find("#levitating-logos-field");
    this.display = find(".lev-detail");
    this.filters = [...stageEl.querySelectorAll("[data-logo-filter]")];
    this.caption = find("#logos-inspector-cat");
    this.name = find("#logos-inspector-name");
    this.role = find("#logos-inspector-role");
    this.channel = find("#lev-channel");
    this.total = find("#logos-active-count");
    this.pauseBtn = find("#btn-logos-pause");
    this.colorBtn = find("#btn-logos-color");
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.paused = this.motion.matches;
    this.compact = matchMedia("(max-width: 950px), (max-height: 550px)");
    this.compact.addEventListener("change", () => {
      this.cards.filter(card => card.mask).forEach(card => this.prepareLogo(card));
      this.updateDetail();
      this.paint();
    });
    this.color = true;
    this.clock = 0;
    this.pulseStart = -10;
    this.frame = 0;
    this.visible = false;
    this.cards = LEVITATING_LOGOS.map((item, index) => this.addLogo(item, index));
    this.filters.forEach(btn => {
      const cat = btn.dataset.logoFilter;
      btn.querySelector("sup").textContent = number(this.cards.filter(c => cat === "all" || c.item.cat === cat).length);
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Enter");
        this.filter(cat);
      });
    });
    this.root.querySelectorAll("[data-step]").forEach(btn => {
      btn.addEventListener("click", () => this.step(Number(btn.dataset.step)));
    });
    this.field.addEventListener("keydown", event => {
      const { key } = event;
      if (key === "ArrowRight" || key === "ArrowLeft") {
        event.preventDefault();
        this.step(key === "ArrowRight" ? 1 : -1);
        this.selected.button.focus({ preventScroll: true });
      }
    });
    this.pauseBtn.addEventListener("click", () => this.setPause(!this.paused));
    this.motion.addEventListener("change", () => this.setPause(this.motion.matches));
    this.colorBtn.addEventListener("click", () => {
      this.color = !this.color;
      this.colorBtn.setAttribute("aria-pressed", String(!this.color));
      this.updateHalos();
      this.paint();
    });
    find("#btn-logos-antigrav").addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.pulseStart = this.clock;
      if (this.paused) {
        this.clock += .18;
        this.paint();
      }
    });

    this.selected = this.cards.find(c => c.item.id === "brand-crbro") || this.cards[0];
    this.filter("all");
    this.translate();
    window.addEventListener("portfolio-lang-change", () => this.translate());
    // Mobile scroll snapping may queue both an exit and an entry before the
    // observer runs. Use the final position, including on a restored tab.
    const syncVisibility = () => {
      const rect = stageEl.getBoundingClientRect();
      const next = !document.hidden && rect.bottom > 0 && rect.top < innerHeight;
      if (next === this.visible) return;
      this.visible = next;
      if (next && !this.loading) this.loadMarks();
      this.syncLoop();
    };
    document.addEventListener("visibilitychange", syncVisibility);
    document.addEventListener("scrollend", syncVisibility, true);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(syncVisibility).observe(stageEl);
    } else {
      document.addEventListener("scroll", syncVisibility, { capture: true, passive: true });
    }
    syncVisibility();
  }

  addLogo(item, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lev-logo-card";
    button.dataset.logoId = item.id;
    button.dataset.cat = item.cat;
    button.setAttribute("aria-label", item.name);
    button.setAttribute("aria-pressed", "false");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const title = document.createElement("span");
    title.textContent = shortNames[item.id] || item.name;
    button.append(canvas, title);
    this.field.append(button);
    const card = { item, index, button, canvas };
    button.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") {
        this.sound?.playHoverBlip();
        this.select(card);
      }
    });
    button.addEventListener("focus", () => this.select(card));
    button.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.select(card);
      if (!this.paused) this.pulseStart = this.clock;
    });
    return card;
  }

  updateHalos() {
    this.cards.forEach(({ canvas, item }) => canvas.style.setProperty("--halo",
      this.color ? item.accent + "96" : "#ff28348c"));
    this.display.style.setProperty("--halo", this.color ? this.selected.item.accent + "96" : "#ff28348c");
  }

  prepareLogo(card) {
    card.matrix = matrixFor(card.canvas, card.mask, card.item, false, this.compact.matches);
  }

  async loadMarks() {
    this.loading = true;
    await Promise.all(this.cards.map(async card => {
      card.mask = await maskFor(card.item);
      this.prepareLogo(card);
      if (card === this.selected) this.updateDetail();
    }));
    this.paint();
  }

  translate() {
    this.en = document.documentElement.lang === "en";
    for (const el of this.root.querySelectorAll("[data-en]")) {
      el.dataset.es ??= el.textContent;
      el.textContent = this.en ? el.dataset.en : el.dataset.es;
    }
    for (const el of this.root.querySelectorAll("[data-label-en]")) {
      el.dataset.labelEs ??= el.getAttribute("aria-label");
      el.setAttribute("aria-label", this.en ? el.dataset.labelEn : el.dataset.labelEs);
    }
    this.setPause(this.paused);
    this.describe();
  }

  filter(filter) {
    this.field.dataset.filter = filter;
    for (const btn of this.filters) btn.setAttribute("aria-pressed", String(btn.dataset.logoFilter === filter));
    this.filtered = this.cards.filter(c => filter === "all" || c.item.cat === filter);
    this.cards.forEach(card => { card.button.hidden = !this.filtered.includes(card); });
    this.total.textContent = number(this.filtered.length);
    this.select(this.filtered.includes(this.selected) ? this.selected : this.filtered[0]);
    this.channel.textContent = number(this.filtered.indexOf(this.selected) + 1);
    this.paint();
  }

  step(delta) {
    const list = this.filtered;
    this.select(list[(list.indexOf(this.selected) + delta + list.length) % list.length]);
  }

  select(card) {
    if (this.selected === card && card.button.getAttribute("aria-pressed") === "true") return;
    this.selected?.button.setAttribute("aria-pressed", "false");
    this.selected = card;
    card.button.setAttribute("aria-pressed", "true");
    if (this.visible && !this.paused && !this.motion.matches) {
      card.button.animate([
        { transform: "scale(.94)", opacity: .72 },
        { transform: "scale(1)", opacity: 1 },
      ], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    this.channel.textContent = number(this.filtered.indexOf(card) + 1);
    this.describe();
    this.updateHalos();
    this.updateDetail();
    this.paint();
  }

  describe() {
    const item = this.selected.item;
    const [cat, role] = this.en ? english[item.id] : [item.catLabel, item.role];
    this.caption.textContent = cat.toUpperCase();
    this.name.textContent = item.name;
    this.role.textContent = role;
  }

  updateDetail() {
    const { item, mask } = this.selected;
    this.detail = mask ? matrixFor(this.display, mask, item, true, this.compact.matches) : null;
  }

  setPause(paused) {
    this.paused = paused;
    this.pauseBtn.setAttribute("aria-pressed", String(paused));
    this.pauseBtn.querySelector("span").textContent = paused
      ? (this.en ? "Play" : "Seguir") : (this.en ? "Pause" : "Pausa");
    this.syncLoop();
  }

  syncLoop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.visible || document.hidden) return;
    this.paint();
    if (!this.paused) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  tick = now => {
    if (now - this.last >= 1000 / 24 - 1) {
      this.clock += Math.min(.08, (now - this.last) / 1000);
      this.last = now;
      this.paint();
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  paint() {
    if (!this.visible || document.hidden) return;
    const elapsed = this.clock - this.pulseStart;
    for (const card of this.filtered) {
      if (!card.matrix) continue;
      const { index, matrix } = card;
      const delay = Math.abs(index - this.selected.index) * .028;
      const wave = Math.max(0, 1 - Math.abs(elapsed - delay - .22) / .22);
      const active = card === this.selected;
      illuminate(matrix, index, this.clock, this.color, wave, active);
      if (active && this.detail) {
        illuminate(this.detail, index, this.clock, this.color, wave, true);
      }
    }
  }
}
