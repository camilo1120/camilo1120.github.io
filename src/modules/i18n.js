/**
 * BILINGUAL ENGINE (ES / EN) WITH AUTOMATIC BROWSER LANGUAGE DETECTION
 * Priority:
 *  1. Explicit URL parameter (?lang=en | ?lang=es)
 *  2. Explicit user manual choice saved in localStorage ('camilo_portfolio_lang')
 *  3. Browser preference via navigator.languages / navigator.language
 *     (es* -> Spanish, en* or international non-Spanish -> English)
 */

const STORAGE_KEY = "camilo_portfolio_lang";

export function detectInitialLanguage() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = (params.get("lang") || "").toLowerCase().trim();
    if (urlLang === "en" || urlLang === "es") {
      return urlLang;
    }
  } catch (_e) {
    // Ignore URL parsing issues
  }

  try {
    const saved = (localStorage.getItem(STORAGE_KEY) || "").toLowerCase().trim();
    if (saved === "en" || saved === "es") {
      return saved;
    }
  } catch (_e) {
    // Ignore storage issues
  }

  if (typeof navigator !== "undefined") {
    const list =
      Array.isArray(navigator.languages) && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || "es"];

    const normalized = list
      .map((l) => String(l || "").toLowerCase().trim())
      .filter(Boolean);

    if (normalized.length > 0) {
      const primary = normalized[0];
      if (primary.startsWith("es")) return "es";
      if (primary.startsWith("en")) return "en";

      // Non-ES / non-EN browser: check if Spanish appears before English in fallback list
      const esIdx = normalized.findIndex((l) => l.startsWith("es"));
      const enIdx = normalized.findIndex((l) => l.startsWith("en"));
      if (esIdx !== -1 && (enIdx === -1 || esIdx < enIdx)) {
        return "es";
      }
      return "en";
    }
  }

  return "es";
}

// Non-destructive cache of original Spanish DOM content for 100% lossless ES <-> EN toggling
const originalCache = new WeakMap();

function rememberOriginals(el) {
  if (!el || originalCache.has(el)) return;
  originalCache.set(el, {
    html: el.innerHTML,
    text: el.textContent,
    placeholder: el.getAttribute("placeholder"),
    title: el.getAttribute("title"),
    ariaLabel: el.getAttribute("aria-label"),
  });
}

function setHtml(selector, enHtml, lang) {
  const el =
    typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!el) return;
  rememberOriginals(el);
  const orig = originalCache.get(el);
  el.innerHTML = lang === "en" ? enHtml : orig.html;
}

function setText(selector, enText, lang) {
  const el =
    typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!el) return;
  rememberOriginals(el);
  const orig = originalCache.get(el);
  el.textContent = lang === "en" ? enText : orig.text;
}

function setAttr(selector, attr, enVal, lang) {
  const el =
    typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!el) return;
  rememberOriginals(el);
  const orig = originalCache.get(el);
  const key =
    attr === "placeholder"
      ? "placeholder"
      : attr === "title"
        ? "title"
        : "ariaLabel";
  const val = lang === "en" ? enVal : orig[key];
  if (val !== null && val !== undefined) {
    el.setAttribute(attr, val);
  }
}

export class PortfolioI18nController {
  constructor({ onLanguageChange } = {}) {
    this.lang = detectInitialLanguage();
    this.onLanguageChange = onLanguageChange;
    this.railToggleBtn = document.getElementById("btn-lang-toggle");
    this.heroToggleBtn = document.getElementById("btn-hero-lang-toggle");
    this.heroLangBadge = document.getElementById("hero-lang-badge");
    this.heroLangLabel = document.getElementById("hero-lang-label");

    this.bindEvents();
    this.applyLanguage(this.lang, { persist: false });
  }

  bindEvents() {
    const toggle = () => {
      const next = this.lang === "es" ? "en" : "es";
      this.applyLanguage(next, { persist: true });
    };
    this.railToggleBtn?.addEventListener("click", toggle);
    this.heroToggleBtn?.addEventListener("click", toggle);
  }

