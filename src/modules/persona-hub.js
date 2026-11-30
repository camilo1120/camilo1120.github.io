import gsap from "gsap";

export const SOFTWARE_ARSENAL_100 = [
  {
    id: "photoshop",
    code: "Ps",
    name: "Adobe Photoshop",
    category: "SUITE ADOBE // IMAGEN & COMPOSICIÓN",
    percent: 100,
    accent: "#38bdf8",
    bgBadge: "#001e36",
    desc: "Retoque publicitario de alta precisión, fotomontaje avanzado, texturizado para modelos 3D y dirección de arte para piezas clave.",
    tags: ["Retoque Pro", "Key Visuals", "Texturas 3D"],
  },
  {
    id: "illustrator",
    code: "Ai",
    name: "Adobe Illustrator",
    category: "SUITE ADOBE // VECTOR & TROQUELES",
    percent: 100,
    accent: "#fb923c",
    bgBadge: "#330000",
    desc: "Diseño de identidad de marca, logotipos, ilustración vectorial y planos técnicos de empaques troquelados listos para impresión.",
    tags: ["Branding", "Troqueles 2D/3D", "Vectores"],
  },
  {
    id: "premiere",
    code: "Pr",
    name: "Adobe Premiere Pro",
    category: "SUITE ADOBE // EDICIÓN AUDIOVISUAL",
    percent: 100,
    accent: "#c084fc",
    bgBadge: "#00005b",
    desc: "Montaje narrativo y rítmico de comerciales, videoclips musicales, contenido de alto impacto y diseño sonoro multipista.",
    tags: ["Comerciales", "Videoclips", "Storytelling"],
  },
  {
    id: "after-effects",
    code: "Ae",
    name: "Adobe After Effects",
    category: "SUITE ADOBE // MOTION GRAPHICS & VFX",
    percent: 100,
    accent: "#a855f7",
    bgBadge: "#00005b",
    desc: "Animación 2D/2.5D, motion graphics publicitario, VFX, composición por capas, expresiones y efectos ópticos estilo CRT/neón.",
    tags: ["Motion Design", "VFX", "Animación UI"],
  },
  {
    id: "davinci",
    code: "Dv",
    name: "DaVinci Resolve",
    category: "POSTPRODUCCIÓN // COLOR GRADING",
    percent: 85,
    accent: "#f43f5e",
    bgBadge: "#1f1224",
    desc: "Corrección de color y etalonaje cinematográfico basado en nodos, igualación de tomas, curvas avanzadas, LUTs y estética de cine.",
    tags: ["Color Grading", "Nodos", "Look Cinema"],
  },
  {
    id: "lightroom",
    code: "Lr",
    name: "Adobe Lightroom",
    category: "SUITE ADOBE // FOTOGRAFÍA & COLOR",
    percent: 100,
    accent: "#38bdf8",
    bgBadge: "#082032",
    desc: "Revelado digital RAW por lotes, calibración de color editorial, estética visual de producto y fotografía automotriz.",
    tags: ["Revelado RAW", "Presets Pro", "Dirección Foto"],
  },
  {
    id: "d5-render",
    code: "D5",
    name: "D5 Render",
    category: "3D & ARQUITECTURA // RAYTRACING REALTIME",
    percent: 100,
    accent: "#facc15",
    bgBadge: "#1e1b18",
    desc: "Renderizado fotorrealista en tiempo real con raytracing, iluminación atmosférica, recorridos arquitectónicos y escenarios 3D.",
    tags: ["Raytracing", "Visualización 3D", "Iluminación"],
  },
  {
    id: "blender",
    code: "Bl",
    name: "Blender 3D",
    category: "3D & WEBGL // MODELADO, RIG & SHADERS",
    percent: 95,
    accent: "#f97316",
    bgBadge: "#2b1608",
    desc: "Modelado 3D de empaques troquelados, vehículos y escenarios estilizados, UV mapping, iluminación, animación y exportación GLB/WebAR.",
    tags: ["Empaques 3D", "Modelado 95%", "Assets GLB"],
  },
  {
    id: "capcut",
    code: "Cc",
    name: "CapCut Pro",
    category: "SOCIAL MEDIA // EDICIÓN DINÁMICA",
    percent: 100,
    accent: "#2dd4bf",
    bgBadge: "#091e26",
    desc: "Producción veloz de Reels, TikToks y piezas verticales de alta retención con subtítulos dinámicos, efectos y ritmo viral.",
    tags: ["Reels & TikTok", "Retención", "Social Ads"],
  },
  {
    id: "antigravity",
    code: "Ag",
    name: "Google Antigravity",
    category: "AI & VIBE CODING // DESARROLLO AGÉNTICO",
    percent: 100,
    accent: "#4ade80",
    bgBadge: "#0b2418",
    desc: "Desarrollo de experiencias web 3D interactivas, portafolios inmersivos, shaders y aplicaciones completas mediante vibe coding.",
    tags: ["Vibe Coding", "Web 3D / Three.js", "Full-Stack IA"],
  },
  {
    id: "hermes",
    code: "Hm",
    name: "Hermes AI",
    category: "IA & AUTOMATIZACIÓN // AGENTES & MODELOS",
    percent: 100,
    accent: "#e879f9",
    bgBadge: "#261030",
    desc: "Razonamiento agéntico, ejecución de flujos autónomos, integración con asistentes propios como MOON y automatización técnica.",
    tags: ["Agentes IA", "Modelos Locales", "Workflows"],
  },
  {
    id: "chatgpt",
    code: "AI",
    name: "ChatGPT",
    category: "IA & ESTRATEGIA // PROMPT ENGINEERING",
    percent: 100,
    accent: "#10b981",
    bgBadge: "#06241c",
    desc: "Estrategia creativa, estructuración de campañas de mercadeo, guiones publicitarios, análisis de datos y aceleración de código.",
    tags: ["Estrategia IA", "Copywriting", "Automatización"],
  },
];

