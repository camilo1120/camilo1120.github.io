import { SoundEngine } from "./modules/sound-engine.js";
import { CrtHeroController } from "./modules/crt-hero.js";
import { LofiRoom3DController } from "./modules/lofi-room-3d.js";
import { PersonaHubController } from "./modules/persona-hub.js";
import { HermesStageController } from "./modules/hermes-stage.js";
import { KnightAsciiStageController } from "./modules/knight-ascii-stage.js";
import { MoonAsciiStageController } from "./modules/moon-ascii-stage.js";
import { PetdexStageController } from "./modules/petdex-stage.js";
import {
  PackagingLab3DController,
  PACKAGING_TROQUELES,
} from "./modules/packaging-lab-3d.js";
import { CrtTvStageController } from "./modules/crt-tv-stage.js";
import { Stage09GalleryController } from "./modules/stage09-gallery.js";
import { PixelCassettePlayer } from "./modules/cassette-player.js";
import { initStage11CamiloWatcher } from "./modules/stage11-camilo-watcher.js";
import { PortfolioI18nController } from "./modules/i18n.js";
import { PackagingARController } from "./modules/packaging-ar.js";
import { initAudit10Upgrades } from "./modules/vibe-lab-modal.js";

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
const stage11ContactEl = document.getElementById("stage-11-contact");

// 2026 Recruiter-Optimized Order of all 14 Stages (Hook -> Hub -> Services -> Dedicated AI & Arsenal Stage -> Commercial Proof [TV Reels + Packaging 3D + Premios 3D] -> Lo-Fi Room 3D -> MOON IA -> Boombox -> Cuarto Pixel Gamer -> Knights -> Contact Stickers)
const ORDERED_STAGES = [
  stage01El,        // Stage 01: Portada Interactiva + Rol Híbrido + CTAs
  stage03El,        // Stage 02: Persona Command Hub & Stack 100%
  stage07El,        // Stage 03: Servicios Creativos & Social Proof Strip
  stageAiArsenalEl, // Stage 04: Ecosistema IA, Automatizaciones, Mentoría 1:1 & El Arsenal de Camilo
  stage09TvEl,      // Stage 05: TV Retro 90s (Reels IKAR, VFX & D5 Render + Master HD)
  stage08El,        // Stage 06: Packaging 3D & Camisa Oversized
  stage10GalleryEl, // Stage 07: Salón 3D de Premios, Gran Prix Plata & Pósters
  stage02El,        // Stage 08: Habitación Lo-Fi Gamer Room 3D
  stage06El,        // Stage 09: MOON IA (Asistente Conversacional ElevenLabs Kate v4)
  stageBoomboxEl,   // Stage 10: Grabadora de Casete Retro (Quitar o Cambiar Canción)
  stagePokemonEl,   // Stage 11: Cuarto Pixel Gamer Interactivo
  stage04El,        // Stage 12: Éxodo 31:3-5 Caballero Cobalto Halftone
  stage05El,        // Stage 13: Flor Azul Neón 3D + Espejo ASCII en Vivo
  stage11ContactEl, // Stage 14: Contacto Pegatinas Holográficas + Camilo Silbando + CV PDF
].filter(Boolean);

// Reordenar físicamente las secciones en el DOM para que el scroll siga exactamente el orden recomendado por los reclutadores 2026
if (scrollContainer) {
  ORDERED_STAGES.forEach((sec) => {
    scrollContainer.appendChild(sec);
  });
}

// Global Pixel-Art Dynamic Cassette Music Player (Side A / Side B)
const cassettePlayer = new PixelCassettePlayer({ soundEngine: sound });

// Stage 09: Retro Phosphor-Green CRT TV — Videos, Reels & Renders 3D
const crtTvStage = new CrtTvStageController({
  stageEl: stage09TvEl,
  soundEngine: sound,
});

// Stage 10: Showroom 3D de Premios, Diplomas, Pósters & Contacto Holográfico
const stage09Gallery = new Stage09GalleryController({
  stageEl: stage10GalleryEl,
  soundEngine: sound,
});

// Stage 11: Camilo Sentado Animado (Silbando, Moviendo la Cabeza y Viendo los Links)
initStage11CamiloWatcher({
  soundEngine: sound,
});