  syncSwitchButtons() {
    if (this.railToggleBtn) {
      this.railToggleBtn.querySelectorAll("[data-lang-opt]").forEach((span) => {
        span.classList.toggle(
          "is-active",
          span.getAttribute("data-lang-opt") === this.lang
        );
      });
    }
    if (this.heroLangBadge) {
      this.heroLangBadge.textContent = this.lang.toUpperCase();
    }
    if (this.heroLangLabel) {
      this.heroLangLabel.textContent = this.lang === "en" ? "LANG: EN" : "ES / EN";
    }
  }

  applyLanguage(lang, { persist = false } = {}) {
    const target = lang === "en" ? "en" : "es";
    this.lang = target;

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch (_e) {
        // Ignore storage errors
      }
    }

    document.documentElement.lang = target;
    document.title =
      target === "en"
        ? "MULTIVERSE ROOM — Camilo Álvarez 3D Web Portfolio | 3D, VFX, Advertising & AI"
        : "MULTIVERSE ROOM — Portafolio Web Camilo Álvarez | 3D, VFX, Publicidad & IA";

    this.syncSwitchButtons();

    // =========================================================================
    // STAGE 01: PORTADA INTERACTIVA
    // =========================================================================
    setText("#stage-01-portada .game-badge-tag", "STAGE 01 // COVER", target);
    setText(
      "#stage-01-portada .game-sub-banner span",
      "INTERACTIVE 3D WEB PORTFOLIO — CAMILO ÁLVAREZ",
      target
    );
    setText(
      "#stage-01-portada .game-role-ribbon span",
      "MARKETING & ADVERTISING · 3D ART DIRECTION · MOTION VFX & AI",
      target
    );
    setText("#btn-hero-fast-cases .game-btn-label", "CASES & REELS", target);
    setText("#btn-hero-download-cv .game-btn-label", "DOWNLOAD CV PDF", target);
    setText("#btn-enter-stage-02 .game-btn-label", "EXPLORE PORTFOLIO ↓", target);
    setText(
      "#stage-01-portada .hud-hint-text",
      "MOVE CURSOR OR CLICK TO BLINK · SCROLL TO EXPLORE 13 INTERACTIVE STAGES",
      target
    );

    // =========================================================================
    // STAGE 02: PERSONA COMMAND HUB
    // =========================================================================
    setText(
      "#stage-03-persona-hub .persona-eyebrow span:last-child",
      "STAGE 02 // COMMAND HUB · 12 PRO TOOLS & STACK",
      target
    );
    setText("#btn-back-stage01 span:last-child", "STAGE 01 · COVER", target);
    setText("#btn-go-stage04 span:last-child", "STAGE 03 // SERVICES ↓", target);

    // =========================================================================
    // STAGE 03: SERVICIOS CREATIVOS & SOCIAL PROOF
    // =========================================================================
    setText(
      "#stage-07-petdex .stage07-eyebrow-line span:last-child",
      "STAGE 03 // CREATIVE SERVICES & VALUE PROPOSITION",
      target
    );
    setHtml(
      "#stage-07-petdex .stage07-giant-title",
      `<span class="title-line-cream">IDEAS THAT</span><span class="title-line-coral">BECOME PIECES.</span>`,
      target
    );
    setText(
      "#stage-07-petdex .stage07-room-lead",
      "Strategy, art direction, 3D production, and creative technology to take every brief from commercial insight to a measurable, unforgettable delivery.",
      target
    );
    setText("#btn-stage07-go-pokemon .game-btn-label", "🌿 PIXEL ROOM STAGE 11 ↓", target);
    setText("#btn-back-stage06 span", "↑ STAGE 02 · HUB", target);
    setText("#btn-go-stage08 span", "STAGE 04 // AI & ARSENAL ↓", target);

