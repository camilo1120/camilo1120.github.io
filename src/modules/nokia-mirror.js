// Nokia 3310 LCD mirror. Camera frames stay in the browser.
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export class NokiaMirror {
  constructor({ stageEl, canvasEl, soundEngine, portraitFrame, onActiveChange } = {}) {
    this.stage = stageEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl?.getContext("2d");
    this.sound = soundEngine;
    this.onActiveChange = onActiveChange;
    this.active = false;
    this.requestId = 0;
    this.rafId = 0;
    this.mirrorActive = false;
    this.portraitFrame = portraitFrame;
    this.paired = false;
    this.mirrorDemoFallback = true;
    this.mirrorLcdGridW = 104;
    this.mirrorLcdGridH = 62;
    this.cursor = { nx: 0, ny: 0 };
    if (!stageEl || !canvasEl || !this.ctx) return;
    const find = selector => stageEl.querySelector(selector);
    this.toggle = find("#btn-knight-ascii-mirror");
    this.hud = find("#knight-mirror-hud");
    this.video = find("#knight-mirror-pip");
    this.pip = find("#knight-mirror-pip-wrap");
    this.select = find("#knight-mirror-cam-select");
    this.status = find("#knight-mirror-status");
    this.retry = find("#btn-knight-mirror-retry");
    this.layout = find("#btn-knight-mirror-layout");
    this.layout.addEventListener("click", () => {
      this.paired = !this.paired;
      this.updateUI();
      this.onActiveChange(true, this.paired);
      this.resize();
      this.stage.scrollIntoView({ behavior: "instant", block: "start" });
    });
    this.snap = find("#btn-knight-mirror-snap");
    this.stopBtn = find("#btn-knight-mirror-stop");
    this.mirrorVideo = this.video;
    this.mirrorSampleCanvas = document.createElement("canvas");
    this.mirrorSampleCtx = this.mirrorSampleCanvas.getContext("2d", { willReadFrequently: true });
    this.mirrorSampleW = this.mirrorSampleH = this.mirrorLastSampleAt = 0;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.toggle?.addEventListener("click", () => {
      this.sound?.playKeyDown?.("Enter");
      if (this.active) this.stop();
      else this.start();
    });
    this.stopBtn?.addEventListener("click", () => this.stop());
    this.snap?.addEventListener("click", () => this.capture());
    this.retry?.addEventListener("click", () => this.start(this.deviceId));
    this.select?.addEventListener("change", () => this.start(this.select.value));
    window.addEventListener("keydown", e => {
      if (e.key === "Escape" && this.active) this.stop();
    });
    window.addEventListener("portfolio-lang-change", () => this.updateUI());
    stageEl.addEventListener("pointermove", e => {
      if (!this.active || this.reduced.matches) return;
      const r = canvasEl.getBoundingClientRect();
      this.cursor.nx = clamp((e.clientX - r.left) / Math.max(1, r.width) * 2 - 1, -1, 1);
      this.cursor.ny = clamp((e.clientY - r.top) / Math.max(1, r.height) * 2 - 1, -1, 1);
    });
    stageEl.addEventListener("pointerleave", () => { this.cursor.nx = this.cursor.ny = 0; });
    this.resizeObserver = new ResizeObserver(() => { if (this.active) this.resize(); });
    this.resizeObserver.observe(canvasEl);
    this.observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && this.active) this.stop();
    }, { root: document.getElementById("portfolio-scroll-container"), threshold: 0 });
    this.observer.observe(stageEl);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.active) this.stop();
    });
    this.updateUI();
  }

  get en() { return document.documentElement.lang === "en"; }
  say(es, en) { return this.en ? en : es; }

  updateUI() {
    this.toggle?.setAttribute("aria-pressed", String(this.active));
    this.toggle?.classList.toggle("is-active", this.active);
    if (this.hud) this.hud.hidden = !this.active;
    if (this.pip) this.pip.hidden = !this.active || !this.stream;
    if (this.retry) this.retry.hidden = !this.active || !!this.stream;
    if (this.select) this.select.hidden = !this.active || !this.stream || (this.devices?.length || 0) < 2;
    const labels = {
      demo: ["Demo local · Activa la cámara para verte", "Local demo · Enable the camera to see yourself"],
      loading: ["Esperando permiso de cámara…", "Waiting for camera permission…"],
      denied: ["Permiso denegado · Revisa los permisos del navegador. Demo activa.", "Permission denied · Check browser permissions. Demo active."],
      error: ["Cámara no disponible · Demo activa. Puedes reintentar.", "Camera unavailable · Demo active. You can retry."],
      live: ["Cámara activa · Procesamiento privado en tu navegador", "Camera active · Processed privately in your browser"],
      saved: ["Postal PNG guardada", "PNG postcard saved"]
    };
    if (this.status) this.status.textContent = this.active
      ? this.say(...(labels[this.state] || labels.demo)) : this.say(
        "Privado en tu navegador · Ningún dato sale de tu equipo",
        "Private in your browser · No data leaves your device");
    this.layout.setAttribute("aria-pressed", String(this.paired));
    this.layout.textContent = this.paired ? this.say("SOLO ESPEJO", "MIRROR ONLY")
      : this.say("VER CON AMATISTA", "WITH AMATISTA");
    if (this.snap) this.snap.textContent = this.say("📸 CAPTURAR POSTAL PNG", "📸 SAVE PNG POSTCARD");
    if (this.stopBtn) this.stopBtn.textContent = this.say("✕ APAGAR CÁMARA", "✕ TURN CAMERA OFF");
    if (this.retry) this.retry.textContent = this.say("🔄 REINTENTAR CÁMARA", "🔄 RETRY CAMERA");
    this.select?.setAttribute("aria-label", this.say("Cambiar cámara", "Change camera"));
  }

  release() {
    this.stream?.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.video) {
      this.video.pause();
      this.video.srcObject = null;
    }
    this.mirrorPixels = null;
    this.mirrorLcdPrevLum = null;
  }

  async start(deviceId = "") {
    const id = ++this.requestId;
    this.release();
    this.deviceId = deviceId;
    this.active = this.mirrorActive = true;
    this.mirrorDemoFallback = true;
    this.state = "loading";
    this.onActiveChange?.(true, this.paired);
    this.updateUI();
    this.resize();
    this.loop();
    if (!navigator.mediaDevices?.getUserMedia) {
      this.state = "error";
      this.updateUI();
      return;
    }
    let stream;
    try {
      const constraints = deviceId
        ? [{ video: { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }]
        : [{ video: { width: { ideal: 640 }, height: { ideal: 480 } }, audio: false }, { video: true, audio: false }];
      let error;
      for (const options of constraints) {
        try { stream = await navigator.mediaDevices.getUserMedia(options); break; }
        catch (err) { error = err; if (err.name === "NotAllowedError" || err.name === "SecurityError") break; }
      }
      if (!stream) throw error || new Error("Camera unavailable");
      if (id !== this.requestId || !this.active) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      if (this.video) {
        this.video.muted = true;
        this.video.srcObject = stream;
        await this.video.play().catch(() => {});
      }
      if (id !== this.requestId || !this.active) return;
      this.mirrorDemoFallback = false;
      this.state = "live";
      stream.getVideoTracks().forEach(track => track.addEventListener("ended", () => {
        if (id !== this.requestId) return;
        this.release();
        this.mirrorDemoFallback = true;
        this.state = "error";
        this.updateUI();
      }, { once: true }));
      this.updateUI();
      try {
        const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput");
        if (id !== this.requestId || !this.active) return;
        this.devices = devices;
        if (this.select) {
          this.select.replaceChildren(...devices.map((d, i) => {
            const option = document.createElement("option");
            option.value = d.deviceId;
            option.textContent = d.label || this.say("Cámara ", "Camera ") + (i + 1);
            return option;
          }));
          this.select.value = stream.getVideoTracks()[0]?.getSettings().deviceId || deviceId;
          if (this.select.selectedIndex < 0 && devices.length) this.select.selectedIndex = 0;
        }
        this.updateUI();
      } catch { /* Device enumeration is optional. */ }
    } catch (err) {
      if (id !== this.requestId || !this.active) {
        stream?.getTracks().forEach(track => track.stop());
        return;
      }
      this.release();
      this.mirrorDemoFallback = true;
      this.state = ["NotAllowedError", "SecurityError", "PermissionDeniedError"].includes(err?.name) ? "denied" : "error";
      this.updateUI();
    }
  }

  stop() {
    ++this.requestId;
    this.release();
    this.active = this.mirrorActive = false;
    this.mirrorDemoFallback = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.ctx?.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.paired = false;
    this.onActiveChange?.(false, false);
    this.updateUI();
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, r.width || this.stage.clientWidth);
    const h = Math.max(1, r.height || this.stage.clientHeight);
    this.W = w; this.H = h;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.lastDraw = 0;
  }

  loop() {
    if (this.rafId || !this.active) return;
    const frame = now => {
      this.rafId = 0;
      if (!this.active) return;
      const interval = this.reduced.matches ? (this.stream ? 100 : 1000) : 33;
      if (!this.lastDraw || now - this.lastDraw >= interval) {
        this.lastDraw = now;
        this.ctx.clearRect(0, 0, this.W, this.H);
        this.renderNokiaLcdMirror(this.ctx, this.W, this.H, this.reduced.matches ? 0 : now / 1000, now);
      }
      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  capture() {
    if (!this.active) return;
    try {
      const out = document.createElement("canvas");
      const portrait = this.paired ? this.portraitFrame() : null;
      const vertical = this.stage.clientHeight > this.stage.clientWidth * 1.25;
      const w = this.canvas.width, h = this.canvas.height;
      const panelW = portrait && !vertical ? w : 0;
      const panelH = portrait && vertical ? Math.round(h * 1.1) : 0;
      const footer = Math.round(32 * this.dpr);
      out.width = w + panelW;
      out.height = h + panelH + footer;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#050a08";
      ctx.fillRect(0, 0, out.width, out.height);
      if (portrait) {
        const pw = portrait.naturalWidth || portrait.width, ph = portrait.naturalHeight || portrait.height;
        const targetH = panelH || h;
        const scale = Math.max(w / pw, targetH / ph);
        ctx.drawImage(portrait, (pw - w / scale) / 2, (ph - targetH / scale) / 2,
          w / scale, targetH / scale, 0, 0, w, targetH);
      }
      this.renderNokiaLcdMirror(this.ctx, this.W, this.H, this.reduced.matches ? 0 : performance.now()/1000, performance.now());
      ctx.drawImage(this.canvas, panelW, panelH);
      ctx.fillStyle = "#cbff8d";
      ctx.font = "bold " + Math.round(11 * this.dpr) + "px monospace";
      ctx.fillText((portrait ? "AMATISTA × " : "") + "NOKIA LCD · CAMILO ÁLVAREZ",
        12 * this.dpr, out.height - 11 * this.dpr, out.width - 24 * this.dpr);
      const link = document.createElement("a");
      link.download = "camilo-nokia-lcd-" + Date.now() + ".png";
      link.href = out.toDataURL("image/png");
      link.click();
      this.state = "saved";
      this.updateUI();
    } catch { this.state = "error"; this.updateUI(); }
  }


  renderNokiaLcdMirror(ctx, W, H, t, nowMs) {
    if (!this.mirrorActive) return;

    const gridW = this.mirrorLcdGridW; // 104 dot-matrix columns
    const gridH = this.mirrorLcdGridH; // 62 dot-matrix rows

    // 1. Fondo oscuro cinematográfico en modo pantalla completa para que el verde LCD brille al máximo
    ctx.save();
    {
      ctx.fillStyle = "rgba(2, 6, 3, 0.88)";
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Geometría del visor LCD curvo estilo Nokia 3310 (proporción 1.66:1, respetando topbar y HUD inferior)
    const topSafe = Math.min(24, H * 0.04);
    const botSafe = Math.min(24, H * 0.04);
    const availH = Math.max(1, H - topSafe - botSafe);
    const availW = Math.max(1, W - (W < 640 ? 20 : 80));

    let lcdW = Math.min(availW, availH * 1.66, 820);
    let lcdH = lcdW / 1.66;
    if (lcdH > availH) {
      lcdH = availH;
      lcdW = lcdH * 1.66;
    }

    const lcdX = (W - lcdW) * 0.5;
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

}
