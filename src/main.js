/**
 * MULTIVERSE ROOM — AAA Dynamic Stage-Streaming Engine (`src/main.js`)
 *
 * Frame 0 boots ONLY Stage 01 (CRT Hero + Web Audio + i18n) — ZERO Three.js,
 * ZERO WebGL contexts, ZERO off-screen texture/spritesheet downloads on startup.
 * Stages 02–14 dynamically stream via ES `import()` + `IntersectionObserver`
 * (450px ahead of viewport) or on-demand when clicked from navigation.
 */
import { setupStageMotion } from "./modules/stage-motion.js";
import { SoundEngine } from "./modules/sound-engine.js";
import { CrtHeroController } from "./modules/crt-hero.js";
import { PortfolioI18nController } from "./modules/i18n.js";
import { PixelCassettePlayer } from "./modules/cassette-player.js";

const sound = new SoundEngine();
sound.bindGlobalKeyboard();

const scrollContainer = document.getElementById("portfolio-scroll-container");
const stage01El = document.getElementById("stage-01-portada");
const stage02El = document.getElementById("stage-02-lofi-room");
const stage03El = document.getElementById("stage-03-persona-hub");
const stage04El = document.getElementById("stage-04-exodo-hermes");
const stage05El = document.getElementById("stage-05-knight-ascii");
const stage06El = document.getElementById("stage-06-moon-assistant");
const stage07El = document.getElementById("stage-07-petdex");
const stageAiArsenalEl = document.getElementById("stage-ai-arsenal");
const stage08El = document.getElementById("stage-08-packaging-lab");
const stage09TvEl = document.getElementById("stage-09-crt-tv");
const stage10GalleryEl = document.getElementById("stage-09-gallery");
const stageBoomboxEl = document.getElementById("stage-boombox-deck");
const stagePokemonEl = document.getElementById("stage-pokemon-petdex");
const stage14LogosEl = document.getElementById("stage-14-levitating-logos");
const stage11ContactEl = document.getElementById("stage-11-contact");

// 2026 Recruiter-Optimized Order of all 15 Stages
const ORDERED_STAGES = [
  stage01El,        // Stage 01: Portada Interactiva + Rol Híbrido + CTAs
  stage03El,        // Stage 02: Persona Command Hub & Stack 100%
  stage07El,        // Stage 03: Servicios Creativos & Social Proof Strip
  stageAiArsenalEl, // Stage 04: Ecosistema IA, Automatizaciones, Mentoría 1:1 & El Arsenal de Camilo
  stage09TvEl,      // Stage 05: TV Retro CRT (16:9) ↔ Game Boy Reels (9:16) — Night Moon, Mario AE, CRBRO IA
  stage08El,        // Stage 06: Packaging 3D & Camisa Oversized + WebAR
  stage10GalleryEl, // Stage 07: Salón 3D de Premios, Gran Prix Plata, CRBRO IA Brand & Pósters
  stage02El,        // Stage 08: Habitación Lo-Fi Gamer Room 3D
  stage06El,        // Stage 09: MOON IA (Asistente Conversacional)
  stageBoomboxEl,   // Stage 10: Grabadora de Casete Retro
  stagePokemonEl,   // Stage 11: Cuarto Pixel Gamer Interactivo
  stage04El,        // Stage 12: Éxodo 31:3-5 Caballero Cobalto Halftone
  stage05El,        // Stage 13: Compilo · Amatista y espejo Nokia LCD
  stage14LogosEl,   // Stage 14: Ecosistema en Gravedad Cero — Marcas, Herramientas IA & Diseño Levitando
  stage11ContactEl, // Stage 15: Contacto Pegatinas Holográficas + Camilo 2.5D por Capas + CV PDF
].filter(Boolean);

if (scrollContainer) {
  ORDERED_STAGES.forEach((sec) => {
    scrollContainer.appendChild(sec);
  });
}

// ============================================================================
// STAGE 01: INSTANT FRAME-0 BOOT (ZERO WEBGL, ZERO HEAVY DEPENDENCIES)
// ============================================================================
const stageEl = document.getElementById("hero-stage");
const vortexCanvas = document.getElementById("vortex-canvas");
const lastKeyEl = document.getElementById("mech-last-key");

const hero = new CrtHeroController({
  stageEl,
  vortexCanvas,
  soundEngine: sound,
});

// ============================================================================
// AAA DYNAMIC STAGE STREAMING REGISTRY (ON-DEMAND CHUNK LOADING)
// ============================================================================
const loadedControllers = {
  personaHub: null,
  crtTvStage: null,
  packagingLab: null,
  packagingTroqueles: null,
  packagingAR: null,
  stage09Gallery: null,
  lofiRoom: null,
  moonStage: null,
  cassettePlayer: null,
  petdexStage: null,
  hermesStage: null,
  amatista: null,
  levitatingLogosStage: null,
  stage11WatcherReady: false,
  auditUpgrades: null,
};

const pendingLoads = new Map();

function loadOnce(key, loaderFn) {
  if (pendingLoads.has(key)) return pendingLoads.get(key);
  const p = Promise.resolve()
    .then(loaderFn)
    .catch((err) => {
      console.warn(`[StageStream] Deferred load error (${key}):`, err);
      pendingLoads.delete(key);
      return null;
    });
  pendingLoads.set(key, p);
  return p;
}

const ensurePersonaHub = () =>
  loadOnce("personaHub", async () => {
    const { PersonaHubController } = await import("./modules/persona-hub.js");
    loadedControllers.personaHub = new PersonaHubController({
      stageEl: stage03El,
      soundEngine: sound,
    });
    return loadedControllers.personaHub;
  });

const ensureAuditUpgrades = () =>
  loadOnce("auditUpgrades", async () => {
    const { initAudit10Upgrades } = await import("./modules/vibe-lab-modal.js");
    loadedControllers.auditUpgrades = initAudit10Upgrades({
      soundEngine: sound,
    });
    window.__auditUpgrades = loadedControllers.auditUpgrades;
    return loadedControllers.auditUpgrades;
  });

const ensureCrtTvStage = () =>
  loadOnce("crtTvStage", async () => {
    const { CrtTvStageController } = await import("./modules/crt-tv-stage.js");
    loadedControllers.crtTvStage = new CrtTvStageController({
      stageEl: stage09TvEl,
      soundEngine: sound,
    });
    return loadedControllers.crtTvStage;
  });

