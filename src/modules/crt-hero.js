import gsap from "gsap";
import { loadWasmSpringEngine, allocateWasmHeroRig } from "./wasm-physics.js";

export class CrtHeroController {
  constructor({ stageEl, vortexCanvas, soundEngine }) {
    this.stageEl = stageEl;
    this.vortexCanvas = vortexCanvas;
    this.sound = soundEngine;

    // Rig DOM elements
    this.rigWrap = stageEl.querySelector("#camilo-rig-wrap");
    this.headContainer = stageEl.querySelector("#camilo-head-container");
    this.pupilLeftEl = stageEl.querySelector("#pupil-left-group");
    this.pupilRightEl = stageEl.querySelector("#pupil-right-group");
    this.wedgeLeftPath = stageEl.querySelector("#pupil-left-path");
    this.wedgeRightPath = stageEl.querySelector("#pupil-right-path");
    this.wedgeLeftChroma = stageEl.querySelector("#pupil-left-chroma");
    this.wedgeRightChroma = stageEl.querySelector("#pupil-right-chroma");
    this.glintLeftEl = stageEl.querySelector("#pupil-left-glint");
    this.glintRightEl = stageEl.querySelector("#pupil-right-glint");
    this.glintLeftSmEl = stageEl.querySelector("#pupil-left-glint-sm");
    this.glintRightSmEl = stageEl.querySelector("#pupil-right-glint-sm");
    this.eyelidTopEl = stageEl.querySelector("#eyelid-blink-top");
    this.eyelidBotEl = stageEl.querySelector("#eyelid-blink-bot");
    this.browLeftEl = stageEl.querySelector("#layer-brow-left");
    this.browRightEl = stageEl.querySelector("#layer-brow-right");
    this.glassesFgEl = stageEl.querySelector("#layer-glasses-fg");
    this.crtCurtainEl = document.getElementById("crt-power-curtain");
    this.crtSparkEl = document.getElementById("crt-spark-dot");
    this.crtBeamEl = document.getElementById("crt-beam-line");
    this.crtFlashEl = document.getElementById("crt-phosphor-flash");

    // Coordenadas clásicas originales de los ojos Pac-Man al mirar de frente (idénticas a la referencia)
    this.LEFT_CX = 294;
    this.RIGHT_CX = 478;
    this.EYE_CY = 439;

    // Eye tracking physics state (in 760x720 rig coordinate space)
    this.pointer = {
      x: 0,
      y: 0,
      lastMoveAt: performance.now(),
    };
    this.gaze = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 0,
      targetY: 0,
      saccadeX: 0,
      saccadeY: 0,
      nextSaccadeAt: performance.now() + 2600,
    };

    // Estado direccional Pac-Man fiel al diseño original:
    // - Frente (|normX| < 0.22): Ojo izq cuña izquierda (180°), Ojo der cuña derecha (0°) — 100% original
    // - Izquierda (normX <= -0.22): Ambos ojos orientan su forma Pac-Man hacia la IZQUIERDA (180°)
    // - Derecha (normX >= +0.22): Ambos ojos orientan su forma Pac-Man hacia la DERECHA (0°)
    this.leftEyeFacing = -1;   // -1 = izquierda, +1 = derecha
    this.rightEyeFacing = 1;   // -1 = izquierda, +1 = derecha
    this.pieAngleDeg = 23;
    this.reactionWedgeBoost = 0;

    this.headTilt = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.isPoweredOn = false;
    this.blinkTimer = null;
    this.turnOnTimeline = null;
    this.headRect = null;
    this._prevLeftD = "";
    this._prevRightD = "";
    this._prevPupilTf = "";
    this._prevBrowTf = "";
    this._prevHeadTf = "";
    this.wasmRig = null;

    loadWasmSpringEngine().then((engine) => {
      if (engine) this.wasmRig = allocateWasmHeroRig(engine);
    });