    // Stage 04 Dedicado: Ecosistema IA, Automatizaciones & El Arsenal de Camilo
    setText(
      "#ai-stage-eyebrow",
      "STAGE 04 // AI ENGINEERING · VIBE CODING · AUTOMATION & 1:1 ADVISORY",
      target
    );
    setHtml(
      "#ai-stage-giant-title",
      `<span class="title-line-cream">AI ECOSYSTEM &amp;</span><span class="title-line-coral" style="background: #a855f7; color: #ffffff">THE ARSENAL.</span>`,
      target
    );
    setText(
      "#ai-stage-lead",
      "Private multi-agent architecture, real-world workflow automation, interactive Vibe Coding, and hands-on 1:1 coaching to ship AI in production.",
      target
    );
    setText("#btn-ai-stage-go-moon .game-btn-label", "🤖 TALK TO MY MOON AI ↓", target);
    setText("#btn-ai-stage-prev span", "↑ STAGE 03 · SERVICES", target);
    setText("#btn-ai-stage-next span", "STAGE 05 // TV REELS ↓", target);

    const serviceTranslations = [
      {
        sel: '[data-service-card="01"]',
        num: "01 / STRATEGY",
        tag: "MARKETING UDES · ROI · FUNNELS",
        title: "MARKETING STRATEGY",
        desc: "Turning market research, consumer psychology, and financial structure into measurable commercial growth plans.",
        chips: [
          "Market Research",
          "Neuromarketing & Consumer",
          "Pricing & Budgets",
          "Negotiation & Geomarketing",
          "International Marketing",
        ],
      },
      {
        sel: '[data-service-card="02"]',
        num: "02 / ADVERTISING",
        tag: "GRAN PRIX SILVER (KTRONIX) · BTL (ALKOSTO)",
        title: "360° & BTL CAMPAIGNS",
        desc: "From semiotics and persuasive copywriting to integrated campaigns, media planning, and award-winning BTL activations.",
        chips: [
          "Brand Identity",
          "Semiotics & Copywriting",
          "BTL / OOH / Guerrilla",
          "Media Planning",
          "Merchandising & Account Planning",
        ],
      },
      {
        sel: '[data-service-card="03"]',
        num: "03 / AUDIOVISUAL",
        tag: "PREMIERE · AFTER EFFECTS · DAVINCI",
        title: "MOTION GRAPHICS & VFX",
        desc: "Direction of photography, audiovisual storytelling, commercial editing, VFX effects, sound design, and high-impact color grading.",
        chips: [
          "Digital Photography",
          "Directing & Storytelling",
          "Editing & Montage",
          "VFX Special Effects",
          "Audio, Radio & Podcast",
        ],
      },
      {
        sel: '[data-service-card="04"]',
        num: "04 / 3D & PACKAGING",
        tag: "BLENDER 88% · D5 RENDER 92%",
        title: "3D PACKAGING & RENDERS",
        desc: "End-to-end digital design, product theory, folding 3D structural dielines, photorealistic architecture, e-commerce, and WebAR.",
        chips: [
          "Digital Design I–V",
          "3D Packaging & Product",
          "Transmedia Projects",
          "Web & App Design",
          "E-Commerce & WebAR",
        ],
      },
      {
        sel: '[data-service-card="05"]',
        num: "05 / CREATIVE TECH",
        tag: "THREE.JS · WEBGL · AI VOICE AGENTS",
        title: "CREATIVE WEB & AI LAB",
        desc: "Interactive 3D sites, digital catalogs, QR menus, WebAR experiences, and custom voice-enabled AI assistants.",
      },
      {
        sel: '[data-service-card="06"]',
        num: "06 / 1:1 AI COACHING",
        tag: "ALL AIs · REAL-WORLD USE CASES",
        title: "PERSONALIZED AI ADVISORY",
        desc: "I teach you step-by-step to master all AI tools tailored to your real use cases (business, marketing, design, video, automation & Vibe Coding): from picking the exact stack to building daily workflows that save hours.",
      },
    ];
    serviceTranslations.forEach((svc) => {
      const card = document.querySelector(svc.sel);
      if (!card) return;
      setText(card.querySelector(".service-num"), svc.num, target);
      setText(card.querySelector(".service-tag"), svc.tag, target);
      setText(card.querySelector(".service-title"), svc.title, target);
      setText(card.querySelector(".service-desc"), svc.desc, target);
      if (svc.chips) {
        const chipEls = card.querySelectorAll(".service-udes-chip");
        svc.chips.forEach((txt, idx) => {
          if (chipEls[idx]) setText(chipEls[idx], txt, target);
        });
      }
    });