// Stage 01: CRT Hero Portada
const stageEl = document.getElementById("hero-stage");
const vortexCanvas = document.getElementById("vortex-canvas");
const lastKeyEl = document.getElementById("mech-last-key");

const hero = new CrtHeroController({
  stageEl,
  vortexCanvas,
  soundEngine: sound,
});

// Stage 02: 3D Low-Poly "Fallout Shelter" Lo-Fi Gamer Room
const lofiCanvas = document.getElementById("lofi-room-canvas");
const lofiStatusEl = document.getElementById("lofi-mode-status");

const lofiRoom = new LofiRoom3DController({
  canvas: lofiCanvas,
  statusLabelEl: lofiStatusEl,
  soundEngine: sound,
});

// Stage 03: Persona 5 Battle Command Hub & 100% Software Arsenal
const personaHub = new PersonaHubController({
  stageEl: stage03El,
  soundEngine: sound,
});

// Stage 04: Éxodo 31:3-5 // Hermes Purple Medieval Knight Sanctuary
const hermesCanvas = document.getElementById("hermes-dither-canvas");
const hermesStage = new HermesStageController({
  stageEl: stage04El,
  canvasEl: hermesCanvas,
  soundEngine: sound,
});

// Stage 05: Golden Medieval Knight & Crimson Rose — Interactive Multi-Character ASCII Engine
const knightAsciiCanvas = document.getElementById("knight-ascii-canvas");
const knightAsciiStage = new KnightAsciiStageController({
  stageEl: stage05El,
  canvasEl: knightAsciiCanvas,
  soundEngine: sound,
});

// Stage 06: MOON — Electron Personal Assistant & Web-Native Camilo Knowledge Engine
const moonAsciiCanvas = document.getElementById("moon-ascii-canvas");
const moonStage = new MoonAsciiStageController({
  stageEl: stage06El,
  canvasEl: moonAsciiCanvas,
  soundEngine: sound,
});

// Stage 07: PetDex Companions (Spider-Man Detective Noir + Tiny Floating Cartoon Camilo Head) & Servicios Creativos
const petdexStage = new PetdexStageController({
  stageEl: stage07El,
  soundEngine: sound,
});

// Stage 08: Packaging Lab 3D — Galería interactiva de 6 troqueles reales en 3D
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
  if (!meta) return;
  const idx = PACKAGING_TROQUELES.findIndex((p) => p.id === meta.id);
  const numStr = String(idx + 1).padStart(2, "0");
  const totalStr = String(PACKAGING_TROQUELES.length).padStart(2, "0");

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

const packagingLab = cereal3dHost
  ? new PackagingLab3DController(cereal3dHost, {
      initialPieceId: "cereal",
      onPieceChange: (meta) => {
        syncStage08Metadata(meta, true);
        petdexStage.reactToPackagingPiece(meta);
      },
      onFoldStateChange: (isAssembled, meta) => {
        if (stage08CtaFoldLabelEl && meta) {
          stage08CtaFoldLabelEl.textContent = isAssembled
            ? meta.foldActionLabel
            : meta.unfoldActionLabel;
        }
      },
    })
  : null;

syncStage08Metadata(PACKAGING_TROQUELES[0], true);

// Top Header Cartoon Game Controls (Stage 01)
const replayBtn = document.getElementById("btn-replay-crt");
replayBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
replayBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  hero.playTurnOnSequence();
});

const audioToggleBtn = document.getElementById("btn-toggle-audio");
const audioLabelEl = document.getElementById("audio-status-label");

function toggleAudioMute() {
  const isMuted = sound.toggleMute();
  if (audioToggleBtn) audioToggleBtn.setAttribute("aria-pressed", String(!isMuted));
  if (audioLabelEl) audioLabelEl.textContent = isMuted ? "SONIDO: OFF" : "SONIDO: ON";
}

audioToggleBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
audioToggleBtn?.addEventListener("click", () => {
  toggleAudioMute();
});

// Bottom Bar Cartoon Game Key Prompts (Stage 01)
const blinkKeyBtn = document.getElementById("btn-blink-key");
blinkKeyBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
blinkKeyBtn?.addEventListener("click", () => {
  sound.playKeyDown(" ");
  hero.triggerPacManReaction();
});

