/**
 * STAGE 06: MOON — ASISTENTE PERSONAL & CHATBOT CONVERSACIONAL
 *
 * 1. Ojos ASCII (`AsciiEyesRenderer`) extraídos de `ia sin censura/src/AuraEyes.tsx`:
 *    - Posicionamiento vertical y horizontal corregido (centrado exacto dentro de `.aura-eyes-stage`
 *      y `.aura-eyes-stage.compact`).
 *    - Caracteres cambiantes en vivo, seguimiento de puntero, parpadeo con pestañas ASCII y destellos.
 * 2. Voz Femenina Colombiana Natural + Integración ElevenLabs v3 (`eleven_v3`):
 *    - Reproduce locuciones neuronales de mujer colombiana (`es-CO-SalomeNeural`) pre-generadas en
 *      `/assets/moon-voice/*.mp3` para respuesta instantánea, y sintetiza en vivo cualquier respuesta
 *      nueva mediante `/api/moon-tts` (compatible con ElevenLabs `eleven_v3` y `es-CO-SalomeNeural`).
 * 3. Chatbot Funcional (`MoonChatBot`):
 *    - Historial real de mensajes (burbujas de usuario y de MOON), indicador de escritura, redacción
 *      fluida y natural en español colombiano, memoria conversacional y más de 20 intenciones.
 */

const EYE_LANDMARKS = [
  { x: 0.258, irisY: 0.564, blinkY: 0.558 },
  { x: 0.742, irisY: 0.564, blinkY: 0.558 },
];

const PURPLE_TONES = [
  "#795195",
  "#9164ad",
  "#aa78c9",
  "#c294e1",
  "#d8b2ee",
  "#f0ddff",
];

const GLYPH_RAMP = ".,:;+=*#%@";
const MUTATING_GLYPHS_LIGHT = ".,:;~-+=*";
const MUTATING_GLYPHS_MEDIUM = ":;+=*#%01xX";
const MUTATING_GLYPHS_DENSE = "*#%@MØN8&▓✦";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function lerp(from, to, amount) {
  return from + (to - from) * amount;
}