export const PERSONA_COMMANDS = {
  persona: {
    id: "persona",
    buttonLabel: "PROGRAMAS",
    jpLabel: "STACK MULTIDISCIPLINAR // 12 HERRAMIENTAS",
    badge: "△",
    accent: "#38bdf8",
    title: "ARSENAL DE PROGRAMAS & IA // 12 HERRAMIENTAS CLAVE",
    subtitle:
      "Dominio integral de la Suite Adobe, motores 3D (Blender 95%, D5 Render 100%), postproducción (DaVinci 85%) e Inteligencia Artificial.",
    items: SOFTWARE_ARSENAL_100,
  },
  item: {
    id: "item",
    buttonLabel: "DISEÑO & 3D",
    jpLabel: "SUITE ADOBE, AUDIOVISUAL, TRANSMEDIA & 3D",
    badge: "□",
    accent: "#f472b6",
    title: "DISEÑO DIGITAL, PRODUCCIÓN AUDIOVISUAL & 3D (UDES + STUDIO)",
    subtitle:
      "Formación completa en Diseño Digital I–V, Fotografía, Realización Audiovisual, Audio/Podcast, VFX y 9 herramientas de producción.",
    items: [
      ...SOFTWARE_ARSENAL_100.filter((item) =>
        [
          "photoshop",
          "illustrator",
          "premiere",
          "after-effects",
          "davinci",
          "lightroom",
          "d5-render",
          "blender",
          "capcut",
        ].includes(item.id)
      ),
      {
        id: "udes-audiovisual-foto",
        code: "AV",
        name: "Fotografía Digital, Narrativa & Realización Audiovisual",
        category: "PENSUM UDES // PRODUCCIÓN, MONTAJE & EFECTOS TV",
        percent: 100,
        accent: "#f472b6",
        bgBadge: "#2c0d24",
        desc: "Conceptualización de guiones, dirección de fotografía digital, realización audiovisual, edición y montaje comercial, posproducción de audio/radio/podcast y efectos especiales VFX.",
        tags: ["Fotografía Digital", "Realización & Montaje", "Audio & Podcast"],
      },
      {
        id: "udes-transmedia-ui",
        code: "TM",
        name: "Diseño Digital I–V, Apps Móviles & Proyectos Transmedia",
        category: "PENSUM UDES // SEMIOLOGÍA, IDENTIDAD & EXPERIENCIA DIGITAL",
        percent: 100,
        accent: "#38bdf8",
        bgBadge: "#082032",
        desc: "Ecosistemas gráficos multicanal basados en semiología y semiótica, historia del arte publicitario, diseño web y de apps móviles, y narrativas transmedia interactivas.",
        tags: ["Proyectos Transmedia", "Diseño Web & Apps", "Semiótica Visual"],
      },
    ],
  },
  sword: {
    id: "sword",
    buttonLabel: "WEB & VIBE CODING",
    jpLabel: "DESARROLLO WEB, CATÁLOGOS, MENÚS & IA",
    badge: "○",
    accent: "#fb7185",
    title: "VIBE CODING, DESARROLLO WEB, CATÁLOGOS & SOLUCIONES IA",
    subtitle:
      "Soluciones digitales listas para el mercado: sitios corporativos, catálogos interactivos, menús QR, asistentes de IA y seguridad web.",
    items: [
      {
        id: "web-vibecoding",
        code: "WB",
        name: "Vibe Coding & Desarrollo Web Full-Stack",
        category: "DESARROLLO WEB MODERNO // ANTIGRAVITY, HERMES & CHATGPT",
        percent: 100,
        accent: "#4ade80",
        bgBadge: "#0b2418",
        desc: "Creación ágil de sitios web corporativos (como IKAR Soluciones en Construcción), landing pages de alta conversión, aplicaciones interactivas y portafolios inmersivos.",
        tags: ["Vibe Coding", "Sitios Corporativos", "Landing Pages"],
      },
      {
        id: "digital-catalogs",
        code: "CT",
        name: "Catálogos Digitales Interactivos & E-Commerce",
        category: "COMERCIO DIGITAL // SHOWROOMS & CONVERSIÓN",
        percent: 100,
        accent: "#38bdf8",
        bgBadge: "#082032",
        desc: "Catálogos web dinámicos con buscador, filtros por categoría, fichas de producto, trazabilidad móvil por QR (como Rosa Origen PWA) y pedidos directo a WhatsApp.",
        tags: ["Catálogos Web", "Pedidos WhatsApp", "PWA & QR"],
      },
      {
        id: "digital-menus-games",
        code: "MN",
        name: "Menús Digitales QR & Experiencias Gamificadas",
        category: "GASTRONOMÍA, RETAIL & ADVERGAMING // INTERACTIVIDAD",
        percent: 100,
        accent: "#facc15",
        bgBadge: "#2b2108",
        desc: "Menús interactivos con código QR para restaurantes y marcas, además de minijuegos promocionales en navegador (como Flor Export Challenge y AMPER-PACKMAN-LATA).",
        tags: ["Menús QR", "Advergaming", "Experiencia de Usuario"],
      },
      {
        id: "ai-agents-moon",
        code: "IA",
        name: "Asistentes Virtuales, Agentes IA & Automatización",
        category: "INTELIGENCIA ARTIFICIAL APLICADA // MOON & HERMES",
        percent: 100,
        accent: "#c084fc",
        bgBadge: "#211038",
        desc: "Diseño de asistentes propios (como MOON en Electron y Web), chatbots entrenados con la información del negocio y flujos de trabajo automatizados con IA.",
        tags: ["Asistente MOON", "Chatbots a Medida", "Automatización IA"],
      },
      {
        id: "web-cybersecurity-seo",
        code: "SW",
        name: "Ciberseguridad Web, Rendimiento & SEO Técnico",
        category: "PROTECCIÓN & DESPLIEGUE // OWASP & CLOUD",
        percent: 100,
        accent: "#fb7185",
        bgBadge: "#2c0b16",
        desc: "Protección de formularios y endpoints bajo estándares OWASP, gestión segura de credenciales, carga ultrarrápida (Core Web Vitals) y despliegue profesional.",
        tags: ["Seguridad Web", "SEO Técnico", "Despliegue Cloud"],
      },
      {
        id: "webar-activations",
        code: "AR",
        name: "Experiencias WebAR & Empaques Conectados",
        category: "REALIDAD AUMENTADA EN NAVEGADOR // KIVICUBE & QR",
        percent: 100,
        accent: "#2dd4bf",
        bgBadge: "#092426",
        desc: "Activaciones de Realidad Aumentada accesibles desde el navegador del celular mediante código QR sin descargar apps, conectando empaques físicos con experiencias digitales.",
        tags: ["WebAR sin Apps", "QR Interactivo", "Innovación de Marca"],
      },
    ],
  },
  gun: {
    id: "gun",
    buttonLabel: "MERCADEO",
    jpLabel: "PENSUM UDES 144 CRÉDITOS · ESTRATEGIA & GROWTH",
    badge: "✚",
    accent: "#facc15",
    title: "MERCADEO, PUBLICIDAD & GERENCIA COMERCIAL (UDES 2021)",
    subtitle:
      "Todas mis competencias profesionales estructuradas según el plan de estudios oficial de Mercadeo y Publicidad UDES (144 créditos) + premios BTL.",
    items: [
      {
        id: "market-research-consumer",
        code: "IM",
        name: "Investigación de Mercados, Consumidor & Neuromarketing",
        category: "UDES // INVESTIGACIÓN, ESTADÍSTICA & SOCIOANTROPOLOGÍA",
        percent: 100,
        accent: "#c084fc",
        bgBadge: "#1e1035",
        desc: "Investigación de mercados cualitativa/cuantitativa, estadística descriptiva, antropología del consumo, neuromarketing, información estratégica del consumidor, Big Data e inteligencia territorial (geomarketing).",
        tags: ["Investigación Mercados", "Neuromarketing", "Geomarketing & Big Data"],
      },
      {
        id: "strategy-pricing-finance",
        code: "FN",
        name: "Mercadeo Estratégico, Producto, Precios & Finanzas",
        category: "UDES // TEORÍA DE PRODUCTO, COSTOS & EVALUACIÓN DE PROYECTOS",
        percent: 100,
        accent: "#4ade80",
        bgBadge: "#082618",
        desc: "Diseño de propuesta de valor (Teoría del Producto), estructura de precios, costos y presupuestos, análisis financiero, evaluación de proyectos de mercadeo, simulación empresarial y gestión de la innovación.",
        tags: ["Estructura de Precios", "Costos & Análisis Financiero", "Evaluación de Proyectos"],
      },
      {
        id: "creative-btl-awards",
        code: "BT",
        name: "Campañas 360°, Estrategia de Medios & BTL / OOH Premiado",
        category: "PREMIOS ÉLITE 2024 (KTRONIX) & 2025 (ALKOSTO · KTRONIX)",
        percent: 100,
        accent: "#facc15",
        bgBadge: "#2b2108",
        desc: "Redacción publicitaria, semiótica, Account Planning, planeación estratégica de medios y estrategias BTL / OOH / Guerrilla premiadas con Gran Prix Plata 2024 (Ktronix) y Mención Mundial BTL 2025 (Alkosto y Ktronix).",
        tags: ["BTL / OOH / Guerrilla", "Planeación de Medios", "Account Planning"],
      },
      {
        id: "ecommerce-digital-growth",
        code: "EC",
        name: "Comercio Electrónico, Marketing Digital & Growth",
        category: "UDES // ESTRATEGIAS DIGITALES, FUNNELS & CONTENIDOS",
        percent: 100,
        accent: "#38bdf8",
        bgBadge: "#092234",
        desc: "Estrategias y contenidos digitales de alta retención, comercio electrónico, embudos de conversión (CRO), pauta social media, analítica (CAC/LTV/ROAS) y producción de Reels comerciales acelerados con IA.",
        tags: ["Comercio Electrónico", "Growth & Funnels", "Contenidos Digitales"],
      },
      {
        id: "commercial-trade-intl",
        code: "GC",
        name: "Gerencia Comercial, Negociación, Trade & Mercadeo Internacional",
        category: "UDES // MERCADEO OPERATIVO, LOGÍSTICA & MERCHANDISING",
        percent: 100,
        accent: "#fb7185",
        bgBadge: "#2c0b16",
        desc: "Gerencia comercial y publicitaria, estrategias de negociación, mercadeo promocional y operativo, exhibición y merchandising en punto de venta, logística y distribución, y expansión en mercadeo internacional.",
        tags: ["Exhibición & Merchandising", "Negociación & Logística", "Mercadeo Internacional"],
      },
      {
        id: "branding-entrepreneurship",
        code: "BR",
        name: "Identidad de Marca, Packaging & Creación de Empresa",
        category: "UDES // BRANDING, INNOVACIÓN & EMPRENDIMIENTO",
        percent: 100,
        accent: "#fb923c",
        bgBadge: "#2e1508",
        desc: "Construcción de identidad de marca, diseño estructural de empaques 3D, innovación y creatividad aplicada, modelos de negocio, creación de empresa y proyectos de financiación empresarial.",
        tags: ["Identidad de Marca", "Packaging 3D", "Innovación & Emprendimiento"],
      },
    ],
  },
  order: {
    id: "order",
    buttonLabel: "PROCESO",
    jpLabel: "METODOLOGÍA INTEGRAL UDES + AGENCIA",
    badge: "L2",
    accent: "#a855f7",
    title: "FLUJO TÁCTICO DE TRABAJO // DE LA INVESTIGACIÓN AL LANZAMIENTO",
    subtitle:
      "Cómo integro las 4 áreas de Mercadeo y Publicidad UDES con producción audiovisual, 3D e Ingeniería IA en un solo flujo sin fricción.",
    items: [
      {
        id: "step-01",
        code: "01",
        name: "Investigación, Consumidor, Finanzas & Estrategia",
        category: "FASE 01 // INVESTIGACIÓN DE MERCADOS, PRECIOS & PRESUPUESTOS",
        percent: 100,
        accent: "#facc15",
        bgBadge: "#292007",
        desc: "Diagnóstico comercial con investigación de mercados, neuromarketing, insights del consumidor, estructura de precios, costos/presupuestos y evaluación de rentabilidad apoyado con IA.",
        tags: ["Investigación & Insights", "Pricing & Finanzas", "Account Planning"],
      },
      {
        id: "step-02",
        code: "02",
        name: "Semiótica, Redacción, Identidad & Diseño Digital",
        category: "FASE 02 // BRANDING, ADOBE CC & PLAN DE MEDIOS",
        percent: 100,
        accent: "#38bdf8",
        bgBadge: "#072033",
        desc: "Concepto creativo, redacción publicitaria, semiología de marca, identidad visual, planos estructurales de empaques, exhibición/merchandising y diseño de piezas digitales I–V.",
        tags: ["Identidad & Semiótica", "Troqueles & Branding", "Redacción Creativa"],
      },
      {
        id: "step-03",
        code: "03",
        name: "Fotografía, Realización Audiovisual, 3D & VFX",
        category: "FASE 03 // BLENDER 95%, D5 100%, PREMIERE, AE & DAVINCI",
        percent: 95,
        accent: "#c084fc",
        bgBadge: "#1f0d36",
        desc: "Fotografía digital, narrativa y realización audiovisual, montaje comercial, efectos especiales VFX, diseño de audio/podcast, modelado 3D en Blender y raytracing en D5 Render.",
        tags: ["Realización & VFX", "Blender 95% & D5 100%", "Color & Audio"],
      },
      {
        id: "step-04",
        code: "04",
        name: "Transmedia, E-Commerce, Vibe Coding & Ciberseguridad",
        category: "FASE 04 // PROYECTOS TRANSMEDIA, WEBAR, IA & OWASP",
        percent: 100,
        accent: "#4ade80",
        bgBadge: "#092617",
        desc: "Despliegue multicanal de sitios web interactivos, comercio electrónico, catálogos/menús QR, WebAR, automatizaciones IA y activaciones BTL con seguridad OWASP y medición de KPIs.",
        tags: ["Transmedia & E-Commerce", "Vibe Coding & WebAR", "Seguridad OWASP"],
      },
    ],
  },
  guard: {
    id: "guard",
    buttonLabel: "SEGURIDAD",
    jpLabel: "GOOGLE AI, CIBERSEGURIDAD & ÉTICA",
    badge: "✕",
    accent: "#4ade80",
    title: "CIBERSEGURIDAD, FORMACIÓN GOOGLE & ÉTICA // DEFENSA ACTIVA",
    subtitle:
      "Respaldado por certificación oficial de Google, buenas prácticas OWASP Top 10, soberanía de datos en IA local y valores cristianos.",
    items: [
      {
        id: "google-ai-cert",
        code: "GG",
        name: "Google AI Professional Certificate & Seguridad IA",
        category: "CERTIFICACIÓN OFICIAL GOOGLE // COURSERA (ID: 0K0XALZRN47I)",
        percent: 100,
        accent: "#38bdf8",
        bgBadge: "#082032",
        desc: "Formación oficial certificada por Google: uso seguro y responsable de IA generativa, prevención de fuga de datos sensibles, verificación de salidas y productividad técnica.",
        tags: ["Certificado Google", "IA Responsable", "Prevención Data Leak"],
      },
      {
        id: "cyber-owasp",
        code: "OW",
        name: "Seguridad de Aplicaciones Web & OWASP Top 10",
        category: "DEFENSA ACTIVA // PROTECCIÓN DE SITIOS & APIS",
        percent: 100,
        accent: "#4ade80",
        bgBadge: "#082618",
        desc: "Prevención de vulnerabilidades críticas en proyectos web (XSS, inyección, CSRF, control de acceso roto), sanitización de entradas y cabeceras HTTP seguras.",
        tags: ["OWASP Top 10", "Anti-XSS / Inyección", "Validación Segura"],
      },
      {
        id: "devsecops-credentials",
        code: "DS",
        name: "Higiene de Credenciales, Cloud & Despliegue Seguro",
        category: "DEVSECOPS // GITHUB, VARIABLES DE ENTORNO & HTTPS",
        percent: 100,
        accent: "#facc15",
        bgBadge: "#2a2008",
        desc: "Cero claves o tokens expuestos en código fuente (.env), control de permisos de mínimo privilegio, revisión de dependencias, cifrado HTTPS/TLS y respaldos.",
        tags: ["Secret Hygiene", "HTTPS / TLS", "GitHub Seguro"],
      },
      {
        id: "ai-guardrails-prompt",
        code: "SI",
        name: "Defensa contra Prompt Injection & Guardrails IA",
        category: "TENDENCIA CIBERSEGURIDAD IA // AGENTES SEGUROS",
        percent: 100,
        accent: "#fb7185",
        bgBadge: "#2c0b16",
        desc: "Diseño de instrucciones de sistema blindadas, límites de contexto y filtros semánticos para que asistentes virtuales y chatbots respondan solo dentro de su alcance.",
        tags: ["Anti-Prompt Injection", "Guardrails IA", "Control de Agentes"],
      },
      {
        id: "local-ai-privacy",
        code: "PR",
        name: "Soberanía de Datos & IA Local (Proyecto MOON)",
        category: "PRIVACIDAD POR DISEÑO // ELECTRON & OBSIDIAN",
        percent: 100,
        accent: "#2dd4bf",
        bgBadge: "#092426",
        desc: "Arquitectura de asistentes ejecutados en entorno controlado (como MOON) para proteger la información confidencial y la propiedad intelectual de cada proyecto.",
        tags: ["Soberanía de Datos", "Privacidad Total", "Entorno Controlado"],
      },
      {
        id: "christian-values",
        code: "FE",
        name: "Identidad Cristiana, Ética & Excelencia (Éxodo 31:3-5)",
        category: "PILAR FUNDAMENTAL // INTEGRIDAD PROFESIONAL",
        percent: 100,
        accent: "#c084fc",
        bgBadge: "#1e1036",
        desc: "Trabajo con verdad, transparencia y confidencialidad absoluta, entendiendo la sabiduría, la ciencia, la inteligencia y el arte como un don de Dios.",
        tags: ["Integridad Cristiana", "Confidencialidad", "Excelencia"],
      },
    ],
  },
};