// Navegación secuencial sincronizada 100% con el orden real STAGE 01 -> STAGE 13:
// 01 Portada -> 02 Persona Hub -> 03 Servicios -> 04 TV Retro -> 05 Packaging 3D ->
// 06 Premios 3D -> 07 Lo-Fi Room 3D -> 08 MOON IA -> 09 Grabadora -> 10 Cuarto Pixel ->
// 11 Éxodo 31 -> 12 Flor Azul Neón ASCII -> 13 Contacto Pegatinas

// Stage 01 (Portada) ↓ -> Stage 02 (Persona Hub)
const enterBtn = document.getElementById("btn-enter-portfolio");
enterBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
enterBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  hero.triggerPacManReaction();
  stage03El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 07 (Lo-Fi Room 3D) ↑ -> Stage 06 (Premios 3D)
const backTopBtn = document.getElementById("btn-back-top");
backTopBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backTopBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage10GalleryEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 07 (Lo-Fi Room 3D) ↓ -> Stage 08 (MOON IA)
const goStage03Btn = document.getElementById("btn-go-stage03");
goStage03Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage03Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage06El?.scrollIntoView({ behavior: "smooth" });
});

const bottomStage03Btn = document.getElementById("btn-bottom-stage03");
bottomStage03Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
bottomStage03Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage06El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 02 (Persona Hub) ↑ -> Stage 01 (Portada)
const backStage02Btn = document.getElementById("btn-back-stage02");
backStage02Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage02Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage01El?.scrollIntoView({ behavior: "smooth" });
});

const openAllProgramsBtn = document.getElementById("btn-open-all-programs");
openAllProgramsBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
openAllProgramsBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  personaHub.openCommandModal("persona");
});

// Stage 02 (Persona Hub) ↓ -> Stage 03 (Servicios)
const goStage04Btn = document.getElementById("btn-go-stage04");
goStage04Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage04Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage07El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 08 (MOON IA) ↑ -> Stage 07 (Lo-Fi Room 3D)
const backStage05Btn = document.getElementById("btn-back-stage05");
backStage05Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage05Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage02El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 08 (MOON IA) ↓ -> Stage 09 (Grabadora Retro)
const goStage07Btn = document.getElementById("btn-go-stage07");
goStage07Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage07Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stageBoomboxEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 03 (Servicios) ↑ -> Stage 02 (Persona Hub)
const backStage06Btn = document.getElementById("btn-back-stage06");
backStage06Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage06Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage03El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 03 (Servicios) ↓ -> Stage 04 (IA, Automatizaciones & El Arsenal)
const goStage08Btn = document.getElementById("btn-go-stage08");
goStage08Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage08Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  (stageAiArsenalEl || stage09TvEl)?.scrollIntoView({ behavior: "smooth" });
});

// Stage 04 (IA & El Arsenal) botones de navegación
const aiStagePrevBtn = document.getElementById("btn-ai-stage-prev");
aiStagePrevBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
aiStagePrevBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage07El?.scrollIntoView({ behavior: "smooth" });
});

const aiStageNextBtn = document.getElementById("btn-ai-stage-next");
aiStageNextBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
aiStageNextBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage09TvEl?.scrollIntoView({ behavior: "smooth" });
});

const aiStageGoMoonBtn = document.getElementById("btn-ai-stage-go-moon");
aiStageGoMoonBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
aiStageGoMoonBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage06El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 05 (Packaging 3D) ↑ -> Stage 04 (TV Retro)
const backStage07Btn = document.getElementById("btn-back-stage07");
backStage07Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage07Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage09TvEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 05 (Packaging 3D) ↓ -> Stage 06 (Premios 3D)
const goStage09Btn = document.getElementById("btn-go-stage09");
goStage09Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage09Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage10GalleryEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 05 (TV Retro) ↑ -> Stage 04 (IA & El Arsenal)
const crtBackStage08Btn = document.getElementById("btn-crt-back-stage08");
crtBackStage08Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
crtBackStage08Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  (stageAiArsenalEl || stage07El)?.scrollIntoView({ behavior: "smooth" });
});