function smooth(from, to, value) {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(x, y) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function normalizeText(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Diálogos espontáneos de voz de MOON (con audio pre-renderizado de mujer colombiana natural)
 */
export const MOON_VOICE_DIALOGUES = [
  {
    audioKey: "greeting_1",
    prompt: "¿Sabías que Camilo me creó desde cero?",
    spoken:
      "¡Hola! Qué gusto tenerte aquí. Soy MOON, la asistente de inteligencia artificial creada por Camilo Álvarez. ¿Sabías que Camilo me diseñó desde cero? Mis ojos están hechos con caracteres ASCII vivos que siguen tu cursor. Pregúntame lo que quieras sobre sus proyectos, sus premios o cómo trabajar con él.",
    text: "¡Hola! Qué gusto tenerte aquí. Soy **MOON**, la asistente de inteligencia artificial creada por **Camilo Álvarez**. ¿Sabías que él me diseñó desde cero? Mis ojos están construidos con caracteres ASCII vivos que siguen tu puntero y parpadean en tiempo real.\n\nEscríbeme abajo cualquier pregunta o toca uno de los temas sugeridos para conocer sus proyectos, sus premios o cómo trabajar con él.",
    chips: [
      "¿Quién es Camilo?",
      "Premios Élite 2024 y 2025",
      "¿Qué programas domina?",
      "Ver Cuarto Pixel Stage 11",
    ],
  },
  {
    audioKey: "greeting_2",
    prompt: "¿Qué hace único al perfil de Camilo en el mercado?",
    spoken:
      "¿Sabías que con Camilo tienes estrategia de mercadeo, diseño en la Suite Adobe, modelado tres D y desarrollo web en una sola persona? Con la agencia Vibra Creativa ganó el Gran Prix Plata en Premios Élite dos mil veinticuatro para Ktronix y Mención Especial Mundial B T L en dos mil veinticinco para Alkosto y Ktronix.",
    text: "Lo que hace único a **Camilo** es que integra **cuatro perfiles en uno solo**: investiga el mercado y diseña la estrategia publicitaria, crea toda la línea gráfica y audiovisual en la **Suite Adobe**, modela en **3D (Blender 95% y D5 Render 100%)** y además programa **webs, catálogos interactivos y menús QR**.\n\nCon la agencia *Vibra Creativa* ganó el **Gran Prix Plata (Premios Élite 2024 · Ktronix)** y la **Mención Especial Mundial BTL (Premios Élite 2025 · Alkosto y Ktronix)**.",
    chips: [
      "¿Por qué contratar a Camilo?",
      "Catálogos web y menús QR",
      "Blender 3D y empaques",
      "Contacto directo",
    ],
  },
  {
    audioKey: "greeting_3",
    prompt: "Mueve tu cursor: mis ojos ASCII y el Cuarto Pixel están vivos",
    spoken:
      "Mueve el puntero por la pantalla y verás cómo mis pupilas te siguen en tiempo real. Además, aquí abajo te esperan la grabadora pixel art y nuestro cuarto retro con Noir, Kirby y Camilo pixel. ¡Escríbeme cualquier pregunta en el chat!",
    text: "Si mueves el cursor por la pantalla o haces clic sobre mis ojos, verás cómo mis pupilas siguen tu movimiento y mis caracteres mutan en vivo. Además, si bajas al **Stage 11 (Cuarto Pixel-Art)**, conocerás a **Noir Webling**, **Kirby** y a **Camilo Pixel** interactuando con físicas 2.5D en vivo.",
    chips: [
      "Háblame de los PetDex",
      "Ver proyectos destacados",
      "Certificado de Google y Seguridad",
      "¿Cómo crearon a MOON?",
    ],
  },
];

/**
 * Base de conocimiento conversacional de MOON (escrita con redacción natural, cálida y precisa)
 */
export const CAMILO_KNOWLEDGE_BASE = [
  {
    id: "moon_info",
    audioKey: "moon_info",
    title: "¿Sabías que Camilo me creó?",
    prompt: "¿Sabías que Camilo me creó? ¿Cómo funciono?",
    keywords: [
      "moon",
      "creo",
      "creaste",
      "quien te creo",
      "quien te hizo",
      "como naciste",
      "electron",
      "asistente",
      "local",
      "7 gb",
      "7 gigas",
      "pesado",
      "modelo",
      "obsidian",
      "como funcionas",
      "eres una ia",
      "ojos",
      "codex",
      "ia sin censura",
      "aura",
    ],
    spoken:
      "¡Sí, Camilo me creó desde cero! En su computador funciono como una aplicación en Electron conectada a sus notas en Obsidian. Para este portafolio web, diseñó mi motor conversacional ultraligero y mis ojos en arte ASCII para que puedas hablar conmigo al instante sin descargar gigas de datos.",
    reply:
      "¡Sí, **Camilo me creó desde cero**! En su computador nací dentro de su proyecto en Codex como una aplicación de escritorio en **Electron**, conectada a su segundo cerebro en **Obsidian** y acompañada por sus mascotas interactivas.\n\nPara que esta web cargue al instante sin obligarte a descargar un modelo local de 7 GB, Camilo programó mi **motor conversacional ultraligero** junto con mi retrato de **ojos ASCII interactivos** y voz neuronal colombiana (compatible con **ElevenLabs v3**).",
    chips: [
      "¿Quién es Camilo?",
      "¿Qué proyectos ha hecho?",
      "Háblame de los PetDex",
      "¿Cómo contactar a Camilo?",
    ],
  },
  {
    id: "identidad",
    audioKey: "identidad",
    title: "¿Quién es Camilo y qué premios ganó?",
    prompt: "¿Quién es Camilo Álvarez y qué logros destacan en su carrera?",
    keywords: [
      "quien es",
      "camilo",
      "alvarez",
      "morera",
      "biografia",
      "perfil",
      "sobre el",
      "presentalo",
      "profesion",
      "a que se dedica",
      "que hace",
      "resumen",
      "cv",
      "hoja de vida",
      "premios",
      "elite",
      "udes",
      "universidad",
      "estudiante",
      "ganador",
      "gran prix",
      "ktronix",
      "alkosto",
      "vibra creativa",
    ],
    spoken:
      "Camilo Andrés Álvarez Morera es cristiano, estudiante de Mercadeo y Publicidad en la Universidad de Santander, UDES, y desarrollador creativo. Con la agencia Vibra Creativa ganó el Gran Prix Plata en Premios Élite dos mil veinticuatro para Ktronix y Mención Especial Mundial B T L en dos mil veinticinco para Alkosto y Ktronix, además de contar con certificación oficial de Google en Inteligencia Artificial.",
    reply:
      "**Camilo Andrés Álvarez Morera** es cristiano, estudiante de **Mercadeo y Publicidad en la UDES** y tecnólogo creativo multidisciplinar.\n\nSus logros más destacados junto a la agencia **Vibra Creativa** incluyen:\n• **Gran Prix Plata — Premios Élite 2024** (campaña para **Ktronix**).\n• **Mención Especial BTL Categoría Mundial — Premios Élite 2025** (campaña para **Alkosto y Ktronix**).\n• **Google AI Professional Certificate**, integrando inteligencia artificial, diseño multimedia, 3D y desarrollo web en un solo flujo de trabajo.",
    chips: [
      "¿Por qué contratar a Camilo?",
      "¿Qué programas domina?",
      "Ver sus proyectos",
      "Mercadeo y Publicidad UDES",
    ],
  },
  {
    id: "contratar",
    audioKey: "contratar",
    title: "¿Por qué contratar a Camilo?",
    prompt: "¿Por qué debería contratar a Camilo para mi empresa o proyecto?",
    keywords: [
      "por que contratar",
      "contratar",
      "contratarlo",
      "ventaja",
      "diferencial",
      "valor",
      "empresa",
      "agencia",
      "reclutador",
      "vacante",
      "trabajo",
      "puesto",
      "fortalezas",
      "que aporta",
      "beneficio",
    ],
    spoken:
      "Contratar a Camilo es sumar cuatro perfiles en uno: estratega de mercadeo y publicidad, diseñador de la Suite Adobe, artista tres D en Blender y desarrollador web con inteligencia artificial. Eso significa que lleva una idea desde el brief comercial hasta el producto digital terminado.",
    reply:
      "Contratar a **Camilo** le ahorra a cualquier empresa o agencia tener que coordinar cuatro perfiles distintos, porque él domina todo el ciclo:\n\n1. **Estrategia Comercial (Mercadeo UDES)**: Entiende el consumidor, el embudo de ventas, el ROI y el posicionamiento antes de diseñar.\n2. **Dirección de Arte & Video (Suite Adobe 100% + DaVinci 85%)**: Crea branding, reels virales y comerciales listos para pauta.\n3. **Modelado y Render 3D (Blender 95% + D5 100%)**: Diseña empaques troquelados, stands BTL y productos en 3D.\n4. **Desarrollo Web & IA (Vibe Coding)**: Construye la landing page, el catálogo interactivo o el menú QR funcional.",
    chips: [
      "¿Cómo contactar a Camilo?",
      "Catálogos web y menús QR",
      "Ver los 12 programas",
      "Premios Élite 2024 y 2025",
    ],
  },
  {
    id: "programas",
    audioKey: "programas",
    title: "Los 12 programas y porcentajes reales",
    prompt: "¿Qué programas domina Camilo y en qué porcentaje?",
    keywords: [
      "programas",
      "software",
      "herramientas",
      "porcentaje",
      "porcentajes",
      "nivel",
      "domina",
      "suite adobe",
      "illustrator",
      "photoshop",
      "indesign",
      "lightroom",
      "audition",
      "capcut",
      "12 programas",
      "habilidades",
      "skills",
    ],
    spoken:
      "Camilo domina doce herramientas profesionales: tiene al cien por ciento Illustrator, Photoshop, After Effects, Premiere Pro, InDesign, Lightroom, Audition, CapCut, D cinco Render, Google Antigravity, Hermes y ChatGPT. Además, maneja Blender tres D en un noventa y cinco por ciento y DaVinci Resolve en un ochenta y cinco por ciento.",
    reply:
      "Camilo maneja un arsenal completo de diseño, cine, 3D e inteligencia artificial con estos niveles reales:\n\n• **Suite Adobe al 100%**: Illustrator, Photoshop, After Effects, Premiere Pro, InDesign, Lightroom y Audition.\n• **Video Ágil & Color**: CapCut (**100%**) y DaVinci Resolve (**85%** en corrección de color y nodos).\n• **Modelado y Render 3D**: Blender 3D (**95%** en modelado, troqueles, UV y animación GLB) y D5 Render (**100%** en raytracing arquitectónico).\n• **IA & Vibe Coding al 100%**: Google Antigravity, Hermes AI y ChatGPT.",
    chips: [
      "Blender 3D (95%) y D5 (100%)",
      "Catálogos web y Vibe Coding",
      "Cine, Adobe y DaVinci (85%)",
      "Ver proyectos reales",
    ],
  },
  {
    id: "codigo_ia",
    audioKey: "codigo_ia",
    title: "Desarrollo Web, Vibe Coding, Catálogos y Menús QR",
    prompt: "¿Qué hace Camilo en desarrollo web, catálogos digitales y Vibe Coding?",
    keywords: [
      "codigo",
      "vibe coding",
      "web",
      "paginas web",
      "sitios web",
      "catalogo",
      "catalogos",
      "menu",
      "menus",
      "qr",
      "restaurante",
      "ecommerce",
      "tienda",
      "programacion",
      "javascript",
      "three",
      "webar",
      "realidad aumentada",
      "kivicube",
      "antigravity",
      "hermes",
    ],
    spoken:
      "En desarrollo web y Vibe Coding, Camilo crea páginas web inmersivas, catálogos digitales interactivos, menús Q R para restaurantes, experiencias de realidad aumentada y asistentes como yo, integrando buenas prácticas de ciberseguridad.",
    reply:
      "En el área de **Web, Vibe Coding e Inteligencia Artificial**, Camilo desarrolla soluciones pensadas para vender y sorprender en el mercado:\n\n• **Catálogos Digitales Interactivos**: Vitrinas web con visualización de productos y botón directo a pedidos por WhatsApp.\n• **Menús Digitales QR**: Menús interactivos ultrarrápidos para restaurantes, cafés y gastrobares.\n• **Páginas Web Inmersivas & 3D**: Sitios con Three.js, shaders, animaciones fluidas y **WebAR (Kivicube)**.\n• **Agentes y Automatización con IA**: Asistentes como yo (**MOON**) y flujos con Google Antigravity y Hermes AI.",
    chips: [
      "Asesorías personalizadas con IA",
      "Ciberseguridad y Certificado Google",
      "Ver proyectos (IKAR, Rosa Origen...)",
      "Contacto directo",
    ],
  },
  {
    id: "asesorias_ia",
    audioKey: "codigo_ia",
    title: "Asesorías Personalizadas 1:1 con IA (Todas las IAs para tus Casos de Uso)",
    prompt: "¿Camilo ofrece asesorías o mentorías personalizadas con inteligencia artificial?",
    keywords: [
      "asesoria",
      "asesorias",
      "mentoria",
      "mentorias",
      "clases",
      "cursos",
      "enseña",
      "ensena",
      "aprender ia",
      "capacitacion",
      "consultoria",
      "casos de uso",
      "todas las ias",
      "chatgpt",
      "claude",
      "gemini",
      "coaching",
    ],
    spoken:
      "¡Sí! Camilo ofrece asesorías personalizadas uno a uno con inteligencia artificial, donde te enseña a dominar todas las IAs aplicadas a tus casos de uso reales en negocio, mercadeo, diseño, video, automatización y Vibe Coding.",
    reply:
      "¡Sí! En el **Stage 04** puedes agendar **Asesorías Personalizadas 1:1 con IA** con Camilo:\n\n• **A tu medida y tus casos de uso reales**: No es teoría genérica — trabajas directamente sobre tu negocio, trabajo, agencia o marca.\n• **Dominas todo el ecosistema de IAs**: ChatGPT, Claude, Gemini, Google Antigravity, generación de imagen/video IA, ElevenLabs Voz, agentes y **Vibe Coding**.\n• **Resultado práctico**: Sales con flujos automatizados funcionando el mismo día para ahorrar horas cada semana.\n\nEscríbele directo por WhatsApp (`+57 313 802 0261`) para agendar tu sesión.",
    chips: [
      "¿Cómo contactar a Camilo?",
      "Catálogos web y Vibe Coding",
      "Los 12 programas que domina",
      "¿Por qué contratar a Camilo?",
    ],
  },
  {
    id: "pagina_mercadeo",
    audioKey: "pagina_mercadeo",
    title: "Mercadeo y Publicidad (UDES), BTL y Tendencias",
    prompt: "¿Cómo aplica Camilo su carrera de Mercadeo y Publicidad de la UDES?",
    keywords: [
      "mercadeo",
      "publicidad",
      "marketing",
      "campanas",
      "btl",
      "atl",
      "pensum",
      "redes",
      "social media",
      "tiktok",
      "reels",
      "estrategia",
      "branding",
      "marca",
      "ventas",
      "embudo",
      "funnel",
      "roi",
      "consumidor",
      "investigacion",
      "vibra creativa",
    ],
    spoken:
      "En mercadeo y publicidad, Camilo combina estrategia comercial, investigación de mercados, psicología del consumidor y planeación de medios con ejecución real de campañas tres sesenta, activaciones B T L, dirección de Reels y branding.",
    reply:
      "En **Mercadeo y Publicidad (UDES)**, Camilo une lo más buscado por reclutadores y agencias con toda la base estratégica de su carrera:\n\n• **Performance, Growth & Embudos (ROI)**: Estrategia digital orientada a conversión, lectura de métricas (KPIs, CTR, CAC) y optimización de campañas.\n• **Campañas 360° & Experiencias BTL Premiadas (Agencia Vibra Creativa)**: Conceptualización creativa ganadora del *Gran Prix Plata 2024 (Ktronix)* y *Mención Mundial BTL 2025 (Alkosto y Ktronix)*.\n• **Social Media & Content**: Dirección de Reels/TikToks, storytelling, psicología del consumidor, investigación de mercados y neuromarketing.\n• **Branding & Packaging**: Manuales de marca y troqueles estructurales llevados al 3D.",
    chips: [
      "Premios Élite 2024 y 2025",
      "Blender 3D y empaques",
      "Catálogos web y menús QR",
      "¿Cómo contactar a Camilo?",
    ],
  },
  {
    id: "diseno_3d",
    audioKey: "diseno_3d",
    title: "Blender 3D (95%), D5 Render (100%) y Empaques",
    prompt: "¿Qué experiencia tiene Camilo en Blender 3D, D5 Render y diseño de empaques?",
    keywords: [
      "blender",
      "3d",
      "d5",
      "render",
      "modelado",
      "troquel",
      "troqueles",
      "empaque",
      "empaques",
      "packaging",
      "cereal",
      "toon galaxy",
      "porsche",
      "carro",
      "vehiculo",
      "arquitectura",
      "iglesia",
      "bunker",
      "cuarto 3d",
    ],
    spoken:
      "Camilo modela en Blender tres D al noventa y cinco por ciento y renderiza en D cinco Render al cien por ciento. Crea desde empaques troquelados interactivos como Cereal Toon Galaxy y latas tres D, hasta visualización arquitectónica y vehículos como el Porsche novecientos once.",
    reply:
      "El trabajo **3D de Camilo** conecta el diseño gráfico con volúmenes reales e interactivos:\n\n• **Blender 3D (95% PRO)**: Modelado de productos, empaques troquelados que se pliegan en tiempo real (como **Cereal Toon Galaxy** y **AMPER-PACKMAN-LATA**), cuartos estilizados como el búnker gamer del Stage 08 y optimización de archivos `.glb` para la web.\n• **D5 Render (100% MAX)**: Renderizado fotorrealista con raytracing e iluminación atmosférica (como la visualización arquitectónica de la **Iglesia Pentecostal Unida de Colombia**).",
    chips: [
      "Ver todos los proyectos",
      "Cine, Adobe y DaVinci (85%)",
      "Catálogos web y WebAR",
      "Contacto directo",
    ],
  },
  {
    id: "video_adobe",
    audioKey: "video_adobe",
    title: "Producción Audiovisual, Motion Graphics y DaVinci (85%)",
    prompt: "¿Cómo trabaja Camilo la edición de video, After Effects y DaVinci Resolve?",
    keywords: [
      "video",
      "audiovisual",
      "cine",
      "davinci",
      "resolve",
      "premiere",
      "after effects",
      "motion",
      "animacion",
      "color",
      "colorizacion",
      "edicion",
      "videoclip",
      "entre mitos",
      "spot",
      "comercial",
    ],
    spoken:
      "En producción audiovisual, Camilo dirige y edita comerciales, reels virales y videoclips como Entre Mitos. Usa Premiere Pro, After Effects y CapCut al cien por ciento, junto con corrección de color profesional en DaVinci Resolve al ochenta y cinco por ciento.",
    reply:
      "En **producción audiovisual y motion design**, Camilo cubre toda la postproducción:\n\n• **Edición & Ritmo Narrativo**: **Premiere Pro (100%)** y **CapCut (100%)** para comerciales, videoclips musicales (como *Entre Mitos*) y contenido dinámico para redes.\n• **Motion Graphics & VFX**: **Adobe After Effects (100%)** para animación 2D/2.5D, tipografía cinética y composición visual.\n• **Color Grading Cinematográfico**: **DaVinci Resolve (85% PRO)** para corrección de color por nodos, igualación de tomas y estética de cine.\n• **Diseño Sonoro**: **Adobe Audition (100%)** para mezcla y limpieza de voz.",
    chips: [
      "Ver los 12 programas",
      "Blender 3D (95%) y D5 (100%)",
      "Mercadeo y campañas",
      "Contacto directo",
    ],
  },
  {
    id: "seguridad",
    audioKey: "seguridad",
    title: "Ciberseguridad, Certificado de Google y Ética",
    prompt: "¿Qué conocimientos tiene Camilo en ciberseguridad y en su certificado de Google?",
    keywords: [
      "seguridad",
      "ciberseguridad",
      "owasp",
      "proteccion",
      "google",
      "certificado",
      "certificacion",
      "privacidad",
      "datos",
      "hack",
      "vulnerabilidades",
      "credenciales",
      "api key",
    ],
    spoken:
      "Camilo aplica ciberseguridad práctica en cada proyecto web: protección OWASP, sanitización de formularios, manejo seguro de credenciales, privacidad de datos y lo aprendido en su certificación profesional de Google.",
    reply:
      "Camilo complementa su perfil creativo y técnico con su formación oficial de Google (**Google AI Professional Certificate**) y buenas prácticas de **ciberseguridad**:\n\n• **Seguridad Web (OWASP)**: Validación y sanitización de entradas, prevención de inyecciones/XSS y cabeceras seguras en despliegues web.\n• **Higiene de Credenciales**: Manejo de variables de entorno (`.env`) sin exponer llaves privadas en el navegador.\n• **IA Responsable & Soberanía de Datos**: Auditoría de salidas de IA, privacidad de la información de clientes y arquitecturas locales seguras como **MOON**.",
    chips: [
      "¿Sabías que Camilo me creó?",
      "Éxodo 31 y valores cristianos",
      "Catálogos web y Vibe Coding",
      "Contacto directo",
    ],
  },
  {
    id: "fe_exodo",
    audioKey: "fe_exodo",
    title: "Fe Cristiana y Éxodo 31:3-5",
    prompt: "¿Qué significa Éxodo 31:3-5 en el portafolio de Camilo?",
    keywords: [
      "exodo",
      "biblia",
      "versiculo",
      "dios",
      "cristiano",
      "fe",
      "espiritu",
      "sabiduria",
      "bezaleel",
      "valores",
      "etica",
      "iglesia",
      "caballero",
      "stage 12",
      "flor",
    ],
    spoken:
      "El fundamento de la vida y del trabajo de Camilo es su fe cristiana, inspirada en Éxodo treinta y uno, del tres al cinco: entender la sabiduría, la inteligencia, la ciencia y el arte como dones dados por Dios para crear cada obra con excelencia e integridad.",
    reply:
      "Para Camilo, su identidad como **cristiano** es la base de todo lo que crea. En el **Stage 12** destaca **Éxodo 31:3-5** (*\"Y lo he llenado del Espíritu de Dios, en sabiduría y en inteligencia, en ciencia y en todo arte...\"*).\n\nEse pasaje resume su filosofía profesional: reconocer que el talento estratégico, la ciencia tecnológica y la destreza artística provienen de Dios, y por eso cada proyecto se entrega con **integridad, transparencia y excelencia al 100%**.",
    chips: [
      "¿Quién es Camilo?",
      "Ver proyectos destacados",
      "¿Por qué contratar a Camilo?",
      "Contacto directo",
    ],
  },
  {
    id: "proyectos",
    audioKey: "proyectos",
    title: "Proyectos Destacados de Camilo",
    prompt: "¿Cuáles son los mejores proyectos que ha realizado Camilo?",
    keywords: [
      "proyectos",
      "portafolio",
      "trabajos",
      "casos",
      "ejemplos",
      "ikar",
      "rosa origen",
      "flor export",
      "lechonas",
      "chevo",
      "kirby",
      "drift",
      "amper",
      "lata",
      "que ha hecho",
      "experiencia",
    ],
    spoken:
      "Entre los proyectos destacados de Camilo están la joyería IKAR en tres D, el empaque interactivo Cereal Toon Galaxy, el videoclip Entre Mitos, Rosa Origen P W A, Flor Export Challenge, Lechonas Chevo, el render de la Iglesia Pentecostal y yo, su asistente MOON.",
    reply:
      "Aquí tienes una selección de los **proyectos reales de Camilo**:\n\n• **IKAR Joyería (Web 3D + Motion)**: Experiencia de marca de lujo con mockups 3D, relieve y video publicitario.\n• **Cereal Toon Galaxy (Packaging 3D)**: Empaque troquelado interactivo que puedes girar, desplegar y armar en 3D.\n• **Rosa Origen PWA & Flor Export Challenge**: Aplicaciones web y plataformas digitales enfocadas en experiencia de usuario y exportación.\n• **Entre Mitos (Videoclip) & Drift Kirby (Póster 3D)**: Dirección audiovisual, arte conceptual y modelado del Porsche 911.\n• **Lechonas Chevo & Iglesia Pentecostal**: Branding gastronómico y renderizado arquitectónico en D5 Render.",
    chips: [
      "Blender 3D (95%) y D5 (100%)",
      "Catálogos web y menús QR",
      "Ver Cuarto Pixel Stage 11",
      "¿Cómo contactar a Camilo?",
    ],
  },
  {
    id: "petdex",
    audioKey: "petdex",
    title: "Stage 11: Cuarto Pixel-Art (Noir, Kirby y Camilo Pixel)",
    prompt: "¿Qué es el Cuarto Pixel-Art del Stage 11?",
    keywords: [
      "petdex",
      "cuarto pixel",
      "spiderman",
      "spider man",
      "detective",
      "noir",
      "webling",
      "kirby",
      "mascota",
      "mascotas",
      "pixel art",
      "stage 11",
      "cuarto pixel",
      "servicios creativos",
    ],
    spoken:
      "En el Stage diez entrarás al Cuarto Pixel Art interactivo de Camilo, con físicas dos punto cinco D donde Noir Webling, Kirby y el propio Camilo en pixel art caminan, saltan, interactúan entre ellos y con el cuarto.",
    reply:
      "¡En el **Stage 11 (Cuarto Pixel-Art)** vive el estudio retro interactivo de Camilo con físicas 2.5D!\n\n1. **Camilo Pixel (36 Sprites Oficiales)**: Camina, corre, salta, saluda y celebra por el cuarto con su hoodie morado oficial.\n2. **Noir Webling (Spider-Man Detective)**: Lanza telarañas, se balancea y conversa con Camilo.\n3. **Kirby Pixel**: Rebota con físicas elásticas y reacciona a la música de la grabadora del **Stage 10**.",
    chips: [
      "Bajar al Stage 11 ahora",
      "¿Sabías que Camilo me creó?",
      "Ver proyectos destacados",
      "Contacto directo",
    ],
  },
  {
    id: "contacto",
    audioKey: "contacto",
    title: "Contacto, Disponibilidad y GitHub",
    prompt: "¿Cómo puedo contactar o contratar a Camilo Álvarez?",
    keywords: [
      "contacto",
      "contactar",
      "whatsapp",
      "correo",
      "email",
      "telefono",
      "celular",
      "github",
      "linkedin",
      "instagram",
      "redes sociales",
      "cotizar",
      "precio",
      "cuanto cobra",
      "disponible",
      "freelance",
      "hablar con el",
    ],
    spoken:
      "¡Trabajar con Camilo es muy fácil! Está disponible para agencias, empresas y proyectos freelance de mercadeo, diseño, tres D o desarrollo web. En el Stage trece al final encontrarás sus pegatinas holográficas directas de WhatsApp, LinkedIn, GitHub e Instagram.",
    reply:
      "¡Conectar con **Camilo** es muy directo! En el **Stage 15 (Pegatinas Holográficas)** encontrarás todos sus canales oficiales:\n\n• **WhatsApp Directo**: `+57 313 802 0261`\n• **Correo**: `alvarez12345morera@gmail.com`\n• **LinkedIn Profesional**: Camilo Andrés Álvarez Morera\n• **GitHub Oficial**: `github.com/camilo1120` (proyectos Web 3D, PWA e IA)\n• **Instagram**: `@camilo1120_` (Reels, Dirección de Arte & 3D)\n• **Ubicación**: Bucaramanga / Santander, Colombia (presencial, híbrido o 100% remoto).",
    chips: [
      "¿Por qué contratar a Camilo?",
      "Ver proyectos destacados",
      "Los 12 programas que domina",
      "Ir al Stage 15 (Contacto)",
    ],
  },
  {
    id: "saludo_chat",
    audioKey: "saludo_chat",
    title: "¡Hola! Saludo de MOON",
    prompt: "¡Hola MOON! ¿Cómo estás?",
    keywords: [
      "hola",
      "buenas",
      "buenos dias",
      "buenas tardes",
      "buenas noches",
      "como estas",
      "que tal",
      "saludos",
      "hey",
      "holi",
      "que mas",
      "quiubo",
    ],
    spoken:
      "¡Hola! Qué alegría saludarte. Estoy súper bien y lista para contarte todo sobre Camilo Álvarez. ¿Qué te gustaría saber primero: sus proyectos, sus premios, los programas que domina o cómo contactarlo?",
    reply:
      "¡Hola! Qué alegría saludarte. Soy **MOON**, la asistente virtual de Camilo Álvarez. Estoy súper bien y lista para ayudarte.\n\nPuedes preguntarme con total confianza:\n• *\"¿Quién es Camilo y qué premios ha ganado?\"*\n• *\"¿Por qué debería contratarlo?\"*\n• *\"¿Qué programas domina en 3D, diseño y video?\"*\n• *\"¿Qué catálogos web o proyectos ha creado?\"*",
    chips: [
      "¿Quién es Camilo?",
      "¿Por qué contratarlo?",
      "¿Qué programas domina?",
      "Ver proyectos destacados",
    ],
  },
];

/**
 * Motor conversacional inteligente para MOON:
 * Comprende preguntas abiertas, saludos, agradecimientos, seguimiento de contexto y temas combinados
 * sin pegar bloques repetidos ni responder de forma robótica.
 */
export function answerAboutCamilo(rawQuestion, lastTopicId = null) {
  const norm = normalizeText(rawQuestion);
  if (!norm) {
    return CAMILO_KNOWLEDGE_BASE[0];
  }

  // 1. Intenciones conversacionales rápidas (agradecimientos, despedidas, preguntas de seguimiento)
  if (
    /^(gracias|muchas gracias|mil gracias|super|genial|excelente|chevere|bacano|ok|listo|entendido|vale)\b/.test(
      norm
    )
  ) {
    return {
      id: "agradecimiento",
      audioKey: "saludo_chat",
      title: "¡Con mucho gusto!",
      prompt: rawQuestion,
      spoken:
        "¡Con muchísimo gusto! Me encanta contarte sobre el trabajo de Camilo. Si quieres, también puedes bajar al Stage diez para explorar el cuarto pixel art con Noir, Kirby y Camilo, o preguntarme algo más aquí.",
      reply:
        "¡Con muchísimo gusto! 😊 Me alegra ayudarte a conocer mejor el trabajo de **Camilo**. Si quieres explorar más, puedes preguntarme por sus **proyectos 3D y web**, o bajar al **Stage 11** para interactuar con el **Cuarto Pixel-Art** de **Noir Webling, Kirby y Camilo**.",
      chips: [
        "Ver proyectos destacados",
        "¿Por qué contratar a Camilo?",
        "Ir al Stage 11 (Cuarto Pixel)",
        "¿Cómo contactarlo?",
      ],
    };
  }

  // Preguntas de seguimiento ("cuéntame más", "y qué más", "otro", "más detalles")
  if (
    /^(cuentame mas|que mas|y que mas|mas info|mas informacion|dime mas|otro|otra cosa|continua)\b/.test(
      norm
    )
  ) {
    const order = [
      "identidad",
      "contratar",
      "programas",
      "codigo_ia",
      "pagina_mercadeo",
      "diseno_3d",
      "proyectos",
      "petdex",
      "contacto",
    ];
    const currentIdx = Math.max(0, order.indexOf(lastTopicId));
    const nextId = order[(currentIdx + 1) % order.length];
    const nextEntry =
      CAMILO_KNOWLEDGE_BASE.find((item) => item.id === nextId) ||
      CAMILO_KNOWLEDGE_BASE[1];
    return {
      ...nextEntry,
      prompt: rawQuestion,
    };
  }

  // 2. Puntuación semántica sobre la base de conocimiento
  const words = norm.split(" ").filter(Boolean);
  const isPureGreeting =
    words.length <= 5 &&
    /\b(hola|buenas|como estas|que tal|hey|saludos|quiubo)\b/.test(norm) &&
    !/\b(camilo|programas|blender|mercadeo|web|premios|proyectos|contacto|creo|moon)\b/.test(
      norm
    );

  if (isPureGreeting) {
    const greetEntry = CAMILO_KNOWLEDGE_BASE.find(
      (e) => e.id === "saludo_chat"
    );
    return {
      ...greetEntry,
      prompt: rawQuestion,
    };
  }

  const scored = CAMILO_KNOWLEDGE_BASE.filter(
    (e) => e.id !== "saludo_chat"
  ).map((entry) => {
    let score = 0;
    for (const kw of entry.keywords) {
      const nkw = normalizeText(kw);
      if (!nkw) continue;
      if (norm === nkw) {
        score += 18;
      } else if (norm.includes(nkw)) {
        score += nkw.includes(" ") ? 10 : 5.5;
      } else {
        for (const w of words) {
          if (w.length >= 4 && (nkw === w || nkw.startsWith(w) || w.startsWith(nkw))) {
            score += 3;
          }
        }
      }
    }
    return { entry, score };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (best && best.score >= 3) {
    return {
      ...best.entry,
      prompt: rawQuestion,
    };
  }

  // 3. Respuesta conversacional inteligente cuando preguntan algo fuera de los keywords exactos
  return {
    id: "guardrail_camilo",
    audioKey: "identidad",
    title: "MOON — Asistente de Camilo Álvarez",
    prompt: rawQuestion,
    spoken:
      "¡Qué buena pregunta! Como asistente personal de Camilo Álvarez, puedo contarte sobre sus premios Élite dos mil veinticuatro y dos mil veinticinco, sus doce programas como Blender al noventa y cinco por ciento y DaVinci al ochenta y cinco por ciento, sus desarrollos web o cómo trabajar con él.",
    reply:
      "¡Qué buena pregunta! Soy **MOON** y mi especialidad es contarte todo sobre **Camilo Andrés Álvarez Morera**.\n\nSobre él te puedo detallar:\n• 🏆 **Logros (Agencia Vibra Creativa)**: Ganador del *Gran Prix Plata (Premios Élite 2024 · Ktronix)*, *Mención Mundial BTL (Premios Élite 2025 · Alkosto y Ktronix)* y *Google AI Professional Certificate*.\n• 🎨 **Arsenal Creativo**: Suite Adobe (100%), Blender 3D (95%), D5 Render (100%) y DaVinci Resolve (85%).\n• 💻 **Desarrollo & Mercadeo**: Estrategia comercial UDES, catálogos interactivos, menús QR, WebAR y proyectos como *IKAR* y *Cereal Toon Galaxy*.\n\n¿Sobre cuál de estos puntos te gustaría profundizar?",
    chips: [
      "¿Por qué contratar a Camilo?",
      "Ver proyectos destacados",
      "¿Qué programas domina?",
      "¿Cómo contactarlo?",
    ],
  };
}

/**
 * Motor de Voz Neuronal de MOON (ElevenLabs + respaldo local)
 * - Sin pedir API Key al usuario: usa clips ElevenLabs pre-renderizados (`public/assets/moon-voice/*.mp3`)
 *   y el proxy de servidor `/api/moon-tts` con Voice ID `qWWAqFomnJ99VwQLREfT` (+ respaldo premade/neural).
 * - Protección anti-solapamiento y anti-ghosting: token monotónico (`speechToken`) + verificación estricta
 *   de visibilidad (`canSpeak`) para que MOON JAMÁS hable fuera del Stage 08.
 */
class MoonVoiceSynthesizer {
  constructor({ onSpeakingChange, onProviderChange, canSpeak }) {
    this.enabled = true;
    this.onSpeakingChange = onSpeakingChange;
    this.onProviderChange = onProviderChange;
    this.canSpeak = typeof canSpeak === "function" ? canSpeak : () => true;
    this.dialogueIndex = 0;
    this.currentAudio = null;
    this.activeObjectUrl = null;
    this.abortController = null;
    this.speechToken = 0;
    this.isSpeaking = false;

    this.elevenLabsVoiceId = "qWWAqFomnJ99VwQLREfT";
    this.elevenLabsModelId = "eleven_multilingual_v2";
  }

  toggleEnabled() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stop();
    }
    return this.enabled;
  }

  setSpeaking(flag) {
    this.isSpeaking = Boolean(flag);
    this.onSpeakingChange?.(this.isSpeaking);
  }

  stop() {
    this.speechToken += 1;
    if (this.abortController) {
      try {
        this.abortController.abort();
      } catch (_e) {
        // Ignore abort errors
      }
      this.abortController = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.onplay = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.removeAttribute("src");
        this.currentAudio.load();
      } catch (_e) {
        // Ignore audio pause errors
      }
      this.currentAudio = null;
    }
    if (this.activeObjectUrl) {
      try {
        URL.revokeObjectURL(this.activeObjectUrl);
      } catch (_e) {
        // Ignore revoke errors
      }
      this.activeObjectUrl = null;
    }
    this.setSpeaking(false);
  }

  async playAudioUrl(url, token) {
    if (token !== this.speechToken || !this.canSpeak()) {
      return false;
    }

    return new Promise((resolve, reject) => {
      const audio = new Audio(url);
      audio.preload = "auto";
      this.currentAudio = audio;

      const cleanup = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
        this.setSpeaking(false);
      };

      audio.onplay = () => {
        if (token !== this.speechToken || !this.canSpeak()) {
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch (_e) {
            // Ignore
          }
          cleanup();
          resolve(false);
          return;
        }
        this.setSpeaking(true);
      };
      audio.onended = () => {
        cleanup();
        resolve(true);
      };
      audio.onerror = (err) => {
        cleanup();
        reject(err);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          cleanup();
          reject(err);
        });
      }
    });
  }

  async speak(text, { force = false, audioKey = null } = {}) {
    if ((!this.enabled && !force) || !text) return false;
    if (!this.canSpeak()) {
      this.stop();
      return false;
    }

    this.stop();
    const token = this.speechToken;

    // 1. Reproducir clip ElevenLabs pre-generado para respuestas instantáneas (0 ms latencia)
    if (audioKey) {
      try {
        if (token !== this.speechToken || !this.canSpeak()) return false;
        this.onProviderChange?.("ElevenLabs IA · Voz Activa");
        const played = await this.playAudioUrl(
          `/assets/moon-voice/${audioKey}.mp3?v=el2`,
          token
        );
        if (played || token !== this.speechToken || !this.canSpeak()) {
          return played;
        }
      } catch (_err) {
        if (token !== this.speechToken || !this.canSpeak()) return false;
      }
    }

    // 2. Síntesis en vivo mediante proxy seguro `/api/moon-tts` (solo cuando hay backend activo; en hosting estático GitHub Pages pasa directo a voz neuronal del navegador sin lanzar 404)
    const isStaticGithubPages = /\.github\.io$/i.test(window.location.hostname || "");
    try {
      if (isStaticGithubPages) {
        throw new Error("Static host fallback");
      }
      if (token !== this.speechToken || !this.canSpeak()) return false;
      const controller = new AbortController();
      this.abortController = controller;

      const response = await fetch("/api/moon-tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          text,
          elevenLabsVoiceId: this.elevenLabsVoiceId,
          elevenLabsModelId: this.elevenLabsModelId,
        }),
      });

      if (token !== this.speechToken || !this.canSpeak()) return false;
      if (!response.ok) {
        throw new Error(`TTS HTTP ${response.status}`);
      }

      const provider =
        response.headers.get("X-Moon-Voice-Provider") || "elevenlabs";
      this.onProviderChange?.(
        provider.startsWith("elevenlabs")
          ? "ElevenLabs IA · Voz Activa"
          : "Voz Neuronal Local"
      );

      const blob = await response.blob();
      if (token !== this.speechToken || !this.canSpeak()) return false;

      const objectUrl = URL.createObjectURL(blob);
      this.activeObjectUrl = objectUrl;
      try {
        await this.playAudioUrl(objectUrl, token);
      } finally {
        if (this.activeObjectUrl === objectUrl) {
          this.activeObjectUrl = null;
        }
        URL.revokeObjectURL(objectUrl);
      }
      return true;
    } catch (err) {
      // CRÍTICO: Si fue cancelado por salir del Stage 08 o iniciar otro audio, NO reproducir fallback!
      if (
        err?.name === "AbortError" ||
        token !== this.speechToken ||
        !this.canSpeak()
      ) {
        this.setSpeaking(false);
        return false;
      }
      if (audioKey) {
        try {
          await this.playAudioUrl(
            `/assets/moon-voice/${audioKey}.mp3?v=el2`,
            token
          );
          return true;
        } catch (_e2) {
          // Ignore autoplay restriction before user interaction
        }
      }
      this.setSpeaking(false);
      return false;
    }
  }

  nextDialogue() {
    const item =
      MOON_VOICE_DIALOGUES[this.dialogueIndex % MOON_VOICE_DIALOGUES.length];
    this.dialogueIndex += 1;
    return item;
  }
}