// Stage 06 Packaging Metadata elements
const cereal3dHost = document.getElementById("cereal-3d-host");
const stage08ConceptCodeEl = document.getElementById("stage08-concept-code");
const stage08CaptionEl = document.getElementById("stage08-viewer-caption");
const stage08PdfLinkEl = document.getElementById("stage08-pdf-link");
const stage08EyebrowEl = document.getElementById("stage08-eyebrow-text");
const stage08TitleEl = document.getElementById("stage08-giant-title");
const stage08DescEl = document.getElementById("stage08-description");
const stage08SpecsEl = document.getElementById("stage08-specs-pills");
const stage08CtaFoldLabelEl = document.getElementById("stage08-cta-fold-label");
const stage08FooterCounterEl = document.getElementById("stage08-footer-counter");
const dielineModalTitleEl = document.getElementById("dieline-modal-title");
const dielineModalGalleryEl = document.getElementById("dieline-modal-gallery");
const stage08TroquelTabs = Array.from(document.querySelectorAll("[data-troquel-id]"));

function syncStage08Metadata(meta, isAssembled = true) {
  const list = loadedControllers.packagingTroqueles;
  if (!meta || !list) return;
  const idx = list.findIndex((p) => p.id === meta.id);
  const numStr = String(idx + 1).padStart(2, "0");
  const totalStr = String(list.length).padStart(2, "0");

  if (stage08ConceptCodeEl) stage08ConceptCodeEl.textContent = meta.code;
  if (stage08EyebrowEl) stage08EyebrowEl.textContent = meta.eyebrow;
  if (stage08CaptionEl) stage08CaptionEl.innerHTML = meta.caption;
  if (stage08DescEl) stage08DescEl.innerHTML = meta.description;
  if (stage08FooterCounterEl) {
    const isEn = document.documentElement.lang === "en";
    stage08FooterCounterEl.textContent = isEn
      ? `STAGE 06 // PIECE ${numStr} OF ${totalStr}`
      : `STAGE 06 // PIEZA ${numStr} DE ${totalStr}`;
  }
  if (stage08CtaFoldLabelEl) {
    stage08CtaFoldLabelEl.textContent = isAssembled
      ? meta.foldActionLabel
      : meta.unfoldActionLabel;
  }

  if (stage08TitleEl) {
    stage08TitleEl.innerHTML = "";
    meta.titleLines.forEach((line) => {
      const span = document.createElement("span");
      span.className = line.accent ? "title-line-coral" : "title-line-cream";
      if (line.inlineAccent) {
        span.append(document.createTextNode(line.text));
        const em = document.createElement("em");
        em.className = "title-coral-inline";
        em.textContent = line.inlineAccent;
        span.append(em);
      } else {
        span.textContent = line.text;
      }
      stage08TitleEl.append(span);
    });
  }

  if (stage08SpecsEl) {
    stage08SpecsEl.innerHTML = "";
    meta.specs.forEach((specText) => {
      const chip = document.createElement("span");
      chip.className = "stage08-spec-chip";
      chip.textContent = specText;
      stage08SpecsEl.append(chip);
    });
  }

  if (stage08PdfLinkEl) {
    if (meta.pdfUrl) {
      stage08PdfLinkEl.href = meta.pdfUrl;
      stage08PdfLinkEl.textContent = meta.pdfLabel || "ABRIR PDF DEL EMPAQUE ↗";
      stage08PdfLinkEl.hidden = false;
    } else {
      stage08PdfLinkEl.hidden = true;
    }
  }

  if (dielineModalTitleEl) dielineModalTitleEl.textContent = meta.modalTitle;
  if (dielineModalGalleryEl) {
    dielineModalGalleryEl.innerHTML = "";
    meta.modalImages.forEach((item) => {
      const fig = document.createElement("figure");
      fig.className = "dieline-modal-figure";
      if (item.label) {
        const cap = document.createElement("figcaption");
        cap.className = "dieline-modal-figcaption";
        cap.textContent = item.label;
        fig.append(cap);
      }
      const img = document.createElement("img");
      img.loading = "lazy";
      img.decoding = "async";
      img.src = item.src;
      img.alt = item.alt;
      img.className = "cereal-dieline-full-img";
      fig.append(img);
      dielineModalGalleryEl.append(fig);
    });
  }

  stage08TroquelTabs.forEach((btn) => {
    const active = btn.getAttribute("data-troquel-id") === meta.id;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

const ensurePackagingLab = () =>
  loadOnce("packagingLab", async () => {
    const [{ PackagingLab3DController, PACKAGING_TROQUELES }, { PackagingARController }] =
      await Promise.all([
        import("./modules/packaging-lab-3d.js"),
        import("./modules/packaging-ar.js"),
      ]);
    loadedControllers.packagingTroqueles = PACKAGING_TROQUELES;
    if (cereal3dHost) {
      loadedControllers.packagingLab = new PackagingLab3DController(cereal3dHost, {
        initialPieceId: "cereal",
        onPieceChange: (meta) => {
          syncStage08Metadata(meta, true);
          loadedControllers.petdexStage?.reactToPackagingPiece(meta);
        },
        onFoldStateChange: (isAssembled, meta) => {
          if (stage08CtaFoldLabelEl && meta) {
            stage08CtaFoldLabelEl.textContent = isAssembled
              ? meta.foldActionLabel
              : meta.unfoldActionLabel;
          }
        },
      });
      syncStage08Metadata(PACKAGING_TROQUELES[0], true);
      loadedControllers.packagingAR = new PackagingARController({
        packagingLab: loadedControllers.packagingLab,
        soundEngine: sound,
      });
      window.__packagingAR = loadedControllers.packagingAR;
    }
    return loadedControllers.packagingLab;
  });

const ensureStage09Gallery = () =>
  loadOnce("stage09Gallery", async () => {
    const { Stage09GalleryController } = await import("./modules/stage09-gallery.js");
    loadedControllers.stage09Gallery = new Stage09GalleryController({
      stageEl: stage10GalleryEl,
      soundEngine: sound,
    });
    return loadedControllers.stage09Gallery;
  });

const ensureLofiRoom = () =>
  loadOnce("lofiRoom", async () => {
    const { LofiRoom3DController } = await import("./modules/lofi-room-3d.js");
    const lofiCanvas = document.getElementById("lofi-room-canvas");
    const lofiStatusEl = document.getElementById("lofi-mode-status");
    loadedControllers.lofiRoom = new LofiRoom3DController({
      canvas: lofiCanvas,
      statusLabelEl: lofiStatusEl,
      soundEngine: sound,
    });
    return loadedControllers.lofiRoom;
  });

const ensureMoonStage = () =>
  loadOnce("moonStage", async () => {
    const { MoonAsciiStageController } = await import("./modules/moon-ascii-stage.js");
    const moonAsciiCanvas = document.getElementById("moon-ascii-canvas");
    loadedControllers.moonStage = new MoonAsciiStageController({
      stageEl: stage06El,
      canvasEl: moonAsciiCanvas,
      soundEngine: sound,
    });
    return loadedControllers.moonStage;
  });

const audioToggleBtn = document.getElementById("btn-toggle-audio");
const audioLabelEl = document.getElementById("audio-status-label");
const audioUnlockPill = document.getElementById("audio-unlock-pill");

function syncAudioHud(state) {
  const isEn = document.documentElement.lang === "en";
  const isMuted = Boolean(sound.muted);
  const isPlaying = Boolean(state?.isPlaying);
  const needsUnlock = Boolean(state?.needsGestureUnlock) && !isMuted && !isPlaying;

  if (audioUnlockPill) {
    audioUnlockPill.hidden = !needsUnlock;
    const lbl = document.getElementById("audio-unlock-label");
    if (lbl) lbl.textContent = isEn ? "ENABLE SOUND" : "ACTIVAR SONIDO";
  }

  if (audioToggleBtn) {
    audioToggleBtn.setAttribute("aria-pressed", String(!isMuted && isPlaying));
    audioToggleBtn.classList.toggle("is-audio-waiting", needsUnlock);
  }
  if (audioLabelEl) {
    if (isMuted) {
      audioLabelEl.textContent = isEn ? "SOUND: OFF" : "SONIDO: OFF";
    } else if (needsUnlock) {
      audioLabelEl.textContent = isEn ? "TAP FOR SOUND" : "ACTIVAR SONIDO";
    } else {
      audioLabelEl.textContent = isEn ? "SOUND: ON" : "SONIDO: ON";
    }
  }
  const mghAudioBtn = document.getElementById("mgh-audio");
  if (mghAudioBtn) {
    mghAudioBtn.textContent = isMuted ? "🔇" : "🔊";
    mghAudioBtn.classList.toggle("is-audio-waiting", needsUnlock);
    mghAudioBtn.setAttribute("aria-pressed", String(!isMuted && isPlaying));
  }
}

// Boot lightweight soundtrack controller on Frame 0 (4.6 kB gzip, artwork lazy-loaded at Stage 10)
const cassettePlayer = new PixelCassettePlayer({
  soundEngine: sound,
  onStateChange: syncAudioHud,
});
window.__camiloCassette = cassettePlayer;

audioUnlockPill?.addEventListener("click", () => {
  // Synchronous play() call directly inside click handler for iOS Safari & Chrome Mobile!
  sound.setMuted(false);
  sound.unlockFromGesture();
  cassettePlayer.unlockAndPlaySync();
});

const ensureCassettePlayer = () => Promise.resolve(cassettePlayer);

const ensurePetdexStage = () =>
  loadOnce("petdexStage", async () => {
    const { PetdexStageController } = await import("./modules/petdex-stage.js");
    loadedControllers.petdexStage = new PetdexStageController({
      stageEl: stage07El,
      soundEngine: sound,
    });
    return loadedControllers.petdexStage;
  });

const ensureHermesStage = () =>
  loadOnce("hermesStage", async () => {
    const { HermesStageController } = await import("./modules/hermes-stage.js");
    const hermesCanvas = document.getElementById("hermes-dither-canvas");
    loadedControllers.hermesStage = new HermesStageController({
      stageEl: stage04El,
      canvasEl: hermesCanvas,
      soundEngine: sound,
    });
    return loadedControllers.hermesStage;
  });

const ensureAmatista = () =>
  loadOnce("amatista", async () => {
    const { AmatistaStage } = await import("./modules/amatista-stage.js");
    loadedControllers.amatista = new AmatistaStage(stage05El, sound);
    return loadedControllers.amatista;
  });

const ensureLevitatingLogosStage = () =>
  loadOnce("levitatingLogosStage", async () => {
    const { LevitatingLogosStageController } = await import("./modules/levitating-logos-stage.js");
    loadedControllers.levitatingLogosStage = new LevitatingLogosStageController({
      stageEl: stage14LogosEl,
      soundEngine: sound,
    });
    return loadedControllers.levitatingLogosStage;
  });

const ensureStage11Watcher = () =>
  loadOnce("stage11Watcher", async () => {
    const { initStage11CamiloWatcher } = await import("./modules/stage11-camilo-watcher.js");
    initStage11CamiloWatcher({ soundEngine: sound });
    loadedControllers.stage11WatcherReady = true;
    return true;
  });

const STAGE_LOADERS = new Map([
  [stage03El, ensurePersonaHub],
  [stageAiArsenalEl, ensureAuditUpgrades],
  [stage09TvEl, ensureCrtTvStage],
  [stage08El, ensurePackagingLab],
  [stage10GalleryEl, ensureStage09Gallery],
  [stage02El, ensureLofiRoom],
  [stage06El, ensureMoonStage],
  [stageBoomboxEl, ensureCassettePlayer],
  [stagePokemonEl, ensurePetdexStage],
  [stage04El, ensureHermesStage],
  [stage05El, ensureAmatista],
  [stage14LogosEl, ensureLevitatingLogosStage],
  [stage11ContactEl, ensureStage11Watcher],
]);

  loadedControllers.cassettePlayer = cassettePlayer;

// A long menu jump passes many sections. Start only its destination until
// scroll settles or the reader interrupts with touch, wheel or the keyboard.
let destination = null;
const resumeEntrances = setupStageMotion(ORDERED_STAGES.slice(1), jumpToStage, () => destination);
let settleTimer;
const nearby = new Set();
function resumeStream() {
  if (!destination) return;
  clearTimeout(settleTimer);
  destination = null;
  resumeEntrances();
  nearby.forEach(el => {
    const bounds = el.getBoundingClientRect();
    if (bounds.bottom > -450 && bounds.top < innerHeight + 450) STAGE_LOADERS.get(el)?.();
  });
}
function afterMovement() {
  if (!destination) return;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    if (!destination) return;
    const r = destination.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) resumeStream();
    else settleTimer = setTimeout(resumeStream, 1800);
  }, 200);
}
scrollContainer?.addEventListener("scroll", afterMovement, { passive: true });
window.addEventListener("scroll", afterMovement, { passive: true });
for (const event of ["wheel", "touchstart", "keydown"]) {
  window.addEventListener(event, resumeStream, { passive: true });
}
// Preload nearby modules when reading, without warming every skipped WebGL scene.
// Using root: null works seamlessly across BOTH desktop scroll container AND mobile window scrolling!
if ("IntersectionObserver" in window) {
  const streamObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          nearby.delete(entry.target);
          return;
        }
        nearby.add(entry.target);
        if (destination && destination !== entry.target) return;
        STAGE_LOADERS.get(entry.target)?.();
      });
    },
    { root: null, rootMargin: "450px 0px 450px 0px", threshold: 0.01 }
  );
  STAGE_LOADERS.forEach((_fn, el) => {
    if (el) streamObserver.observe(el);
  });
} else {
  STAGE_LOADERS.forEach((fn) => fn());
}