    setText("#btn-ai-advisory-whatsapp span", "💬 BOOK 1:1 AI SESSION ↗", target);
    setText(
      "#ai-advisory-format-note",
      "100% hands-on sessions · Online or On-site · For professionals, brands & teams",
      target
    );
    setText('[data-brand-cap="ktronix"]', "ÉLITE 2024 · GRAN PRIX SILVER", target);
    setText('[data-brand-cap="alkosto"]', "ÉLITE 2025 · WORLD BTL MENTION", target);
    setText("#brand-vibra-pill", "⚡ VIBRA CREATIVA AGENCY", target);

    setHtml(
      "#social-proof-clients",
      `<strong>CLIENTS &amp; CREDITS:</strong> KTRONIX · ALKOSTO · VIBRA CREATIVA AGENCY · IKAR CONSTRUCTORA S.A.S. · UDES · GOOGLE AI`,
      target
    );
    setHtml(
      "#social-proof-impact",
      `<strong>COMMERCIAL IMPACT (P-E-R):</strong> GRAN PRIX SILVER 2024 (KTRONIX) · WORLD BTL MENTION 2025 (ALKOSTO &amp; KTRONIX) · +42% VFX RETENTION · -55% 3D PROTOTYPING`,
      target
    );
    setText(
      "#stage07-social-proof-strip .petdex-chip",
      "📄 DOWNLOAD CV PDF (ATS)",
      target
    );

    // =========================================================================
    // STAGE 05: TV RETRO CRT
    // =========================================================================
    setText(
      "#stage-09-crt-tv .crt-eyebrow span:last-child",
      "STAGE 05 // RETRO CRT TV · REELS, MOTION & 3D RENDERS",
      target
    );
    setHtml(
      "#stage-09-crt-tv .crt-stage-headline",
      `<span class="title-line-cream">AUDIOVISUAL</span> <span class="crt-green-inline">CRT TV</span> <span class="title-line-cream">ARCHIVE.</span>`,
      target
    );
    setText("#btn-crt-back-stage08", "↑ STAGE 04 · AI & ARSENAL", target);
    setText("#btn-crt-go-stage10", "STAGE 06 // 3D PACKAGING ↓", target);

    // =========================================================================
    // STAGE 06: PACKAGING LAB 3D
    // =========================================================================
    setText("#btn-back-stage07 span", "↑ STAGE 05 · TV REELS", target);
    setText("#btn-go-stage09 span", "STAGE 07 // 3D AWARDS ↓", target);

    // =========================================================================
    // STAGE 07: SALÓN 3D DE PREMIOS, DIPLOMAS & PÓSTERS
    // =========================================================================
    setText(
      "#stage-09-gallery .stage09-eyebrow span:last-child",
      "STAGE 07 // 3D SHOWROOM · AWARDS, UDES DIPLOMAS & POSTERS",
      target
    );
    setHtml(
      "#stage-09-gallery .stage09-headline",
      `<span class="title-line-cream">3D</span> <span class="title-coral-inline">AWARDS</span> <span class="title-line-cream">&amp; ARTWORKS.</span>`,
      target
    );
    setText(
      '[data-gallery-room="awards"]',
      "🏆 ROOM 01 · 3D AWARDS & DIPLOMAS SHELF (5)",
      target
    );
    setText(
      '[data-gallery-room="posters"]',
      "🖼️ ROOM 02 · 3D POSTERS & BRANDS WALL (6)",
      target
    );
    setText(
      "#stage09-hover-title",
      "3D SHELF · 5 AWARDS, UDES DIPLOMAS & GOOGLE AI CERTIFICATES",
      target
    );
    setText(
      "#stage09-hover-sub",
      "Drag to orbit in 3D · Click any framed piece to inspect in high resolution",
      target
    );
    setText(
      "#stage09-case-kicker",
      "🏆 PREMIOS ÉLITE · KTRONIX (2024) & ALKOSTO / KTRONIX (2025) — VIBRA CREATIVA AGENCY",
      target
    );
    setHtml(
      "#stage09-case-sub",
      `<strong>Brief &amp; Vibra Creativa Agency:</strong> 2024 Gran Prix Silver campaign for <strong>Ktronix</strong> &amp; 2025 World BTL activation for <strong>Alkosto &amp; Ktronix</strong> · <strong>Outcome:</strong> Gran Prix Silver + Special World BTL Mention + UDES International Congress &amp; Google AI Certificates.`,
      target
    );
    setText("#btn-open-gran-prix-case", "📋 VIEW GRAN PRIX CASE BOARD", target);
    setText("#btn-back-stage08", "↑ STAGE 06 · 3D PACKAGING", target);
    setText("#btn-gallery-go-knights", "STAGE 08 // 3D ROOM ↓", target);

