/**
 * STAGE 11 (Etiqueta 09): ÉXODO 31:3-5 // COBALTO HALFTONE · MANIFIESTO DEL ARTÍFICE
 * Estética cobalto ultramarino en semitono + Animaciones Tipográficas Estilo Motion Graphics (After Effects):
 *  - Título `ÉXODO 31:3-5` dividido por carácter en máscaras cinéticas con barrido de luz y split cromático.
 *  - Overline con expansión de línea + tracking-in tipo broadcast.
 *  - Versículo interactivo con entrada escalonada en máscara y barrido highlighter estilo lower-third.
 *  - Tarjeta de Manifiesto con cortina clip-path izquierda-a-derecha y decodificación scramble.
 */

export const EXODO_PILLARS = {
  all: {
    id: "all",
    roman: "Σ",
    shortLabel: "VERSÍCULO COMPLETO",
    tag: "ÉXODO 31:3-5 // MANIFIESTO CREATIVO",
    title: "EL DON INTEGRAL: ESPÍRITU, SABIDURÍA, CIENCIA Y TODO ARTE",
    description:
      "El fundamento de mi oficio creativo y tecnológico: dirección de arte con propósito, rigor técnico en web 3D e inteligencia artificial, y maestría artesanal en diseño, cine y escultura digital.",
    metrics: ["ESPÍRITU DE DIOS", "DIRECCIÓN DE ARTE & 3D", "DISEÑO + IA + CÓDIGO"],
  },
  sabiduria: {
    id: "sabiduria",
    roman: "I",
    shortLabel: "SABIDURÍA",
    tag: "PILAR I // «EN SABIDURÍA»",
    title: "DIRECCIÓN CREATIVA, PROPÓSITO Y CRITERIO ESTRATÉGICO",
    description:
      "Más allá de las herramientas está el propósito: construir marcas, campañas y sistemas visuales con criterio estético, ética y enfoque real en las personas.",
    metrics: ["ESTRATEGIA 360°", "MERCADEO UDES", "IDENTIDAD CON PROPÓSITO"],
  },
  inteligencia: {
    id: "inteligencia",
    roman: "II",
    shortLabel: "INTELIGENCIA",
    tag: "PILAR II // «EN INTELIGENCIA»",
    title: "SISTEMAS INTERACTIVOS, IA Y FLUJOS AUTÓNOMOS",
    description:
      "Dominio de herramientas de inteligencia artificial certificadas por Google AI y desarrollo de asistentes propios como MOON para elevar el alcance de cada entrega.",
    metrics: ["GOOGLE AI PRO", "ASISTENTE MOON", "AUTOMATIZACIÓN CREATIVA"],
  },
  ciencia: {
    id: "ciencia",
    roman: "III",
    shortLabel: "CIENCIA",
    tag: "PILAR III // «EN CIENCIA»",
    title: "ARQUITECTURA WEB 3D, SHADERS Y CIBERSEGURIDAD",
    description:
      "Ingeniería visual interactiva en el navegador con Three.js, Canvas, catálogos digitales, analítica de datos y buenas prácticas de seguridad digital.",
    metrics: ["WEBGL & THREE.JS", "VIBE CODING", "CIBERSEGURIDAD & DATOS"],
  },
  arte: {
    id: "arte",
    roman: "IV",
    shortLabel: "TODO ARTE",
    tag: "PILAR IV // «Y EN TODO ARTE, PARA PROYECTAR DISEÑOS»",
    title: "MAESTRÍA VISUAL: SUITE ADOBE, MOTION Y POSTPRODUCCIÓN",
    description:
      "Branding, dirección editorial, campañas BTL premiadas, motion graphics y colorimetría en Photoshop, Illustrator, After Effects, Premiere Pro y DaVinci Resolve.",
    metrics: ["SUITE ADOBE 100%", "DAVINCI RESOLVE", "PREMIOS ÉLITE BTL"],
  },
  materia: {
    id: "materia",
    roman: "V",
    shortLabel: "ORO, PIEDRA & 3D",
    tag: "PILAR V // «ORO, PLATA, BRONCE, PIEDRA Y MADERA»",
    title: "MODELADO 3D, EMPAQUES TROQUELADOS Y RENDER ARQUITECTÓNICO",
    description:
      "El oficio clásico llevado a la escultura tridimensional en Blender, visualización arquitectónica en D5 Render, troqueles estructurales reales y WebAR.",
    metrics: ["BLENDER 3D 95%", "D5 RENDER 100%", "TROQUELES & WEBAR"],
  },
};