// Deep-link support (?for=Empresa or ?ar=piece) loads only what's needed
try {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("for")) ensureAuditUpgrades();
  if (urlParams.get("ar")) ensurePackagingLab();
} catch (_e) {
  // ignore URL errors
}

function jumpToStage(el) {
  if (!el) return;
  const loader = STAGE_LOADERS.get(el);
  if (loader) loader();
  destination = el;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(resumeStream, 1600);
  el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}

// ============================================================================
// STAGE 01 CONTROLS & GLOBAL SEQUENTIAL NAVIGATION (STAGES 01 -> 14)
// ============================================================================
const replayBtn = document.getElementById("btn-replay-crt");
replayBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
replayBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  hero.playTurnOnSequence();
});

function toggleAudioMute() {
  // If browser blocked autoplay and audio is waiting for a gesture, clicking the HUD audio button unlocks & starts it!
  if (!sound.muted && cassettePlayer.needsGestureUnlock && !cassettePlayer.isPlaying) {
    sound.unlockFromGesture();
    cassettePlayer.unlockAndPlaySync();
    return;
  }
  const isMuted = sound.toggleMute();
  cassettePlayer.setMasterMuted(isMuted);
  syncAudioHud({
    isPlaying: cassettePlayer.isPlaying,
    needsGestureUnlock: cassettePlayer.needsGestureUnlock,
  });
}

audioToggleBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
audioToggleBtn?.addEventListener("click", () => toggleAudioMute());

const blinkKeyBtn = document.getElementById("btn-blink-key");
blinkKeyBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
blinkKeyBtn?.addEventListener("click", () => {
  sound.playKeyDown(" ");
  hero.triggerPacManReaction();
});

function bindJumpBtn(id, targetEl, keyName = "Enter", onExtra = null) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener("mouseenter", () => sound.playHoverBlip());
  btn.addEventListener("click", () => {
    sound.playKeyDown(keyName);
    onExtra?.();
    jumpToStage(targetEl);
  });
}

bindJumpBtn("btn-enter-portfolio", stage03El, "Enter", () => hero.triggerPacManReaction());
bindJumpBtn("btn-back-stage02", stage01El, "Escape");
bindJumpBtn("btn-go-stage04", stage07El, "Enter");
bindJumpBtn("btn-back-stage06", stage03El, "Escape");
bindJumpBtn("btn-go-stage08", stageAiArsenalEl || stage09TvEl, "Enter");
bindJumpBtn("btn-ai-stage-prev", stage07El, "Escape");
bindJumpBtn("btn-ai-stage-next", stage09TvEl, "Enter");
bindJumpBtn("btn-ai-stage-go-moon", stage06El, "Enter");
bindJumpBtn("btn-crt-back-stage08", stageAiArsenalEl || stage07El, "Escape");
bindJumpBtn("btn-crt-go-stage10", stage08El, "Enter");
bindJumpBtn("btn-back-stage07", stage09TvEl, "Escape");
bindJumpBtn("btn-go-stage09", stage10GalleryEl, "Enter");
bindJumpBtn("btn-back-stage08", stage08El, "Escape");
bindJumpBtn("btn-gallery-go-knights", stage02El, "Enter");
bindJumpBtn("btn-back-top", stage10GalleryEl, "Escape");
bindJumpBtn("btn-go-stage03", stage06El, "Enter");
bindJumpBtn("btn-bottom-stage03", stage06El, "Enter");
bindJumpBtn("btn-back-stage05", stage02El, "Escape");
bindJumpBtn("btn-go-stage07", stageBoomboxEl, "Enter");
bindJumpBtn("btn-back-stage03", stagePokemonEl, "Escape");
bindJumpBtn("btn-go-stage05", stage05El, "Enter");
bindJumpBtn("btn-back-stage04", stage04El, "Escape");
bindJumpBtn("btn-go-stage06", stage14LogosEl || stage11ContactEl, "Enter");
bindJumpBtn("btn-logos-back-stage13", stage05El, "Escape");
bindJumpBtn("btn-logos-go-stage15", stage11ContactEl, "Enter");
bindJumpBtn("btn-stage11-back", stage14LogosEl || stage05El, "Escape");
bindJumpBtn("btn-stage09-top", stage01El, "Escape");
bindJumpBtn("btn-hero-fast-cases", stage09TvEl, "Enter");

// CRBRO IA Brand Identity (Codex) quick-view CTA inside Stage 05 -> opens Stage 07 Posters Lightbox!
document.getElementById("btn-open-crbro-brand")?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  jumpToStage(stage10GalleryEl);
  const gallery = await ensureStage09Gallery();
  gallery?.setRoom?.("posters");
  setTimeout(() => gallery?.openLightbox?.("poster-crbro"), 280);
});
bindJumpBtn("btn-stage07-go-pokemon", stagePokemonEl, "Enter");

// Stage 02: Open All 12 Programs Modal + Direct App Logo Dock Clicks (loads PersonaHub on demand)
const openAllProgramsBtn = document.getElementById("btn-open-all-programs");
openAllProgramsBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
openAllProgramsBtn?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  const hub = await ensurePersonaHub();
  hub?.openCommandModal("persona");
});

const p5AppsStrip = document.getElementById("p5-apps-logo-strip");
p5AppsStrip?.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-p5-app]");
  if (!btn) return;
  sound.playKeyDown("Enter");
  const appId = btn.getAttribute("data-p5-app");
  const hub = await ensurePersonaHub();
  hub?.openAppHighlight?.(appId);
});
p5AppsStrip?.addEventListener("pointerenter", (e) => {
  if (e.target.closest("[data-p5-app]")) sound.playHoverBlip();
}, true);

// Stage 04: Vibe Coding Live Lab button (ensures modal is initialized if clicked early)
const openVibeSandboxBtn = document.getElementById("btn-open-vibe-sandbox");
openVibeSandboxBtn?.addEventListener("click", async () => {
  if (!loadedControllers.auditUpgrades) {
    const lab = await ensureAuditUpgrades();
    lab?.openSandbox();
  }
});

