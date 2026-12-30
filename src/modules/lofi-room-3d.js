import * as THREE from "three";
import "./room08/controls.css";
import { buildLeft } from "./room08/left.js";
import { buildDesk } from "./room08/desk.js";
import { buildRoom } from "./room08/scene.js";
import { batchRoom } from "./room08/batch.js";
import { buildCharacter, poseCharacter } from "./room08/character.js";
import { createDisplay } from "./room08/display.js";

/**
 * 5 Temas Pro Gamer RGB que transforman toda la habitación en tiempo real
 */
const RGB_THEMES = [
  {
    id: "cyber",
    labelEs: "RGB: CYBER NEON",
    labelEn: "RGB: CYBER NEON",
    primary: 0xd946ef,
    secondary: 0x38bdf8,
    accent: 0xa855f7,
    nanoPalette: [0xd946ef, 0xa855f7, 0x38bdf8, 0x818cf8],
  },
  {
    id: "rog",
    labelEs: "RGB: ROG CRIMSON",
    labelEn: "RGB: ROG CRIMSON",
    primary: 0xf43f5e,
    secondary: 0xf97316,
    accent: 0xef4444,
    nanoPalette: [0xef4444, 0xf43f5e, 0xf97316, 0xfacc15],
  },
  {
    id: "matrix",
    labelEs: "RGB: MATRIX LIME",
    labelEn: "RGB: MATRIX LIME",
    primary: 0x22c55e,
    secondary: 0xd9ff3f,
    accent: 0x10b981,
    nanoPalette: [0x22c55e, 0x4ade80, 0xd9ff3f, 0x38bdf8],
  },
  {
    id: "synthwave",
    labelEs: "RGB: SYNTH SUNSET",
    labelEn: "RGB: SYNTH SUNSET",
    primary: 0xec4899,
    secondary: 0xfacc15,
    accent: 0xf43f5e,
    nanoPalette: [0xec4899, 0xf43f5e, 0xf97316, 0xfacc15],
  },
  {
    id: "arctic",
    labelEs: "RGB: ARCTIC ICE",
    labelEn: "RGB: ARCTIC ICE",
    primary: 0x38bdf8,
    secondary: 0xe0f2fe,
    accent: 0x60a5fa,
    nanoPalette: [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0x818cf8],
  },
];

/**
 * Metadatos bilingües de los 10 objetos interactivos 3D del Cuarto Gamer
 */
const INTERACT_META = {
  collection: {
    icon: "🏁",
    es: ["COLECCIÓN 08", "CLIC PARA ACERCAR O VOLVER AL CUARTO"],
    en: ["COLLECTION 08", "CLICK TO ZOOM IN OR RETURN TO THE ROOM"],
  },
  "pc-tower": {
    icon: "🧊",
    es: ["TORRE PC CUSTOM RTX · 3 FANS ARGB", "CLIC PARA CAMBIAR TEMA RGB DEL CUARTO"],
    en: ["CUSTOM RTX PC TOWER · 3 ARGB FANS", "CLICK TO CYCLE FULL-ROOM RGB THEME"],
  },
  nanoleaf: {
    icon: "🔺",
    es: ["PANELES NANOLEAF HEX RGB", "CLIC PARA LANZAR ONDA DE LUZ NEÓN"],
    en: ["NANOLEAF HEX RGB PANELS", "CLICK TO TRIGGER NEON LIGHT WAVE"],
  },
  window: {
    icon: "🪟",
    es: ["VENTANA CYBERPUNK NIGHT CITY", "CLIC PARA ABRIR / CERRAR PERSIANAS 3D"],
    en: ["CYBERPUNK NIGHT CITY WINDOW", "CLICK TO OPEN / CLOSE 3D BLINDS"],
  },
  monitors: {
    icon: "🖥️",
    es: ["MONITORES + MICRÓFONO", "CLIC PARA CAMBIAR MODO & PANTALLAS"],
    en: ["MONITORS + STREAM MIC", "CLICK TO SWITCH LIVE APP MODE"],
  },
  "on-air": {
    icon: "🔴",
    es: ["LETRERO NEÓN «ON AIR · STREAM»", "CLIC PARA ACTIVAR / APAGAR MODO STREAM"],
    en: ["NEON 'ON AIR · STREAM' SIGN", "CLICK TO TOGGLE LIVE STREAM LIGHT"],
  },
  arcade: {
    icon: "🕹️",
    es: ["MÁQUINA MULTIVERSE ARCADE 1999", "CLIC PARA INSERTAR MONEDA (1UP TURBO!)"],
    en: ["MULTIVERSE ARCADE CABINET 1999", "CLICK TO INSERT COIN (1UP TURBO!)"],
  },
  ps5: {
    icon: "🎮",
    es: ["ESTACIÓN CONSOLA NEXT-GEN & GAMEPAD", "CLIC PARA ACTIVAR MODO GAMING"],
    en: ["NEXT-GEN CONSOLE & NEON GAMEPAD", "CLICK TO ACTIVATE GAMING MODE"],
  },
  fridge: {
    icon: "🥤",
    es: ["MINI-NEVERA GAMER RGB", "CLIC PARA ABRIR / CERRAR PUERTA DE VIDRIO"],
    en: ["RGB GAMER MINI-FRIDGE", "CLICK TO OPEN / CLOSE GLASS DOOR"],
  },
  camilo: {
    icon: "🧑‍💻",
    es: ["CAMILO ÁLVAREZ · LVL 99 CREATOR", "CLIC PARA ABRIR EXPEDIENTE ¿QUIÉN SOY?"],
    en: ["CAMILO ÁLVAREZ · LVL 99 CREATOR", "CLICK TO OPEN PLAYER DOSSIER"],
  },
};