export class PersonaHubController {
  constructor({ stageEl, soundEngine }) {
    this.stageEl = stageEl;
    this.sound = soundEngine;
    this.activeCommandKey = "persona";
    this.isModalOpen = false;
    this.filterMode = "all"; // all | adobe | 3d | ai

    this.sceneWrapEl = document.getElementById("p5-scene-wrap");
    this.modalEl = document.getElementById("p5-command-modal");
    this.gridContainerEl = document.getElementById("p5-software-grid");
    this.modalTitleEl = document.getElementById("p5-modal-title");
    this.modalSubtitleEl = document.getElementById("p5-modal-subtitle");
    this.modalBadgeEl = document.getElementById("p5-modal-badge");
    this.modalJpEl = document.getElementById("p5-modal-jp");
    this.filterBarEl = document.getElementById("p5-category-filters");
    this.activeCmdStatusEl = document.getElementById("p5-active-cmd-status");

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    // 1. Bind interactive SVG/DOM Persona 5 shards on the scene
    const shardBtns = this.stageEl.querySelectorAll("[data-p5-cmd]");
    shardBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        this.sound?.playHoverBlip();
        const cmdKey = btn.getAttribute("data-p5-cmd");
        this.highlightShard(cmdKey);
      });

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const cmdKey = btn.getAttribute("data-p5-cmd") || "persona";
        this.sound?.playKeyDown("Enter");
        this.openCommandModal(cmdKey);
      });
    });

    // 2. Bind sub-category filter buttons inside the "PERSONA (12 PROGRAMAS 100%)" view
    const filterBtns = this.stageEl.querySelectorAll("[data-p5-filter]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Tab");
        this.filterMode = btn.getAttribute("data-p5-filter") || "all";
        filterBtns.forEach((b) =>
          b.classList.toggle("is-active", b.getAttribute("data-p5-filter") === this.filterMode)
        );
        this.renderCards(PERSONA_COMMANDS[this.activeCommandKey]);
      });
    });

    // 3. Close modal handlers
    const closeBtn = document.getElementById("btn-close-p5-modal");
    closeBtn?.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
    closeBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Escape");
      this.closeCommandModal();
    });

    this.modalEl?.addEventListener("click", (e) => {
      if (e.target === this.modalEl) {
        this.sound?.playKeyDown("Escape");
        this.closeCommandModal();
      }
    });

    // 4. True 3-Layer 2.5D/3D Parallax Depth (Backdrop -> Subject Cutout -> Foreground Blades)
    this.layerBgEl = document.getElementById("p5-layer-bg");
    this.layerSubjectEl = document.getElementById("p5-layer-subject");
    this.layerBladesEl = document.getElementById("p5-layer-blades");

    this.stageEl.addEventListener("pointermove", (e) => {
      if (this.isModalOpen || !this.sceneWrapEl) return;
      const rect = this.stageEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;

      gsap.to(this.sceneWrapEl, {
        rotateY: nx * 4.2,
        rotateX: -ny * 3.4,
        duration: 0.4,
        ease: "power2.out",
        overwrite: "auto",
      });
      if (this.layerBgEl) {
        gsap.to(this.layerBgEl, {
          x: -nx * 18,
          y: -ny * 12,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (this.layerSubjectEl) {
        gsap.to(this.layerSubjectEl, {
          x: nx * 10,
          y: ny * 7,
          duration: 0.36,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (this.layerBladesEl) {
        gsap.to(this.layerBladesEl, {
          x: nx * 18,
          y: ny * 11,
          duration: 0.3,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    });

    this.stageEl.addEventListener("pointerleave", () => {
      if (!this.sceneWrapEl) return;
      gsap.to([this.sceneWrapEl, this.layerBgEl, this.layerSubjectEl, this.layerBladesEl].filter(Boolean), {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: "power3.out",
        overwrite: "auto",
      });
    });

    // Pre-render the default "PERSONA // 12 PROGRAMAS AL 100%" view
    this.selectCommand("persona", false);
  }

  highlightShard(cmdKey) {
    const cmd = PERSONA_COMMANDS[cmdKey];
    if (!cmd) return;
    if (this.activeCmdStatusEl) {
      this.activeCmdStatusEl.textContent = `[${cmd.badge}] ${cmd.buttonLabel} // ${cmd.title}`;
    }
    const allShards = this.stageEl.querySelectorAll(".p5-shard-group");
    allShards.forEach((el) => {
      el.classList.toggle("is-hovered", el.getAttribute("data-p5-cmd") === cmdKey);
    });
  }

  openCommandModal(cmdKey = "persona") {
    this.isModalOpen = true;
    this.selectCommand(cmdKey, true);
    if (this.modalEl) {
      this.modalEl.classList.add("is-open");
      this.modalEl.setAttribute("aria-hidden", "false");
    }
    if (this.sceneWrapEl) {
      gsap.to(this.sceneWrapEl, {
        scale: 0.94,
        rotateX: 0,
        rotateY: 0,
        x: 0,
        y: 0,
        duration: 0.35,
        ease: "power3.out",
      });
    }
  }

  closeCommandModal() {
    this.isModalOpen = false;
    if (this.modalEl) {
      this.modalEl.classList.remove("is-open");
      this.modalEl.setAttribute("aria-hidden", "true");
    }
    if (this.sceneWrapEl) {
      gsap.to(this.sceneWrapEl, {
        scale: 1,
        duration: 0.4,
        ease: "back.out(1.4)",
      });
    }
  }

  toggleCommandModal(cmdKey = "persona") {
    if (this.isModalOpen && this.activeCommandKey === cmdKey) {
      this.closeCommandModal();
    } else {
      this.openCommandModal(cmdKey);
    }
  }

  selectCommand(cmdKey, animateBars = true) {
    const cmd = PERSONA_COMMANDS[cmdKey] || PERSONA_COMMANDS.persona;
    this.activeCommandKey = cmd.id;

    // Update active state on all command switcher tabs & bottom pills
    const allCmdBtns = this.stageEl.querySelectorAll("[data-p5-cmd]");
    allCmdBtns.forEach((btn) => {
      btn.classList.toggle("is-active-cmd", btn.getAttribute("data-p5-cmd") === cmd.id);
    });

    if (this.modalTitleEl) this.modalTitleEl.textContent = cmd.title;
    if (this.modalSubtitleEl) this.modalSubtitleEl.textContent = cmd.subtitle;
    if (this.modalBadgeEl) {
      this.modalBadgeEl.textContent = cmd.badge;
      this.modalBadgeEl.style.setProperty("--cmd-accent", cmd.accent);
    }
    if (this.modalJpEl) {
      this.modalJpEl.textContent = `${cmd.buttonLabel} // ${cmd.jpLabel}`;
    }
    if (this.activeCmdStatusEl) {
      this.activeCmdStatusEl.textContent = `[${cmd.badge}] ${cmd.buttonLabel}: ${cmd.title}`;
    }

    // Show category filters when viewing the full 12-software arsenal ("persona")
    if (this.filterBarEl) {
      if (cmd.id === "persona") {
        this.filterBarEl.style.display = "flex";
      } else {
        this.filterBarEl.style.display = "none";
      }
    }

    this.renderCards(cmd, animateBars);
  }

  renderCards(cmd, animateBars = true) {
    if (!this.gridContainerEl) return;

    let items = cmd.items;
    if (cmd.id === "persona" && this.filterMode !== "all") {
      items = items.filter((item) => {
        if (this.filterMode === "adobe") {
          return ["photoshop", "illustrator", "premiere", "after-effects", "lightroom", "davinci", "capcut"].includes(
            item.id
          );
        }
        if (this.filterMode === "3d") {
          return ["d5-render", "blender"].includes(item.id);
        }
        if (this.filterMode === "ai") {
          return ["antigravity", "hermes", "chatgpt"].includes(item.id);
        }
        return true;
      });
    }

    this.gridContainerEl.innerHTML = items
      .map(
        (item, index) => `
        <article
          class="p5-skill-card"
          style="--skill-accent: ${item.accent}; --skill-badge-bg: ${item.bgBadge}; --card-idx: ${index}"
        >
          <div class="p5-skill-card-top">
            <div class="p5-skill-icon-box" aria-hidden="true">
              <span class="p5-skill-code">${item.code}</span>
            </div>
            <div class="p5-skill-title-wrap">
              <span class="p5-skill-cat">${item.category}</span>
              <h3 class="p5-skill-name">${item.name}</h3>
            </div>
            <div class="p5-skill-lvl-pill">
              <span class="p5-lvl-max">${item.percent >= 100 ? "MAX" : "PRO"}</span>
              <span class="p5-lvl-num">${item.percent}%</span>
            </div>
          </div>

          <p class="p5-skill-desc">${item.desc}</p>

          <div class="p5-gauge-wrap" aria-label="Nivel de dominio ${item.percent}%">
            <div class="p5-gauge-track">
              <div class="p5-gauge-fill" data-target-pct="${item.percent}" style="width: ${
                animateBars ? "0%" : `${item.percent}%`
              }"></div>
            </div>
            <div class="p5-skill-tags">
              ${item.tags.map((t) => `<span class="p5-skill-tag">${t}</span>`).join("")}
            </div>
          </div>
        </article>
      `
      )
      .join("");

    // Bind hover sound to each card
    const cards = this.gridContainerEl.querySelectorAll(".p5-skill-card");
    cards.forEach((card) => {
      card.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
    });

    if (animateBars) {
      const fills = this.gridContainerEl.querySelectorAll(".p5-gauge-fill");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 18, skewX: -4 },
        {
          opacity: 1,
          y: 0,
          skewX: 0,
          duration: 0.32,
          stagger: 0.035,
          ease: "back.out(1.4)",
        }
      );
      gsap.to(fills, {
        width: (_i, el) => `${el.getAttribute("data-target-pct") || 100}%`,
        duration: 0.65,
        stagger: 0.04,
        ease: "expo.out",
        delay: 0.08,
      });
    }
  }
}