// Only the four contact passes tilt. Cache their bounds on entry and move
// a prepainted reflection instead of rerasterizing gradients with every event.
const reduceFoil = matchMedia("(prefers-reduced-motion: reduce)");
stage11ContactEl?.querySelectorAll(".holo-contact-sticker").forEach(sticker => {
  let frame = 0, bounds, x, y;
  const reset = () => {
    if(frame) cancelAnimationFrame(frame);
    frame = 0;
    bounds = null;
    for(const key of ["--tilt-x","--tilt-y","--shine-x","--shine-y"]) sticker.style.removeProperty(key);
  };
  const norm = (v, length) => Math.max(-1, Math.min(1, v * 2 / length - 1));
  const move = e => {
    if (e.pointerType === "touch" || reduceFoil.matches) return;
    x = e.clientX;
    y = e.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      bounds ??= sticker.getBoundingClientRect();
      const u=norm(x-bounds.left,bounds.width), v=norm(y-bounds.top,bounds.height);
      sticker.style.setProperty("--tilt-x", (-v*10).toFixed(2)+"deg");
      sticker.style.setProperty("--tilt-y", (u*8).toFixed(2)+"deg");
      sticker.style.setProperty("--shine-x", (u*33).toFixed(1)+"%");
      sticker.style.setProperty("--shine-y", (v*16).toFixed(1)+"%");
    });
  };
  sticker.addEventListener("pointerenter", move);
  sticker.addEventListener("pointermove", move);
  sticker.addEventListener("pointerleave", reset);
  sticker.addEventListener("pointercancel", reset);
  reduceFoil.addEventListener("change", reset);
});

// Stage 06: Packaging 3D controls (on-demand PackagingLab)
const toggleCerealFoldBtn = document.getElementById("btn-toggle-cereal-fold");
toggleCerealFoldBtn?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  const lab = await ensurePackagingLab();
  lab?.toggleFold();
});

stage08TroquelTabs.forEach((tab) => {
  tab.addEventListener("click", async () => {
    const pieceId = tab.getAttribute("data-troquel-id");
    if (!pieceId) return;
    sound.playKeyDown("Enter");
    const lab = await ensurePackagingLab();
    lab?.selectPiece(pieceId);
  });
});

async function cycleStage08Piece(dir) {
  const lab = await ensurePackagingLab();
  const list = loadedControllers.packagingTroqueles;
  if (!lab || !list) return;
  const currentIdx = list.findIndex((p) => p.id === lab.activePieceId);
  const nextIdx = (currentIdx + dir + list.length) % list.length;
  lab.selectPiece(list[nextIdx].id);
}

document.getElementById("btn-troquel-prev")?.addEventListener("click", () => {
  sound.playKeyDown("ArrowLeft");
  cycleStage08Piece(-1);
});
document.getElementById("btn-troquel-next")?.addEventListener("click", () => {
  sound.playKeyDown("ArrowRight");
  cycleStage08Piece(1);
});

const dielineModalEl = document.getElementById("cereal-dieline-modal");
document.getElementById("btn-open-dieline-modal")?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  await ensurePackagingLab();
  dielineModalEl?.removeAttribute("hidden");
});
document.getElementById("btn-close-dieline-modal")?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  dielineModalEl?.setAttribute("hidden", "");
});
dielineModalEl?.addEventListener("click", (e) => {
  if (e.target === dielineModalEl) {
    sound.playKeyDown("Escape");
    dielineModalEl.setAttribute("hidden", "");
  }
});

// Stage 08: Lo-Fi Gamer Room 3D controls
const modeBtns = {
  coding: document.getElementById("btn-mode-coding"),
  gaming: document.getElementById("btn-mode-gaming"),
  design: document.getElementById("btn-mode-design"),
};

async function selectLofiMode(mode) {
  const room = await ensureLofiRoom();
  room?.setMode(mode);
  Object.entries(modeBtns).forEach(([key, btn]) => {
    btn?.classList.toggle("is-active-mode", key === mode);
  });
}

modeBtns.coding?.addEventListener("click", () => { sound.playKeyDown("1"); selectLofiMode("coding"); });
modeBtns.gaming?.addEventListener("click", () => { sound.playKeyDown("2"); selectLofiMode("gaming"); });
modeBtns.design?.addEventListener("click", () => { sound.playKeyDown("3"); selectLofiMode("design"); });

const zoomRoomLabel = document.getElementById("zoom-room-label");
document.getElementById("btn-zoom-room")?.addEventListener("click", async () => {
  sound.playKeyDown("c");
  const room = await ensureLofiRoom();
  const isZoomed = room?.toggleCameraZoom();
  if (zoomRoomLabel) {
    zoomRoomLabel.textContent = isZoomed ? "VER BÚNKER COMPLETO -" : "ACERCAR AL SETUP 3D +";
  }
});

// Stage 08: "¿QUIÉN SOY? // INFO" Dossier
const bioOverlayEl = document.getElementById("camilo-bio-overlay");
const toggleBioBtn = document.getElementById("btn-toggle-bio");
const bottomBioBtn = document.getElementById("btn-bottom-bio");
const closeBioBtn = document.getElementById("btn-close-bio");
const bioTopLabelEl = document.getElementById("bio-btn-top-label");
const bioBottomLabelEl = document.getElementById("bio-btn-bottom-label");
let isBioOpen = false;

function setBioDossierOpen(openState) {
  isBioOpen = Boolean(openState);
  loadedControllers.lofiRoom?.setBioOpen(isBioOpen);
  if (bioOverlayEl) {
    bioOverlayEl.classList.toggle("is-open", isBioOpen);
    bioOverlayEl.setAttribute("aria-hidden", String(!isBioOpen));
  }
  toggleBioBtn?.setAttribute("aria-expanded", String(isBioOpen));
  bottomBioBtn?.classList.toggle("is-active-mode", isBioOpen);
  if (bioTopLabelEl) bioTopLabelEl.textContent = isBioOpen ? "CERRAR INFO ✕" : "¿QUIÉN SOY? // INFO";
  if (bioBottomLabelEl) bioBottomLabelEl.textContent = isBioOpen ? "CERRAR INFO ✕" : "¿QUIÉN SOY? / INFO";
}

function toggleBioDossier() {
  setBioDossierOpen(!isBioOpen);
}

toggleBioBtn?.addEventListener("click", () => { sound.playKeyDown("i"); toggleBioDossier(); });
bottomBioBtn?.addEventListener("click", () => { sound.playKeyDown("i"); toggleBioDossier(); });
closeBioBtn?.addEventListener("click", () => { sound.playKeyDown("Escape"); setBioDossierOpen(false); });
bioOverlayEl?.addEventListener("click", (e) => {
  if (e.target === bioOverlayEl) {
    sound.playKeyDown("Escape");
    setBioDossierOpen(false);
  }
});

