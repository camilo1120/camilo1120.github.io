import { PACKAGING_TROQUELES } from "./packaging-lab-3d.js";

const MODEL_VIEWER_CDN =
  "https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";

let modelViewerPromise = null;

function ensureModelViewerLoaded() {
  if (customElements.get("model-viewer")) {
    return Promise.resolve();
  }
  if (!modelViewerPromise) {
    modelViewerPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${MODEL_VIEWER_CDN}"]`);
      if (existing) {
        customElements.whenDefined("model-viewer").then(resolve).catch(reject);
        return;
      }
      const script = document.createElement("script");
      script.type = "module";
      script.src = MODEL_VIEWER_CDN;
      script.onload = () => {
        customElements.whenDefined("model-viewer").then(resolve).catch(resolve);
      };
      script.onerror = () => reject(new Error("No se pudo cargar Google <model-viewer>"));
      document.head.appendChild(script);
    });
  }
  return modelViewerPromise;
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
}

/**
 * STAGE 05 WebAR Controller — "VER EMPAQUE EN TU ESCRITORIO (AR)"
 * - Lazy-carga <model-viewer> y `qrcode` SOLO al pulsar el botón (0 KB en carga inicial).
 * - Exporta la pieza 3D activa en .GLB a escala física real (~28 cm sobre escritorio).
 * - Genera QR escaneable en desktop (?ar=<pieceId>) y activa Quick Look / Scene Viewer / WebXR en móvil.
 */
export class PackagingARController {
  constructor({ packagingLab, soundEngine } = {}) {
    this.lab = packagingLab;
    this.sound = soundEngine;
    this.currentBlobUrl = null;
    this.currentFilename = "empaque-camilo-ar.glb";
    this.modal = null;
    this.isOpen = false;

    this.bindTrigger();
    this.checkInitialArDeepLink();
  }

  bindTrigger() {
    const triggerBtn = document.getElementById("btn-open-packaging-ar");
    triggerBtn?.addEventListener("click", () => {
      this.sound?.playKeyDown("Enter");
      this.open();
    });
  }

  checkInitialArDeepLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const arPiece = (params.get("ar") || "").trim().toLowerCase();
      if (!arPiece) return;
      const matched = PACKAGING_TROQUELES.find((p) => p.id === arPiece);
      const targetId = matched ? matched.id : "cereal";
      setTimeout(() => {
        const stageEl = document.getElementById("stage-08-packaging-lab");
        stageEl?.scrollIntoView({ behavior: "smooth", block: "start" });
        this.lab?.selectPiece(targetId);
        setTimeout(() => this.open(targetId), 520);
      }, 650);
    } catch (_e) {
      // Ignore URL errors
    }
  }

  ensureModalDOM() {
    if (this.modal) return this.modal;

    const modal = document.createElement("div");
    modal.id = "packaging-ar-modal";
    modal.className = "ar-modal-backdrop";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Ver empaque 3D en Realidad Aumentada");

    modal.innerHTML = `
      <div class="ar-modal-card">
        <div class="ar-modal-header">
          <div class="ar-modal-title-group">
            <span class="ar-modal-badge">📱 WEBAR · REALIDAD AUMENTADA 3D</span>
            <h3 id="ar-modal-piece-title" class="ar-modal-title">VER EN TU ESCRITORIO</h3>
          </div>
          <button type="button" id="btn-close-ar-modal" class="ar-modal-close" aria-label="Cerrar modal AR">✕ ESC</button>
        </div>

        <div class="ar-piece-switcher" id="ar-piece-switcher" role="tablist" aria-label="Cambiar pieza 3D en AR"></div>

        <div class="ar-modal-grid">
          <div class="ar-viewer-col">
            <div id="ar-viewer-host" class="ar-viewer-host">
              <div id="ar-viewer-loader" class="ar-viewer-loader">Preparando modelo .GLB para tu escritorio...</div>
            </div>
            <div class="ar-viewer-actions">
              <button type="button" id="btn-ar-launch-native" class="ar-btn ar-btn--primary">
                🚀 COLOCAR EN MI ESCRITORIO (AR)
              </button>
              <a id="btn-ar-download-glb" class="ar-btn ar-btn--secondary" download="empaque-camilo-ar.glb" href="#">
                ⬇ DESCARGAR .GLB
              </a>
            </div>
          </div>

          <div class="ar-qr-col">
            <div class="ar-qr-card">
              <span class="ar-qr-label" id="ar-qr-label">ESCANEA DESDE TU CELULAR (iOS / ANDROID)</span>
              <div class="ar-qr-frame">
                <img id="ar-qr-img" class="ar-qr-img" alt="Código QR para abrir pieza 3D en Realidad Aumentada" />
              </div>
              <p id="ar-qr-caption" class="ar-qr-caption">
                Apunta con la cámara de tu iPhone (Quick Look) o Android (Scene Viewer) para poner esta pieza en escala real sobre tu escritorio en 3 segundos.
              </p>
              <div id="ar-local-hint" class="ar-local-hint" hidden>
                💡 En modo local (<code>127.0.0.1</code>) puedes girar el <code>&lt;model-viewer&gt;</code> aquí o descargar el <code>.GLB</code>. Al desplegar en Vercel HTTPS, este QR abre AR directo en cualquier teléfono.
              </div>
            </div>

            <ol class="ar-steps-list" id="ar-steps-list">
              <li><strong>01.</strong> Selecciona cualquiera de los 7 empaques o la camisa oversized 3D.</li>
              <li><strong>02.</strong> Escanea el QR en escritorio o pulsa <em>Colocar en mi escritorio</em> en celular.</li>
              <li><strong>03.</strong> Apunta a una superficie plana y gira el empaque en tamaño real (~28 cm).</li>
            </ol>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.modal = modal;

    const switcher = modal.querySelector("#ar-piece-switcher");
    PACKAGING_TROQUELES.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ar-piece-pill";
      btn.setAttribute("data-ar-piece", p.id);
      btn.textContent = p.tabLabel;
      btn.addEventListener("click", () => {
        this.sound?.playKeyDown("Enter");
        this.lab?.selectPiece(p.id);
        setTimeout(() => this.loadActivePieceIntoViewer(), 160);
      });
      switcher.appendChild(btn);
    });

    modal.querySelector("#btn-close-ar-modal")?.addEventListener("click", () => this.close());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) this.close();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isOpen) this.close();
    });

    modal.querySelector("#btn-ar-launch-native")?.addEventListener("click", () => {
      this.sound?.playKeyDown(" ");
      const mv = modal.querySelector("model-viewer");
      if (mv && typeof mv.activateAR === "function" && mv.canActivateAR) {
        mv.activateAR();
      } else {
        const hint = modal.querySelector("#ar-qr-caption");
        if (hint) {
          hint.classList.add("is-pulse");
          setTimeout(() => hint.classList.remove("is-pulse"), 900);
        }
      }
    });

    return modal;
  }

  async open(forcePieceId = null) {
    if (!this.lab) return;
    if (forcePieceId) {
      this.lab.selectPiece(forcePieceId);
    }
    const modal = this.ensureModalDOM();
    this.syncLanguageUI();
    modal.hidden = false;
    this.isOpen = true;
    await this.loadActivePieceIntoViewer();
  }

  close() {
    if (!this.modal) return;
    this.modal.hidden = true;
    this.isOpen = false;
    this.revokeBlob();
  }

  revokeBlob() {
    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }
  }

  syncLanguageUI() {
    if (!this.modal) return;
    const isEn = document.documentElement.lang === "en";
    const badge = this.modal.querySelector(".ar-modal-badge");
    const qrLabel = this.modal.querySelector("#ar-qr-label");
    const qrCap = this.modal.querySelector("#ar-qr-caption");
    const launchBtn = this.modal.querySelector("#btn-ar-launch-native");
    const dlBtn = this.modal.querySelector("#btn-ar-download-glb");
    const steps = this.modal.querySelector("#ar-steps-list");

    if (badge) badge.textContent = isEn ? "📱 WEBAR · 3D AUGMENTED REALITY" : "📱 WEBAR · REALIDAD AUMENTADA 3D";
    if (qrLabel) qrLabel.textContent = isEn ? "SCAN FROM YOUR PHONE (iOS / ANDROID)" : "ESCANEA DESDE TU CELULAR (iOS / ANDROID)";
    if (qrCap) {
      qrCap.textContent = isEn
        ? "Point your iPhone (Quick Look) or Android (Scene Viewer) camera to place this 3D packaging at real scale on your desk in 3 seconds."
        : "Apunta con la cámara de tu iPhone (Quick Look) o Android (Scene Viewer) para poner esta pieza en escala real sobre tu escritorio en 3 segundos.";
    }
    if (launchBtn) {
      launchBtn.textContent = isEn ? "🚀 PLACE ON MY DESK (AR)" : "🚀 COLOCAR EN MI ESCRITORIO (AR)";
    }
    if (dlBtn) {
      dlBtn.textContent = isEn ? "⬇ DOWNLOAD .GLB" : "⬇ DESCARGAR .GLB";
    }
    if (steps) {
      steps.innerHTML = isEn
        ? `
          <li><strong>01.</strong> Pick any of the 7 3D packaging pieces or the oversized tee.</li>
          <li><strong>02.</strong> Scan the QR on desktop, or tap <em>Place on my desk</em> on mobile.</li>
          <li><strong>03.</strong> Point at a flat surface to inspect the piece at real tabletop scale (~28 cm).</li>
        `
        : `
          <li><strong>01.</strong> Selecciona cualquiera de los 7 empaques o la camisa oversized 3D.</li>
          <li><strong>02.</strong> Escanea el QR en escritorio o pulsa <em>Colocar en mi escritorio</em> en celular.</li>
          <li><strong>03.</strong> Apunta a una superficie plana y gira el empaque en tamaño real (~28 cm).</li>
        `;
    }
  }

  async loadActivePieceIntoViewer() {
    if (!this.modal || !this.lab) return;
    const isEn = document.documentElement.lang === "en";
    const meta = this.lab.getPieceMeta();
    const titleEl = this.modal.querySelector("#ar-modal-piece-title");
    const hostEl = this.modal.querySelector("#ar-viewer-host");
    const dlBtn = this.modal.querySelector("#btn-ar-download-glb");
    const launchBtn = this.modal.querySelector("#btn-ar-launch-native");
    const qrImg = this.modal.querySelector("#ar-qr-img");
    const localHint = this.modal.querySelector("#ar-local-hint");

    if (titleEl) {
      titleEl.textContent = `${meta.shortName.toUpperCase()} — AR 3D`;
    }

    this.modal.querySelectorAll(".ar-piece-pill").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-ar-piece") === meta.id);
    });

    if (hostEl) {
      hostEl.innerHTML = `<div class="ar-viewer-loader">${
        isEn ? "Exporting live 3D .GLB for WebAR..." : "Preparando modelo .GLB en vivo para WebAR..."
      }</div>`;
    }

    // 1. Generar QR real escaneable en paralelo (lazy import de qrcode)
    const arUrl = `${window.location.origin}${window.location.pathname}?ar=${encodeURIComponent(meta.id)}`;
    const isLocal = /^(127\.0\.0\.1|localhost)$/i.test(window.location.hostname);
    if (localHint) localHint.hidden = !isLocal;

    import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(arUrl, {
          width: 240,
          margin: 2,
          color: { dark: "#080514", light: "#ffffff" },
        })
      )
      .then((dataUrl) => {
        if (qrImg) qrImg.src = dataUrl;
      })
      .catch(() => {});

    // 2. Cargar Google <model-viewer> y exportar .GLB en paralelo
    try {
      const [, exported] = await Promise.all([
        ensureModelViewerLoaded().catch(() => {}),
        this.lab.exportActivePieceGLB(),
      ]);

      this.revokeBlob();
      if (exported.isBlob) {
        this.currentBlobUrl = exported.url;
      }
      this.currentFilename = exported.filename;

      if (dlBtn) {
        dlBtn.href = exported.url;
        dlBtn.setAttribute("download", exported.filename);
      }

      if (hostEl) {
        hostEl.innerHTML = "";
        const mv = document.createElement("model-viewer");
        mv.setAttribute("src", exported.url);
        mv.setAttribute("alt", `${meta.shortName} — Modelo 3D WebAR de Camilo Álvarez`);
        mv.setAttribute("ar", "");
        mv.setAttribute("ar-modes", "webxr scene-viewer quick-look");
        mv.setAttribute("camera-controls", "");
        mv.setAttribute("auto-rotate", "");
        mv.setAttribute("touch-action", "pan-y");
        mv.setAttribute("shadow-intensity", "1.2");
        mv.setAttribute("shadow-softness", "0.85");
        mv.setAttribute("exposure", "1.08");
        mv.className = "ar-model-viewer";

        const slotBtn = document.createElement("button");
        slotBtn.setAttribute("slot", "ar-button");
        slotBtn.className = "ar-slot-native-btn";
        slotBtn.textContent = isEn ? "📱 OPEN IN AR" : "📱 ABRIR EN AR";
        mv.appendChild(slotBtn);
        hostEl.appendChild(mv);
      }

      if (launchBtn) {
        launchBtn.title = isMobileDevice()
          ? isEn
            ? "Launch native AR camera"
            : "Abrir cámara AR nativa"
          : isEn
            ? "Scan QR on iOS/Android for physical desk AR"
            : "Escanea el QR desde iPhone o Android para verlo sobre tu escritorio";
      }
    } catch (err) {
      if (hostEl) {
        hostEl.innerHTML = `<div class="ar-viewer-loader">${
          isEn
            ? "Interactive 3D preview ready — scan QR or download GLB."
            : "Error preparando modelo AR. Intenta seleccionar otra pieza."
        }</div>`;
      }
    }
  }
}