/**
 * Renderizador de los Ojos ASCII de MOON (`ia sin censura/src/AuraEyes.tsx`)
 * - Corregido el encuadre (`sourceCrop` / `focusCrop`) y la medición del contenedor padre
 *   para que los ojos queden 100% centrados vertical y horizontalmente.
 */
class AsciiEyesRenderer {
  constructor(
    canvas,
    compact = false,
    mood = { thinking: false, writing: false, speaking: false }
  ) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });
    this.scratch = document.createElement("canvas");
    this.scratchContext = this.scratch.getContext("2d", {
      willReadFrequently: true,
    });
    this.compact = compact;
    this.mood = { ...mood };
    this.charMode = "shimmer";

    this.width = 0;
    this.height = 0;
    this.cellWidth = 4;
    this.cellHeight = 7;
    this.columns = 0;
    this.rows = 0;
    this.glyphs = [];
    this.ink = new Float32Array(0);
    this.artRect = { x: 0, y: 0, width: 1, height: 1 };
    this.eyeCenters = EYE_LANDMARKS;
    this.gaze = { x: 0, y: 0 };
    this.saccadeTarget = { x: 0, y: 0 };
    this.pointerTarget = null;
    this.pointerUV = { u: -10, v: -10 };
    this.pointerAt = -10;
    this.nextSaccade = 0;
    this.visible = true;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.blink = { next: 2 + Math.random() * 2, start: -1, double: false };
    this.lastFrame = 0;
    this.animationFrame = 0;
    this.eyeIndexByColumn = new Uint8Array(0);
    this.irisIndexByCell = new Uint8Array(0);
    this.onDocumentVisibilityChange = () => {
      if (document.visibilityState === "visible") this.start();
      else this.stop();
    };
    document.addEventListener(
      "visibilitychange",
      this.onDocumentVisibilityChange
    );

    this.reference = new Image();
    this.reference.decoding = "async";
    this.reference.onload = () => this.buildCharacterPortrait();
    this.reference.src = "/assets/persona-hub/aura-eye-reference.jpg";

    this.fit();
  }

  setMood(partialMood) {
    this.mood = { ...this.mood, ...partialMood };
  }

  setCharMode(mode) {
    this.charMode = mode || "shimmer";
  }

  setPointer(point, uv, timestamp) {
    this.pointerTarget = point;
    if (uv) this.pointerUV = uv;
    this.pointerAt = timestamp;
  }

  clearLocalPointer() {
    this.pointerUV = { u: -10, v: -10 };
  }

  forceBlink() {
    const time = performance.now() / 1000;
    if (this.blink.start < 0 || time - this.blink.start > 0.4) {
      this.blink.start = time;
      this.blink.next = time + 2.4 + Math.random() * 2.5;
      this.blink.double = false;
    }
  }

  fit() {
    if (!this.canvas || !this.context) return;
    const hostEl = this.canvas.parentElement || this.canvas;
    const rect = hostEl.getBoundingClientRect();
    const width = Math.round(rect.width || hostEl.clientWidth || 0);
    const height = Math.round(rect.height || hostEl.clientHeight || 0);
    if (!width || !height) return;

    const dpr = Math.min(1.6, window.devicePixelRatio || 1);
    if (this.width === width && this.height === height && this.dpr === dpr) return;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = width;
    this.height = height;

    const fontSize = this.compact
      ? clamp(width / 68, 3.6, 4.7)
      : clamp(width / 168, 4.2, 6.2);
    this.context.font = `${fontSize}px 'JetBrains Mono', 'DM Mono', Consolas, monospace`;
    this.context.textBaseline = "alphabetic";
    this.cellWidth = Math.max(2.15, this.context.measureText("M").width);
    this.cellHeight = fontSize * 1.16;
    this.columns = Math.ceil(width / this.cellWidth);
    this.rows = Math.ceil(height / this.cellHeight);

    if (this.reference.complete && this.reference.naturalWidth > 0) {
      this.buildCharacterPortrait();
    }
  }

  start() {
    if (
      this.animationFrame ||
      !this.visible ||
      document.visibilityState !== "visible"
    ) return;

    const render = (timestamp) => {
      this.animationFrame = 0;
      if (!this.visible || document.visibilityState !== "visible") return;
      this.animationFrame = window.requestAnimationFrame(render);
      const frameInterval = this.compact ? 1000 / 24 : 1000 / 45;
      if (timestamp - this.lastFrame >= frameInterval) {
        this.lastFrame = timestamp;
        this.draw(timestamp / 1000);
      }
    };
    this.animationFrame = window.requestAnimationFrame(render);
  }

  stop() {
    if (!this.animationFrame) return;
    window.cancelAnimationFrame(this.animationFrame);
    this.animationFrame = 0;
  }

  setVisible(visible) {
    const nextVisible = Boolean(visible);
    if (this.visible === nextVisible) return;
    this.visible = nextVisible;
    if (nextVisible) this.start();
    else this.stop();
  }

  dispose() {
    this.visible = false;
    this.stop();
    document.removeEventListener(
      "visibilitychange",
      this.onDocumentVisibilityChange
    );
  }

  buildEyeLookups() {
    if (!this.columns || !this.rows || !this.eyeCenters.length) return;

    const eyeIndexByColumn = new Uint8Array(this.columns);
    for (let column = 0; column < this.columns; column += 1) {
      const targetU = (column + 0.5) / this.columns;
      const eyeIndex = this.eyeCenters.findIndex(
        (eye) => Math.abs(targetU - eye.x) < this.artRect.width * 0.235
      );
      eyeIndexByColumn[column] = eyeIndex + 1;
    }

    const irisRx = this.artRect.width * 0.096;
    const irisRy = this.artRect.height * 0.168;
    const irisIndexByCell = new Uint8Array(this.columns * this.rows);
    const irisFalloff = new Float64Array(irisIndexByCell.length);
    const seeds = new Float64Array(irisIndexByCell.length);
    for (let row = 0; row < this.rows; row += 1) {
      const targetV = (row + 0.5) / this.rows;
      const rowStart = row * this.columns;
      for (let column = 0; column < this.columns; column += 1) {
        const targetU = (column + 0.5) / this.columns;
        const cell = rowStart + column;
        seeds[cell] = hash(column * 1.37, row * 2.41);
        const irisIndex = this.eyeCenters.findIndex((candidate) => {
          const dx = (targetU - candidate.x) / irisRx;
          const dy = (targetV - candidate.irisY) / irisRy;
          const d2 = dx * dx + dy * dy;
          if (d2 >= 1) return false;
          irisFalloff[cell] = Math.pow(1 - d2, 0.72);
          return true;
        });
        irisIndexByCell[rowStart + column] = irisIndex + 1;
      }
    }
    this.cellSeeds = seeds;
    this.irisFalloff = irisFalloff;
    this.eyeIndexByColumn = eyeIndexByColumn;
    this.irisIndexByCell = irisIndexByCell;
  }

  buildCharacterPortrait() {
    if (!this.columns || !this.rows || !this.reference.naturalWidth) return;
    this.scratch.width = this.columns;
    this.scratch.height = this.rows;
    this.scratchContext.clearRect(0, 0, this.columns, this.rows);

    // Recorte centrado exactamente sobre cejas, iris y pestañas inferiores (sin el exceso blanco superior)
    const sourceCrop = { x: 0.035, y: 0.185, width: 0.93, height: 0.57 };
    const focusCrop = this.compact
      ? { x: 0.055, y: 0.215, width: 0.89, height: 0.51 }
      : sourceCrop;

    const crop = {
      x: this.reference.naturalWidth * focusCrop.x,
      y: this.reference.naturalHeight * focusCrop.y,
      width: this.reference.naturalWidth * focusCrop.width,
      height: this.reference.naturalHeight * focusCrop.height,
    };

    const usableHeight = this.compact ? this.height : this.height * 0.88;
    const sourceAspect = crop.width / crop.height;
    const portraitWidth = Math.min(this.width * 0.94, usableHeight * sourceAspect);
    const portraitHeight = portraitWidth / sourceAspect;
    const portraitColumns = Math.max(
      1,
      Math.floor(portraitWidth / this.cellWidth)
    );
    const portraitRows = Math.max(
      1,
      Math.floor(portraitHeight / this.cellHeight)
    );
    const offsetColumn = Math.floor((this.columns - portraitColumns) / 2);
    const verticalBias = this.compact ? 0 : Math.max(1, Math.round(this.rows * 0.035));
    const offsetRow = Math.max(
      0,
      Math.floor((this.rows - portraitRows) / 2) - verticalBias
    );

    this.artRect = {
      x: offsetColumn / this.columns,
      y: offsetRow / this.rows,
      width: portraitColumns / this.columns,
      height: portraitRows / this.rows,
    };

    this.eyeCenters = EYE_LANDMARKS.map((eye) => {
      const sourceX = sourceCrop.x + eye.x * sourceCrop.width;
      const sourceIrisY = sourceCrop.y + eye.irisY * sourceCrop.height;
      const sourceBlinkY = sourceCrop.y + eye.blinkY * sourceCrop.height;
      return {
        x:
          this.artRect.x +
          ((sourceX - focusCrop.x) / focusCrop.width) * this.artRect.width,
        irisY:
          this.artRect.y +
          ((sourceIrisY - focusCrop.y) / focusCrop.height) *
            this.artRect.height,
        blinkY:
          this.artRect.y +
          ((sourceBlinkY - focusCrop.y) / focusCrop.height) *
            this.artRect.height,
      };
    });
    this.buildEyeLookups();

    this.scratchContext.fillStyle = "#ffffff";
    this.scratchContext.fillRect(0, 0, this.columns, this.rows);
    this.scratchContext.imageSmoothingEnabled = true;
    this.scratchContext.imageSmoothingQuality = "high";
    this.scratchContext.drawImage(
      this.reference,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      offsetColumn,
      offsetRow,
      portraitColumns,
      portraitRows
    );

    const pixels = this.scratchContext.getImageData(
      0,
      0,
      this.columns,
      this.rows
    ).data;
    const glyphs = new Array(this.columns * this.rows).fill(" ");
    const ink = new Float32Array(this.columns * this.rows);

    const lumaAt = (column, row) => {
      const x = clamp(column, 0, this.columns - 1);
      const y = clamp(row, 0, this.rows - 1);
      const index = (y * this.columns + x) * 4;
      return (
        pixels[index] * 0.2126 +
        pixels[index + 1] * 0.7152 +
        pixels[index + 2] * 0.0722
      );
    };

    for (let row = 0; row < this.rows; row += 1) {
      for (let column = 0; column < this.columns; column += 1) {
        const index = row * this.columns + column;
        const luminance = lumaAt(column, row);
        const strength = clamp((252 - luminance - 17) / 154, 0, 1);
        if (strength < 0.055) continue;

        const gx = lumaAt(column + 1, row) - lumaAt(column - 1, row);
        const gy = lumaAt(column, row + 1) - lumaAt(column, row - 1);
        let character =
          GLYPH_RAMP[Math.floor(strength * (GLYPH_RAMP.length - 0.01))];
        if (
          strength < 0.72 &&
          Math.abs(gx) + Math.abs(gy) > 13 &&
          hash(column, row) > 0.88
        ) {
          if (Math.abs(gx) > Math.abs(gy) * 1.45) character = "-";
          else if (Math.abs(gy) > Math.abs(gx) * 1.45) character = "|";
          else character = gx * gy > 0 ? "\\" : "/";
        } else if (strength < 0.22 && hash(column, row) > 0.62) {
          character = ".";
        }
        glyphs[index] = character;
        ink[index] = strength;
      }
    }
    this.glyphs = glyphs;
    this.ink = ink;
  }

  step(time) {
    if (!this.reducedMotion) {
      if (this.pointerTarget && time - this.pointerAt < 5.0) {
        this.saccadeTarget = {
          x: clamp(this.pointerTarget.x * 0.96, -0.96, 0.96),
          y: clamp(this.pointerTarget.y * 0.68, -0.62, 0.62),
        };
      } else {
        this.pointerTarget = null;
        if (time > this.nextSaccade) {
          this.saccadeTarget = {
            x: (Math.random() * 2 - 1) * 0.62,
            y: (Math.random() * 2 - 1) * 0.34,
          };
          const activeMood = this.mood.thinking || this.mood.speaking;
          this.nextSaccade =
            time +
            (activeMood ? 1.3 : 2.2) +
            Math.random() * (activeMood ? 1.4 : 2.4);
        }
      }
      // Respuesta viva y fluida al cursor (antes 0.065 era demasiado lenta y casi inmóvil)
      const follow = this.pointerTarget
        ? 0.22
        : this.mood.thinking || this.mood.speaking
          ? 0.14
          : 0.10;
      this.gaze.x = lerp(this.gaze.x, this.saccadeTarget.x, follow);
      this.gaze.y = lerp(this.gaze.y, this.saccadeTarget.y, follow);
    }

    // Parpadeo natural y armonioso (~0.46s con curvas suaves)
    const blink = this.blink;
    let closure = 0;
    if (blink.start >= 0) {
      const progress = time - blink.start;
      if (progress < 0.16) {
        closure = smooth(0, 1, progress / 0.16);
      } else if (progress < 0.22) {
        closure = 1;
      } else if (progress < 0.46) {
        closure = 1 - smooth(0, 1, (progress - 0.22) / 0.24);
      }
      if (progress >= 0.47) {
        blink.start = -1;
        if (blink.double) {
          blink.double = false;
          blink.start = time + 0.32;
        } else {
          blink.next = time + 3.8 + Math.random() * 3.0;
        }
      }
    } else if (!this.reducedMotion && time > blink.next) {
      blink.start = time;
      blink.double = Math.random() < 0.16;
    }
    return closure;
  }

  drawClosedLids(closure) {
    if (closure < 0.58) return;
    const context = this.context;
    const amount = smooth(0.58, 1, closure);
    context.save();
    context.globalAlpha = amount;
    context.fillStyle = "#efd8ff";
    for (const eye of this.eyeCenters) {
      const eyeCenterRow = eye.blinkY * this.rows;
      for (let column = 0; column < this.columns; column += 1) {
        const x = (column + 0.5) / this.columns;
        const localX = (x - eye.x) / (this.artRect.width * 0.225);
        if (Math.abs(localX) > 1) continue;
        const arch = Math.sqrt(Math.max(0, 1 - localX * localX));
        const row = Math.round(
          eyeCenterRow -
            arch * Math.min(2.7, this.rows * this.artRect.height * 0.055)
        );
        const slope =
          (column / this.columns - eye.x) / (this.artRect.width * 0.225);
        const character =
          Math.abs(localX) > 0.88
            ? localX < 0
              ? "\\"
              : "/"
            : Math.abs(slope) < 0.16
              ? "="
              : slope < 0
                ? "\\"
                : "/";
        context.globalAlpha = amount * (0.62 + 0.38 * arch);
        context.fillText(
          character,
          column * this.cellWidth,
          row * this.cellHeight + this.cellHeight * 0.82
        );

        if (Math.abs(localX) > 0.84 && column % 2 === 0) {
          const lash = localX < 0 ? "\\" : "/";
          context.globalAlpha = amount * 0.78;
          context.fillText(
            lash,
            column * this.cellWidth,
            (row - 1) * this.cellHeight + this.cellHeight * 0.82
          );
        }
      }
    }
    context.restore();
  }

  resolveMutatingChar(baseChar, strength, column, row, time, cursorDist) {
    if (this.charMode === "classic" && !this.mood.speaking && cursorDist > 0.14) {
      return baseChar;
    }

    const cellSeed = this.cellSeeds[row * this.columns + column];
    const isNearCursor = !this.compact && cursorDist < 0.15;
    const isSpeakingOrThinking = this.mood.speaking || this.mood.thinking;

    const mutationRate =
      this.charMode === "matrix"
        ? 0.36
        : isSpeakingOrThinking
          ? 0.26
          : isNearCursor
            ? 0.45
            : 0.14;

    const timeBucket = Math.floor(
      time * (isSpeakingOrThinking ? 11.5 : isNearCursor ? 14.0 : 6.5) +
        cellSeed * 29
    );
    const wave =
      Math.sin(column * 0.28 + row * 0.42 - time * 4.2 + cellSeed * 6.28) *
        0.5 +
      0.5;

    if (!isNearCursor && wave > mutationRate) {
      return baseChar;
    }

    const pool =
      strength > 0.68
        ? MUTATING_GLYPHS_DENSE
        : strength > 0.34
          ? MUTATING_GLYPHS_MEDIUM
          : MUTATING_GLYPHS_LIGHT;

    const idx =
      Math.abs(timeBucket + column * 3 + row * 7) % pool.length;
    return pool[idx];
  }

  draw(time) {
    if (!this.width || !this.height || !this.context) return;
    const closure = this.step(time);
    const context = this.context;
    context.clearRect(0, 0, this.width, this.height);
    if (!this.glyphs.length) return;

    const blinkOpen = Math.max(0.045, 1 - closure);
    // Micro-paralaje orgánico de cejas/párpados para dar vida real al seguir el cursor
    const headShiftU = this.gaze.x * this.artRect.width * 0.011;
    const headShiftV = this.gaze.y * this.artRect.height * 0.012;

    for (let row = 0; row < this.rows; row += 1) {
      const targetV = (row + 0.5) / this.rows;
      const rowStart = row * this.columns;
      for (let column = 0; column < this.columns; column += 1) {
        const targetU = (column + 0.5) / this.columns;
        const cellIndex = rowStart + column;
        const eyeIndex = this.eyeIndexByColumn[column] - 1;
        const eye = eyeIndex >= 0 ? this.eyeCenters[eyeIndex] : null;
        let sampleV = targetV - headShiftV;

        if (eye && closure > 0.015 && targetV > 0.25 && targetV < 0.85) {
          const localX = (targetU - eye.x) / (this.artRect.width * 0.225);
          const originalHalf =
            this.artRect.height *
            0.205 *
            Math.sqrt(Math.max(0.012, 1 - localX * localX));
          const offset = targetV - eye.blinkY;
          if (closure > 0.94 || Math.abs(offset) > originalHalf * blinkOpen)
            continue;
          sampleV = eye.blinkY + offset / blinkOpen;
        }

        let sampleU = targetU - headShiftU;
        const irisIndex = this.irisIndexByCell[cellIndex] - 1;
        const iris = irisIndex >= 0 ? this.eyeCenters[irisIndex] : null;

        if (iris) {
          const falloff = this.irisFalloff[cellIndex];
          sampleU -= this.gaze.x * this.artRect.width * 0.052 * falloff;
          sampleV -= this.gaze.y * this.artRect.height * 0.046 * falloff;

          const pupilCenterU = iris.x + this.gaze.x * this.artRect.width * 0.044;
          const pupilCenterV = iris.irisY + this.gaze.y * this.artRect.height * 0.038;
          const pupilX = (targetU - pupilCenterU) / (this.artRect.width * 0.0145);
          const pupilY = (targetV - pupilCenterV) / (this.artRect.height * 0.028);
          if (pupilX * pupilX + pupilY * pupilY < 0.52) continue;
        }

        const sourceColumn = Math.floor(
          clamp(sampleU, 0, 0.9999) * this.columns
        );
        const sourceRow = Math.floor(clamp(sampleV, 0, 0.9999) * this.rows);
        const sourceIndex = sourceRow * this.columns + sourceColumn;
        const baseCharacter = this.glyphs[sourceIndex];
        const strength = this.ink[sourceIndex];
        if (!baseCharacter || baseCharacter === " " || strength < 0.055)
          continue;

        // Only the two effects within 0.15 UV units use exact distance.
        const dx = targetU - this.pointerUV.u;
        const dy = (targetV - this.pointerUV.v) * 0.65;
        const cursorDist = Math.abs(dx) > .15 || Math.abs(dy) > .15 ? 1 : Math.hypot(dx, dy);
        const character = this.resolveMutatingChar(
          baseCharacter,
          strength,
          column,
          row,
          time,
          cursorDist
        );

        const blinkOpacity =
          closure > 0.58 && eye ? 1 - smooth(0.58, 0.94, closure) : 1;
        const speakingBoost = this.mood.speaking
          ? (Math.sin(time * 12 + column * 0.25) * 0.5 + 0.5) * 0.18
          : 0;
        const cursorBoost =
          !this.compact && cursorDist < 0.14
            ? (1 - cursorDist / 0.14) * 0.35
            : 0;

        const finalStrength = clamp(
          strength + speakingBoost + cursorBoost,
          0,
          1
        );
        context.globalAlpha = blinkOpacity * (0.54 + finalStrength * 0.46);
        context.fillStyle =
          PURPLE_TONES[
            Math.min(
              PURPLE_TONES.length - 1,
              Math.round(finalStrength * (PURPLE_TONES.length - 1))
            )
          ];
        context.fillText(
          character,
          column * this.cellWidth,
          row * this.cellHeight + this.cellHeight * 0.82
        );
      }
    }

    context.globalAlpha = 1;
    this.drawClosedLids(closure);
    context.globalAlpha = 1;

    // Destellos estelares (* y +) en el iris
    const sparkle =
      0.48 +
      (Math.sin(
        time * (this.mood.thinking || this.mood.speaking ? 6.2 : 2.7)
      ) +
        1) *
        0.24;
    context.fillStyle = "#fff2ff";
    for (const eye of this.eyeCenters) {
      const x = eye.x + this.artRect.width * (0.013 + this.gaze.x * 0.044);
      const y =
        eye.irisY - this.artRect.height * (0.032 - this.gaze.y * 0.040);
      context.globalAlpha = sparkle * (1 - closure);
      context.fillText(
        "*",
        Math.round(x * this.columns) * this.cellWidth,
        Math.round(y * this.rows) * this.cellHeight + this.cellHeight * 0.82
      );
      context.globalAlpha = sparkle * 0.72 * (1 - closure);
      context.fillText(
        "+",
        Math.round((x - 0.025) * this.columns) * this.cellWidth,
        Math.round((y + 0.028) * this.rows) * this.cellHeight +
          this.cellHeight * 0.82
      );
    }
    context.globalAlpha = 1;
  }
}