// Keyboard shortcuts
sound.onKeyActivity = ({ type, key }) => {
  if (type !== "down") return;
  loadedControllers.lofiRoom?.triggerKeyActivity();

  const label =
    key === " "
      ? "SPACE"
      : key === "Escape"
        ? "ESC"
        : key.length > 6
          ? key.slice(0, 5).toUpperCase()
          : key.toUpperCase();

  if (lastKeyEl) {
    lastKeyEl.textContent = label;
    const pill = lastKeyEl.closest(".game-prompt-pill");
    if (pill) {
      pill.classList.remove("is-pressed");
      void pill.offsetWidth;
      pill.classList.add("is-pressed");
      setTimeout(() => pill.classList.remove("is-pressed"), 140);
    }
  }

  const activeTag = document.activeElement?.tagName?.toLowerCase();
  if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") return;

  if (key === " ") {
    hero.triggerPacManReaction();
  } else if (key === "Escape") {
    if (loadedControllers.personaHub?.isModalOpen) {
      loadedControllers.personaHub.closeCommandModal();
    } else if (isBioOpen) {
      setBioDossierOpen(false);
    } else {
      hero.playTurnOnSequence();
    }
  } else if (key.toLowerCase() === "i") {
    jumpToStage(stage02El);
    toggleBioDossier();
  } else if (key.toLowerCase() === "p") {
    jumpToStage(stage03El);
    ensurePersonaHub().then((hub) => hub?.openCommandModal("persona"));
  } else if (key.toLowerCase() === "m") {
    toggleAudioMute();
  } else if (key === "1") {
    selectLofiMode("coding");
  } else if (key === "2") {
    selectLofiMode("gaming");
  } else if (key === "3") {
    selectLofiMode("design");
  } else if (key.toLowerCase() === "c") {
    ensureLofiRoom().then((room) => {
      const isZoomed = room?.toggleCameraZoom();
      if (zoomRoomLabel) {
        zoomRoomLabel.textContent = isZoomed ? "VER BÚNKER COMPLETO -" : "ACERCAR AL SETUP 3D +";
      }
    });
  } else if (key === "ArrowDown" || key === "PageDown") {
    const vh = window.innerHeight || 800;
    const activeIdx = ORDERED_STAGES.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= vh * 0.45 && r.bottom > vh * 0.45;
    });
    const nextIdx = Math.min(ORDERED_STAGES.length - 1, Math.max(0, activeIdx) + 1);
    jumpToStage(ORDERED_STAGES[nextIdx]);
  } else if (key === "ArrowUp" || key === "PageUp") {
    const vh = window.innerHeight || 800;
    const activeIdx = ORDERED_STAGES.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= vh * 0.45 && r.bottom > vh * 0.45;
    });
    const prevIdx = Math.max(0, (activeIdx === -1 ? ORDERED_STAGES.length - 1 : activeIdx) - 1);
    jumpToStage(ORDERED_STAGES[prevIdx]);
  }
};

// Trigger CRT Turn-On choreography cleanly right after first paint
let crtBootPlayed = false;
function bootCrtTurnOnOnce() {
  if (crtBootPlayed) return;
  crtBootPlayed = true;
  requestAnimationFrame(() => {
    hero.playTurnOnSequence();
  });
}

if (document.readyState === "complete" || document.readyState === "interactive") {
  bootCrtTurnOnOnce();
} else {
  window.addEventListener("DOMContentLoaded", bootCrtTurnOnOnce, { once: true });
}

// Universal tactile sound & button press micro-interaction
let lastHoveredBtn = null;
document.addEventListener("pointerover", (e) => {
  const btn = e.target?.closest?.("button, .holo-contact-sticker, .stage08-cta-btn");
  if (!btn || btn === lastHoveredBtn) return;
  lastHoveredBtn = btn;
  sound.playHoverBlip();
});
document.addEventListener("pointerout", (e) => {
  if (lastHoveredBtn && !lastHoveredBtn.contains(e.relatedTarget)) {
    lastHoveredBtn = null;
  }
});
document.addEventListener("pointerdown", (e) => {
  const btn = e.target?.closest?.("button, .holo-contact-sticker, .stage08-cta-btn");
  if (!btn) return;
  sound.playKeyDown("Enter");
  btn.classList.remove("is-cartoon-squish");
  void btn.offsetWidth;
  btn.classList.add("is-cartoon-squish");
  setTimeout(() => btn.classList.remove("is-cartoon-squish"), 180);
});

// Copy email in 1 click (Stage 14)
const copyEmailBtn = document.getElementById("btn-stage11-copy-email");
const copyEmailLabel = document.getElementById("stage11-email-label");
copyEmailBtn?.addEventListener("click", () => {
  const email = copyEmailBtn.getAttribute("data-email") || "alvarez12345morera@gmail.com";
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(email).catch(() => {});
  }
  if (copyEmailLabel) {
    copyEmailLabel.textContent = `✓ ¡CORREO COPIADO: ${email}!`;
    setTimeout(() => {
      copyEmailLabel.textContent = `✉️ COPIAR CORREO: ${email}`;
    }, 2600);
  }
});

// ============================================================================
// MOBILE HANDHELD GAME CONSOLE HUD & LEVEL SELECT (STAGES 01 -> 14)
// ============================================================================
const STAGE_META = [
  { id: "stage-01-portada", es: "PORTADA", en: "COVER" },
  { id: "stage-03-persona-hub", es: "COMMAND HUB", en: "COMMAND HUB" },
  { id: "stage-07-petdex", es: "SERVICIOS", en: "SERVICES" },
  { id: "stage-ai-arsenal", es: "IA & ARSENAL", en: "AI & ARSENAL" },
  { id: "stage-09-crt-tv", es: "TV REELS", en: "CRT REELS" },
  { id: "stage-08-packaging-lab", es: "PACKAGING 3D", en: "3D PACKAGING" },
  { id: "stage-09-gallery", es: "PREMIOS 3D", en: "3D AWARDS" },
  { id: "stage-02-lofi-room", es: "LO-FI ROOM", en: "LO-FI ROOM" },
  { id: "stage-06-moon-assistant", es: "MOON IA", en: "MOON AI" },
  { id: "stage-boombox-deck", es: "GRABADORA", en: "BOOMBOX" },
  { id: "stage-pokemon-petdex", es: "CUARTO PIXEL", en: "PIXEL ROOM" },
  { id: "stage-04-exodo-hermes", es: "ÉXODO 31", en: "EXODUS 31" },
  { id: "stage-05-knight-ascii", es: "AMATISTA", en: "AMATISTA" },
  { id: "stage-14-levitating-logos", es: "MARCAS & IA", en: "BRANDS & AI" },
  { id: "stage-11-contact", es: "CONTACTO", en: "CONTACT" },
];