    this.initEvents();
    this.initVortexCanvas();
    this.updateDirectionalEyes(0, 0, 0);
    this.startLoop();
  }

  /**
   * Construye la pupila clásica Pac-Man (sin puntos blancos añadidos).
   * facingVal ∈ [-1 .. +1]: -1 = cuña mirando izquierda (180°), +1 = cuña mirando derecha (0°).
   * Al pasar por 0 durante el cambio de lado, la cuña se cierra suavemente y reabre hacia el nuevo lado.
   */
  buildPacManPath(cx, cy, rx, ry, facingVal, pitchRad, baseHalfDeg) {
    const mag = Math.abs(facingVal);
    const halfDeg = baseHalfDeg * Math.min(1, mag * 1.15);
    if (halfDeg <= 1.2) {
      return `M ${(cx - rx).toFixed(2)} ${cy.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 0 ${(cx + rx).toFixed(2)} ${cy.toFixed(2)} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 0 ${(cx - rx).toFixed(2)} ${cy.toFixed(2)} Z`;
    }

    const facingLeft = facingVal < 0;
    const rad = (halfDeg * Math.PI) / 180;
    const centerAng = facingLeft ? Math.PI - pitchRad : pitchRad;
    const a1 = centerAng + rad;
    const a2 = centerAng - rad;

    const x1 = (cx + rx * Math.cos(a1)).toFixed(2);
    const y1 = (cy + ry * Math.sin(a1)).toFixed(2);
    const x2 = (cx + rx * Math.cos(a2)).toFixed(2);
    const y2 = (cy + ry * Math.sin(a2)).toFixed(2);
    const tipX = (cx + (facingLeft ? -1 : 1) * rx * 0.08).toFixed(2);
    const tipY = (cy + Math.sin(centerAng) * ry * 0.05).toFixed(2);

    return `M ${x1} ${y1} A ${rx.toFixed(2)} ${ry.toFixed(2)} 0 1 1 ${x2} ${y2} L ${tipX} ${tipY} Z`;
  }

  updateDirectionalEyes(normX, normY, reactionBoost = 0) {
    let targetLeftFacing = -1;
    let targetRightFacing = 1;
    if (normX < -0.22) {
      targetLeftFacing = -1;
      targetRightFacing = -1;
    } else if (normX > 0.22) {
      targetLeftFacing = 1;
      targetRightFacing = 1;
    }

    this.leftEyeFacing += (targetLeftFacing - this.leftEyeFacing) * 0.28;
    this.rightEyeFacing += (targetRightFacing - this.rightEyeFacing) * 0.28;

    const pitchRad = Math.max(-0.24, Math.min(0.24, normY * 0.24));
    const sideMag = Math.max(0, Math.abs(normX) - 0.22) / 0.78;
    const rx = 30 - sideMag * 2.5;
    const ry = 50;
    const halfDeg = this.pieAngleDeg + reactionBoost;

    const leftD = this.buildPacManPath(
      this.LEFT_CX,
      this.EYE_CY,
      rx,
      ry,
      this.leftEyeFacing,
      pitchRad,
      halfDeg
    );
    const rightD = this.buildPacManPath(
      this.RIGHT_CX,
      this.EYE_CY,
      rx,
      ry,
      this.rightEyeFacing,
      pitchRad,
      halfDeg
    );

    if (leftD !== this._prevLeftD) {
      this._prevLeftD = leftD;
      if (this.wedgeLeftPath) this.wedgeLeftPath.setAttribute("d", leftD);
      if (this.wedgeLeftChroma) this.wedgeLeftChroma.setAttribute("d", leftD);
    }
    if (rightD !== this._prevRightD) {
      this._prevRightD = rightD;
      if (this.wedgeRightPath) this.wedgeRightPath.setAttribute("d", rightD);
      if (this.wedgeRightChroma) this.wedgeRightChroma.setAttribute("d", rightD);
    }
  }

  refreshHeadRect() {
    if (this.headContainer) {
      this.headRect = this.headContainer.getBoundingClientRect();
    }
  }

  initEvents() {
    this.refreshHeadRect();
    window.addEventListener("resize", () => this.refreshHeadRect(), { passive: true });
    window.addEventListener("pointermove", (e) => {
      this.pointer.lastMoveAt = performance.now();
      const rect = this.headRect || this.headContainer.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.56;

      const dx = (e.clientX - centerX) / (window.innerWidth * 0.36);
      const dy = (e.clientY - centerY) / (window.innerHeight * 0.38);
      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));

      this.pointer.x = clampedX;
      this.pointer.y = clampedY;

      this.gaze.targetX = clampedX * 24;
      this.gaze.targetY = clampedY * 18;

      this.headTilt.targetX = clampedX * 10;
      this.headTilt.targetY = clampedY * 8;
    }, { passive: true });

    this.headContainer.addEventListener("click", () => {
      this.sound.playKeyDown(" ");
      this.triggerPacManReaction();
    });
  }

  triggerBlink(doubleBlink = false) {
    if (!this.eyelidTopEl || !this.eyelidBotEl) return;
    gsap.killTweensOf([this.eyelidTopEl, this.eyelidBotEl]);

    const tl = gsap.timeline();
    tl.set([this.eyelidTopEl, this.eyelidBotEl], { attr: { opacity: 1 } }, 0)
      .to(this.eyelidTopEl, { attr: { height: 96 }, duration: 0.068, ease: "power2.in" }, 0)
      .to(this.eyelidBotEl, { attr: { y: 438, height: 64 }, duration: 0.068, ease: "power2.in" }, 0)
      .to(this.eyelidTopEl, { attr: { height: 0 }, duration: 0.105, ease: "power2.out" }, 0.095)
      .to(this.eyelidBotEl, { attr: { y: 500, height: 0 }, duration: 0.105, ease: "power2.out" }, 0.095)
      .set([this.eyelidTopEl, this.eyelidBotEl], { attr: { opacity: 0 } }, 0.205);

    if (doubleBlink) {
      tl.set([this.eyelidTopEl, this.eyelidBotEl], { attr: { opacity: 1 } }, 0.29)
        .to(this.eyelidTopEl, { attr: { height: 96 }, duration: 0.062, ease: "power2.in" }, 0.29)
        .to(this.eyelidBotEl, { attr: { y: 438, height: 64 }, duration: 0.062, ease: "power2.in" }, 0.29)
        .to(this.eyelidTopEl, { attr: { height: 0 }, duration: 0.098, ease: "power2.out" }, 0.375)
        .to(this.eyelidBotEl, { attr: { y: 500, height: 0 }, duration: 0.098, ease: "power2.out" }, 0.375)
        .set([this.eyelidTopEl, this.eyelidBotEl], { attr: { opacity: 0 } }, 0.48);
    }
  }

  triggerPacManReaction() {
    this.triggerBlink(false);
    const proxy = { boost: this.reactionWedgeBoost };
    gsap.timeline()
      .to(proxy, {
        boost: 26,
        duration: 0.1,
        ease: "power2.out",
        onUpdate: () => {
          this.reactionWedgeBoost = proxy.boost;
        },
      })
      .to(proxy, {
        boost: 0,
        duration: 0.28,
        ease: "elastic.out(1.05, 0.45)",
        onUpdate: () => {
          this.reactionWedgeBoost = proxy.boost;
        },
      });

    gsap.fromTo(
      this.headContainer,
      { scaleX: 1.045, scaleY: 0.945 },
      { scaleX: 1, scaleY: 1, duration: 0.46, ease: "elastic.out(1.1, 0.42)" }
    );
  }

  playTurnOnSequence() {
    this.isPoweredOn = false;
    clearTimeout(this.blinkTimer);
    if (this.turnOnTimeline) {
      this.turnOnTimeline.kill();
    }

    gsap.ticker.lagSmoothing(300, 33);

    this.sound.playCrtTurnOn();

    const uiBlocks = document.querySelectorAll(".game-topbar, .game-bottombar, .game-side-menu");
    const animatedEls = [
      this.crtCurtainEl,
      this.crtSparkEl,
      this.crtBeamEl,
      this.crtFlashEl,
      this.vortexCanvas,
      this.rigWrap,
      ...uiBlocks,
    ].filter(Boolean);
    gsap.killTweensOf(animatedEls);

    const isLightGpu =
      window.matchMedia?.("(max-width: 900px), (pointer: coarse)")?.matches || false;

    gsap.set(this.crtCurtainEl, { opacity: 1, scaleY: 1 });
    gsap.set(this.crtSparkEl, { opacity: 0, scale: 0 });
    gsap.set(this.crtBeamEl, { opacity: 0, scaleX: 0.008, scaleY: 1 });
    gsap.set(this.crtFlashEl, { opacity: 0 });
    gsap.set(this.vortexCanvas, { opacity: 0.25 });
    gsap.set(this.rigWrap, {
      opacity: 0,
      scaleX: isLightGpu ? 1.16 : 1.38,
      scaleY: isLightGpu ? 0.08 : 0.02,
      clearProps: "filter",
    });
    gsap.set(uiBlocks, { opacity: 0, y: 12 });

    const tl = gsap.timeline({
      onComplete: () => {
        this.isPoweredOn = true;
        // Restore full CSS multi-layer optical neon glow cleanly after intro
        gsap.set(this.rigWrap, { clearProps: "filter" });
        this.scheduleNextBlink();
      },
    });
    this.turnOnTimeline = tl;

    tl.fromTo(
      this.crtSparkEl,
      { opacity: 0, scale: 0.1 },
      { opacity: 1, scale: 1.65, duration: 0.26, ease: "power2.out" },
      0.06
    ).to(
      this.crtSparkEl,
      { scale: 1.0, duration: 0.12, ease: "sine.inOut" },
      0.32
    );

    tl.fromTo(
      this.crtBeamEl,
      { opacity: 1, scaleX: 0.015, scaleY: 1 },
      { opacity: 1, scaleX: 1, scaleY: 1.35, duration: 0.48, ease: "power3.inOut" },
      0.36
    )
      .to(
        this.crtSparkEl,
        { opacity: 0, scale: 2.6, duration: 0.26, ease: "power2.out" },
        0.54
      )
      .to(
        this.crtFlashEl,
        { opacity: 0.52, duration: 0.40, ease: "power2.in" },
        0.44
      );

    tl.to(
      this.crtCurtainEl,
      { opacity: 0, duration: 0.46, ease: "power3.out" },
      0.86
    )
      .to(
        this.crtBeamEl,
        { scaleY: 120, opacity: 0, duration: 0.54, ease: "expo.out" },
        0.84
      )
      .to(
        this.crtFlashEl,
        { opacity: 0.90, duration: 0.14, ease: "power2.out" },
        0.84
      )
      .to(
        this.crtFlashEl,
        { opacity: 0, duration: 0.68, ease: "power2.out" },
        0.98
      )
      .to(
        this.vortexCanvas,
        { opacity: 1, duration: 0.72, ease: "power2.out" },
        0.88
      )
      .to(
        this.rigWrap,
        {
          opacity: 1,
          scaleX: 1,
          scaleY: 1,
          duration: isLightGpu ? 0.50 : 0.68,
          ease: "elastic.out(1, 0.72)",
        },
        0.86
      );

    tl.to(
      uiBlocks,
      { opacity: 1, y: 0, duration: 0.38, stagger: 0.05, ease: "back.out(1.3)" },
      1.10
    );

    tl.add(() => {
      this.triggerBlink(true);
    }, 1.56);
  }

  scheduleNextBlink() {
    clearTimeout(this.blinkTimer);
    const delay = 2200 + Math.random() * 2900;
    this.blinkTimer = setTimeout(() => {
      if (this.isPoweredOn && !document.hidden) {
        this.triggerBlink(Math.random() < 0.26);
      }
      this.scheduleNextBlink();
    }, delay);
  }

  initVortexCanvas() {
    if (!this.vortexCanvas) return;
    this.vortexCtx = this.vortexCanvas.getContext("2d", { alpha: true });
    this.lastGlowDrawAt = 0;

    this.resizeVortexCanvas();
    this._onVortexResize = () => this.resizeVortexCanvas();
    window.addEventListener("resize", this._onVortexResize, { passive: true });
    // Paint Frame 0 immediately so Stage 01 NEVER renders a dead/empty canvas
    this.renderAmbientPurpleLight(performance.now(), true);
  }

  resizeVortexCanvas() {
    if (!this.vortexCanvas) return;
    const rect = this.stageEl?.getBoundingClientRect() || this.vortexCanvas.getBoundingClientRect();
    const cssW = Math.max(320, rect.width || window.innerWidth || 390);
    const cssH = Math.max(240, rect.height || window.innerHeight || 600);
    const maxDim = cssW < 760 ? 300 : 420;
    const scale = Math.min(1, maxDim / Math.max(cssW, cssH));
    const targetW = Math.max(180, Math.round(cssW * scale));
    const targetH = Math.max(180, Math.round(cssH * scale));
    if (this.vortexCanvas.width !== targetW || this.vortexCanvas.height !== targetH) {
      this.vortexCanvas.width = targetW;
      this.vortexCanvas.height = targetH;
    }
  }

  renderAmbientPurpleLight(now, force = false) {
    if (!this.vortexCanvas || !this.vortexCtx) return;
    if (!force && now - this.lastGlowDrawAt < 33) return; // Smooth 30 FPS subtle dark-purple cathode ambiance
    this.lastGlowDrawAt = now;

    const ctx = this.vortexCtx;
    const W = this.vortexCanvas.width;
    const H = this.vortexCanvas.height;
    const breath = 1 + Math.sin(now * 0.0016) * 0.045;
    const cx = W * 0.5 + this.headTilt.x * (W * 0.0032);
    const cy = H * 0.5 + this.headTilt.y * (H * 0.0032);
    const glowR = Math.min(W, H) * 0.54 * breath;

    ctx.clearRect(0, 0, W, H);

    // Subtle moody cathode purple ambient haze matching Camilo's exact reference (no harsh disc, no dots)
    const purpleGrad = ctx.createRadialGradient(cx, cy, glowR * 0.06, cx, cy, glowR * 1.45);
    purpleGrad.addColorStop(0, "rgba(168, 85, 247, 0.24)");
    purpleGrad.addColorStop(0.32, "rgba(126, 34, 206, 0.15)");
    purpleGrad.addColorStop(0.64, "rgba(88, 28, 135, 0.065)");
    purpleGrad.addColorStop(1, "rgba(5, 3, 10, 0)");

    ctx.fillStyle = purpleGrad;
    ctx.fillRect(0, 0, W, H);
  }

  startLoop() {
    this.isVisible = true;
    this.rafId = 0;

    const tick = (now) => {
      if (!this.isVisible || document.visibilityState !== "visible") {
        this.rafId = 0;
        return;
      }
      this.rafId = requestAnimationFrame(tick);

      if (now - this.pointer.lastMoveAt > 2400) {
        if (now > this.gaze.nextSaccadeAt) {
          const choices = [0, 0, -19, 19, -14, 14];
          this.gaze.saccadeX = choices[Math.floor(Math.random() * choices.length)];
          this.gaze.saccadeY = (Math.random() - 0.5) * 10;
          this.gaze.nextSaccadeAt = now + 1300 + Math.random() * 2000;
        }
        this.gaze.targetX = this.gaze.saccadeX;
        this.gaze.targetY = this.gaze.saccadeY;
        this.headTilt.targetX = this.gaze.saccadeX * 0.35;
        this.headTilt.targetY = this.gaze.saccadeY * 0.35;
      }

      if (this.wasmRig) {
        const s = this.wasmRig.step(
          this.gaze.targetX,
          this.gaze.targetY,
          this.headTilt.targetX,
          this.headTilt.targetY
        );
        this.gaze.x = s[0];
        this.gaze.y = s[1];
        this.gaze.vx = s[2];
        this.gaze.vy = s[3];
        this.headTilt.x = s[4];
        this.headTilt.y = s[5];
      } else {
        const ax = (this.gaze.targetX - this.gaze.x) * 0.24;
        const ay = (this.gaze.targetY - this.gaze.y) * 0.24;
        this.gaze.vx = (this.gaze.vx + ax) * 0.7;
        this.gaze.vy = (this.gaze.vy + ay) * 0.7;
        this.gaze.x += this.gaze.vx;
        this.gaze.y += this.gaze.vy;

        this.headTilt.x += (this.headTilt.targetX - this.headTilt.x) * 0.13;
        this.headTilt.y += (this.headTilt.targetY - this.headTilt.y) * 0.13;
      }

      const normX = Math.max(-1, Math.min(1, this.gaze.x / 24));
      const normY = Math.max(-1, Math.min(1, this.gaze.y / 18));
      this.updateDirectionalEyes(normX, normY, this.reactionWedgeBoost);

      if (this.pupilLeftEl && this.pupilRightEl) {
        const px = this.gaze.x.toFixed(1);
        const py = this.gaze.y.toFixed(1);
        const pTf = `translate(${px}, ${py})`;
        if (pTf !== this._prevPupilTf) {
          this._prevPupilTf = pTf;
          this.pupilLeftEl.setAttribute("transform", pTf);
          this.pupilRightEl.setAttribute("transform", pTf);
        }
      }

      if (this.browLeftEl && this.browRightEl) {
        const browLift = (-this.gaze.y * 0.38).toFixed(1);
        const browRot = (this.gaze.x * 0.16).toFixed(1);
        const browShiftX = (this.gaze.x * 0.16).toFixed(1);
        const bTf = `translate3d(${browShiftX}px, ${browLift}px, 0) rotate(${browRot}deg)`;
        if (bTf !== this._prevBrowTf) {
          this._prevBrowTf = bTf;
          this.browLeftEl.style.transform = bTf;
          this.browRightEl.style.transform = bTf;
        }
      }

      if (this.headContainer) {
        const hTf = `translate3d(${(this.headTilt.x * 0.55).toFixed(1)}px, ${(this.headTilt.y * 0.45).toFixed(1)}px, 0) rotateX(${(-this.headTilt.y * 0.42).toFixed(1)}deg) rotateY(${(this.headTilt.x * 0.5).toFixed(1)}deg)`;
        if (hTf !== this._prevHeadTf) {
          this._prevHeadTf = hTf;
          this.headContainer.style.transform = hTf;
        }
      }

      // Ambient purple haze is painted once on #vortex-canvas + breathes via zero-CPU GPU CSS animation!
    };

    const resumeLoop = () => {
      if (!this.rafId && this.isVisible && document.visibilityState === "visible") {
        this.resizeVortexCanvas();
        this.rafId = requestAnimationFrame(tick);
      }
    };

    const hostSection =
      document.getElementById("stage-01-portada") || this.stageEl;
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;
    if ("IntersectionObserver" in window && hostSection) {
      new IntersectionObserver(
        ([entry]) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible) {
            resumeLoop();
          } else if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = 0;
          }
        },
        { root: scrollRoot, threshold: 0.02 }
      ).observe(hostSection);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        resumeLoop();
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    });

    resumeLoop();
  }
}
