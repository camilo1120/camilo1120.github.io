/**
 * STAGE 14 (#stage-14-levitating-logos): ECOSISTEMA EN GRAVEDAD CERO
 * Logos reales levitando con físicas suaves GPU (Marcas & Clientes trabajados +
 * Herramientas de IA + Software de Diseño, 3D, VFX y Código Web 3D).
 * - Pausado automático por IntersectionObserver cuando está fuera de pantalla (0% CPU idle).
 * - Filtro instantáneo por categoría + Inspector interactivo + Onda Anti-Gravedad.
 */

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
    catLabel: "MOTION & VFX · 100%",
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
    catLabel: "EDICIÓN · 100%",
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
    catLabel: "DIRECCIÓN ARTE · 100%",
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
    catLabel: "BRANDING · 100%",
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
    catLabel: "3D & MODELADO · 95%",
    name: "BLENDER 3D",
    role: "Packaging 3D, Escenarios Lo-Fi, Arquitectura & Exportación GLB",
    accent: "#f97316",
    svg: `<svg viewBox="0 0 64 64" fill="none"><circle cx="37" cy="36" r="14" stroke="#f97316" stroke-width="5"/><circle cx="37" cy="36" r="5.5" fill="#38bdf8"/><path d="M12 31h16M19 20l14 7M17 44l10-6" stroke="#f97316" stroke-width="4.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: "tool-d5",
    cat: "design",
    catLabel: "RAYTRACING · 100%",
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

export class LevitatingLogosStageController {
  constructor({ stageEl, soundEngine } = {}) {
    this.stageEl = stageEl;
    this.sound = soundEngine;
    this.activeFilter = "all";
    this.cards = [];
    this.isVisible = false;
    this.rafId = 0;
    this.pointer = { x: 0, y: 0, active: false };
    this.pulseUntil = 0;
    this.reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false;

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    this.fieldEl = this.stageEl.querySelector("#levitating-logos-field");
    this.filterBtns = Array.from(this.stageEl.querySelectorAll("[data-logo-filter]"));
    this.pulseBtn = this.stageEl.querySelector("#btn-logos-antigrav");
    this.inspBadge = this.stageEl.querySelector("#logos-inspector-cat");
    this.inspTitle = this.stageEl.querySelector("#logos-inspector-name");
    this.inspRole = this.stageEl.querySelector("#logos-inspector-role");
    this.countEl = this.stageEl.querySelector("#logos-active-count");

    this.renderCards();
    this.bindEvents();
    this.observeVisibility();
    this.inspectItem(LEVITATING_LOGOS[2]); // Default highlight: CRBRO IA
  }

  renderCards() {
    if (!this.fieldEl) return;
    this.fieldEl.innerHTML = "";
    this.cards = [];

    LEVITATING_LOGOS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lev-logo-pod lev-logo-pod--${item.cat}`;
      btn.setAttribute("data-cat", item.cat);
      btn.setAttribute("data-logo-id", item.id);
      btn.style.setProperty("--pod-accent", item.accent);

      let markHtml = "";
      if (item.img) {
        markHtml = `<img src="${item.img}" alt="${item.name}" loading="lazy" decoding="async" class="lev-logo-img${item.invertMono ? " is-mono-invert" : ""}" draggable="false" />`;
      } else if (item.badgeText) {
        markHtml = `<span class="lev-logo-adobe-tile" style="background:${item.badgeBg};color:${item.badgeFg};border-color:${item.badgeFg}">${item.badgeText}</span>`;
      } else if (item.svg) {
        markHtml = `<span class="lev-logo-svg" aria-hidden="true">${item.svg}</span>`;
      }

      btn.innerHTML = `
        <span class="lev-pod-shine" aria-hidden="true"></span>
        <span class="lev-pod-cat">${item.catLabel}</span>
        <span class="lev-pod-mark">${markHtml}</span>
        <strong class="lev-pod-name">${item.name}</strong>
        <span class="lev-pod-shadow" aria-hidden="true"></span>
      `;

      btn.addEventListener("mouseenter", () => {
        this.sound?.playHoverBlip();
        this.inspectItem(item);
      });
      btn.addEventListener("focus", () => this.inspectItem(item));
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Enter");
        this.inspectItem(item);
        btn.classList.remove("is-popped");
        void btn.offsetWidth;
        btn.classList.add("is-popped");
        setTimeout(() => btn.classList.remove("is-popped"), 420);
      });

      this.fieldEl.append(btn);
      this.cards.push({
        el: btn,
        shadowEl: btn.querySelector(".lev-pod-shadow"),
        item,
        phaseY: (idx * 0.87) % (Math.PI * 2),
        phaseR: (idx * 1.31) % (Math.PI * 2),
        speedY: 1.35 + (idx % 5) * 0.22,
        ampY: 7.5 + (idx % 4) * 2.6,
        ampR: 1.6 + (idx % 3) * 0.7,
        depth: 0.55 + (idx % 4) * 0.22,
      });
    });

    this.applyFilter("all");
  }

  inspectItem(item) {
    if (!item) return;
    if (this.inspBadge) {
      this.inspBadge.textContent = item.catLabel;
      this.inspBadge.style.background = item.accent;
    }
    if (this.inspTitle) this.inspTitle.textContent = item.name;
    if (this.inspRole) this.inspRole.textContent = item.role;
    this.cards.forEach((c) => {
      c.el.classList.toggle("is-selected", c.item.id === item.id);
    });
  }

  applyFilter(filter) {
    this.activeFilter = filter;
    let visibleCount = 0;
    this.cards.forEach((c) => {
      const show = filter === "all" || c.item.cat === filter;
      c.el.hidden = !show;
      if (show) visibleCount += 1;
    });
    if (this.countEl) {
      this.countEl.textContent = `${visibleCount} LOGOS EN ÓRBITA`;
    }
    this.filterBtns.forEach((btn) => {
      const active = btn.getAttribute("data-logo-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  triggerAntiGravityWave() {
    this.pulseUntil = performance.now() + 1450;
    this.sound?.playKeyDown(" ");
  }

  bindEvents() {
    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Enter");
        this.applyFilter(btn.getAttribute("data-logo-filter") || "all");
      });
    });

    this.pulseBtn?.addEventListener("click", () => this.triggerAntiGravityWave());

    this.stageEl.addEventListener(
      "pointermove",
      (e) => {
        if (!this.isVisible) return;
        const r = this.stageEl.getBoundingClientRect();
        if (!r.width || !r.height) return;
        this.pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        this.pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        this.pointer.active = true;
      },
      { passive: true }
    );

    this.stageEl.addEventListener("pointerleave", () => {
      this.pointer.active = false;
    });
  }

  observeVisibility() {
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    const resume = () => {
      if (!this.rafId && this.isVisible && document.visibilityState === "visible" && !this.reducedMotion) {
        this.rafId = requestAnimationFrame(this.tick);
      }
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible) {
            resume();
          } else if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
          }
        },
        { root: scrollRoot, threshold: 0.04 }
      ).observe(this.stageEl);
    } else {
      this.isVisible = true;
      resume();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        resume();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });
  }

  tick = (now) => {
    if (!this.isVisible || document.visibilityState !== "visible") {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.tick);

    const t = now * 0.001;
    const waveBoost = now < this.pulseUntil ? Math.sin(((this.pulseUntil - now) / 1450) * Math.PI) : 0;
    const px = this.pointer.active ? this.pointer.x : 0;
    const py = this.pointer.active ? this.pointer.y : 0;

    for (let i = 0; i < this.cards.length; i++) {
      const c = this.cards[i];
      if (c.el.hidden) continue;

      const wave = waveBoost * Math.sin(t * 9 - i * 0.45) * 14;
      const floatY = Math.sin(t * c.speedY + c.phaseY) * c.ampY - wave;
      const floatX = Math.cos(t * (c.speedY * 0.65) + c.phaseR) * 3.2 - px * 10 * c.depth;
      const tilt = Math.sin(t * (c.speedY * 0.8) + c.phaseR) * c.ampR + px * 2.2 * c.depth;
      const liftY = floatY - py * 7 * c.depth;

      c.el.style.transform = `translate3d(${floatX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

      if (c.shadowEl) {
        const sScale = Math.max(0.62, Math.min(1.16, 0.92 + floatY * 0.015));
        c.shadowEl.style.transform = `translateX(-50%) scaleX(${sScale.toFixed(2)})`;
      }
    }
  };
}