    // =========================================================================
    // STAGE 08: LO-FI ROOM 3D & BIO DOSSIER
    // =========================================================================
    setText("#bio-btn-top-label", "WHO AM I? // INFO", target);
    setText("#zoom-room-label", "ZOOM TO 3D DESK +", target);
    setText("#camilo-bio-overlay .bio-dossier-tag", "EXECUTIVE PROFILE // CREATIVE TECHNOLOGIST · MARKETING, MOTION & AI", target);
    setText("#camilo-bio-overlay .bio-title-box", "WHO AM I?", target);
    setHtml(
      "#bio-lead-paragraph",
      `I am <strong>Camilo Andrés Álvarez Morera</strong>, a Creative Technologist, Advertising Creative, and <strong>Marketing &amp; Advertising strategist (UDES)</strong>. Unlike siloed profiles, I unify <strong>business strategy, visual/motion production, and AI development in one end-to-end pipeline</strong>—taking a brief from commercial insight to BTL campaign, viral motion reel, applied 3D/WebAR packaging, or a conversion-ready web platform.`,
      target
    );
    setHtml(
      "#bio-awards-paragraph",
      `<strong>Verified results &amp; real brands:</strong> Winner of the <strong>Gran Prix Silver (Premios Élite 2024 · Ktronix)</strong> and <strong>Special World BTL Mention (Premios Élite 2025 · Alkosto &amp; Ktronix)</strong> with <em>Vibra Creativa</em>. I have delivered brand identities, 3D architectural tours (Blender / D5 Render), and commercial motion for <strong>IKAR Constructora</strong>, <strong>SIP (9 Years)</strong>, <strong>Lechonas Chevo</strong>, and <strong>Entre Mitos</strong>, and founded <strong>CRBRO IA</strong> (Digital Studio, Academy &amp; AI Motion Graphics).`,
      target
    );
    setHtml(
      "#bio-tech-paragraph",
      `<strong>2026 competitive edge:</strong> Official <strong>Google AI Professional Certificate (7 courses + Research)</strong>, advanced mastery of the <strong>Adobe Creative Suite (86%–94%)</strong>, 60 FPS Web 3D (<strong>Three.js + Rust/WASM</strong>), custom multi-agent systems (<strong>Camilo's Arsenal</strong>), and my neural-voice assistant <span class="bio-highlight-moon">MOON</span>. Driven by discipline, Christian ethics, and measurable business impact.`,
      target
    );

    // =========================================================================
    // STAGE 09: MOON IA
    // =========================================================================
    setText("#stage-06-moon-assistant .moon-electron-window-title", "MOON - Personal AI Assistant", target);
    setText("#moon-engine-status", "MOON CHATBOT · ELEVENLABS AI ACTIVE", target);
    setText("#btn-back-stage05 span:last-child", "STAGE 08 // 3D ROOM", target);
    setText("#btn-go-stage07 span:last-child", "STAGE 10 // BOOMBOX", target);
    setText("#stage-06-moon-assistant .moon-brand-sub", "CAMILO'S AI CHATBOT", target);
    setText("#stage-06-moon-assistant .moon-crumb-title", "Camilo's Chatbot · Stage 09", target);
    setHtml(
      "#stage-06-moon-assistant .moon-hello-title",
      `<span class="title-line-cream">HELLO. I'M</span> <span class="moon-accent-text">MOON.</span>`,
      target
    );
    setText("#moon-voice-btn-label", "Listen to MOON (AI Voice) 🔊", target);
    setText("#btn-moon-speak-greeting", `🎙️ "DID YOU KNOW CAMILO BUILT ME?"`, target);
    setAttr(
      "#moon-chat-input",
      "placeholder",
      "Ask MOON anything about Camilo (e.g. why hire Camilo?, Ktronix/Alkosto awards, Blender 3D, projects)...",
      target
    );
    setText(
      "#stage-06-moon-assistant .moon-local-card-desc",
      "Centered interactive ASCII eyes tracking your cursor with integrated ElevenLabs neural voice (strictly scoped to Stage 08).",
      target
    );