// Stage 04 (TV Retro) ↓ -> Stage 05 (Packaging 3D)
const crtGoStage10Btn = document.getElementById("btn-crt-go-stage10");
crtGoStage10Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
crtGoStage10Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage08El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 06 (Premios 3D) ↑ -> Stage 05 (Packaging 3D)
const backStage08Btn = document.getElementById("btn-back-stage08");
backStage08Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage08Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage08El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 06 (Premios 3D) ↓ -> Stage 07 (Lo-Fi Room 3D)
const galleryGoKnightsBtn = document.getElementById("btn-gallery-go-knights");
galleryGoKnightsBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
galleryGoKnightsBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage02El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 11 (Éxodo 31) ↑ -> Stage 10 (Cuarto Pixel)
const backStage03Btn = document.getElementById("btn-back-stage03");
backStage03Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage03Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stagePokemonEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 09 (Éxodo 31 Caballero) ↓ -> Stage 10 (Caballero & Rosa ASCII)
const goStage05Btn = document.getElementById("btn-go-stage05");
goStage05Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage05Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage05El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 10 (Caballero ASCII) ↑ -> Stage 09 (Éxodo 31 Caballero)
const backStage04Btn = document.getElementById("btn-back-stage04");
backStage04Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
backStage04Btn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage04El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 10 (Caballero ASCII) ↓ -> Stage 11 (Contacto & Redes Pegatinas)
const goStage06Btn = document.getElementById("btn-go-stage06");
goStage06Btn?.addEventListener("mouseenter", () => sound.playHoverBlip());
goStage06Btn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage11ContactEl?.scrollIntoView({ behavior: "smooth" });
});

// Stage 11 (Contacto Pegatinas) ↑ -> Stage 10 (Caballero ASCII)
const stage11BackBtn = document.getElementById("btn-stage11-back");
stage11BackBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
stage11BackBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage05El?.scrollIntoView({ behavior: "smooth" });
});

// Stage 11 (Contacto Pegatinas) ⤒ -> Stage 01 (Portada)
const stage09TopBtn = document.getElementById("btn-stage09-top");
stage09TopBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
stage09TopBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  stage01El?.scrollIntoView({ behavior: "smooth" });
});

// Live Interactive Holographic Foil Glare Tracking across all Stage 11 Social Stickers
document.querySelectorAll(".holo-contact-sticker").forEach((sticker) => {
  sticker.addEventListener("pointermove", (e) => {
    const r = sticker.getBoundingClientRect();
    const px = (((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1);
    const py = (((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1);
    sticker.style.setProperty("--holo-x", `${px}%`);
    sticker.style.setProperty("--holo-y", `${py}%`);
  });
  sticker.addEventListener("pointerleave", () => {
    sticker.style.setProperty("--holo-x", "32%");
    sticker.style.setProperty("--holo-y", "28%");
  });
});

const toggleCerealFoldBtn = document.getElementById("btn-toggle-cereal-fold");
toggleCerealFoldBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
toggleCerealFoldBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  packagingLab?.toggleFold();
});

// Selector de troqueles 3D (6 piezas + flechas Prev / Next)
stage08TroquelTabs.forEach((tab) => {
  tab.addEventListener("mouseenter", () => sound.playHoverBlip());
  tab.addEventListener("click", () => {
    const pieceId = tab.getAttribute("data-troquel-id");
    if (!pieceId) return;
    sound.playKeyDown("Enter");
    packagingLab?.selectPiece(pieceId);
  });
});

function cycleStage08Piece(dir) {
  if (!packagingLab) return;
  const currentIdx = PACKAGING_TROQUELES.findIndex(
    (p) => p.id === packagingLab.activePieceId
  );
  const nextIdx =
    (currentIdx + dir + PACKAGING_TROQUELES.length) % PACKAGING_TROQUELES.length;
  packagingLab.selectPiece(PACKAGING_TROQUELES[nextIdx].id);
}

const prevTroquelBtn = document.getElementById("btn-troquel-prev");
const nextTroquelBtn = document.getElementById("btn-troquel-next");
prevTroquelBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
prevTroquelBtn?.addEventListener("click", () => {
  sound.playKeyDown("ArrowLeft");
  cycleStage08Piece(-1);
});
nextTroquelBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
nextTroquelBtn?.addEventListener("click", () => {
  sound.playKeyDown("ArrowRight");
  cycleStage08Piece(1);
});

const dielineModalEl = document.getElementById("cereal-dieline-modal");
const openDielineModalBtn = document.getElementById("btn-open-dieline-modal");
const closeDielineModalBtn = document.getElementById("btn-close-dieline-modal");

openDielineModalBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  dielineModalEl?.removeAttribute("hidden");
});

closeDielineModalBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  dielineModalEl?.setAttribute("hidden", "");
});

dielineModalEl?.addEventListener("click", (e) => {
  if (e.target === dielineModalEl) {
    sound.playKeyDown("Escape");
    dielineModalEl.setAttribute("hidden", "");
  }
});

// Stage 02 Animation Mode Buttons ([1] CODING, [2] GAMING, [3] CREATIVE)
const modeCodingBtn = document.getElementById("btn-mode-coding");
const modeGamingBtn = document.getElementById("btn-mode-gaming");
const modeDesignBtn = document.getElementById("btn-mode-design");
const modeBtns = {
  coding: modeCodingBtn,
  gaming: modeGamingBtn,
  design: modeDesignBtn,
};

function selectLofiMode(mode) {
  lofiRoom.setMode(mode);
  Object.entries(modeBtns).forEach(([key, btn]) => {
    btn?.classList.toggle("is-active-mode", key === mode);
  });
}

modeCodingBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
modeCodingBtn?.addEventListener("click", () => {
  sound.playKeyDown("1");
  selectLofiMode("coding");
});

modeGamingBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
modeGamingBtn?.addEventListener("click", () => {
  sound.playKeyDown("2");
  selectLofiMode("gaming");
});

modeDesignBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
modeDesignBtn?.addEventListener("click", () => {
  sound.playKeyDown("3");
  selectLofiMode("design");
});

// Stage 02 Camera Zoom Button (KEY C)
const zoomRoomBtn = document.getElementById("btn-zoom-room");
const zoomRoomLabel = document.getElementById("zoom-room-label");
zoomRoomBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
zoomRoomBtn?.addEventListener("click", () => {
  sound.playKeyDown("c");
  const isZoomed = lofiRoom.toggleCameraZoom();
  if (zoomRoomLabel) {
    zoomRoomLabel.textContent = isZoomed ? "VER BÚNKER COMPLETO -" : "ACERCAR AL SETUP 3D +";
  }
});

// Stage 02 "¿QUIÉN SOY? // INFO" Character Dossier (KEY I)
const bioOverlayEl = document.getElementById("camilo-bio-overlay");
const toggleBioBtn = document.getElementById("btn-toggle-bio");
const bottomBioBtn = document.getElementById("btn-bottom-bio");
const closeBioBtn = document.getElementById("btn-close-bio");
const bioTopLabelEl = document.getElementById("bio-btn-top-label");
const bioBottomLabelEl = document.getElementById("bio-btn-bottom-label");
let isBioOpen = false;

function setBioDossierOpen(openState) {
  isBioOpen = Boolean(openState);
  lofiRoom.setBioOpen(isBioOpen);
  if (bioOverlayEl) {
    bioOverlayEl.classList.toggle("is-open", isBioOpen);
    bioOverlayEl.setAttribute("aria-hidden", String(!isBioOpen));
  }
  toggleBioBtn?.setAttribute("aria-expanded", String(isBioOpen));
  bottomBioBtn?.classList.toggle("is-active-mode", isBioOpen);
  if (bioTopLabelEl) {
    bioTopLabelEl.textContent = isBioOpen ? "CERRAR INFO ✕" : "¿QUIÉN SOY? // INFO";
  }
  if (bioBottomLabelEl) {
    bioBottomLabelEl.textContent = isBioOpen ? "CERRAR INFO ✕" : "¿QUIÉN SOY? / INFO";
  }
}

function toggleBioDossier() {
  setBioDossierOpen(!isBioOpen);
}

toggleBioBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
toggleBioBtn?.addEventListener("click", () => {
  sound.playKeyDown("i");
  toggleBioDossier();
});

bottomBioBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
bottomBioBtn?.addEventListener("click", () => {
  sound.playKeyDown("i");
  toggleBioDossier();
});

closeBioBtn?.addEventListener("mouseenter", () => sound.playHoverBlip());
closeBioBtn?.addEventListener("click", () => {
  sound.playKeyDown("Escape");
  setBioDossierOpen(false);
});

bioOverlayEl?.addEventListener("click", (e) => {
  if (e.target === bioOverlayEl) {
    sound.playKeyDown("Escape");
    setBioDossierOpen(false);
  }
});