function formatChatMarkdown(text = "") {
  const escaped = String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}

export class MoonAsciiStageController {
  constructor({ stageEl, canvasEl, soundEngine }) {
    this.stageEl = stageEl;
    this.canvas = canvasEl;
    this.sound = soundEngine;
    this.hasAutoGreetedOnScroll = false;
    this.isStageInView = false;
    this.autoGreetTimer = null;
    this.lastTopicId = "moon_info";
    this.typingTimeout = null;

    this.init();
  }

  /**
   * Verificación geométrica estricta en tiempo real:
   * Garantiza que MOON solo pueda reproducir audio cuando Stage 08 ocupa el viewport activo.
   */
  isStageActiveForVoice() {
    if (!this.stageEl) return false;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      return false;
    }
    const rect = this.stageEl.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const visibleTop = Math.max(0, rect.top);
    const visibleBottom = Math.min(vh, rect.bottom);
    const visiblePx = Math.max(0, visibleBottom - visibleTop);
    const refHeight = Math.max(1, Math.min(vh, rect.height));
    return visiblePx / refHeight >= 0.25;
  }

  cancelPendingSpeechAndTimers() {
    if (this.autoGreetTimer) {
      clearTimeout(this.autoGreetTimer);
      this.autoGreetTimer = null;
    }
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
      this.chatFeedEl?.querySelector(".moon-typing-indicator")?.remove();
      this.mainEyes?.setMood({ thinking: false });
    }
    this.voice?.stop();
  }

  init() {
    if (!this.stageEl || !this.canvas) return;

    this.compactCanvas = this.stageEl.querySelector("#moon-compact-eyes-canvas");
    this.eyesStageEl =
      this.stageEl.querySelector("#moon-eyes-stage") || this.canvas.parentElement;
    this.chatFeedEl = this.stageEl.querySelector("#moon-chat-feed");
    this.chatFeedEl?.setAttribute("role", "log");
    this.chatFeedEl?.setAttribute("aria-live", "polite");
    this.statusBadgeEl = this.stageEl.querySelector("#moon-engine-status");
    this.voiceToggleBtn = this.stageEl.querySelector("#btn-moon-voice-toggle");
    this.speakGreetingBtn = this.stageEl.querySelector(
      "#btn-moon-speak-greeting"
    );
    this.nextVoiceLineBtn = this.stageEl.querySelector(
      "#btn-moon-next-voice-line"
    );
    this.voiceBtnLabelEl = this.stageEl.querySelector("#moon-voice-btn-label");
    this.clearChatBtn = this.stageEl.querySelector("#btn-moon-clear-chat");

    this.physicsBtns = Array.from(
      this.stageEl.querySelectorAll("[data-ascii-physics]")
    );
    this.promptBtns = Array.from(
      this.stageEl.querySelectorAll("[data-moon-prompt]")
    );
    this.chatInputEl = this.stageEl.querySelector("#moon-chat-input");
    this.chatSendBtn = this.stageEl.querySelector("#moon-chat-send");

    // 1. Renderizadores de Ojos ASCII (Principal + Compacto)
    this.mainEyes = new AsciiEyesRenderer(this.canvas, false, {
      thinking: false,
      writing: false,
      speaking: false,
    });
    this.mainEyes.start();

    if (this.compactCanvas) {
      this.compactEyes = new AsciiEyesRenderer(this.compactCanvas, true, {
        thinking: false,
        writing: false,
        speaking: false,
      });
      this.compactEyes.start();
    }

    // 2. Sintetizador de Voz Neuronal ElevenLabs (estrictamente confinado al Stage 08)
    this.voice = new MoonVoiceSynthesizer({
      canSpeak: () => this.isStageActiveForVoice(),
      onSpeakingChange: (isSpeaking) => {
        this.mainEyes?.setMood({ speaking: isSpeaking, thinking: isSpeaking });
        this.compactEyes?.setMood({ speaking: isSpeaking, thinking: isSpeaking });
        this.eyesStageEl?.classList.toggle("is-thinking", isSpeaking);
        if (this.voiceBtnLabelEl) {
          this.voiceBtnLabelEl.textContent = isSpeaking
            ? "MOON hablando (ElevenLabs)... 🔊"
            : "Escuchar a MOON (Voz IA) 🔊";
        }
      },
      onProviderChange: (providerLabel) => {
        if (this.statusBadgeEl) {
          this.statusBadgeEl.textContent = `MOON CHATBOT · ${providerLabel.toUpperCase()}`;
        }
      },
    });

    // Limpiar cualquier API Key antigua que hubiera quedado en localStorage por higiene
    try {
      localStorage.removeItem("moon_elevenlabs_api_key");
    } catch (_e) {
      // Ignore storage errors
    }

    this.bindEvents();
    this.setupScrollGreetingObserver();
  }

  bindEvents() {
    const resizeObserver = new ResizeObserver(() => {
      this.mainEyes?.fit();
      this.compactEyes?.fit();
      this.syncEyeVisibility();
    });
    if (this.eyesStageEl) resizeObserver.observe(this.eyesStageEl);
    if (this.compactCanvas?.parentElement) {
      resizeObserver.observe(this.compactCanvas.parentElement);
    }

    // Seguimiento global del puntero
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!this.eyesStageEl) return;
        const bounds = this.eyesStageEl.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;

        const nowSec = performance.now() / 1000;
        const gazePoint = {
          x: clamp(
            ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
            -1,
            1
          ),
          y: clamp(
            ((event.clientY - bounds.top) / bounds.height - 0.5) * 1.7,
            -0.85,
            0.85
          ),
        };
        const uv = {
          u: (event.clientX - bounds.left) / bounds.width,
          v: (event.clientY - bounds.top) / bounds.height,
        };
        this.mainEyes?.setPointer(gazePoint, uv, nowSec);
        this.compactEyes?.setPointer(gazePoint, null, nowSec);
      },
      { passive: true }
    );

    this.eyesStageEl?.addEventListener("pointerleave", () => {
      this.mainEyes?.clearLocalPointer();
    });

    this.eyesStageEl?.addEventListener("pointerdown", () => {
      this.sound?.playKeyDown(" ");
      this.mainEyes?.forceBlink();
      this.compactEyes?.forceBlink();
    });

    // Botón ON/OFF de voz de MOON
    this.voiceToggleBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      const enabled = this.voice.toggleEnabled();
      this.voiceToggleBtn.classList.toggle("is-active", enabled);
      this.voiceToggleBtn.setAttribute("aria-pressed", String(enabled));
      this.voiceToggleBtn.textContent = enabled
        ? "🔊 VOZ COLOMBIANA: ON"
        : "🔇 VOZ COLOMBIANA: OFF";
      if (enabled) {
        const line = MOON_VOICE_DIALOGUES[0];
        this.voice.speak(line.spoken, { force: true, audioKey: line.audioKey });
      }
    });

    // Botones de saludo hablado ("¿Sabías que Camilo me creó?")
    const triggerVoiceDialogue = () => {
      this.sound?.playKeyDown("Enter");
      const dialogue = this.voice.nextDialogue();
      this.appendConversationTurn({
        userText: dialogue.prompt,
        answerObj: {
          id: "voice_dialogue",
          audioKey: dialogue.audioKey,
          prompt: dialogue.prompt,
          spoken: dialogue.spoken,
          reply: dialogue.text,
          chips: dialogue.chips,
        },
        forceSpeak: true,
      });
    };

    this.speakGreetingBtn?.addEventListener("click", triggerVoiceDialogue);
    this.nextVoiceLineBtn?.addEventListener("click", triggerVoiceDialogue);

    // Botón limpiar conversación
    this.clearChatBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Escape");
      this.voice.stop();
      this.resetChatFeed();
    });

    // Selector de física de caracteres ASCII
    this.physicsBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-ascii-physics") || "shimmer";
        this.sound?.playKeyDown("Enter");
        this.mainEyes?.setCharMode(mode);
        this.compactEyes?.setCharMode(mode);
        this.mainEyes?.forceBlink();
        this.physicsBtns.forEach((b) =>
          b.classList.toggle("is-active", b === btn)
        );
      });
    });

    // Botones de preguntas rápidas y barra lateral
    this.promptBtns.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-moon-prompt") || "moon_info";
        this.sound?.playKeyDown("Enter");
        const found =
          CAMILO_KNOWLEDGE_BASE.find((item) => item.id === key) ||
          CAMILO_KNOWLEDGE_BASE[0];
        this.appendConversationTurn({
          userText: found.prompt,
          answerObj: found,
          shouldSpeak: true,
        });
        this.promptBtns.forEach((b) =>
          b.classList.toggle(
            "is-active",
            b.getAttribute("data-moon-prompt") === key
          )
        );
      });
    });

    // Delegación de clics dentro del feed de chat (chips sugeridos y botón de escuchar cada mensaje)
    this.chatFeedEl?.addEventListener("click", (event) => {
      const chipBtn = event.target.closest("[data-chat-chip]");
      if (chipBtn) {
        const chipQuery = chipBtn.getAttribute("data-chat-chip") || "";
        const lowChip = chipQuery.toLowerCase();
        if (lowChip.includes("stage 15")) {
          this.cancelPendingSpeechAndTimers();
          document
            .getElementById("stage-11-contact")
            ?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        if (lowChip.includes("stage 11") || lowChip.includes("cuarto pixel") || lowChip.includes("bajar al stage")) {
          this.cancelPendingSpeechAndTimers();
          document
            .getElementById("stage-pokemon-petdex")
            ?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        this.sound?.playKeyDown("Enter");
        const ans = answerAboutCamilo(chipQuery, this.lastTopicId);
        this.appendConversationTurn({
          userText: chipQuery,
          answerObj: ans,
          shouldSpeak: true,
        });
        return;
      }

      const speakMsgBtn = event.target.closest("[data-speak-msg]");
      if (speakMsgBtn) {
        const spokenText = speakMsgBtn.getAttribute("data-speak-msg") || "";
        const audioKey = speakMsgBtn.getAttribute("data-audio-key") || null;
        this.sound?.playKeyDown("Enter");
        this.voice.speak(spokenText, { force: true, audioKey });
      }
    });

    // Input de chat libre
    this.chatInputEl?.addEventListener("focus", () => {
      this.mainEyes?.setMood({ writing: true });
      this.eyesStageEl?.classList.add("is-writing");
    });

    this.chatInputEl?.addEventListener("blur", () => {
      this.mainEyes?.setMood({ writing: false });
      this.eyesStageEl?.classList.remove("is-writing");
    });

    const handleSendCustom = () => {
      const val = this.chatInputEl?.value?.trim();
      if (!val) return;
      this.sound?.playKeyDown("Enter");
      this.chatInputEl.value = "";
      const result = answerAboutCamilo(val, this.lastTopicId);
      this.appendConversationTurn({
        userText: val,
        answerObj: result,
        shouldSpeak: true,
      });
    };

    this.chatSendBtn?.addEventListener("click", handleSendCustom);
    this.chatInputEl?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSendCustom();
      }
    });
  }

  syncEyeVisibility() {
    if (this.eyeStageVisible === undefined) return;
    this.mainEyes?.setVisible(this.eyeStageVisible);
    // Recheck the compact panel on responsive layout changes too.
    const canvas = this.compactCanvas;
    this.compactEyes?.setVisible(this.eyeStageVisible && canvas?.clientWidth > 0 &&
      canvas.clientHeight > 0 && getComputedStyle(canvas).visibility !== "hidden");
  }

  setupScrollGreetingObserver() {
    if (!this.stageEl || typeof IntersectionObserver === "undefined") return;

    const enforceStageAudioBoundary = () => {
      const active = this.isStageActiveForVoice();
      this.isStageInView = active;
      if (!active) {
        this.cancelPendingSpeechAndTimers();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio || 0;
        const activelyViewing = entry.isIntersecting && ratio >= 0.35;
        const stillInStage = entry.isIntersecting && ratio >= 0.22;
        this.isStageInView = stillInStage;
        // Ignore zero-area and subpixel contacts at the scroll snap boundary.
        this.eyeStageVisible = entry.isIntersecting && ratio >= .002;
        this.syncEyeVisibility();

        if (activelyViewing && !this.hasAutoGreetedOnScroll) {
          // Espera 420ms para confirmar que el usuario se detuvo en Stage 08 (y no solo pasó haciendo scroll rápido)
          if (!this.autoGreetTimer) {
            this.autoGreetTimer = setTimeout(() => {
              this.autoGreetTimer = null;
              if (!this.isStageActiveForVoice() || this.hasAutoGreetedOnScroll) {
                return;
              }
              this.hasAutoGreetedOnScroll = true;
              this.mainEyes?.forceBlink();
              const greeting = MOON_VOICE_DIALOGUES[0];
              this.voice.speak(greeting.spoken, { audioKey: greeting.audioKey });
            }, 420);
          }
        } else if (!stillInStage) {
          // Al salir del Stage 08 (arriba o abajo), silenciar inmediatamente y cancelar cualquier audio pendiente
          this.cancelPendingSpeechAndTimers();
        }
      },
      { threshold: [0, 0.002, 0.12, 0.22, 0.35, 0.55] }
    );

    observer.observe(this.stageEl);

    // Respaldo instantáneo ante saltos rápidos de scroll (rail lateral / botones) o cambio de pestaña
    window.addEventListener("scroll", enforceStageAudioBoundary, {
      passive: true,
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") {
        this.cancelPendingSpeechAndTimers();
      }
    });
    window.addEventListener("pagehide", () => {
      this.cancelPendingSpeechAndTimers();
    });
  }

  resetChatFeed() {
    if (!this.chatFeedEl) return;
    const greeting = MOON_VOICE_DIALOGUES[0];
    this.chatFeedEl.innerHTML = `
      <article class="moon-chat-bubble moon-chat-bubble--assistant">
        <div class="moon-bubble-header">
          <span class="moon-bubble-author">✦ MOON · IA DE CAMILO</span>
          <button
            type="button"
            class="moon-bubble-speak-btn"
            data-speak-msg="${greeting.spoken.replace(/"/g, "&quot;")}"
            data-audio-key="${greeting.audioKey}"
            title="Escuchar este mensaje con voz colombiana"
          >
            🔊 Escuchar
          </button>
        </div>
        <div class="moon-bubble-body">${formatChatMarkdown(greeting.text)}</div>
        <div class="moon-reply-chips">
          ${greeting.chips
            .map(
              (chip) =>
                `<button type="button" class="moon-reply-chip" data-chat-chip="${chip.replace(
                  /"/g,
                  "&quot;"
                )}">✦ ${chip}</button>`
            )
            .join("")}
        </div>
      </article>
    `;
  }

  appendConversationTurn({
    userText,
    answerObj,
    shouldSpeak = true,
    forceSpeak = false,
  }) {
    if (!this.chatFeedEl || !answerObj) return;
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }

    this.lastTopicId = answerObj.id || this.lastTopicId;

    this.chatFeedEl.querySelector(".moon-typing-indicator")?.remove();
    // 1. Agregar burbuja del usuario
    if (userText) {
      const userBubble = document.createElement("article");
      userBubble.className = "moon-chat-bubble moon-chat-bubble--user";
      userBubble.innerHTML = `
        <div class="moon-bubble-header">
          <span class="moon-bubble-author">TÚ</span>
        </div>
        <div class="moon-bubble-body">${formatChatMarkdown(userText)}</div>
      `;
      this.chatFeedEl.appendChild(userBubble);
    }

    // 2. Agregar indicador de "MOON está pensando..."
    const typingEl = document.createElement("div");
    typingEl.className = "moon-typing-indicator";
    typingEl.innerHTML = `
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span>MOON está redactando...</span>
    `;
    this.chatFeedEl.appendChild(typingEl);
    this.chatFeedEl.scrollTop = this.chatFeedEl.scrollHeight;

    this.mainEyes?.forceBlink();
    this.compactEyes?.forceBlink();
    this.mainEyes?.setMood({ thinking: true });

    const spokenText = answerObj.spoken || answerObj.reply;
    if (shouldSpeak || forceSpeak) {
      this.voice.speak(spokenText, {
        force: forceSpeak,
        audioKey: answerObj.audioKey || null,
      });
    }

    this.typingTimeout = setTimeout(() => {
      typingEl.remove();
      const botBubble = document.createElement("article");
      botBubble.className = "moon-chat-bubble moon-chat-bubble--assistant";

      const chipsHtml = Array.isArray(answerObj.chips)
        ? `<div class="moon-reply-chips">
            ${answerObj.chips
              .map(
                (chip) =>
                  `<button type="button" class="moon-reply-chip" data-chat-chip="${String(
                    chip
                  ).replace(/"/g, "&quot;")}">✦ ${chip}</button>`
              )
              .join("")}
          </div>`
        : "";

      botBubble.innerHTML = `
        <div class="moon-bubble-header">
          <span class="moon-bubble-author">✦ MOON · IA DE CAMILO</span>
          <button
            type="button"
            class="moon-bubble-speak-btn"
            data-speak-msg="${String(spokenText).replace(/"/g, "&quot;")}"
            data-audio-key="${answerObj.audioKey || ""}"
            title="Escuchar esta respuesta con voz colombiana"
          >
            🔊 Escuchar
          </button>
        </div>
        <div class="moon-bubble-body">${formatChatMarkdown(
          answerObj.reply
        )}</div>
        ${chipsHtml}
      `;

      this.chatFeedEl.appendChild(botBubble);
      // Keep the beginning of a long answer visible.
      const feed = this.chatFeedEl;
      const start = botBubble.getBoundingClientRect().top - feed.getBoundingClientRect().top + feed.scrollTop;
      feed.scrollTop = Math.min(feed.scrollHeight - feed.clientHeight, Math.max(0, start - 6));
      this.mainEyes?.setMood({ thinking: false });
    }, 260);
  }
}