    // =========================================================================
    // STAGE 10: GRABADORA PIXEL-ART
    // =========================================================================
    setText(
      "#stage-boombox-deck .boombox-eyebrow span:last-child",
      "STAGE 10 // 16-BIT PIXEL-ART BOOMBOX · SITE SOUNDTRACK",
      target
    );
    setHtml(
      "#stage-boombox-deck .boombox-headline",
      `<span class="title-line-cream">RETRO</span> <span class="title-line-coral">BOOMBOX</span> <span class="title-line-cream">DECK.</span>`,
      target
    );

    // =========================================================================
    // STAGE 11: CUARTO PIXEL GAMER
    // =========================================================================
    setText(
      "#stage-pokemon-petdex .pokemon-eyebrow span:last-child",
      "STAGE 11 // INTERACTIVE PIXEL GAMER ROOM · 10 LIVE OBJECTS + 2.5D PHYSICS",
      target
    );

    // =========================================================================
    // STAGE 12: ÉXODO 31:3-5 / EXODUS 31:3-5
    // =========================================================================
    setText(
      "#stage-04-exodo-hermes .exodo-stage-pill span:last-child",
      "STAGE 12 // EXODUS 31:3-5 · MANIFESTO",
      target
    );
    setText(
      "#stage-04-exodo-hermes .exodo-sub-telemetry",
      "ARTISAN'S FOUNDATION · WISDOM, KNOWLEDGE & ALL CRAFTSMANSHIP",
      target
    );
    setText("#btn-exodo-pulse span:last-child", "OPTICAL FLARE", target);
    setText("#btn-back-stage03 span:last-child", "STAGE 11 · PIXEL ROOM", target);
    setText("#btn-go-stage05 span:last-child", "STAGE 13 // NEON ASCII FLOWER", target);
    setText(
      "#stage-04-exodo-hermes .exodo-overline-text",
      "HOLY SCRIPTURE // ARTISAN'S FOUNDATION",
      target
    );
    setText("#stage-04-exodo-hermes .exodo-main-title", "EXODUS 31:3-5", target);
    setHtml(
      "#stage-04-exodo-hermes .exodo-main-verse",
      `«AND I HAVE FILLED HIM WITH THE SPIRIT OF GOD, <span class="exodo-verse-seg" data-verse-pillar="sabiduria" tabindex="0">IN WISDOM</span>, <span class="exodo-verse-seg" data-verse-pillar="inteligencia" tabindex="0">IN UNDERSTANDING</span>, <span class="exodo-verse-seg" data-verse-pillar="ciencia" tabindex="0">IN KNOWLEDGE</span> <span class="exodo-verse-seg" data-verse-pillar="arte" tabindex="0">AND IN ALL KINDS OF CRAFTSMANSHIP, TO MAKE ARTISTIC DESIGNS</span>, <span class="exodo-verse-seg" data-verse-pillar="materia" tabindex="0">TO WORK IN GOLD, SILVER AND BRONZE, TO CUT STONES, TO CARVE WOOD AND TO WORK IN ALL MANNER OF ARTISTRY</span>».`,
      target
    );
    setText("#exodo-codex-tag", "EXODUS 31:3-5 // CREATIVE MANIFESTO", target);
    setText(
      "#exodo-codex-desc",
      "The foundation of my creative and technical craft: purposeful art direction, engineering rigor in 3D web & AI, and artisan mastery across design, film, and digital sculpture.",
      target
    );
    setText('[data-exodo-pillar="all"]', "Σ ALL", target);
    setText('[data-exodo-pillar="sabiduria"]', "I · WISDOM", target);
    setText('[data-exodo-pillar="inteligencia"]', "II · UNDERSTANDING", target);
    setText('[data-exodo-pillar="ciencia"]', "III · KNOWLEDGE", target);
    setText('[data-exodo-pillar="arte"]', "IV · ALL ARTISTRY", target);
    setText('[data-exodo-pillar="materia"]', "V · GOLD & 3D", target);