// Keyboard shortcuts & mechanical switch keycap telemetry
sound.onKeyActivity = ({ type, key }) => {
  if (type !== "down") return;

  // Trigger typing burst in 3D Lo-Fi Room whenever any key is pressed!
  lofiRoom.triggerKeyActivity();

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

  // Ignore global letter shortcuts if typing inside an input/textarea (e.g. MOON chat)
  const activeTag = document.activeElement?.tagName?.toLowerCase();
  if (activeTag === "input" || activeTag === "textarea") {
    return;
  }

  if (key === " ") {
    hero.triggerPacManReaction();
  } else if (key === "Escape") {
    if (personaHub.isModalOpen) {
      personaHub.closeCommandModal();
    } else if (isBioOpen) {
      setBioDossierOpen(false);
    } else {
      hero.playTurnOnSequence();
    }
  } else if (key.toLowerCase() === "i") {
    stage02El?.scrollIntoView({ behavior: "smooth" });
    toggleBioDossier();
  } else if (key.toLowerCase() === "p") {
    stage03El?.scrollIntoView({ behavior: "smooth" });
    personaHub.openCommandModal("persona");
  } else if (key.toLowerCase() === "m") {
    toggleAudioMute();
  } else if (key === "1") {
    selectLofiMode("coding");
  } else if (key === "2") {
    selectLofiMode("gaming");
  } else if (key === "3") {
    selectLofiMode("design");
  } else if (key.toLowerCase() === "c") {
    const isZoomed = lofiRoom.toggleCameraZoom();
    if (zoomRoomLabel) {
      zoomRoomLabel.textContent = isZoomed ? "VER BÚNKER COMPLETO -" : "ACERCAR AL SETUP 3D +";
    }
  } else if (key === "ArrowDown" || key === "PageDown") {
    const vh = window.innerHeight || 800;
    const activeIdx = ORDERED_STAGES.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= vh * 0.45 && r.bottom > vh * 0.45;
    });
    const nextIdx = Math.min(ORDERED_STAGES.length - 1, Math.max(0, activeIdx) + 1);
    ORDERED_STAGES[nextIdx]?.scrollIntoView({ behavior: "smooth" });
  } else if (key === "ArrowUp" || key === "PageUp") {
    const vh = window.innerHeight || 800;
    const activeIdx = ORDERED_STAGES.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= vh * 0.45 && r.bottom > vh * 0.45;
    });
    const prevIdx = Math.max(0, (activeIdx === -1 ? ORDERED_STAGES.length - 1 : activeIdx) - 1);
    ORDERED_STAGES[prevIdx]?.scrollIntoView({ behavior: "smooth" });
  }
};

// Trigger initial CRT TV Turn-On Choreography reliably (works even when module executes after DOMContentLoaded)
let crtBootPlayed = false;
function bootCrtTurnOnOnce() {
  if (crtBootPlayed) return;
  crtBootPlayed = true;
  requestAnimationFrame(() => {
    setTimeout(() => {
      hero.playTurnOnSequence();
    }, 180);
  });
}

if (document.readyState === "complete" || document.readyState === "interactive") {
  bootCrtTurnOnOnce();
} else {
  window.addEventListener("DOMContentLoaded", bootCrtTurnOnOnce, { once: true });
}

// Universal Cartoon Button Tactile Sound + Squish Press Micro-Animation across ALL 10 Stages
let lastHoveredBtn = null;
document.addEventListener("pointerover", (e) => {
  const btn = e.target?.closest?.("button, .holo-contact-sticker, .stage08-cta-btn");
  if (!btn || btn === lastHoveredBtn) return;
  lastHoveredBtn = btn;
  // Soft mechanical hover tick (SoundEngine throttles rapid hovers cleanly)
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

// ============================================================================
// SOLUCIONES AUDITORÍA RECLUTADORES 2026:
// 1. Fast-Track CTA en Hero ("⚡ VER CASOS & REELS")
// 2. Salto directo al Mundo Pokémon PetDex ("🌿 IR AL MUNDO POKÉMON PETDEX")
// 3. Copiar Correo en 1 Clic ("✉️ COPIAR CORREO: camilo1120@gmail.com")
// 4. Riel Flotante de Salto Rápido (Stages 01 a 13 + Indicador Activo en Vivo)
// ============================================================================
const heroFastCasesBtn = document.getElementById("btn-hero-fast-cases");
heroFastCasesBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage09TvEl?.scrollIntoView({ behavior: "smooth" });
});