function createArcadeScreenController() {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  let lastT = -1;

  function update(time, turboUntil = 0) {
    const isTurbo = time < turboUntil;
    if (lastT >= 0 && time - lastT < (isTurbo ? 0.06 : 0.14)) return;
    lastT = time;

    ctx.fillStyle = "#080318";
    ctx.fillRect(0, 0, 192, 160);

    // Sol Synthwave
    const sunGrad = ctx.createLinearGradient(0, 22, 0, 86);
    sunGrad.addColorStop(0, "#facc15");
    sunGrad.addColorStop(1, "#ec4899");
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(96, 62, 30, 0, Math.PI * 2);
    ctx.fill();

    // Franjas del sol
    ctx.fillStyle = "#080318";
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(62, 62 + s * 7, 68, 2.5);
    }

    // Rejilla perspectiva neón en movimiento
    ctx.fillStyle = "#0b0422";
    ctx.fillRect(0, 84, 192, 76);
    ctx.strokeStyle = isTurbo ? "#d9ff3f" : "#38bdf8";
    ctx.lineWidth = 1.4;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(96 + i * 7, 84);
      ctx.lineTo(96 + i * 32, 160);
      ctx.stroke();
    }
    const scroll = ((time * (isTurbo ? 3.5 : 1.4)) % 1) * 16;
    for (let y = 86 + scroll; y < 160; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(192, y);
      ctx.stroke();
    }

    // Nave pixel-art del jugador
    const shipX = 96 + Math.sin(time * (isTurbo ? 6 : 2.5)) * 34;
    ctx.fillStyle = isTurbo ? "#4ade80" : "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(shipX, 122);
    ctx.lineTo(shipX - 13, 140);
    ctx.lineTo(shipX + 13, 140);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(isTurbo ? "★ 1UP TURBO! ★" : "INSERT COIN", 96, 18);

    texture.needsUpdate = true;
  }

  update(0, 0);
  return { texture, update };
}

/**
 * Letrero luminoso "ON AIR · LIVE" para la pared del Streamer
 */