    // =========================================================================
    // KINETIC MARQUEE STAGE SEPARATOR (STAGE 02 -> STAGE 03)
    // =========================================================================
    const marqueeEn = `<div class="kinetic-marquee-group">
      <span class="km-item km-item--gold">★ GRAN PRIX SILVER 2024 · KTRONIX</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item km-item--cyan">★ WORLD BTL MENTION 2025 · ALKOSTO</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item km-item--lime">⚡ 2,393 AI MODULES · THE ARSENAL</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item">🦀 RUST / WEBASSEMBLY 60 FPS</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item km-item--violet">🎓 MARKETING &amp; ADVERTISING UDES · 144 CR.</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item">🎬 3D · VFX · MOTION · WEBGL &amp; WEBAR</span>
      <span class="km-sep" aria-hidden="true">✦</span>
      <span class="km-item km-item--coral">🚀 OPEN FOR BRANDS &amp; AGENCIES 2026</span>
      <span class="km-sep" aria-hidden="true">✦</span>
    </div>`;
    setHtml("#kinetic-marquee-track", marqueeEn + marqueeEn, target);

    // =========================================================================
    // STAGE 13: FLOR AZUL NEÓN 3D + COLLAGE EDITORIAL + ESPEJO ASCII VIVO
    // =========================================================================
    setText(
      "#stage-05-knight-ascii .knight-stage-badge span:last-child",
      "STAGE 13 // 3D NEON-BLUE ASCII FLOWER · EDITORIAL COLLAGE",
      target
    );
    setText(
      "#stage-05-knight-ascii .knight-sub-telemetry",
      "LIVING 3D ASCII FLOWER (RUST/WASM) · PORTFOLIO COLLAGE · FIREWORKS & LOCAL MIRROR",
      target
    );
    setText('[data-knight-physics="repel"]', "CURSOR: REPEL", target);
    setText('[data-knight-physics="vortex"]', "VORTEX", target);
    setText('[data-knight-physics="magnet"]', "MAGNET", target);
    setText('[data-knight-render="pure"]', "100% PURE ASCII", target);
    setText('[data-knight-render="hybrid"]', "ASCII + NEON GLOW", target);
    setText("#btn-knight-shockwave span:last-child", "FIREWORKS + PULSE", target);
    setText("#btn-back-stage04 span:last-child", "UP TO STAGE 12", target);
    setText("#btn-go-stage06 span:last-child", "STAGE 14 // CONTACT", target);
    setHtml(
      "#stage-05-knight-ascii .knight-hint-text",
      `<strong>DRAG TO ROTATE 360°, HOVER OR CLICK:</strong> 3D NEON-BLUE ASCII FLOWER OVER PORTFOLIO COLLAGE · RUST/WASM PHYSICS &amp; FIREWORKS`,
      target
    );

    // =========================================================================
    // STAGE 14: CONTACTO & PEGATINAS HOLOGRÁFICAS
    // =========================================================================
    setText(
      "#stage-11-contact .stage11-eyebrow span:nth-child(2)",
      "STAGE 14 // DIRECT CONNECTION · HOLOGRAPHIC STICKERS",
      target
    );
    setHtml(
      "#stage-11-contact .stage11-headline",
      `<span class="title-line-cream">LET'S BUILD YOUR</span><span class="title-line-coral">NEXT PROJECT?</span>`,
      target
    );
    setHtml(
      "#stage-11-contact .stage11-lead",
      `Peel any holographic sticker to connect directly on <strong>WhatsApp</strong>, <strong>LinkedIn</strong>, <strong>GitHub</strong>, or <strong>Instagram</strong>. Based in Bucaramanga, Colombia — available worldwide remote.`,
      target
    );
    setText(
      "#stage-11-contact .stage11-status-pill span:last-child",
      "AVAILABLE FOR AGENCIES, BRANDS & REMOTE FREELANCE · 2026",
      target
    );
    setText("#btn-stage11-whistle span", "♪ WHISTLE MELODY", target);
    setText("#btn-stage11-next-link span", "👀 LOOK AT NEXT LINK", target);
    setText("#btn-stage11-back-stage10 span", "↑ STAGE 13 · NEON ASCII FLOWER", target);
    setText("#btn-stage09-top span", "⤒ BACK TO TOP (STAGE 01)", target);