const goPokemonBtn = document.getElementById("btn-stage07-go-pokemon");
goPokemonBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stagePokemonEl?.scrollIntoView({ behavior: "smooth" });
});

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
    }, 2800);
  }
});

const quickNavBtns = Array.from(
  document.querySelectorAll("#recruiter-quick-nav [data-jump-stage]")
);

quickNavBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-jump-stage");
    const targetEl = targetId ? document.getElementById(targetId) : null;
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  });
});

if ("IntersectionObserver" in window && quickNavBtns.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === stage06El) {
          // Audio Ducking suave en el Stage de MOON IA: la música baja al 26% como fondo ambiental (jamás desaparece)
          cassettePlayer.setAmbientDuck(entry.isIntersecting, 0.26, 850);
        }
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        quickNavBtns.forEach((btn) => {
          btn.classList.toggle(
            "is-active",
            btn.getAttribute("data-jump-stage") === id
          );
        });
      });
    },
    { threshold: 0.35 }
  );
  ORDERED_STAGES.forEach((sec) => navObserver.observe(sec));
}

// ============================================================================
// CASE BOARD GRAN PRIX PLATA (SOLUCIÓN 10/10 AGENCIA DE PUBLICIDAD)
// ============================================================================
const openGranPrixCaseBtn = document.getElementById("btn-open-gran-prix-case");
openGranPrixCaseBtn?.addEventListener("click", () => {
  sound.playKeyDown("Enter");
  stage09Gallery?.openLightbox("premio-elite");
});

// ============================================================================
// SISTEMA MÓVIL DUAL INTELIGENTE (DETECCIÓN AUTOMÁTICA + MODO HORIZONTAL)
// 1) Detecta dispositivo móvil/táctil y redistribuye la interfaz automáticamente
//    para lectura vertical fluida sin desbordes.
// 2) Habilita el botón "⤢ MODO HORIZONTAL" en celulares verticales para activar
//    pantalla completa + orientación horizontal (Android) o guía panorámica (iOS).
// ============================================================================
const mobileLandscapeBtn = document.getElementById("btn-mobile-landscape");
const mobileLandscapeLabel = document.getElementById("mobile-landscape-label");
const mobileRotateToast = document.getElementById("mobile-rotate-toast");
const closeRotateToastBtn = document.getElementById("btn-close-rotate-toast");

function syncDeviceExperienceClasses() {
  const isTouch = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isMobileViewport = w <= 900 || (isTouch && Math.min(w, h) <= 640);
  const isLandscape = w > h;

  document.documentElement.classList.toggle("is-mobile-device", isMobileViewport);
  document.documentElement.classList.toggle("is-desktop-device", !isMobileViewport);
  document.documentElement.classList.toggle("is-mobile-portrait", isMobileViewport && !isLandscape);
  document.documentElement.classList.toggle("is-mobile-landscape", isMobileViewport && isLandscape);

  if (mobileLandscapeLabel) {
    const inFs = Boolean(document.fullscreenElement);
    mobileLandscapeLabel.textContent =
      inFs || isLandscape ? "SALIR HORIZONTAL" : "MODO HORIZONTAL";
  }
  if (isLandscape && mobileRotateToast) {
    mobileRotateToast.hidden = true;
  }
}

syncDeviceExperienceClasses();
window.addEventListener("resize", syncDeviceExperienceClasses, { passive: true });
window.addEventListener("orientationchange", syncDeviceExperienceClasses, { passive: true });
document.addEventListener("fullscreenchange", syncDeviceExperienceClasses);

mobileLandscapeBtn?.addEventListener("click", async () => {
  sound.playKeyDown("Enter");
  const isCurrentlyLandscape = window.innerWidth > window.innerHeight;
  const inFs = Boolean(document.fullscreenElement);

  if (inFs) {
    try {
      screen.orientation?.unlock?.();
      await document.exitFullscreen();
    } catch {
      // ignore
    }
    syncDeviceExperienceClasses();
    return;
  }

  if (isCurrentlyLandscape) {
    try {
      screen.orientation?.unlock?.();
    } catch {
      // ignore
    }
    syncDeviceExperienceClasses();
    return;
  }

  let locked = false;
  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
      locked = true;
    }
  } catch {
    locked = false;
  }

  if (!locked && mobileRotateToast) {
    mobileRotateToast.hidden = false;
    clearTimeout(window.__rotateToastTimer);
    window.__rotateToastTimer = setTimeout(() => {
      mobileRotateToast.hidden = true;
    }, 6500);
  }
  syncDeviceExperienceClasses();
});