const mghStageNumEl = document.getElementById("mgh-stage-num");
const mghStageNameEl = document.getElementById("mgh-stage-name");
const mghXpFillEl = document.getElementById("mgh-xp-fill");
const mghStagePillBtn = document.getElementById("mgh-stage-pill");
const mghPrevBtn = document.getElementById("mgh-prev");
const mghNextBtn = document.getElementById("mgh-next");
const mghAudioBtn = document.getElementById("mgh-audio");
const mghLangBtn = document.getElementById("mgh-lang");
const mghCvLink = document.getElementById("mgh-cv");
const mghRotateBtn = document.getElementById("mgh-rotate");
const mghRotateText = document.getElementById("mgh-rotate-text");
const msdDrawer = document.getElementById("mobile-stage-drawer");
const msdCloseBtn = document.getElementById("msd-close");
const msdLandscapeBtn = document.getElementById("msd-landscape-btn");
const msdHeadingEl = document.getElementById("msd-heading");
const msdCards = Array.from(document.querySelectorAll("#mobile-stage-drawer [data-mgh-jump]"));

let currentStageIdx = 0;

function syncMobileGameHudStage(idx) {
  const safeIdx = Math.max(0, Math.min(STAGE_META.length - 1, idx));
  currentStageIdx = safeIdx;
  const meta = STAGE_META[safeIdx];
  const isEn = document.documentElement.lang === "en";
  const num = String(safeIdx + 1).padStart(2, "0");

  if (mghStageNumEl) mghStageNumEl.textContent = `${num}/${STAGE_META.length}`;
  if (mghStageNameEl) mghStageNameEl.textContent = isEn ? meta.en : meta.es;
  if (mghXpFillEl) {
    mghXpFillEl.style.width = `${(((safeIdx + 1) / STAGE_META.length) * 100).toFixed(2)}%`;
  }
  if (mghPrevBtn) mghPrevBtn.disabled = safeIdx === 0;
  if (mghNextBtn) mghNextBtn.disabled = safeIdx === STAGE_META.length - 1;

  msdCards.forEach((card, cardIdx) => {
    card.classList.toggle("is-active", cardIdx === safeIdx);
  });
}

function setMobileStageDrawerOpen(open) {
  if (!msdDrawer) return;
  msdDrawer.hidden = !open;
  mghStagePillBtn?.setAttribute("aria-expanded", String(open));
}

mghStagePillBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  setMobileStageDrawerOpen(Boolean(msdDrawer?.hidden));
});

msdCloseBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  setMobileStageDrawerOpen(false);
});

msdDrawer?.addEventListener("click", (e) => {
  if (e.target === msdDrawer) {
    sound.playKeyDown("Escape");
    setMobileStageDrawerOpen(false);
  }
});

// Observer callbacks can arrive out of order while a long touch jump settles.
// Use the room actually on screen for the next step.
function visibleStageIndex() {
  const y = innerHeight * .45;
  const idx = ORDERED_STAGES.findIndex(el => {
    const r = el.getBoundingClientRect();
    return r.top <= y && r.bottom > y;
  });
  return idx < 0 ? currentStageIdx : idx;
}

mghPrevBtn?.addEventListener("click", () => {
  const prevIdx = Math.max(0, visibleStageIndex() - 1);
  sound.playKeyDown("ArrowUp");
  syncMobileGameHudStage(prevIdx);
  jumpToStage(ORDERED_STAGES[prevIdx]);
});

mghNextBtn?.addEventListener("click", () => {
  const nextIdx = Math.min(ORDERED_STAGES.length - 1, visibleStageIndex() + 1);
  sound.playKeyDown("ArrowDown");
  syncMobileGameHudStage(nextIdx);
  jumpToStage(ORDERED_STAGES[nextIdx]);
});

msdCards.forEach((card) => {
  card.addEventListener("click", () => {
    const targetId = card.getAttribute("data-mgh-jump");
    const targetIdx = Number(card.getAttribute("data-stg-idx") || "0");
    sound.playKeyDown("Enter");
    setMobileStageDrawerOpen(false);
    syncMobileGameHudStage(targetIdx);
    const targetEl = targetId ? document.getElementById(targetId) : null;
    jumpToStage(targetEl);
  });
});

mghAudioBtn?.addEventListener("click", () => {
  toggleAudioMute();
});

mghLangBtn?.addEventListener("click", () => {
  document.getElementById("btn-lang-toggle")?.click();
});

// Right-hand Quick Navigation Rail (Stages 01 -> 14) + Mobile Game HUD Sync
const quickNavBtns = Array.from(document.querySelectorAll("#recruiter-quick-nav [data-jump-stage]"));
quickNavBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-jump-stage");
    const targetEl = targetId ? document.getElementById(targetId) : null;
    jumpToStage(targetEl);
  });
});

if ("IntersectionObserver" in window && (quickNavBtns.length > 0 || mghStageNumEl)) {
  const syncVisibleNav = () => {
    const idx = visibleStageIndex();
    const id = ORDERED_STAGES[idx]?.id;
    if (!id) return;
    quickNavBtns.forEach(btn => btn.classList.toggle("is-active", btn.dataset.jumpStage === id));
    if (idx !== currentStageIdx) syncMobileGameHudStage(idx);
  };
  document.addEventListener("scrollend", e => {
    if (e.target === document || e.target === scrollContainer) syncVisibleNav();
  }, true);
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === stage06El && loadedControllers.cassettePlayer) {
          loadedControllers.cassettePlayer.setAmbientDuck(entry.isIntersecting, 0.26, 850);
        }
      });
      syncVisibleNav();
    },
    { root: null, threshold: [0, .25, .5, .75] }
  );
  ORDERED_STAGES.forEach((sec) => navObserver.observe(sec));
}

// Gran Prix Case Board button (loads Stage 07 Gallery on demand)
document.getElementById("btn-open-gran-prix-case")?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  const gallery = await ensureStage09Gallery();
  gallery?.openLightbox("premio-elite");
});

// ============================================================================
// MOBILE HANDHELD GAME MODE CONTROLLER (PORTRAIT + HORIZONTAL CONSOLE MODE)
// ============================================================================
const mobileLandscapeBtn = document.getElementById("btn-mobile-landscape");
const mobileLandscapeLabel = document.getElementById("mobile-landscape-label");
const mobileRotateToast = document.getElementById("mobile-rotate-toast");
const closeRotateToastBtn = document.getElementById("btn-close-rotate-toast");
const mobileGreeterEl = document.getElementById("mobile-camilo-greeter");

if (mobileGreeterEl) mobileGreeterEl.hidden = true;