function createOnAirSignTexture(isOn = true) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isOn ? "#26060d" : "#0e0a1a";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = isOn ? "#fb7185" : "#475569";
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);

  ctx.fillStyle = isOn ? "#ef4444" : "#475569";
  ctx.beginPath();
  ctx.arc(46, 48, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isOn ? "#fff1f2" : "#64748b";
  ctx.font = "900 32px 'Chakra Petch', monospace";
  ctx.textAlign = "left";
  ctx.fillText("ON AIR", 74, 59);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


export class LofiRoom3DController {
  constructor({ canvas, statusLabelEl, soundEngine }) {
    this.canvas = canvas;
    this.statusLabelEl = statusLabelEl;
    this.sound = soundEngine;

    this.mode = "coding"; // "coding" | "gaming" | "design"
    this.themeIdx = 0;
    this.cameraZoomed = false;
    this.collectionFocus = false;
    this.bioOpen = false;
    this.windowOpen = true; // Abierta parcialmente al inicio para mostrar la ciudad Cyberpunk
    this.windowOpenProgress = 0.68;
    this.fridgeOpen = false;
    this.fridgeAngle = 0;
    this.onAirActive = true;
    this.arcadeTurboUntil = 0;
    this.nanoWaveAt = -10;

    this.keyEnergy = 0;
    this.lastFrameSwitch = 0;
    this.currentPoseKey = "typing1";
    this.nextBlinkAt = 2.4;
    this.blinkUntil = 0;

    this.pointerTarget = new THREE.Vector2(0, 0);
    this.pointerCurrent = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2(-10, -10);
    this.hoveredInteractId = null;
    this.pointerDownPos = { x: 0, y: 0 };

    this.isVisible = false;
    this.pan = 0;
    this.rafId = 0;

    this.clock = new THREE.Clock();
    this.rgbKeyMeshes = [];
    this.floatingVines = [];
    this.funkoHeads = [];

    this.nanoleafPanels = [];
    this.pcFanRotors = [];
    this.windowSlats = [];
    this.interactiveTargets = [];

    this.tooltipEl = document.getElementById("lofi-interact-tooltip");
    this.tooltipIconEl = document.getElementById("lofi-tooltip-icon");
    this.tooltipTitleEl = document.getElementById("lofi-tooltip-title");
    this.tooltipActionEl = document.getElementById("lofi-tooltip-action");
    this.rgbBtnEl = document.getElementById("btn-lofi-rgb-cycle");
    this.rgbLabelEl = document.getElementById("lofi-rgb-label");

    this.initScene();
    buildRoom(this,createOnAirSignTexture,RGB_THEMES[0].nanoPalette);
    buildLeft(this,createArcadeScreenController);
    buildDesk(this,createDisplay);
    batchRoom(this);
    buildCharacter(this);
    // The scene root never moves. Keep local matrices of the furniture, lights
    // and props, while moving parents still propagate their world transforms.
    const animated = new Set([this.camiloMesh, this.fridgeDoorPivot, ...this.pcFanRotors,
      ...this.windowSlats.map(s => s.mesh), ...this.funkoHeads.map(h => h.mesh),
      ...this.floatingVines.map(v => v.mesh)]);
    this.scene.updateMatrixWorld(true);
    this.scene.traverse(o => { if (!animated.has(o)) o.matrixAutoUpdate = false; });
    this.installRoomPan();
    this.setMode("coding");
    this.bindInteractions();
    this.motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    this.animate = this.animate.bind(this);
    this.observeVisibility();

    const prewarm = () => {
      if (document.hidden || this.isVisible || this.previousDraw || !this.renderer) return;
      // Warm shaders only. Drawing an invisible room would compete with the gallery.
      this.renderer.compileAsync?.(this.scene, this.camera).catch(() => {});
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(prewarm, { timeout: 1800 });
    } else {
      setTimeout(prewarm, 900);
    }
  }

  tagInteractive(obj, interactId) {
    if (!obj) return obj;
    obj.userData.interactId = interactId;
    obj.traverse?.((c) => {
      c.userData.interactId = interactId;
    });
    this.interactiveTargets.push(obj);
    return obj;
  }

  startLoop() {
    if (this.rafId) return;
    if(!this.panHintShown && this.isMobileMode() && innerHeight>innerWidth){
      this.panHintShown=true;
      this.guidePan();
    }
    this.rafId = requestAnimationFrame(this.animate);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.hideTooltip();
  }

  observeVisibility() {
    if (!("IntersectionObserver" in window) || !this.canvas) {
      this.isVisible = true;

      this.startLoop();
      return;
    }
    const target = this.canvas.closest("section") || this.canvas;
    const scrollRoot = document.getElementById("portfolio-scroll-container") || null;

    const obs = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = entry.isIntersecting && entry.intersectionRatio >= .05;
        if (!this.isVisible) this.collectionFocus=false;
        if (this.isVisible && document.visibilityState === "visible") {
          this.startLoop();
        } else {
          this.stopLoop();
        }
      },
      { root: scrollRoot, threshold: 0.05 }
    );
    obs.observe(target);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.isVisible) {
        this.startLoop();
      } else {
        this.stopLoop();
      }
    });
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.stopLoop();
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.handleResize?.();
      if (this.isVisible) this.startLoop();
    });
    this.resolutionScale = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = false;

    this._desiredPos = new THREE.Vector3();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06030d);
    this.scene.fog = new THREE.FogExp2(0x06030d, 0.017);

    this.camera = new THREE.PerspectiveCamera(39, 16 / 9, 0.1, 100);
    this.collectionPos = new THREE.Vector3(-4.16,4.83,2.93);
    this.collectionLook = new THREE.Vector3(-5.11,4.377,-2.89);
    this.baseCamPos = new THREE.Vector3(0,4.92,13.35);
    this.baseLookAt = new THREE.Vector3(0,2.77,-.2);
    this.zoomCamPos = new THREE.Vector3(1.5,3.58,8.17);
    this.zoomLookAt = new THREE.Vector3(3.91,2.61,-.12);
    this.mobilePortraitCamPos = new THREE.Vector3(1,3.59,10.48);
    this.mobilePortraitLookAt = new THREE.Vector3(3.02,2.46,.13);
    this.mobileLandscapeCamPos = new THREE.Vector3(.15,4.55,13.05);
    this.mobileLandscapeLookAt = new THREE.Vector3(.4,2.95,-.1);
    this.bioCamPos = new THREE.Vector3(-.95,3.68,8.6);
    this.bioLookAt = new THREE.Vector3(.52,2.56,-.16);

    const initTarget = this.getActiveCameraTarget();
    this.currentCamPos = initTarget.pos.clone();
    this.currentLookAt = initTarget.look.clone();
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);

    const led=color=>new THREE.MeshStandardMaterial({color:0x382e5c,emissive:color,emissiveIntensity:1.65});
    this.mats={neonPurple:led(0xe24bbb),neonCyan:led(0x45d8ff),neonViolet:led(0x9757ff)};
    this.scene.add(new THREE.HemisphereLight(0xffecfc,0x9779c6,1.01));
    const key=new THREE.DirectionalLight(0xffd7b8,1.19);
    key.position.set(-3.7,7.1,3);
    this.scene.add(key);
    const point=(color,x,y,z,intensity,distance)=>{
      const light=new THREE.PointLight(color,intensity,distance,1.72);
      light.position.set(x,y,z);this.roomGroup.add(light);return light;
    };
    this.ceilingLight=point(0xffae6e,1.1,2.12,-2.15,6.4,5.5);
    this.leftNeonLight=point(0xffc28c,-4.81,4.83,-.83,10,7.65);
    this.rightDeskLight=point(0x54bcff,3.65,3.77,.63,8,6.5);
    this.fridgeLight=point(0x64c6ff,5.23,1.16,2.26,2.1,3.8);
    this.handleResize();
  }

  installRoomPan() {
    // Keep vertical swipes for stage navigation. In portrait a horizontal drag
    // reveals the rest of the room; tapping an object still triggers its action.
    const canvas=this.canvas;
    canvas.style.touchAction="pan-y pinch-zoom";
    // A horizontal pan can suppress the next compatibility click in Chrome.
    // Complete a stationary, single-finger tap once on its original control.
    const section=canvas.closest("section");
    let tap;
    section.addEventListener("touchstart",e=>{
      const button=e.target===canvas?canvas:e.target.closest("#btn-mode-gaming,#btn-mode-coding,#btn-mode-design,#btn-lofi-rgb-cycle,#btn-toggle-bio,#btn-close-bio");
      const t=e.touches[0];
      tap=button&&e.touches.length===1?{button,x:t.clientX,y:t.clientY,id:t.identifier}:null;
    },{passive:true});
    section.addEventListener("touchcancel",()=>{tap=null;},{passive:true});
    section.addEventListener("touchend",e=>{
      const down=tap;
      tap=null;
      if(!down||!e.cancelable||e.touches.length||e.defaultPrevented)return;
      const t=e.changedTouches[0];
      if(t.identifier!==down.id||Math.hypot(t.clientX-down.x,t.clientY-down.y)>10)return;
      if(!down.button.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
      e.preventDefault();
      if (down.button===canvas) this.activateAt(t.clientX,t.clientY);
      else down.button.click();
    },{passive:false});

    let start;
    let hint;
    const dismiss=()=>{hint?.remove(); hint=null;};
    const showHint=()=>{
      if(!this.isVisible || !this.isMobileMode() || innerHeight<=innerWidth || this.pan || hint)return;
      hint=document.createElement("span");
      hint.setAttribute("aria-hidden","true");
      hint.textContent=document.documentElement.lang==="en"?"←  Swipe to explore  →":"←  Desliza para explorar  →";
      hint.className="lofi-swipe-hint";
      canvas.after(hint);
      setTimeout(dismiss,5500);
    };
    this.guidePan=showHint;
    window.addEventListener("resize",dismiss);
    canvas.addEventListener("pointerdown",dismiss,{passive:true});
    const move=(dx)=>{
      this.collectionFocus=false;
      this.pan=THREE.MathUtils.clamp(dx,-7.82,1.96);
      this.framePortraitRoom();
    };
    canvas.addEventListener("pointerdown",e=>{
      if(this.isMobileMode()&&innerHeight>innerWidth&&e.isPrimary&&!this.bioOpen)
        start={x:e.clientX,y:e.clientY,value:this.pan,id:e.pointerId};
    });
    canvas.addEventListener("pointermove",e=>{
      if(start?.id!==e.pointerId)return;
      const dx=e.clientX-start.x;
      if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(e.clientY-start.y))move(start.value-dx/canvas.clientWidth*5.2);
    },{passive:true});
    for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{start=null});
  }


  cycleRgbTheme() {
    this.themeIdx = (this.themeIdx + 1) % RGB_THEMES.length;
    const th = RGB_THEMES[this.themeIdx];

    this.mats.neonPurple.emissive.setHex(th.primary);
    this.mats.neonCyan.emissive.setHex(th.secondary);
    this.mats.neonViolet.emissive.setHex(th.accent);

    this.leftNeonLight.color.setHex(th.id==="cyber"?0xffc28c:th.primary);
    this.rightDeskLight.color.setHex(th.secondary);
    this.fridgeLight.color.setHex(th.secondary);

    this.nanoleafPanels.forEach((p, idx) => {
      const c = th.nanoPalette[idx % th.nanoPalette.length];
      p.mat.color.setHex(c);
      p.mat.emissive.setHex(c);
    });

    this.nanoWaveAt = this.clock.getElapsedTime();
    this.triggerKeyActivity();

    const isEn = document.documentElement.lang === "en";
    if (this.rgbLabelEl) {
      this.rgbLabelEl.textContent = isEn ? th.labelEn : th.labelEs;
    }
    if (this.statusLabelEl) {
      this.statusLabelEl.textContent = isEn ? `⚡ ${th.labelEn} ACTIVE` : `⚡ ${th.labelEs} ACTIVO`;
    }
    return th;
  }

  handleObjectInteraction(interactId) {
    this.sound?.playKeyDown("Enter");
    const isEn = document.documentElement.lang === "en";

    if (interactId === "collection") {
      this.collectionFocus=!this.collectionFocus;
      this.hideTooltip();
    } else if (interactId === "pc-tower") {
      this.cycleRgbTheme();
    } else if (interactId === "nanoleaf") {
      this.nanoWaveAt = this.clock.getElapsedTime();
      this.cycleRgbTheme();
    } else if (interactId === "window") {
      this.windowOpen = !this.windowOpen;
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.windowOpen
          ? isEn
            ? "🪟 CYBERPUNK SKYLINE: BLINDS OPEN"
            : "🪟 VENTANA CYBERPUNK: ABIERTA"
          : isEn
            ? "🪟 STEALTH BUNKER: BLINDS CLOSED"
            : "🪟 PERSIANAS MODO BÚNKER: CERRADAS";
      }
    } else if (interactId === "monitors") {
      this.cycleMode();
    } else if (interactId === "on-air") {
      this.onAirActive = !this.onAirActive;
      if (this.onAirMat) {
        const tex = this.onAirActive ? this.onAirTexOn : this.onAirTexOff;
        this.onAirMat.map = tex;
        this.onAirMat.emissiveMap = tex;
        this.onAirMat.emissiveIntensity = this.onAirActive ? 2.4 : 0.25;
        this.onAirMat.needsUpdate = true;
      }
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.onAirActive
          ? isEn
            ? "🔴 ON AIR · STREAMING LIVE"
            : "🔴 ON AIR · MODO STREAMING ACTIVO"
          : isEn
            ? "⚪ STREAMING PAUSED"
            : "⚪ SEÑAL ON AIR EN PAUSA";
      }
    } else if (interactId === "arcade") {
      this.arcadeTurboUntil = this.clock.getElapsedTime() + 5.5;
      this.triggerKeyActivity();
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = isEn
          ? "🕹️ MULTIVERSE ARCADE · 1UP TURBO!"
          : "🕹️ MULTIVERSE ARCADE · ¡MONEDA 1UP TURBO!";
      }
    } else if (interactId === "ps5") {
      this.setMode("gaming");
      document.getElementById("btn-mode-gaming")?.click();
    } else if (interactId === "fridge") {
      this.fridgeOpen = !this.fridgeOpen;
      if (this.statusLabelEl) {
        this.statusLabelEl.textContent = this.fridgeOpen
          ? isEn
            ? "🥤 GAMER FRIDGE OPEN · ENERGY RELOADED!"
            : "🥤 MINI-NEVERA ABIERTA · ¡ENERGÍA LISTA!"
          : isEn
            ? "🥤 GAMER FRIDGE CLOSED"
            : "🥤 MINI-NEVERA CERRADA";
      }
    } else if (interactId === "camilo") {
      this.triggerKeyActivity();
      document.getElementById("btn-toggle-bio")?.click();
    }
  }

  hideTooltip() {
    this.hoveredInteractId = null;
    if (this.canvas) this.canvas.style.cursor = "";
    if (this.tooltipEl) this.tooltipEl.hidden = true;
  }

  updateRaycastHover(clientX, clientY) {
    if (!this.canvas || !this.isVisible || this.bioOpen) {
      this.hideTooltip();
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      this.hideTooltip();
      return;
    }

    this.ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const hits = this.raycaster.intersectObjects(this.interactiveTargets, true);
    let foundId = null;
    for (const h of hits) {
      if (h.object?.userData?.interactId) {
        foundId = h.object.userData.interactId;
        break;
      }
    }

    if (!foundId) {
      this.hideTooltip();
      return;
    }

    if (this.hoveredInteractId !== foundId) {
      this.hoveredInteractId = foundId;
      this.sound?.playHoverBlip();
      const meta = INTERACT_META[foundId];
      if (meta && this.tooltipEl) {
        const isEn = document.documentElement.lang === "en";
        const [title, action] = isEn ? meta.en : meta.es;
        if (this.tooltipIconEl) this.tooltipIconEl.textContent = meta.icon;
        if (this.tooltipTitleEl) this.tooltipTitleEl.textContent = title;
        if (this.tooltipActionEl) this.tooltipActionEl.textContent = action;
      }
    }

    this.canvas.style.cursor = "pointer";
    if (this.tooltipEl) {
      this.tooltipEl.hidden = false;
      const tx = Math.min(window.innerWidth - 290, clientX + 16);
      const ty = Math.max(16, clientY - 52);
      this.tooltipEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
  }

  activateAt(x,y) {
    if (!this.isVisible || this.bioOpen) return;
    this.updateRaycastHover(x,y);
    const id=this.collectionFocus ? "collection" : this.hoveredInteractId;
    if (id) this.handleObjectInteraction(id);
  }

  bindInteractions() {
    let hoverFrame = 0, x = 0, y = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.canvas?.addEventListener("pointermove", e => {
      if (!this.isVisible || this.bioOpen || e.pointerType === "touch") return;
      x = e.clientX;
      y = e.clientY;
      if (hoverFrame) return;
      hoverFrame = requestAnimationFrame(() => {
        hoverFrame = 0;
        if (!this.isVisible || this.bioOpen) return;
        const rect = this.canvas.getBoundingClientRect();
        if (!reduced.matches && rect.width && rect.height) {
          this.pointerTarget.set((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2);
        }
        this.updateRaycastHover(x, y);
      });
    }, { passive: true });
    this.canvas?.addEventListener("pointerleave", () => {
      cancelAnimationFrame(hoverFrame);
      hoverFrame = 0;
      this.pointerTarget.set(0, 0);
      this.hideTooltip();
    });

    this.canvas?.addEventListener("pointerdown", (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas?.addEventListener("click", (e) => {
      if (!this.isVisible || this.bioOpen) return;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 10) return;
      this.activateAt(e.clientX,e.clientY);
    });

    this.rgbBtnEl?.addEventListener("click", () => {
      this.sound?.playKeyDown("R");
      this.cycleRgbTheme();
    });

    window.addEventListener("keydown", (e) => {
      if (!this.isVisible || this.bioOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") this.collectionFocus=false;
      if (!e.repeat && e.key.toLowerCase()==="v" && !e.altKey && !e.metaKey && !e.ctrlKey)
        this.handleObjectInteraction("collection");
      if (e.key === "r" || e.key === "R") {
        this.cycleRgbTheme();
      }
    });

    window.addEventListener("resize", () => this.handleResize());
  }

  isMobileMode() {
    return (
      document.documentElement.classList.contains("is-mobile-device") ||
      window.innerWidth <= 900 ||
      window.innerHeight <= 540
    );
  }

  framePortraitRoom() {
    // Pull back near the left wall so both ends of the bed fit on narrow phones.
    const view=THREE.MathUtils.smoothstep(-this.pan,3.4,7.82);
    const halfWidth=this.camera.aspect*Math.tan(THREE.MathUtils.degToRad(this.camera.fov*.5));
    const fit=THREE.MathUtils.clamp(2.35+2.23/halfWidth,10.48,14.8);
    this.mobilePortraitCamPos.x=1+this.pan*.68;
    this.mobilePortraitCamPos.z=THREE.MathUtils.lerp(10.48,fit,view);
    this.mobilePortraitLookAt.x=3.02+this.pan-.136*view;
  }

  getActiveCameraTarget() {
    if (this.bioOpen) {
      return { pos: this.bioCamPos, look: this.bioLookAt, tight: true };
    }
    if (this.collectionFocus) {
      return { pos: this.collectionPos, look: this.collectionLook, tight: true };
    }
    if (this.isMobileMode()) {
      const isPortrait = window.innerHeight > window.innerWidth;
      return isPortrait
        ? { pos: this.mobilePortraitCamPos, look: this.mobilePortraitLookAt, tight: true }
        : { pos: this.mobileLandscapeCamPos, look: this.mobileLandscapeLookAt, tight: true };
    }
    if (this.cameraZoomed) {
      return { pos: this.zoomCamPos, look: this.zoomLookAt, tight: true };
    }
    return { pos: this.baseCamPos, look: this.baseLookAt, tight: false };
  }

  handleResize() {
    if (!this.canvas) return;
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    const aspect = width / height;
    this.camera.aspect = aspect;
    const isMob = this.isMobileMode();
    this.camera.fov = isMob
      ? (aspect < 0.85 ? 48 : 42)
      : (aspect < 0.85 ? 50 : aspect < 1.2 ? 44 : 39);
    if (isMob && aspect < 1) this.framePortraitRoom();
    if(!isMob)this.baseCamPos.z = Math.max(12.2, 22.95 / aspect);
    const focalHeight = Math.max(4.05,3.93/aspect);
    this.collectionPos.z = focalHeight/(2*Math.tan(this.camera.fov*Math.PI/360))-2.83;
    this.camera.updateProjectionMatrix();
    this.basePixelRatio = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(2200000 / (width * height)));
    const ratio = this.basePixelRatio * this.resolutionScale;
    if (this.canvas.width !== Math.floor(width * ratio) || this.canvas.height !== Math.floor(height * ratio)
        || this.renderer.getPixelRatio() !== ratio) {
      this.renderer.setDrawingBufferSize(width, height, ratio);
    }
    this.slowFrames = 0;
    this.fastFrames = 0;
  }

  setMode(mode) {
    this.collectionFocus=false;
    this.mode = mode;
    for(const item of ["coding","gaming","design"]) {
      const button=document.getElementById("btn-mode-"+item);
      button?.classList.toggle("is-active-mode",item===mode);
      button?.setAttribute("aria-pressed",String(item===mode));
    }
    this.triggerKeyActivity();
    if (this.statusLabelEl) {
      const isEn = document.documentElement.lang === "en";
      const labels = isEn
        ? {
            coding: "MODE: CODING & VIBE CODING",
            gaming: "MODE: PRO GAMING & RGB",
            design: "MODE: 3D DESIGN & MOTION",
          }
        : {
            coding: "MODO: PROGRAMANDO & ESCRIBIENDO",
            gaming: "MODO: GAMING & MOUSE RGB",
            design: "MODO: DISEÑO CREATIVO & 3D",
          };
      this.statusLabelEl.textContent = labels[mode] || labels.coding;
    }
  }

  cycleMode() {
    const order = ["coding", "gaming", "design"];
    const next = order[(order.indexOf(this.mode) + 1) % order.length];
    this.setMode(next);
    return next;
  }

  toggleCameraZoom() {
    if(this.collectionFocus) {
      this.collectionFocus=false;
      this.cameraZoomed=false;
      return false;
    }
    this.cameraZoomed = !this.cameraZoomed;
    return this.cameraZoomed;
  }

  setBioOpen(isOpen) {
    this.collectionFocus=false;
    this.bioOpen = Boolean(isOpen);
    if (this.bioOpen) this.hideTooltip();
    this.triggerKeyActivity();
    return this.bioOpen;
  }

  triggerKeyActivity() {
    this.keyEnergy = Math.min(1.6, this.keyEnergy + 0.5);
  }

  updateCamiloAnimation(elapsed) {
    if (!this.camiloMesh) return;

    const beatFreq = this.mode === "gaming" ? 5.2 : 3.6;
    const grooveWave = this.motionPreference.matches ? 0 : Math.sin(elapsed * beatFreq);
    const bounceY = Math.abs(grooveWave) * 0.03;
    const tiltZ = this.motionPreference.matches ? 0 : Math.sin(elapsed * (beatFreq * 0.5)) * 0.014;

    this.camiloMesh.position.y = this.camiloBasePos.y + bounceY;
    this.camiloMesh.rotation.z = tiltZ;

    if (elapsed > this.nextBlinkAt) {
      this.blinkUntil = elapsed + 0.135;
      this.nextBlinkAt = elapsed + 2.4 + Math.random() * 2.2;
    }
    // Switch complete original frames. The mesh stays rigid through the blink.
    const blinking=elapsed<this.blinkUntil;
    const interval=.22-Math.min(.08,this.keyEnergy*.05);
    if(blinking){
      this.currentPoseKey="typingBlink";
    }else if(this.currentPoseKey==="typingBlink" || elapsed-this.lastFrameSwitch>interval){
      this.lastFrameSwitch=elapsed;
      if(this.mode==="gaming") this.currentPoseKey="gaming";
      else if(this.mode==="design" && Math.floor(elapsed*.8)%3===0) this.currentPoseKey="thinking";
      else this.currentPoseKey=this.currentPoseKey==="typing1"?"typingAlt":"typing1";
    }
    poseCharacter(this,this.currentPoseKey,elapsed);
  }


  animate(now) {
    if (!this.isVisible || document.visibilityState !== "visible") {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);

    const reduced = this.motionPreference.matches;
    const delta = now - (this.previousDraw || 0);
    if (delta < 1000 / (reduced ? 20 : 60) - 1) return;
    this.previousDraw = now;
    // Downshift only after persistent slow frames. The longer recovery window
    // avoids changing sharpness on brief scroll or texture upload spikes.
    if (!reduced && delta < 160 && !this.isMobileMode()) {
      this.slowFrames = delta > 32 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      this.fastFrames = delta < 21 ? this.fastFrames + 1 : 0;
      if (this.resolutionScale === 1 && this.slowFrames >= 18) {
        this.resolutionScale = .85;
        this.handleResize();
      } else if (this.resolutionScale < 1 && this.fastFrames >= 150) {
        this.resolutionScale = 1;
        this.handleResize();
      }
    }
    const elapsed = this.clock.getElapsedTime();
    const frames = Math.min(3, Math.max(.4, delta / (1000 / 60)));
    const decay = Math.pow(.93, frames);
    this.pointerCurrent.lerp(this.pointerTarget, 1 - decay);
    this.keyEnergy *= decay;

    const camTarget = this.getActiveCameraTarget();
    const targetPos = camTarget.pos;
    const targetLook = camTarget.look;

    this._desiredPos.copy(targetPos);
    const swayScaleX = camTarget.tight ? 0.55 : 1.15;
    const swayScaleY = camTarget.tight ? 0.28 : 0.52;
    this._desiredPos.x += this.pointerCurrent.x * swayScaleX;
    this._desiredPos.y += this.pointerCurrent.y * swayScaleY;

    const follow = reduced ? 1 : 1 - Math.pow(.94, frames);
    this.currentCamPos.lerp(this._desiredPos, follow);
    this.currentLookAt.lerp(targetLook, follow);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Monitor textures are much smaller than the scene. Upload their animated
    // content at 20 Hz while the camera keeps its own cadence.
    if (!this.lastScreenDraw || now - this.lastScreenDraw >= (reduced ? 120 : 49) || this.screenMode !== this.mode) {
      this.lastScreenDraw = now;
      this.screenMode = this.mode;
      this.mainMonitorCtrl?.update(elapsed, this.mode, this.keyEnergy);
      this.vertMonitorCtrl?.update(elapsed * 1.1, this.mode, this.keyEnergy);
      this.laptopMonitorCtrl?.update(elapsed * 1.15, this.mode, this.keyEnergy);
      this.arcadeScreenCtrl?.update(elapsed, this.arcadeTurboUntil);
    }

    if (this.arcadeMarqueeMat) {
      this.arcadeMarqueeMat.emissiveIntensity =
        elapsed < this.arcadeTurboUntil ? 1.65 + Math.sin(elapsed * 22) * .8 : .74;
    }

    // Ventiladores ARGB girando en la Torre PC RTX
    for (let i = 0; i < this.pcFanRotors.length; i++) {
      const fan = this.pcFanRotors[i];
      if (!fan.userData.spinX) {
        fan.rotation.z = elapsed * (8.2 + i * 0.6);
      } else {
        fan.rotation.x = elapsed * (7.5 + i * 0.8);
      }
    }

    // Animación suave de las persianas 3D: al abrir se recogen hacia arriba revelando la ciudad Cyberpunk!
    const targetWin = this.windowOpen ? 1.0 : 0.0;
    this.windowOpenProgress += (targetWin - this.windowOpenProgress) * (reduced ? 1 : 1 - Math.pow(.91, frames));
    for (const s of this.windowSlats) {
      s.mesh.rotation.x = 0.06 + this.windowOpenProgress * (Math.PI / 2 - 0.18);
      s.mesh.position.y = s.closedY + (s.openY - s.closedY) * this.windowOpenProgress;
    }

    // Animación suave de la puerta de vidrio de la Mini-Nevera RGB
    const targetFridgeAng = this.fridgeOpen ? -1.30 : 0;
    this.fridgeAngle += (targetFridgeAng - this.fridgeAngle) * (reduced ? 1 : 1 - Math.pow(.89, frames));
    if (this.fridgeDoorPivot) {
      this.fridgeDoorPivot.rotation.y = this.fridgeAngle;
    }
    this.fridgeLight.intensity = this.fridgeOpen ? 4.1 : 1.85;

    // Onda luminosa sobre los 9 paneles hexagonales Nanoleaf
    const sinceWave = elapsed - this.nanoWaveAt;
    for (const p of this.nanoleafPanels) {
      const idlePulse = Math.sin(elapsed * 2.4 + p.idx * 0.65) * 0.55;
      const waveBoost =
        sinceWave < 1.8
          ? Math.max(0, 1 - Math.abs(sinceWave * 2.4 - p.idx * 0.32)) * 2.6
          : 0;
      p.mat.emissiveIntensity = 1.05 + idlePulse * 0.35 + waveBoost * 0.65;
    }

    this.updateCamiloAnimation(elapsed);

    const typingSpeed = this.mode === "gaming" ? 18 : 14;
    // Only the local Y translation of a key changes. Leave the other 15
    // matrix entries and keys that kept the same state alone.
    let keysChanged = false;
    for (const k of this.rgbKeyMeshes) {
      const down = this.currentPoseKey !== "thinking" && Math.sin(elapsed * typingSpeed + k.idx * 1.7) > .76;
      if (down === k.down) continue;
      k.down = down;
      this.keyBoard.instanceMatrix.array[k.idx * 16 + 13] = down ? k.baseY - .024 : k.baseY;
      keysChanged = true;
    }
    if (keysChanged) this.keyBoard.instanceMatrix.needsUpdate = true;

    for (const fh of this.funkoHeads) {
      fh.mesh.rotation.z = Math.sin(elapsed * 2.2 + fh.phase) * 0.05;
    }
    for (const vine of this.floatingVines) {
      vine.mesh.rotation.z = Math.sin(elapsed * 1.6 + vine.phase) * 0.04;
    }

    this.leftNeonLight.intensity=9.4+Math.sin(elapsed*1.8)*.56;
    this.rightDeskLight.intensity=(this.onAirActive?7.45:5.9)+Math.cos(elapsed*2.4)*.65+this.keyEnergy*1.9;
    this.liveGlow.visible=this.onAirActive;
    this.renderer.render(this.scene, this.camera);
  }
}