    // =========================================================================
    // NUEVOS CONTROLES 10/10 (WEBAR STAGE 05 · ESPEJO ASCII STAGE 12 · SHOWREEL · VIBE LAB)
    // =========================================================================
    setText("#btn-open-packaging-ar", "📱 VIEW PACKAGING ON YOUR DESK (AR)", target);
    setText("#btn-open-vibe-sandbox", "⚡ TRY LIVE VIBE CODING LAB ↗", target);
    setText("#btn-crt-showreel", "▶ 45S SHOWREEL · AUTOPLAY", target);
    setText("#btn-knight-ascii-mirror span:last-child", "LCD MIRROR", target);
    setText("#btn-knight-mirror-snap", "📸 SAVE PNG POSTCARD", target);
    setText("#btn-knight-mirror-stop", "✕ TURN CAMERA OFF", target);

    // El Arsenal de Camilo (Skills & Subagentes Activos + Bóveda Local — sin exponer archivos)
    setText("#arsenal-badge-num", "⚡ PROPRIETARY MULTI-AGENT SYSTEM", target);
    setText("#arsenal-vault-tag", "🔒 PRIVATE INDEX · CONFIDENTIAL FILES", target);
    setText("#arsenal-main-title", "CAMILO'S AI ARSENAL", target);
    setText("#arsenal-live-pill", "● 261 ACTIVE + LOCAL VAULT INDEXED", target);
    setHtml(
      "#arsenal-main-desc",
      `I operate my own private AI engineering infrastructure combining <strong>261 active Skills, 39 custom Subagents, and my indexed Local Vault</strong> (+151 workflows & technical guides) to accelerate commercial strategy, 3D art direction, motion VFX, Vibe Coding, and QA — keeping all internal source files strictly private.`,
      target
    );
    setText("#arsenal-kpi-skills", "SKILLS + VAULT", target);
    setText("#arsenal-kpi-agents", "AI SUBAGENTS", target);
    setText("#arsenal-kpi-total", "TOTAL MODULES", target);

    // =========================================================================
    // MOBILE GREETER & LANDSCAPE BAR
    // =========================================================================
    setText("#mobile-camilo-greeter .mcg-tag", "👋 HI! I'M CAMILO", target);
    setHtml(
      "#mcg-text-body",
      `For the full 3D stages and Neon ASCII experience, tap <strong>Landscape Mode</strong>.`,
      target
    );
    setText("#btn-mcg-landscape", "⤢ LANDSCAPE MODE", target);
    setText("#btn-mcg-voice", "🔊 PLAY GREETING", target);
    setText("#mobile-landscape-label", "LANDSCAPE MODE", target);

    // Sincronizar automáticamente todos los enlaces de descarga de CV PDF (Español <-> Inglés ATS)
    const cvHref =
      target === "en"
        ? "/assets/CV-Camilo-Alvarez-2026-EN.pdf"
        : "/assets/CV-Camilo-Alvarez-2026.pdf";
    const cvFilename =
      target === "en"
        ? "CV-Camilo-Alvarez-2026-EN.pdf"
        : "CV-Camilo-Alvarez-2026.pdf";
    document.querySelectorAll('a[href*="CV-Camilo-Alvarez-2026"]').forEach((a) => {
      a.setAttribute("href", cvHref);
      a.setAttribute("download", cvFilename);
    });

    // Notify listeners (e.g., Stage 06 Case Board, dynamic badges)
    window.dispatchEvent(
      new CustomEvent("portfolio-lang-change", { detail: { lang: target } })
    );
    this.onLanguageChange?.(target);
  }
}