function syncDeviceExperienceClasses() {
  const isTouch = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Detect ALL phones in portrait OR modern wide landscape (e.g. 844x390, 915x412, 932x430)
  const isMobileViewport =
    w <= 900 ||
    (isTouch && Math.min(w, h) <= 600) ||
    (h <= 540 && w <= 1040);
  const isLandscape = w > h;

  document.documentElement.classList.toggle("is-mobile-device", isMobileViewport);
  document.documentElement.classList.toggle("is-desktop-device", !isMobileViewport);
  document.documentElement.classList.toggle("is-mobile-portrait", isMobileViewport && !isLandscape);
  document.documentElement.classList.toggle("is-mobile-landscape", isMobileViewport && isLandscape);

  const inFs = Boolean(document.fullscreenElement);
  const isEn = document.documentElement.lang === "en";
  if (mobileLandscapeLabel) {
    mobileLandscapeLabel.textContent = inFs ? "✕" : "⤢";
  }
  if (mghRotateText) {
    mghRotateText.textContent = inFs
      ? (isEn ? "EXIT" : "SALIR")
      : isLandscape
        ? (isEn ? "FULL" : "FULL")
        : (isEn ? "GAME" : "HORIZ");
  }
  if (msdLandscapeBtn) {
    msdLandscapeBtn.textContent = inFs
      ? (isEn ? "✕ EXIT HORIZONTAL MODE" : "✕ SALIR MODO HORIZONTAL")
      : (isEn ? "⤢ HORIZONTAL GAME MODE" : "⤢ MODO JUEGO HORIZONTAL");
  }
  if (isLandscape && mobileRotateToast) {
    mobileRotateToast.hidden = true;
  }
}

syncDeviceExperienceClasses();
window.addEventListener("resize", syncDeviceExperienceClasses, { passive: true });
window.addEventListener("orientationchange", syncDeviceExperienceClasses, { passive: true });
document.addEventListener("fullscreenchange", syncDeviceExperienceClasses);

async function toggleHorizontalGameMode() {
  sound.playKeyDown("Enter");
  setMobileStageDrawerOpen(false);
  const inFs = Boolean(document.fullscreenElement);
  if (inFs) {
    try {
      screen.orientation?.unlock?.();
      await document.exitFullscreen();
    } catch (_e) {
      // ignore
    }
    syncDeviceExperienceClasses();
    return;
  }
  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch (_e) {
    // Fallback for iOS Safari where orientation.lock is unsupported: show helpful gentle toast
    if (mobileRotateToast && window.innerHeight > window.innerWidth) {
      mobileRotateToast.hidden = false;
    }
  }
  syncDeviceExperienceClasses();
}

mobileLandscapeBtn?.addEventListener("click", toggleHorizontalGameMode);
mghRotateBtn?.addEventListener("click", toggleHorizontalGameMode);
msdLandscapeBtn?.addEventListener("click", toggleHorizontalGameMode);

closeRotateToastBtn?.addEventListener("click", () => {
  if (mobileRotateToast) mobileRotateToast.hidden = true;
});

// Bilingual Engine (ES / EN)
const i18n = new PortfolioI18nController({
  onLanguageChange: (lang) => {
    sound.playHoverBlip();
    syncAudioHud({
      isPlaying: cassettePlayer.isPlaying,
      needsGestureUnlock: cassettePlayer.needsGestureUnlock,
    });
    if (mghLangBtn) mghLangBtn.textContent = lang === "en" ? "EN" : "ES";
    if (mghCvLink) {
      const cvFile = lang === "en" ? "CV-Camilo-Alvarez-2026-EN.pdf" : "CV-Camilo-Alvarez-2026.pdf";
      mghCvLink.href = `/assets/${cvFile}`;
      mghCvLink.setAttribute("download", cvFile);
    }
    if (msdHeadingEl) {
      msdHeadingEl.textContent = lang === "en" ? "SELECT LEVEL (01–15)" : "SELECCIONAR NIVEL (01–15)";
    }
    msdCards.forEach((card, idx) => {
      const lbl = card.querySelector(".msd-lbl");
      if (lbl && STAGE_META[idx]) {
        lbl.textContent = lang === "en" ? STAGE_META[idx].en : STAGE_META[idx].es;
      }
    });
    syncMobileGameHudStage(currentStageIdx);
    syncDeviceExperienceClasses();

    const lab = loadedControllers.packagingLab;
    const list = loadedControllers.packagingTroqueles;
    if (stage08FooterCounterEl && lab?.activeMeta && list) {
      const idx = list.findIndex((p) => p.id === lab.activeMeta.id);
      const numStr = String(Math.max(1, idx + 1)).padStart(2, "0");
      const totalStr = String(list.length).padStart(2, "0");
      stage08FooterCounterEl.textContent =
        lang === "en"
          ? `STAGE 06 // PIECE ${numStr} OF ${totalStr}`
          : `STAGE 06 // PIEZA ${numStr} DE ${totalStr}`;
    }
  },
});
window.__portfolioI18n = i18n;
syncMobileGameHudStage(0);


// Direct links to the loft should also work after lazy assets change the scroll height.
if (location.hash === "#stage-02-lofi-room" && stage02El) {
  const guard = new AbortController();
  const cancel = () => guard.abort();
  for (const type of ["pointerdown", "wheel", "keydown", "touchstart", "hashchange"]) {
    window.addEventListener(type, cancel, { passive: true, signal: guard.signal });
  }
  const align = () => {
    if (!guard.signal.aborted && location.hash === "#stage-02-lofi-room")
      stage02El.scrollIntoView({ behavior: "instant", block: "start" });
  };
  requestAnimationFrame(align);
  // Posters, custom fonts and responsive panels above the room can change
  // its position after the initial anchor scroll, especially in landscape.
  const resizer = new ResizeObserver(() => {
    if (Math.abs(stage02El.getBoundingClientRect().top) > 1) requestAnimationFrame(align);
  });
  for (const el of ORDERED_STAGES) {
    if (el === stage02El) break;
    resizer.observe(el);
  }
  const ready = document.readyState === "complete" ? Promise.resolve()
    : new Promise(done => window.addEventListener("load", done, { once: true }));
  const timeout = setTimeout(cancel, 6000);
  guard.signal.addEventListener("abort", () => {
    resizer.disconnect();
    clearTimeout(timeout);
  }, { once: true });
  Promise.all([ensureLofiRoom(), document.fonts.ready, ready]).then(align);
}

// Restore the existing Stage 13 deep link after the DOM and fonts have settled.
if (location.hash === "#stage-05-knight-ascii" && stage05El) {
  ensureAmatista();
  let interrupted = false;
  const stop = new AbortController();
  for (const event of ["pointerdown", "wheel", "keydown", "touchstart"]) {
    window.addEventListener(event, () => { interrupted = true; }, { passive: true, signal: stop.signal });
  }
  const align = () => {
    if (!interrupted && location.hash === "#stage-05-knight-ascii")
      stage05El.scrollIntoView({ behavior: "instant", block: "start" });
  };
  requestAnimationFrame(align);
  window.addEventListener("load", () => {
    document.fonts.ready.then(() => {
      align();
      stop.abort();
    });
  }, { once: true });
}