closeRotateToastBtn?.addEventListener("click", () => {
  if (mobileRotateToast) mobileRotateToast.hidden = true;
});

// Tarjeta de bienvenida móvil con Camilo saludando (lista para conectar tu audio real en /assets/audio/camilo-saludo-mobile.mp3)
const mobileGreeterEl = document.getElementById("mobile-camilo-greeter");
const closeMobileGreeterBtn = document.getElementById("btn-close-mobile-greeter");
const mcgLandscapeBtn = document.getElementById("btn-mcg-landscape");
const mcgVoiceBtn = document.getElementById("btn-mcg-voice");

function maybeShowMobileGreeter() {
  if (!mobileGreeterEl) return;
  const dismissed = sessionStorage.getItem("camilo_mobile_greeter_dismissed") === "1";
  const isMobilePort = document.documentElement.classList.contains("is-mobile-portrait");
  mobileGreeterEl.hidden = dismissed || !isMobilePort;
}

setTimeout(maybeShowMobileGreeter, 2300);
window.addEventListener("orientationchange", maybeShowMobileGreeter, { passive: true });
window.addEventListener("resize", maybeShowMobileGreeter, { passive: true });

closeMobileGreeterBtn?.addEventListener("click", () => {
  sessionStorage.setItem("camilo_mobile_greeter_dismissed", "1");
  if (mobileGreeterEl) mobileGreeterEl.hidden = true;
});

mcgLandscapeBtn?.addEventListener("click", () => {
  sessionStorage.setItem("camilo_mobile_greeter_dismissed", "1");
  if (mobileGreeterEl) mobileGreeterEl.hidden = true;
  mobileLandscapeBtn?.click();
});

mcgVoiceBtn?.addEventListener("click", () => {
  sound.playKeyDown(" ");
  const isEn = document.documentElement.lang === "en";
  const voiceAudio = new Audio("/assets/audio/camilo-saludo-mobile.mp3");
  voiceAudio.volume = 0.92;
  voiceAudio.play().catch(() => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        isEn
          ? "Hi! I'm Camilo Álvarez. For the best 3D experience on mobile, switch to Landscape Mode."
          : "¡Hola! Soy Camilo Álvarez. Para una mejor experiencia con mis escenarios 3D, te recomiendo activar el modo horizontal."
      );
      u.lang = isEn ? "en-US" : "es-CO";
      u.rate = 1.03;
      window.speechSynthesis.speak(u);
    }
  });
});

// Motor Bilingüe Automático (detecta idioma del navegador ES/EN + switch manual persistente)
const i18n = new PortfolioI18nController({
  onLanguageChange: (lang) => {
    sound.playHoverBlip();
    if (stage08FooterCounterEl && packagingLab?.activeMeta) {
      const idx = PACKAGING_TROQUELES.findIndex(
        (p) => p.id === packagingLab.activeMeta.id
      );
      const numStr = String(Math.max(1, idx + 1)).padStart(2, "0");
      const totalStr = String(PACKAGING_TROQUELES.length).padStart(2, "0");
      stage08FooterCounterEl.textContent =
        lang === "en"
          ? `STAGE 05 // PIECE ${numStr} OF ${totalStr}`
          : `STAGE 05 // PIEZA ${numStr} DE ${totalStr}`;
    }
  },
});
window.__portfolioI18n = i18n;

// Stage 05 WebAR ("Ver empaque en tu escritorio AR" con <model-viewer> + QR escaneable)
const packagingAR = new PackagingARController({
  packagingLab,
  soundEngine: sound,
});
window.__packagingAR = packagingAR;

// Upgrades 10/10 discretos (Demo Vibe Coding en Tarjeta 05 + Modo VIP ?for=Empresa)
const auditUpgrades = initAudit10Upgrades({
  soundEngine: sound,
});
window.__auditUpgrades = auditUpgrades;