export class HermesStageController {
  constructor({ stageEl, canvasEl, soundEngine }) {
    this.stageEl = stageEl;
    this.canvas = canvasEl;
    this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
    this.sound = soundEngine;

    this.activePillar = "all";
    this.pointerX = 0.72;
    this.pointerY = 0.36;
    this.targetPointerX = 0.72;
    this.targetPointerY = 0.36;
    this.pulseIntensity = 0;

    this.particles = [];
    this.dataColumns = [];
    this.rafId = null;
    this.isVisible = false;
    this.lastFrameAt = 0;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    this.init();
  }

  init() {
    if (!this.stageEl) return;

    this.pillarChips = Array.from(
      this.stageEl.querySelectorAll("[data-exodo-pillar]")
    );
    this.verseSpans = Array.from(
      this.stageEl.querySelectorAll("[data-verse-pillar]")
    );

    this.codexTagEl = this.stageEl.querySelector("#exodo-codex-tag");
    this.codexDescEl = this.stageEl.querySelector("#exodo-codex-desc");
    this.titleEl = this.stageEl.querySelector(".exodo-main-title");
    this.overlineLineEl = this.stageEl.querySelector(".exodo-overline-line");
    this.overlineTextEl = this.stageEl.querySelector(".exodo-overline-text");
    this.telemetryCardEl = this.stageEl.querySelector(".exodo-telemetry-card");
    this.verseBlockEl = this.stageEl.querySelector(".exodo-main-verse");
    this.sceneCardEl = this.stageEl.querySelector("#exodo-editorial-frame");
    this.pulseBtn = this.stageEl.querySelector("#btn-exodo-pulse");

    this.verseWaveIdx = 0;
    this.verseWaveTimer = null;
    this.scrambleRaf = null;
    this.mgTimeline = null;
    this.hasPlayedEntrance = false;
    this.titleCharEls = [];

    this.prepareMotionGraphicsTypography();
    this.initAmbientVisuals();
    this.bindEvents();
    this.selectPillar("all", { silent: true });
    this.handleResize();
    this.observeVisibility();
  }

  /**
   * Prepara la tipografía estilo Motion Graphics (After Effects):
   * 1) Divide el título "ÉXODO 31:3-5" en máscaras individuales por letra (.mg-char-mask > .mg-char)
   * 2) Divide el versículo en palabras animables (.exodo-word) conservando los pilares interactivos.
   */
  prepareMotionGraphicsTypography() {
    // 1. Título principal en máscaras de recorte por carácter
    if (this.titleEl && this.titleEl.dataset.mgReady !== "1") {
      const rawTitle = this.titleEl.textContent || "ÉXODO 31:3-5";
      this.titleEl.textContent = "";
      this.titleCharEls = [];
      let isNumberPart = false;

      Array.from(rawTitle).forEach((ch, charIdx) => {
        if (ch === " ") {
          isNumberPart = true;
          const sp = document.createElement("span");
          sp.className = "mg-char-space";
          sp.innerHTML = "&nbsp;";
          this.titleEl.appendChild(sp);
          return;
        }
        const mask = document.createElement("span");
        mask.className = "mg-char-mask";
        const inner = document.createElement("span");
        inner.className = isNumberPart ? "mg-char mg-char--num" : "mg-char";
        inner.style.setProperty("--mg-i", String(charIdx));
        inner.textContent = ch;
        mask.appendChild(inner);
        this.titleEl.appendChild(mask);
        this.titleCharEls.push(inner);
      });
      this.titleEl.dataset.mgReady = "1";
    }

    this.pillarChips.forEach((chip, idx) => {
      chip.style.setProperty("--p-i", String(idx));
    });

    // 2. Versículo dividido en palabras manteniendo spans de pilares
    if (!this.verseBlockEl || this.verseBlockEl.dataset.wordsReady === "1") return;
    let wordCounter = 0;

    const wrapTextNode = (textNode) => {
      const raw = textNode.nodeValue || "";
      if (!raw.trim()) return;
      const frag = document.createDocumentFragment();
      const tokens = raw.split(/(\s+)/);
      tokens.forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          frag.appendChild(document.createTextNode(tok));
        } else {
          const span = document.createElement("span");
          span.className = "exodo-word";
          span.style.setProperty("--w-idx", String(wordCounter++));
          span.textContent = tok;
          frag.appendChild(span);
        }
      });
      textNode.parentNode?.replaceChild(frag, textNode);
    };

    const walk = (node) => {
      const children = Array.from(node.childNodes);
      children.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          wrapTextNode(child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };

    walk(this.verseBlockEl);
    this.verseBlockEl.dataset.wordsReady = "1";
  }

  /**
   * Coreografía completa de Motion Graphics (After Effects Broadcast Lower-Third & Kinetic Type)
   * Ejecutada en GPU Compositor vía @keyframes CSS para 60 FPS reales en cualquier dispositivo.
   */
  triggerVerseEntrance() {
    if (!this.sceneCardEl) return;
    this.sceneCardEl.classList.remove("is-mg-playing");
    void this.sceneCardEl.offsetWidth;
    this.sceneCardEl.classList.add("is-mg-playing");

    if (this.codexTagEl) {
      const data = EXODO_PILLARS[this.activePillar] || EXODO_PILLARS.all;
      setTimeout(() => this.animateCodexTagScramble(data.tag), 520);
    }

    this.triggerOpticalFlare();
    this.startLivingVerseWave();
  }

  startLivingVerseWave() {
    clearInterval(this.verseWaveTimer);
    if (!this.verseSpans?.length || this.reducedMotion.matches || document.hidden) return;

    const stepWave = () => {
      if (!this.isVisible || this.activePillar !== "all") {
        this.verseSpans.forEach((s) => s.classList.remove("is-wave-lit"));
        return;
      }
      this.verseSpans.forEach((s, idx) => {
        s.classList.toggle("is-wave-lit", idx === this.verseWaveIdx);
      });
      this.verseWaveIdx = (this.verseWaveIdx + 1) % this.verseSpans.length;
    };

    this.verseWaveTimer = setInterval(stepWave, 2400);
  }

  animateCodexTagScramble(finalText) {
    if (!this.codexTagEl) return;
    if (this.scrambleRaf) cancelAnimationFrame(this.scrambleRaf);
    if (this.reducedMotion.matches || document.hidden) { this.codexTagEl.textContent = finalText; return; }
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·✦";
    const start = performance.now();
    const duration = 380;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(p * finalText.length);
      let out = "";
      for (let i = 0; i < finalText.length; i++) {
        const ch = finalText[i];
        if (i < revealed || ch === " " || ch === "/" || ch === "·") {
          out += ch;
        } else {
          out += glyphs[(i * 7 + Math.floor(now * 0.04)) % glyphs.length];
        }
      }
      this.codexTagEl.textContent = out;
      if (p < 1) {
        this.scrambleRaf = requestAnimationFrame(tick);
      } else {
        this.codexTagEl.textContent = finalText;
      }
    };
    this.scrambleRaf = requestAnimationFrame(tick);
  }

  initAmbientVisuals() {
    const glyphs = ["+", "·", "∶", "◇", "×", "▫", "0", "1"];
    this.particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00015 - Math.random() * 0.00032,
      size: 1.2 + (i % 3) * 0.85,
      alpha: 0.14 + Math.random() * 0.42,
      glyph: glyphs[i % glyphs.length],
      isGlyph: i % 2 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    // Columnas verticales de matriz de datos/glitch detrás del caballero (como en Ref 1)
    this.dataColumns = Array.from({ length: 18 }, (_, i) => ({
      x: 0.46 + (i / 18) * 0.44 + (Math.random() - 0.5) * 0.015,
      yStart: 0.12 + Math.random() * 0.35,
      length: 0.18 + Math.random() * 0.42,
      speed: 0.08 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.12 + Math.random() * 0.24,
    }));
  }

  observeVisibility() {
    if ("IntersectionObserver" in window) {
      const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          // isIntersecting can remain true for a zero-area edge touching the
          // root. Do not keep the Canvas loop alive when another stage starts.
          this.isVisible = entry.isIntersecting && entry.intersectionRatio >= .002;
          if (this.isVisible && document.visibilityState === "visible") {
            this.handleResize();
            if (!this.hasPlayedEntrance) {
              this.hasPlayedEntrance = true;
              this.triggerVerseEntrance();
            } else {
              this.startLivingVerseWave();
            }
            this.startLoop();
          } else {
            clearInterval(this.verseWaveTimer);
            if (this.rafId) {
              cancelAnimationFrame(this.rafId);
              this.rafId = null;
            }
          }
        },
        { root: scrollRoot, threshold: 0.002 }
      );
      obs.observe(this.stageEl);
    } else {
      this.isVisible = true;
      this.startLoop();
    }
  }

  bindEvents() {
    window.addEventListener("resize", () => this.handleResize(), { passive: true });
    this.reducedMotion.addEventListener("change", () => {
      if (this.isVisible) { this.startLoop(); this.startLivingVerseWave(); }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearInterval(this.verseWaveTimer);
      if (!document.hidden && this.isVisible) { this.startLoop(); this.startLivingVerseWave(); }
      else if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    });

    this.pillarChips.forEach((btn) => {
      btn.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      btn.addEventListener("click", () => {
        const pillarId = btn.getAttribute("data-exodo-pillar") || "all";
        this.sound?.playKeyDown("Enter");
        this.selectPillar(pillarId);
      });
    });

    this.verseSpans.forEach((span) => {
      span.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
      span.addEventListener("click", (e) => {
        e.stopPropagation();
        const pillarId = span.getAttribute("data-verse-pillar") || "all";
        this.sound?.playKeyDown("Enter");
        this.selectPillar(pillarId);
      });
    });

    this.pulseBtn?.addEventListener("mouseenter", () => this.sound?.playHoverBlip());
    this.pulseBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      this.triggerVerseEntrance();
    });

    this.stageEl.addEventListener(
      "pointermove",
      (e) => {
        const rect = this.stageEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        this.targetPointerX = (e.clientX - rect.left) / rect.width;
        this.targetPointerY = (e.clientY - rect.top) / rect.height;

        if (this.sceneCardEl) {
          const dx = (this.targetPointerX - 0.5) * 2;
          const dy = (this.targetPointerY - 0.5) * 2;
          this.sceneCardEl.style.setProperty("--exodo-tilt-x", `${(-dy * 1.4).toFixed(2)}deg`);
          this.sceneCardEl.style.setProperty("--exodo-tilt-y", `${(dx * 1.8).toFixed(2)}deg`);
        }
      },
      { passive: true }
    );

    this.stageEl.addEventListener("pointerleave", () => {
      this.targetPointerX = 0.72;
      this.targetPointerY = 0.36;
      if (this.sceneCardEl) {
        this.sceneCardEl.style.setProperty("--exodo-tilt-x", "0deg");
        this.sceneCardEl.style.setProperty("--exodo-tilt-y", "0deg");
      }
    });
  }

  triggerOpticalFlare() {
    this.pulseIntensity = 1.0;
  }

  selectPillar(pillarId, { silent = false } = {}) {
    const data = EXODO_PILLARS[pillarId] || EXODO_PILLARS.all;
    this.activePillar = data.id;

    this.pillarChips.forEach((btn) => {
      const id = btn.getAttribute("data-exodo-pillar");
      btn.classList.toggle("is-active", id === this.activePillar);
    });

    this.verseSpans.forEach((span) => {
      const id = span.getAttribute("data-verse-pillar");
      const active = this.activePillar === "all" || id === this.activePillar;
      const highlighted = this.activePillar !== "all" && id === this.activePillar;
      span.classList.toggle("is-dimmed", !active);
      span.classList.toggle("is-highlighted", highlighted);
      if (this.activePillar !== "all") {
        span.classList.remove("is-wave-lit");
      }
    });

    if (this.codexTagEl) {
      if (silent) {
        this.codexTagEl.textContent = data.tag;
      } else {
        this.animateCodexTagScramble(data.tag);
      }
    }
    if (this.codexDescEl) {
      this.codexDescEl.textContent = data.description;
      if (!silent) {
        this.codexDescEl.classList.remove("is-animating");
        void this.codexDescEl.offsetWidth;
        this.codexDescEl.classList.add("is-animating");
      }
    }

    if (!silent) {
      this.triggerOpticalFlare();
    }
  }

  handleResize() {
    if (!this.canvas || !this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1280000 / Math.max(1, rect.width * rect.height)));
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    const rasterChanged = this.canvas.width !== width || this.canvas.height !== height || this.dpr !== dpr;
    if (rasterChanged) {
      this.canvas.width = width;
      this.canvas.height = height;
      // The second per-row sine is independent of time. Cache one cycle's
      // sine/cosine samples when the backing store changes.
      const rowStep = 7 * dpr;
      for (const col of this.dataColumns) {
        const rows = Math.ceil((col.length * height) / rowStep) + 2;
        col.rowSin = new Float64Array(rows);
        col.rowCos = new Float64Array(rows);
        for (let row = 0; row < rows; row++) {
          const angle = row * rowStep * 0.09;
          col.rowSin[row] = Math.sin(angle);
          col.rowCos[row] = Math.cos(angle);
        }
      }
    }
    this.dpr = dpr;
  }

  startLoop() {
    if (!this.isVisible || document.visibilityState !== "visible") return;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    this.drawFrame(performance.now() * 0.001);
    if (this.reducedMotion.matches) return;
    const render = (now) => {
      if (!this.isVisible || document.visibilityState !== "visible" || this.reducedMotion.matches) {
        this.rafId = null;
        return;
      }
      if (now - this.lastFrameAt >= 1000 / 30) {
        this.lastFrameAt = now;
        this.drawFrame(now * 0.001);
      }
      this.rafId = requestAnimationFrame(render);
    };
    this.rafId = requestAnimationFrame(render);
  }

  drawFrame(t) {
    if (!this.ctx || !this.canvas) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const dpr = this.dpr || 1;
    const ctx = this.ctx;

    this.pointerX += (this.targetPointerX - this.pointerX) * 0.07;
    this.pointerY += (this.targetPointerY - this.pointerY) * 0.07;
    this.pulseIntensity *= 0.93;

    const parX = (this.pointerX - 0.5) * 18 * dpr;
    const parY = (this.pointerY - 0.5) * 12 * dpr;

    ctx.clearRect(0, 0, w, h);

    // 1. Halo óptico azul eléctrico siguiendo sutilmente el puntero
    const px = this.pointerX * w;
    const py = this.pointerY * h;
    const radius = Math.max(w, h) * (0.24 + this.pulseIntensity * 0.14);
    const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
    grad.addColorStop(0, `rgba(196, 214, 255, ${(0.16 + this.pulseIntensity * 0.22).toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(38, 76, 255, ${(0.10 + this.pulseIntensity * 0.14).toFixed(3)})`);
    grad.addColorStop(1, "rgba(4, 14, 120, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Columnas verticales de matriz de datos / glitch óptico (referencia web #1)
    ctx.save();
    const rowStep = 7 * dpr;
    const rowHeight = 3 * dpr;
    const timePhase = t * 2;
    for (const col of this.dataColumns) {
      const cx = col.x * w - parX * 0.4;
      const topY = ((col.yStart + t * col.speed * 0.12) % 0.85) * h;
      const colH = col.length * h;
      const startSin = Math.sin(topY * 0.09);
      const startCos = Math.cos(topY * 0.09);
      const phase = col.phase * 3 + timePhase;
      const pulse = 0.55 + 0.45 * Math.sin(t * 1.9 + col.phase);
      ctx.fillStyle = `rgba(182, 204, 255, ${(col.alpha * pulse).toFixed(3)})`;
      for (let row = 0, y = topY; y < topY + colH; row++, y += rowStep) {
        if (Math.sin(y * 0.13 + phase) > -0.15) {
          const sinY = startSin * col.rowCos[row] + startCos * col.rowSin[row];
          const bw = (2 + (Math.abs(sinY) > 0.7 ? 2.5 : 0)) * dpr;
          ctx.fillRect(cx, y % h, bw, rowHeight);
        }
      }
    }
    ctx.restore();

    // 3. Ventanas HUD wireframe fantasma en los bordes (referencia web #2)
    ctx.save();
    ctx.strokeStyle = "rgba(186, 206, 255, 0.24)";
    ctx.fillStyle = "rgba(148, 178, 255, 0.06)";
    ctx.lineWidth = 1.2 * dpr;

    // Ventana HUD fantasma superior derecha
    const rBoxW = w * 0.15;
    const rBoxH = h * 0.14;
    const rBoxX = w * 0.82 - parX * 0.6;
    const rBoxY = h * 0.14 - parY * 0.5;
    ctx.fillRect(rBoxX, rBoxY, rBoxW, rBoxH);
    ctx.strokeRect(rBoxX, rBoxY, rBoxW, rBoxH);
    ctx.fillStyle = "rgba(210, 224, 255, 0.28)";
    ctx.fillRect(rBoxX, rBoxY, rBoxW, 11 * dpr);
    ctx.fillRect(rBoxX + 10 * dpr, rBoxY + 22 * dpr, rBoxW * 0.55, 3 * dpr);
    ctx.fillRect(rBoxX + 10 * dpr, rBoxY + 32 * dpr, rBoxW * 0.38, 3 * dpr);

    // Micro-código de barras vertical en el borde derecho (como en Ref #1)
    const barX = w * 0.945 - parX * 0.35;
    const barTop = h * 0.24;
    ctx.fillStyle = "rgba(214, 226, 255, 0.58)";
    for (let i = 0; i < 24; i++) {
      const thickness = ((i * 7 + 3) % 4 === 0 ? 3.2 : 1.4) * dpr;
      const gap = i * 5.2 * dpr;
      const alphaBar = 0.28 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 0.5));
      ctx.fillStyle = `rgba(214, 226, 255, ${alphaBar.toFixed(3)})`;
      ctx.fillRect(barX, barTop + gap, 14 * dpr, thickness);
    }

    // Corchetes de visor óptico (┌ ┐ └ ┘) encuadrando la zona de la escultura (como en Ref #1)
    const vx1 = w * 0.51 - parX * 0.5;
    const vx2 = w * 0.92 - parX * 0.5;
    const vy1 = h * 0.15 - parY * 0.4;
    const vy2 = h * 0.80 - parY * 0.4;
    const arm = 26 * dpr;
    ctx.strokeStyle = `rgba(220, 232, 255, ${(0.52 + this.pulseIntensity * 0.35).toFixed(3)})`;
    ctx.lineWidth = 2.4 * dpr;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(vx1, vy1 + arm); ctx.lineTo(vx1, vy1); ctx.lineTo(vx1 + arm, vy1);
    // Top-right
    ctx.moveTo(vx2 - arm, vy1); ctx.lineTo(vx2, vy1); ctx.lineTo(vx2, vy1 + arm);
    // Bottom-left
    ctx.moveTo(vx1, vy2 - arm); ctx.lineTo(vx1, vy2); ctx.lineTo(vx1 + arm, vy2);
    // Bottom-right
    ctx.moveTo(vx2 - arm, vy2); ctx.lineTo(vx2, vy2); ctx.lineTo(vx2, vy2 - arm);
    ctx.stroke();
    ctx.restore();

    // 4. Destello óptico anamórfico horizontal en la visera del caballero cobalto (Ref #2)
    const eyeX = w * 0.735;
    const eyeY = h * 0.355;
    const glintAlpha = Math.min(1, 0.56 + 0.24 * Math.sin(t * 2.4) + this.pulseIntensity * 0.45);
    const hLen = (115 + Math.sin(t * 2.8) * 18 + this.pulseIntensity * 140) * dpr;
    const vLen = (34 + Math.sin(t * 3.1) * 7 + this.pulseIntensity * 52) * dpr;

    ctx.save();
    ctx.translate(eyeX, eyeY);
    const beamGrad = ctx.createLinearGradient(-hLen, 0, hLen, 0);
    beamGrad.addColorStop(0, "rgba(180, 206, 255, 0)");
    beamGrad.addColorStop(0.42, `rgba(186, 214, 255, ${(glintAlpha * 0.65).toFixed(3)})`);
    beamGrad.addColorStop(0.5, `rgba(255, 255, 255, ${glintAlpha.toFixed(3)})`);
    beamGrad.addColorStop(0.58, `rgba(186, 214, 255, ${(glintAlpha * 0.65).toFixed(3)})`);
    beamGrad.addColorStop(1, "rgba(180, 206, 255, 0)");

    ctx.fillStyle = beamGrad;
    ctx.fillRect(-hLen, -1.6 * dpr, hLen * 2, 3.2 * dpr);

    // Cruz vertical fina y núcleo luminoso
    ctx.strokeStyle = `rgba(235, 242, 255, ${(glintAlpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = 1.4 * dpr;
    ctx.beginPath();
    ctx.moveTo(0, -vLen);
    ctx.lineTo(0, vLen);
    ctx.stroke();

    const eyeGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 42 * dpr + this.pulseIntensity * 35 * dpr);
    eyeGlow.addColorStop(0, `rgba(255, 255, 255, ${glintAlpha.toFixed(3)})`);
    eyeGlow.addColorStop(0.35, "rgba(147, 184, 255, 0.48)");
    eyeGlow.addColorStop(1, "rgba(14, 34, 232, 0)");
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 42 * dpr + this.pulseIntensity * 35 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Micro-partículas & glifos halftone flotantes en periwinkle claro
    ctx.save();
    ctx.font = `${Math.round(10.5 * dpr)}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -0.04) p.y = 1.04;
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;

      const sx = p.x * w;
      const sy = p.y * h;
      const twinkle = 0.5 + 0.5 * Math.sin(t * 2.1 + p.phase);
      const a = p.alpha * twinkle;

      if (p.isGlyph) {
        ctx.fillStyle = `rgba(205, 222, 255, ${a.toFixed(3)})`;
        ctx.fillText(p.glyph, sx, sy);
      } else {
        ctx.fillStyle = `rgba(235, 243, 255, ${a.toFixed(3)})`;
        const r = p.size * dpr;
        ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r);
      }
    }
    ctx.restore();
  }
}
