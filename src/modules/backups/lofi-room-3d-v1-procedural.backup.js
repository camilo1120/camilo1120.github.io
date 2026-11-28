import * as THREE from "three";

/**
 * Creates a procedural CanvasTexture for the PlayStation ("PS") pillow on the bed.
 */
function createPlayStationPillowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 320);
  grad.addColorStop(0, "#1d1836");
  grad.addColorStop(1, "#0d0a1a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(192, 132, 252, 0.05)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(256, 265);
  ctx.shadowColor = "rgba(192, 132, 252, 0.85)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#e9d5ff";

  // Vertical "P" stem
  ctx.beginPath();
  ctx.roundRect(-38, -115, 34, 185, 6);
  ctx.fill();

  // "P" upper loop
  ctx.beginPath();
  ctx.moveTo(-4, -115);
  ctx.bezierCurveTo(75, -115, 78, -22, -4, -22);
  ctx.lineTo(-4, -50);
  ctx.bezierCurveTo(36, -50, 36, -86, -4, -86);
  ctx.closePath();
  ctx.fill();

  // Perspective "S" ribbon lying across the base
  ctx.fillStyle = "#c084fc";
  ctx.beginPath();
  ctx.moveTo(-110, 42);
  ctx.lineTo(-42, 16);
  ctx.lineTo(-42, 36);
  ctx.lineTo(-76, 50);
  ctx.lineTo(78, 12);
  ctx.lineTo(112, 28);
  ctx.lineTo(36, 62);
  ctx.lineTo(36, 40);
  ctx.lineTo(68, 28);
  ctx.lineTo(-82, 64);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates the "GAME ON" framed neon poster texture on the right wall.
 */
function createGameOnPosterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0b0816";
  ctx.fillRect(0, 0, 512, 680);

  ctx.strokeStyle = "#9333ea";
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, 468, 636);

  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "900 92px 'Anton', 'Chakra Petch', sans-serif";
  ctx.fillStyle = "#f3e8ff";
  ctx.shadowColor = "#c084fc";
  ctx.shadowBlur = 24;
  ctx.fillText("GAME", 256, 195);
  ctx.fillStyle = "#d8b4fe";
  ctx.fillText("ON", 256, 295);
  ctx.restore();

  ctx.save();
  ctx.translate(256, 465);
  ctx.strokeStyle = "#c084fc";
  ctx.lineWidth = 8;
  ctx.shadowColor = "#a855f7";
  ctx.shadowBlur = 22;

  ctx.beginPath();
  ctx.moveTo(-85, -55);
  ctx.lineTo(85, -55);
  ctx.bezierCurveTo(135, -55, 155, 45, 115, 85);
  ctx.bezierCurveTo(90, 105, 65, 55, 42, 35);
  ctx.lineTo(-42, 35);
  ctx.bezierCurveTo(-65, 55, -90, 105, -115, 85);
  ctx.bezierCurveTo(-155, 45, -135, -55, -85, -55);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeRect(-92, -16, 42, 14);
  ctx.strokeRect(-78, -30, 14, 42);

  for (const [bx, by] of [
    [72, -26],
    [92, -8],
    [72, 10],
    [52, -8],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dynamic CanvasTexture for the Main Widescreen Monitor & Laptop ("G" Logo + live activity HUD)
 */
function createMonitorScreenController(isLaptop = false) {
  const canvas = document.createElement("canvas");
  canvas.width = isLaptop ? 512 : 768;
  canvas.height = isLaptop ? 340 : 460;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function update(time, mode = "coding", keyPulse = 0) {
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.65);
    if (mode === "gaming") {
      grad.addColorStop(0, "#d946ef");
      grad.addColorStop(0.5, "#6b21a8");
      grad.addColorStop(1, "#1e0936");
    } else if (mode === "design") {
      grad.addColorStop(0, "#9333ea");
      grad.addColorStop(0.5, "#4c1d95");
      grad.addColorStop(1, "#17072b");
    } else {
      grad.addColorStop(0, "#a855f7");
      grad.addColorStop(0.55, "#581c87");
      grad.addColorStop(1, "#19062e");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }

    // Animated code / equalizer bars on left side of screen
    const barCount = isLaptop ? 7 : 10;
    ctx.fillStyle = mode === "gaming" ? "rgba(56, 189, 248, 0.35)" : "rgba(243, 232, 255, 0.28)";
    for (let i = 0; i < barCount; i++) {
      const wave = Math.sin(time * 5.2 + i * 0.9) * 0.5 + 0.5;
      const bw = (isLaptop ? 48 : 92) * (0.35 + wave * 0.65 + keyPulse * 0.35);
      ctx.fillRect(24, 28 + i * 22, bw, 8);
    }

    // Iconic "G" Logo in the center of the monitor (exact match to slide-01.jpg!)
    ctx.save();
    const pulseScale = 1 + Math.sin(time * 3) * 0.025 + keyPulse * 0.06;
    ctx.translate(w * 0.54, h * 0.5);
    ctx.scale(pulseScale, pulseScale);

    const rOuter = isLaptop ? 64 : 96;
    const rInner = isLaptop ? 38 : 58;

    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = isLaptop ? 18 : 28;
    ctx.fillStyle = "#fdf4ff";

    ctx.beginPath();
    ctx.arc(0, 0, rOuter, 0.28 * Math.PI, 1.72 * Math.PI, false);
    ctx.arc(0, 0, rInner, 1.72 * Math.PI, 0.28 * Math.PI, true);
    ctx.closePath();
    ctx.fill();

    const barW = rOuter * 0.72;
    const barH = rOuter - rInner;
    ctx.fillRect(0, -barH * 0.45, barW, barH);
    ctx.fillRect(barW - barH, -barH * 0.45, barH, rOuter * 0.68);

    ctx.restore();

    ctx.fillStyle = "rgba(12, 5, 24, 0.65)";
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = "#e879f9";
    ctx.fillRect(16, h - 15, 64, 6);

    texture.needsUpdate = true;
  }

  update(0, "coding", 0);
  return { texture, update };
}

/**
 * Builds and controls the 3D Low-Poly "Fallout Shelter" Lo-Fi Gamer Room
 * with Seated Camilo animated 2.5D character rig inside the 3D scene.
 */
export class LofiRoom3DController {
  constructor({ canvas, statusLabelEl, soundEngine }) {
    this.canvas = canvas;
    this.statusLabelEl = statusLabelEl;
    this.sound = soundEngine;

    this.mode = "coding"; // "coding" | "gaming" | "design"
    this.cameraZoomed = false;
    this.keyEnergy = 0;
    this.lastFrameSwitch = 0;
    this.currentPoseKey = "typing1";
    this.nextBlinkAt = 2.4;
    this.blinkUntil = 0;

    this.pointerTarget = new THREE.Vector2(0, 0);
    this.pointerCurrent = new THREE.Vector2(0, 0);
    this.isVisible = true;

    this.clock = new THREE.Clock();
    this.rgbKeyMeshes = [];
    this.floatingVines = [];
    this.funkoHeads = [];
    this.typingParticles = [];

    this.initScene();
    this.buildVaultShell();
    this.buildNeonPerimeter();
    this.buildLeftBedAndGamepad();
    this.buildCenterWindowAndRug();
    this.buildRightDeskAndFridge();
    this.buildLowPolyGamingChairAndCamilo();
    this.bindInteractions();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07040e);
    this.scene.fog = new THREE.FogExp2(0x07040e, 0.021);

    // Camera framed like a Fallout Shelter cutaway room diorama
    this.camera = new THREE.PerspectiveCamera(39, 16 / 9, 0.1, 100);
    this.baseCamPos = new THREE.Vector3(0, 3.45, 11.35);
    this.baseLookAt = new THREE.Vector3(0, 3.15, -0.35);
    this.zoomCamPos = new THREE.Vector3(1.65, 2.85, 6.25);
    this.zoomLookAt = new THREE.Vector3(2.95, 2.35, -0.15);

    this.currentCamPos = this.baseCamPos.clone();
    this.currentLookAt = this.baseLookAt.clone();
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);

    // Shared Low-Poly Materials
    this.mats = {
      vaultConcrete: new THREE.MeshStandardMaterial({
        color: 0x16131f,
        roughness: 0.88,
        metalness: 0.18,
        flatShading: true,
      }),
      vaultSteel: new THREE.MeshStandardMaterial({
        color: 0x262134,
        roughness: 0.52,
        metalness: 0.68,
        flatShading: true,
      }),
      wallPurple: new THREE.MeshStandardMaterial({
        color: 0x3b2854,
        roughness: 0.82,
        metalness: 0.08,
        flatShading: true,
      }),
      wallDark: new THREE.MeshStandardMaterial({
        color: 0x231934,
        roughness: 0.85,
        metalness: 0.12,
        flatShading: true,
      }),
      floorTile: new THREE.MeshStandardMaterial({
        color: 0x282138,
        roughness: 0.46,
        metalness: 0.25,
      }),
      neonPurple: new THREE.MeshStandardMaterial({
        color: 0xf0abfc,
        emissive: 0xc026d3,
        emissiveIntensity: 3.4,
        roughness: 0.2,
      }),
      neonViolet: new THREE.MeshStandardMaterial({
        color: 0xe9d5ff,
        emissive: 0x9333ea,
        emissiveIntensity: 2.8,
        roughness: 0.2,
      }),
      neonCyan: new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x0284c7,
        emissiveIntensity: 2.8,
        roughness: 0.2,
      }),
      warmLamp: new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 2.2,
      }),
      bedHeadboard: new THREE.MeshStandardMaterial({
        color: 0x2c243b,
        roughness: 0.86,
        metalness: 0.05,
        flatShading: true,
      }),
      bedDuvet: new THREE.MeshStandardMaterial({
        color: 0x232d54,
        roughness: 0.82,
        metalness: 0.05,
        flatShading: true,
      }),
      bedThrow: new THREE.MeshStandardMaterial({
        color: 0x453c5c,
        roughness: 0.95,
        metalness: 0.02,
        flatShading: true,
      }),
      rugShag: new THREE.MeshStandardMaterial({
        color: 0x332b45,
        roughness: 0.96,
        metalness: 0.02,
        flatShading: true,
      }),
      deskMatte: new THREE.MeshStandardMaterial({
        color: 0x151120,
        roughness: 0.55,
        metalness: 0.35,
        flatShading: true,
      }),
      chairLeather: new THREE.MeshStandardMaterial({
        color: 0x1c1726,
        roughness: 0.62,
        metalness: 0.22,
        flatShading: true,
      }),
      chairAccent: new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        roughness: 0.55,
        metalness: 0.2,
        flatShading: true,
      }),
      plantPot: new THREE.MeshStandardMaterial({
        color: 0x241e30,
        roughness: 0.75,
        flatShading: true,
      }),
      plantLeaf: new THREE.MeshStandardMaterial({
        color: 0x2e6f40,
        roughness: 0.72,
        flatShading: true,
      }),
      plantLeafBright: new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        roughness: 0.78,
        flatShading: true,
      }),
    };

    const hemi = new THREE.HemisphereLight(0xc084fc, 0x120b1e, 0.9);
    this.scene.add(hemi);

    // Central Ceiling Panel Light
    this.ceilingLight = new THREE.PointLight(0xe9d5ff, 14, 16, 1.6);
    this.ceilingLight.position.set(-0.2, 6.3, 0.2);
    this.ceilingLight.castShadow = true;
    this.ceilingLight.shadow.mapSize.set(1024, 1024);
    this.ceilingLight.shadow.bias = -0.002;
    this.roomGroup.add(this.ceilingLight);

    // Left Neon Gamepad & Headboard Purple Fill Light
    this.leftNeonLight = new THREE.PointLight(0xd946ef, 22, 11, 1.7);
    this.leftNeonLight.position.set(-5.8, 4.4, 0.8);
    this.roomGroup.add(this.leftNeonLight);

    // Right Gaming Desk & Monitor Purple Fill Light
    this.rightDeskLight = new THREE.PointLight(0xa855f7, 25, 11, 1.7);
    this.rightDeskLight.position.set(4.2, 3.6, 0.4);
    this.roomGroup.add(this.rightDeskLight);

    // Mini-Fridge Cold Cyan Light (Bottom Right)
    this.fridgeLight = new THREE.PointLight(0x38bdf8, 14, 5.5, 1.8);
    this.fridgeLight.position.set(5.35, 1.15, 2.25);
    this.roomGroup.add(this.fridgeLight);

    this.handleResize();
  }

  addBox(mat, pos, size, parent = this.roomGroup, rot = [0, 0, 0], castShadow = true) {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  /**
   * 1. FALLOUT SHELTER CUTAWAY VAULT SHELL (Walls, Floor, Ceiling Pipes, Under-Floor Lights)
   */
  buildVaultShell() {
    const W = 14.4;
    const H = 6.9;
    const D = 7.6;

    this.addBox(this.mats.floorTile, [0, -0.15, 0], [W, 0.3, D], this.roomGroup, [0, 0, 0], false);

    for (let x = -5.5; x <= 5.5; x += 2.75) {
      this.addBox(this.mats.vaultConcrete, [x, 0.005, 0], [0.04, 0.01, D], this.roomGroup, [0, 0, 0], false);
    }
    this.addBox(this.mats.vaultConcrete, [0, 0.005, 2.6], [W, 0.01, 0.04], this.roomGroup, [0, 0, 0], false);

    this.addBox(this.mats.wallDark, [0, H + 0.15, 0], [W, 0.3, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.wallPurple, [0, H / 2, -D / 2], [W, H, 0.3], this.roomGroup, [0, 0, 0], false);

    for (let y = 0.45; y < H - 0.3; y += 0.38) {
      this.addBox(
        this.mats.wallDark,
        [0, y, -D / 2 + 0.16],
        [W - 0.4, 0.04, 0.02],
        this.roomGroup,
        [0, 0, 0],
        false
      );
    }

    this.addBox(this.mats.wallPurple, [-W / 2, H / 2, 0], [0.3, H, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.wallPurple, [W / 2, H / 2, 0], [0.3, H, D], this.roomGroup, [0, 0, 0], false);

    const frameZ = D / 2 + 0.12;
    this.addBox(this.mats.vaultSteel, [0, H + 0.42, frameZ], [W + 1.4, 0.65, 0.55]);
    this.addBox(this.mats.vaultSteel, [0, -0.45, frameZ], [W + 1.4, 0.65, 0.55]);
    this.addBox(this.mats.vaultSteel, [-W / 2 - 0.42, H / 2, frameZ], [0.65, H + 1.5, 0.55]);
    this.addBox(this.mats.vaultSteel, [W / 2 + 0.42, H / 2, frameZ], [0.65, H + 1.5, 0.55]);

    for (const bx of [-4.4, 0, 4.4]) {
      this.addBox(this.mats.vaultConcrete, [bx, -0.62, frameZ - 0.05], [2.4, 0.26, 0.45]);
      this.addBox(this.mats.warmLamp, [bx, -0.58, frameZ + 0.04], [2.05, 0.09, 0.12]);
    }

    this.addBox(this.mats.vaultSteel, [-0.2, H - 0.18, -0.2], [2.2, 0.28, 1.1]);
    this.addBox(this.mats.warmLamp, [-0.2, H - 0.33, -0.2], [1.85, 0.05, 0.78]);

    const pipeGeo = new THREE.CylinderGeometry(0.11, 0.11, 6.2, 8);
    pipeGeo.rotateZ(Math.PI / 2);
    const pipeMesh = new THREE.Mesh(pipeGeo, this.mats.vaultSteel);
    pipeMesh.position.set(-0.6, H - 0.14, -0.85);
    this.roomGroup.add(pipeMesh);

    this.addBox(this.mats.vaultSteel, [-2.4, H - 0.16, -0.85], [0.95, 0.3, 0.65]);
    this.addBox(this.mats.vaultSteel, [2.1, H - 0.2, -0.75], [1.25, 0.36, 0.85]);
  }

  /**
   * 2. GLOWING PURPLE NEON PERIMETER LED STRIPS
   */
  buildNeonPerimeter() {
    const W = 14.1;
    const H = 6.72;
    const D = 7.3;

    this.addBox(this.mats.neonPurple, [0, H, -D / 2], [W, 0.09, 0.09], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-W / 2, H, 0], [0.09, 0.09, D], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [W / 2, H, 0], [0.09, 0.09, D], this.roomGroup, [0, 0, 0], false);

    this.addBox(this.mats.neonPurple, [0.4, 0.1, -D / 2 + 0.04], [7.2, 0.07, 0.07], this.roomGroup, [0, 0, 0], false);

    this.addBox(this.mats.neonPurple, [-W / 2 + 0.04, 2.1, 3.25], [0.08, 4.1, 0.08], this.roomGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-W / 2 + 0.04, 0.08, 3.45], [0.08, 0.08, 0.55], this.roomGroup, [0, 0, 0], false);
  }

  /**
   * 3. LEFT SIDE: NEON GAMEPAD SIGN + LOW-POLY TUFTED BED + PLAYSTATION PILLOW + CORNER FUNKO SHELVES
   */
  buildLeftBedAndGamepad() {
    const padGroup = new THREE.Group();
    padGroup.position.set(-6.98, 4.95, 0.95);
    padGroup.rotation.y = Math.PI / 2;
    padGroup.rotation.z = 0.08;
    this.roomGroup.add(padGroup);

    const tubeMat = this.mats.neonPurple;
    this.addBox(tubeMat, [0, 0.52, 0], [1.25, 0.07, 0.07], padGroup, [0, 0, 0], false);
    this.addBox(tubeMat, [0, -0.22, 0], [0.58, 0.07, 0.07], padGroup, [0, 0, 0], false);
    this.addBox(tubeMat, [-0.78, 0.05, 0], [0.07, 0.95, 0.07], padGroup, [0, 0, 0.26], false);
    this.addBox(tubeMat, [-0.52, -0.38, 0], [0.07, 0.48, 0.07], padGroup, [0, 0, -0.55], false);
    this.addBox(tubeMat, [0.78, 0.05, 0], [0.07, 0.95, 0.07], padGroup, [0, 0, -0.26], false);
    this.addBox(tubeMat, [0.52, -0.38, 0], [0.07, 0.48, 0.07], padGroup, [0, 0, 0.55], false);
    this.addBox(this.mats.neonViolet, [-0.42, 0.16, 0.02], [0.28, 0.06, 0.06], padGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonViolet, [-0.42, 0.16, 0.02], [0.06, 0.28, 0.06], padGroup, [0, 0, 0], false);
    for (const [bx, by] of [
      [0.42, 0.3],
      [0.56, 0.16],
      [0.42, 0.02],
      [0.28, 0.16],
    ]) {
      this.addBox(this.mats.neonViolet, [bx, by, 0.02], [0.075, 0.075, 0.06], padGroup, [0, 0, Math.PI / 4], false);
    }
    for (const sx of [-0.18, 0.18]) {
      this.addBox(this.mats.neonViolet, [sx, -0.04, 0.02], [0.14, 0.14, 0.06], padGroup, [0, 0, 0], false);
    }

    const bedGroup = new THREE.Group();
    bedGroup.position.set(-4.35, 0, 0.45);
    this.roomGroup.add(bedGroup);

    this.addBox(this.mats.neonPurple, [-2.62, 3.85, 0], [0.09, 0.09, 4.75], bedGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-2.62, 1.95, 2.38], [0.09, 3.8, 0.09], bedGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [-2.62, 1.95, -2.38], [0.09, 3.8, 0.09], bedGroup, [0, 0, 0], false);

    this.addBox(this.mats.bedHeadboard, [-2.42, 1.95, 0], [0.36, 3.8, 4.65], bedGroup);

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 6; col++) {
        const cy = 1.65 + row * 0.68;
        const cz = -1.75 + col * 0.7;
        this.addBox(
          this.mats.bedHeadboard,
          [-2.2, cy, cz],
          [0.14, 0.6, 0.62],
          bedGroup,
          [0, 0, 0.04]
        );
        this.addBox(this.mats.vaultConcrete, [-2.12, cy + 0.3, cz + 0.3], [0.06, 0.07, 0.07], bedGroup);
      }
    }

    this.addBox(this.mats.bedHeadboard, [0.1, 0.42, 0], [4.95, 0.56, 4.55], bedGroup);
    this.addBox(this.mats.neonPurple, [0.1, 0.09, 2.28], [4.75, 0.06, 0.06], bedGroup, [0, 0, 0], false);

    this.addBox(this.mats.bedDuvet, [0.15, 0.92, 0], [4.75, 0.52, 4.38], bedGroup);
    for (let qx = 0; qx < 4; qx++) {
      for (let qz = 0; qz < 5; qz++) {
        this.addBox(
          this.mats.bedDuvet,
          [-1.1 + qx * 0.85, 1.2, -1.6 + qz * 0.8],
          [0.78, 0.12, 0.72],
          bedGroup
        );
      }
    }

    this.addBox(this.mats.bedThrow, [1.75, 1.02, 0], [1.35, 0.58, 4.52], bedGroup);
    for (let i = 0; i < 14; i++) {
      const bz = -2.05 + i * 0.31;
      this.addBox(
        this.mats.bedThrow,
        [1.75 + (i % 2) * 0.06, 1.32, bz],
        [1.28, 0.09, 0.18],
        bedGroup,
        [0.08 * ((i % 3) - 1), 0, 0]
      );
    }

    this.addBox(
      this.mats.wallPurple,
      [-1.75, 1.48, -1.1],
      [0.55, 0.58, 1.35],
      bedGroup,
      [0, 0.08, -0.32]
    );
    this.addBox(
      this.mats.wallPurple,
      [-1.75, 1.48, 0.95],
      [0.55, 0.58, 1.35],
      bedGroup,
      [0, -0.06, -0.32]
    );
    this.addBox(
      this.mats.bedDuvet,
      [-1.32, 1.44, 0.55],
      [0.48, 0.54, 1.18],
      bedGroup,
      [0, 0.12, -0.38]
    );

    const psPillowTex = createPlayStationPillowTexture();
    const psPillowMat = new THREE.MeshStandardMaterial({
      map: psPillowTex,
      roughness: 0.7,
      metalness: 0.1,
    });
    const psPillow = this.addBox(
      psPillowMat,
      [-0.92, 1.44, -0.45],
      [0.34, 0.78, 0.88],
      bedGroup,
      [0.12, 0.35, -0.36]
    );
    psPillow.castShadow = true;

    this.buildShelfWithProps({
      pos: [-6.65, 4.35, -2.55],
      size: [0.65, 0.1, 1.75],
      funkoOffsets: [
        [0.05, -0.35, Math.PI / 2],
        [0.05, 0.25, Math.PI / 2],
      ],
      vinePos: [0.1, 0.72],
    });
    this.buildShelfWithProps({
      pos: [-6.65, 5.25, -2.55],
      size: [0.65, 0.1, 1.75],
      funkoOffsets: [],
      vinePos: [0.1, 0.45],
    });

    this.buildShelfWithProps({
      pos: [-4.45, 4.35, -3.42],
      size: [2.1, 0.1, 0.55],
      funkoOffsets: [
        [-0.65, 0.05, 0],
        [-0.05, 0.05, 0],
        [0.55, 0.05, 0],
      ],
      vinePos: [0.85, 0.08],
    });
    this.buildShelfWithProps({
      pos: [-4.45, 5.3, -3.42],
      size: [2.1, 0.1, 0.55],
      funkoOffsets: [
        [-0.45, 0.05, 0],
        [0.25, 0.05, 0],
      ],
      vinePos: [-0.85, 0.08],
    });
  }

  buildShelfWithProps({ pos, size, funkoOffsets = [], vinePos = null }) {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);
    this.roomGroup.add(group);

    this.addBox(this.mats.vaultSteel, [0, 0, 0], size, group);
    this.addBox(
      this.mats.neonViolet,
      [0, -size[1] * 0.65, 0],
      [size[0] * 0.9, 0.04, size[2] * 0.9],
      group,
      [0, 0, 0],
      false
    );

    const bodyColors = [0x2563eb, 0xdc2626, 0x9333ea, 0x16a34a, 0xd97706];
    const hairColors = [0xfacc15, 0x3f2314, 0x18181b, 0x9a3412, 0xfef08a];

    funkoOffsets.forEach(([fx, fz, rotY = 0], idx) => {
      const fig = new THREE.Group();
      fig.position.set(fx, size[1] * 0.5, fz);
      fig.rotation.y = rotY;
      group.add(fig);

      const bCol = bodyColors[(idx + Math.abs(Math.round(pos[0]))) % bodyColors.length];
      const hCol = hairColors[(idx + Math.abs(Math.round(pos[1]))) % hairColors.length];

      const bodyMat = new THREE.MeshStandardMaterial({ color: bCol, roughness: 0.6, flatShading: true });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.7, flatShading: true });
      const hairMat = new THREE.MeshStandardMaterial({ color: hCol, roughness: 0.75, flatShading: true });

      this.addBox(bodyMat, [0, 0.16, 0], [0.22, 0.28, 0.16], fig);
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 0.44, 0);
      fig.add(headGroup);
      this.addBox(skinMat, [0, 0, 0], [0.34, 0.28, 0.26], headGroup);
      this.addBox(hairMat, [0, 0.15, -0.01], [0.36, 0.1, 0.28], headGroup);
      this.addBox(this.mats.deskMatte, [-0.08, -0.02, 0.135], [0.05, 0.05, 0.02], headGroup);
      this.addBox(this.mats.deskMatte, [0.08, -0.02, 0.135], [0.05, 0.05, 0.02], headGroup);

      this.funkoHeads.push({ mesh: headGroup, phase: idx * 1.4 + pos[0] });
    });

    if (vinePos) {
      const [vx, vz] = vinePos;
      const plantGroup = new THREE.Group();
      plantGroup.position.set(vx, size[1] * 0.5, vz);
      group.add(plantGroup);

      const potGeo = new THREE.CylinderGeometry(0.16, 0.12, 0.28, 7);
      const potMesh = new THREE.Mesh(potGeo, this.mats.plantPot);
      potMesh.position.y = 0.14;
      plantGroup.add(potMesh);

      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        this.addBox(
          i % 2 === 0 ? this.mats.plantLeaf : this.mats.plantLeafBright,
          [Math.cos(angle) * 0.1, 0.34 + (i % 2) * 0.06, Math.sin(angle) * 0.1],
          [0.16, 0.14, 0.16],
          plantGroup,
          [0.3, angle, 0.2]
        );
      }

      const vineStrand = new THREE.Group();
      vineStrand.position.set(0, 0.18, 0.14);
      plantGroup.add(vineStrand);
      for (let v = 0; v < 7; v++) {
        this.addBox(
          v % 2 === 0 ? this.mats.plantLeaf : this.mats.plantLeafBright,
          [(v % 2 === 0 ? 1 : -1) * 0.04, -v * 0.16, (v % 3) * 0.02],
          [0.12, 0.14, 0.06],
          vineStrand,
          [0.2, v * 0.4, (v % 2 === 0 ? 1 : -1) * 0.25]
        );
      }
      this.floatingVines.push({ mesh: vineStrand, phase: pos[0] + pos[1] });
    }
  }

  /**
   * 4. CENTER: RECESSED SLATTED WINDOW BLINDS + LOW-POLY SHAG RUG
   */
  buildCenterWindowAndRug() {
    const winGroup = new THREE.Group();
    winGroup.position.set(-0.55, 4.15, -3.62);
    this.roomGroup.add(winGroup);

    const winW = 4.25;
    const winH = 3.05;

    this.addBox(this.mats.vaultSteel, [0, 0, 0], [winW + 0.25, winH + 0.25, 0.18], winGroup);

    const skyMat = new THREE.MeshStandardMaterial({
      color: 0x162044,
      emissive: 0x0f172a,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    this.addBox(skyMat, [0, 0, 0.04], [winW - 0.1, winH - 0.1, 0.04], winGroup, [0, 0, 0], false);

    this.addBox(this.mats.neonViolet, [0, -1.02, 0.08], [winW - 0.08, 0.06, 0.06], winGroup);
    this.addBox(this.mats.neonViolet, [0, -1.24, 0.08], [0.06, 0.48, 0.06], winGroup);

    for (let c = 0; c < 4; c++) {
      this.addBox(
        this.mats.bedThrow,
        [1.52 + c * 0.13, -1.05, 0.11],
        [0.11, 0.82, 0.08],
        winGroup,
        [0, 0, (c - 1.5) * 0.04]
      );
    }

    for (let s = 0; s < 7; s++) {
      const sy = -0.58 + s * 0.33;
      this.addBox(
        this.mats.vaultConcrete,
        [0, sy, 0.13],
        [winW + 0.06, 0.19, 0.08],
        winGroup,
        [0.08, 0, 0]
      );
    }
    this.addBox(this.mats.vaultSteel, [0, winH / 2 + 0.06, 0.16], [winW + 0.32, 0.22, 0.22], winGroup);

    const rugGroup = new THREE.Group();
    rugGroup.position.set(1.05, 0.02, 0.95);
    this.roomGroup.add(rugGroup);

    const rugW = 4.35;
    const rugD = 3.45;
    this.addBox(this.mats.rugShag, [0, 0.02, 0], [rugW, 0.06, rugD], rugGroup);

    for (let rx = -1.95; rx <= 1.95; rx += 0.36) {
      for (let rz = -1.5; rz <= 1.5; rz += 0.36) {
        const jitterX = Math.sin(rx * 12.3 + rz * 7.1) * 0.09;
        const jitterZ = Math.cos(rx * 8.7 - rz * 11.4) * 0.09;
        this.addBox(
          this.mats.bedThrow,
          [rx + jitterX, 0.065, rz + jitterZ],
          [0.28, 0.055, 0.26],
          rugGroup,
          [jitterZ * 0.8, (rx + rz) * 0.5, jitterX * 0.8],
          false
        );
      }
    }
  }

  /**
   * 5. RIGHT SIDE: GAMING DESK, "G" MONITORS, RGB KEYBOARD/MOUSE, SHELVES, "GAME ON" POSTER & MINI-FRIDGE
   */
  buildRightDeskAndFridge() {
    this.buildShelfWithProps({
      pos: [3.45, 4.35, -3.42],
      size: [2.5, 0.1, 0.55],
      funkoOffsets: [
        [-0.85, 0.05, 0],
        [-0.3, 0.05, 0],
        [0.25, 0.05, 0],
      ],
      vinePos: [-1.05, 0.08],
    });
    this.buildShelfWithProps({
      pos: [3.45, 5.25, -3.42],
      size: [2.5, 0.1, 0.55],
      funkoOffsets: [
        [-0.55, 0.05, 0],
        [0.05, 0.05, 0],
        [0.65, 0.05, 0],
      ],
      vinePos: [1.05, 0.08],
    });

    this.buildShelfWithProps({
      pos: [6.72, 4.35, -0.55],
      size: [0.58, 0.1, 3.2],
      funkoOffsets: [
        [-0.05, -1.1, -Math.PI / 2],
        [-0.05, -0.55, -Math.PI / 2],
        [-0.05, 0.0, -Math.PI / 2],
        [-0.05, 0.55, -Math.PI / 2],
      ],
      vinePos: [-0.08, 1.25],
    });
    this.buildShelfWithProps({
      pos: [6.72, 5.25, -1.45],
      size: [0.58, 0.1, 1.6],
      funkoOffsets: [[-0.05, 0.35, -Math.PI / 2]],
      vinePos: [-0.08, -0.35],
    });

    const posterTex = createGameOnPosterTexture();
    const posterMat = new THREE.MeshStandardMaterial({
      map: posterTex,
      emissive: 0x581c87,
      emissiveMap: posterTex,
      emissiveIntensity: 0.95,
      roughness: 0.4,
    });
    const posterGroup = new THREE.Group();
    posterGroup.position.set(6.96, 5.35, 0.45);
    posterGroup.rotation.y = -Math.PI / 2;
    this.roomGroup.add(posterGroup);

    this.addBox(this.mats.deskMatte, [0, 0, 0], [1.45, 1.92, 0.1], posterGroup);
    this.addBox(posterMat, [0, 0, 0.06], [1.28, 1.74, 0.02], posterGroup, [0, 0, 0], false);
    this.addBox(this.mats.vaultSteel, [1.15, -0.25, 0.02], [0.48, 0.68, 0.06], posterGroup);

    const deskGroup = new THREE.Group();
    deskGroup.position.set(4.55, 0, -0.15);
    this.roomGroup.add(deskGroup);

    this.addBox(this.mats.deskMatte, [0, 2.04, -0.35], [2.45, 0.12, 4.45], deskGroup);
    this.addBox(this.mats.neonViolet, [-1.23, 2.04, -0.35], [0.04, 0.05, 4.45], deskGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [1.18, 2.1, -0.35], [0.06, 0.06, 4.45], deskGroup, [0, 0, 0], false);

    this.addBox(this.mats.deskMatte, [0.48, 2.22, -0.15], [0.95, 0.08, 3.1], deskGroup);

    this.addBox(this.mats.deskMatte, [-0.95, 1.0, -2.35], [0.16, 2.0, 0.16], deskGroup);
    this.addBox(this.mats.deskMatte, [0.25, 0.9, -1.95], [0.85, 1.8, 1.25], deskGroup);

    this.addBox(this.mats.deskMatte, [0.1, 1.0, 1.15], [2.15, 2.0, 1.35], deskGroup);
    for (let d = 0; d < 3; d++) {
      const dy = 0.42 + d * 0.55;
      this.addBox(this.mats.vaultSteel, [-0.52, dy, 1.84], [0.78, 0.48, 0.04], deskGroup);
      this.addBox(this.mats.deskMatte, [-0.52, dy + 0.1, 1.87], [0.32, 0.06, 0.03], deskGroup);
    }
    this.addBox(this.mats.neonCyan, [0.35, 1.0, 1.83], [0.68, 1.62, 0.03], deskGroup, [0, 0, 0], false);
    this.addBox(this.mats.vaultSteel, [0.35, 1.0, 1.85], [0.58, 1.5, 0.02], deskGroup);

    this.mainMonitorCtrl = createMonitorScreenController(false);
    this.laptopMonitorCtrl = createMonitorScreenController(true);

    const monGroup = new THREE.Group();
    monGroup.position.set(0.45, 3.14, -0.35);
    monGroup.rotation.y = -Math.PI / 2 - 0.12;
    deskGroup.add(monGroup);

    this.addBox(this.mats.deskMatte, [0, 0, 0], [2.15, 1.32, 0.09], monGroup);
    const monScreenMat = new THREE.MeshBasicMaterial({ map: this.mainMonitorCtrl.texture });
    this.addBox(monScreenMat, [0, 0, 0.052], [2.02, 1.18, 0.01], monGroup, [0, 0, 0], false);
    this.addBox(this.mats.vaultSteel, [0, -0.75, -0.06], [0.18, 0.45, 0.12], monGroup);
    this.addBox(this.mats.vaultSteel, [0, -0.92, 0.05], [0.75, 0.05, 0.45], monGroup);

    const lapGroup = new THREE.Group();
    lapGroup.position.set(-0.25, 2.48, -1.85);
    lapGroup.rotation.y = -0.52;
    deskGroup.add(lapGroup);

    this.addBox(this.mats.vaultSteel, [0, 0, 0.12], [1.05, 0.05, 0.72], lapGroup, [0.22, 0, 0]);
    const lapScreenMat = new THREE.MeshBasicMaterial({ map: this.laptopMonitorCtrl.texture });
    this.addBox(this.mats.deskMatte, [0, 0.46, -0.22], [1.05, 0.72, 0.05], lapGroup, [-0.15, 0, 0]);
    this.addBox(lapScreenMat, [0, 0.46, -0.19], [0.96, 0.62, 0.01], lapGroup, [-0.15, 0, 0], false);

    // 3D RGB Mechanical Keyboard positioned right under Camilo's animated hands!
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.78, 2.14, -0.15);
    kbGroup.rotation.y = -Math.PI / 2 - 0.06;
    kbGroup.rotation.x = 0.12;
    deskGroup.add(kbGroup);

    this.addBox(this.mats.deskMatte, [0, 0, 0], [1.18, 0.08, 0.46], kbGroup);
    this.addBox(this.mats.neonPurple, [0, -0.02, 0], [1.22, 0.03, 0.5], kbGroup, [0, 0, 0], false);

    const rgbPalette = [0x4ade80, 0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 10; c++) {
        const keyColor = rgbPalette[(r + c) % rgbPalette.length];
        const keyMat = new THREE.MeshStandardMaterial({
          color: keyColor,
          emissive: keyColor,
          emissiveIntensity: 1.8,
          roughness: 0.3,
        });
        const keyMesh = this.addBox(
          keyMat,
          [-0.48 + c * 0.106, 0.055, -0.14 + r * 0.09],
          [0.082, 0.04, 0.072],
          kbGroup,
          [0, 0, 0],
          false
        );
        this.rgbKeyMeshes.push({ mesh: keyMesh, mat: keyMat, baseY: 0.055, idx: r * 10 + c });
      }
    }

    // Gaming Mouse on Mousepad
    this.addBox(this.mats.deskMatte, [-0.62, 2.11, 0.72], [0.68, 0.02, 0.75], deskGroup);
    this.mouseMesh = this.addBox(this.mats.vaultSteel, [-0.62, 2.15, 0.72], [0.28, 0.09, 0.18], deskGroup);
    this.addBox(this.mats.neonViolet, [-0.62, 2.16, 0.72], [0.3, 0.03, 0.19], deskGroup, [0, 0, 0], false);

    // Gaming Headphones on Stand
    const hpGroup = new THREE.Group();
    hpGroup.position.set(0.55, 2.28, 0.85);
    deskGroup.add(hpGroup);
    this.addBox(this.mats.deskMatte, [0, 0, 0], [0.28, 0.05, 0.28], hpGroup);
    this.addBox(this.mats.vaultSteel, [0, 0.32, 0], [0.05, 0.62, 0.05], hpGroup);
    this.addBox(this.mats.deskMatte, [0, 0.6, 0], [0.14, 0.08, 0.38], hpGroup);
    this.addBox(this.mats.deskMatte, [0, 0.38, -0.18], [0.16, 0.24, 0.1], hpGroup);
    this.addBox(this.mats.deskMatte, [0, 0.38, 0.18], [0.16, 0.24, 0.1], hpGroup);
    this.addBox(this.mats.neonPurple, [0, 0.38, -0.23], [0.12, 0.18, 0.02], hpGroup, [0, 0, 0], false);
    this.addBox(this.mats.neonPurple, [0, 0.38, 0.23], [0.12, 0.18, 0.02], hpGroup, [0, 0, 0], false);

    // Glass-Front Mini-Fridge with Illuminated Soda Cans
    const fridgeGroup = new THREE.Group();
    fridgeGroup.position.set(5.55, 0, 2.25);
    fridgeGroup.rotation.y = -0.32;
    this.roomGroup.add(fridgeGroup);

    this.addBox(this.mats.deskMatte, [0, 1.05, 0], [1.45, 2.08, 1.38], fridgeGroup);
    const fridgeInsideMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.9,
      roughness: 0.25,
    });
    this.addBox(fridgeInsideMat, [-0.66, 1.05, 0], [0.18, 1.78, 1.12], fridgeGroup, [0, 0, 0], false);

    const canColors = [0xef4444, 0xef4444, 0x22c55e, 0x3b82f6, 0xf97316, 0xef4444];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 0.32 + shelf * 0.56;
      this.addBox(this.mats.vaultSteel, [-0.68, sy, 0], [0.22, 0.03, 1.08], fridgeGroup);
      for (let c = 0; c < 4; c++) {
        const canCol = canColors[(shelf * 2 + c) % canColors.length];
        const canMat = new THREE.MeshStandardMaterial({
          color: canCol,
          roughness: 0.32,
          metalness: 0.55,
        });
        const canGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.34, 8);
        const canMesh = new THREE.Mesh(canGeo, canMat);
        canMesh.position.set(-0.68, sy + 0.19, -0.38 + c * 0.25);
        fridgeGroup.add(canMesh);
      }
    }

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.24,
      roughness: 0.1,
      metalness: 0.1,
    });
    this.addBox(glassMat, [-0.74, 1.05, 0], [0.03, 1.82, 1.16], fridgeGroup, [0, 0, 0], false);

    const topPot = new THREE.CylinderGeometry(0.18, 0.14, 0.32, 8);
    const topPotMesh = new THREE.Mesh(topPot, this.mats.plantPot);
    topPotMesh.position.set(-0.15, 2.25, -0.15);
    fridgeGroup.add(topPotMesh);
    for (let s = 0; s < 7; s++) {
      const a = (s / 7) * Math.PI * 2;
      this.addBox(
        s % 2 === 0 ? this.mats.plantLeaf : this.mats.plantLeafBright,
        [-0.15 + Math.cos(a) * 0.08, 2.52, -0.15 + Math.sin(a) * 0.08],
        [0.07, 0.36, 0.07],
        fridgeGroup,
        [Math.sin(a) * 0.3, a, Math.cos(a) * 0.3]
      );
    }
  }

  /**
   * 6. 3D LOW-POLY GAMING CHAIR + ANIMATED 2.5D SEATED CAMILO CHARACTER RIG INSIDE 3D SPACE
   */
  buildLowPolyGamingChairAndCamilo() {
    // --- A. 3D Low-Poly Gaming Chair (Base, Cylinder, Seat, Backrest, Armrests) ---
    this.chairGroup = new THREE.Group();
    this.chairGroup.position.set(2.08, 0.06, 0.02);
    this.roomGroup.add(this.chairGroup);

    // 5-Star Caster Base + Wheels
    const stemGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.78, 8);
    const stemMesh = new THREE.Mesh(stemGeo, this.mats.vaultSteel);
    stemMesh.position.set(0, 0.52, 0);
    this.chairGroup.add(stemMesh);

    for (let w = 0; w < 5; w++) {
      const ang = (w / 5) * Math.PI * 2 + 0.3;
      const legGroup = new THREE.Group();
      legGroup.rotation.y = ang;
      this.chairGroup.add(legGroup);

      this.addBox(this.mats.vaultSteel, [0.36, 0.18, 0], [0.72, 0.08, 0.1], legGroup, [0, 0, -0.12]);
      const wheelGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 8);
      wheelGeo.rotateX(Math.PI / 2);
      const wheel = new THREE.Mesh(wheelGeo, this.mats.deskMatte);
      wheel.position.set(0.68, 0.09, 0);
      legGroup.add(wheel);
    }

    // Chair Bucket Seat Cushion
    this.addBox(this.mats.chairLeather, [0.12, 0.96, 0], [1.08, 0.18, 1.05], this.chairGroup);
    this.addBox(this.mats.chairAccent, [0.12, 1.02, 0.48], [1.02, 0.12, 0.12], this.chairGroup);

    // Tall Racing Backrest with Purple Side Bolsters
    const backGroup = new THREE.Group();
    backGroup.position.set(-0.36, 2.08, 0);
    backGroup.rotation.z = 0.14;
    this.chairGroup.add(backGroup);

    this.addBox(this.mats.chairLeather, [0, 0, 0], [0.22, 2.18, 0.98], backGroup);
    this.addBox(this.mats.chairAccent, [0.04, 0, 0.46], [0.24, 2.05, 0.12], backGroup);
    this.addBox(this.mats.chairAccent, [0.04, 0, -0.46], [0.24, 2.05, 0.12], backGroup);
    // Headrest cushion & harness holes
    this.addBox(this.mats.chairLeather, [0.02, 1.18, 0], [0.2, 0.42, 0.68], backGroup);
    this.addBox(this.mats.vaultSteel, [0.05, 0.68, -0.18], [0.22, 0.24, 0.12], backGroup);
    this.addBox(this.mats.vaultSteel, [0.05, 0.68, 0.18], [0.22, 0.24, 0.12], backGroup);

    // Left (Back) Armrest & Foreground Right Armrest
    this.addBox(this.mats.vaultSteel, [0.14, 1.32, -0.54], [0.1, 0.62, 0.09], this.chairGroup);
    this.addBox(this.mats.chairLeather, [0.18, 1.64, -0.54], [0.58, 0.09, 0.18], this.chairGroup);

    // Foreground Right Armrest placed at z = +0.54 so it wraps around Seated Camilo in 3D!
    this.addBox(this.mats.vaultSteel, [0.14, 1.32, 0.54], [0.1, 0.62, 0.09], this.chairGroup);
    this.addBox(this.mats.chairLeather, [0.18, 1.64, 0.54], [0.58, 0.09, 0.18], this.chairGroup);

    // --- B. Seated Camilo 2.5D Multi-Frame Animated Plane inside 3D Space ---
    const loader = new THREE.TextureLoader();
    const loadSprite = (url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    };

    this.camiloTextures = {
      typing1: loadSprite("/assets/lofi-camilo/camilo-seated-typing-1.png"),
      typingAlt: loadSprite("/assets/lofi-camilo/camilo-seated-typing-alt.png"),
      typingBlink: loadSprite("/assets/lofi-camilo/camilo-seated-typing-2.png"),
      gaming: loadSprite("/assets/lofi-camilo/camilo-seated-gaming.png"),
      thinking: loadSprite("/assets/lofi-camilo/camilo-seated-thinking.png"),
    };

    // Aspect ratio of 365x680 is 0.5368
    const charHeight = 3.55;
    const charWidth = charHeight * (365 / 680);
    const charGeo = new THREE.PlaneGeometry(charWidth, charHeight);

    this.camiloMat = new THREE.MeshStandardMaterial({
      map: this.camiloTextures.typing1,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.65,
      metalness: 0.05,
      emissive: new THREE.Color(0x581c87),
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    });

    this.camiloMesh = new THREE.Mesh(charGeo, this.camiloMat);
    // Positioned so Camilo sits right in the 3D chair with his hands over the 3D RGB keyboard
    this.camiloBasePos = new THREE.Vector3(2.68, 1.88, 0.08);
    this.camiloMesh.position.copy(this.camiloBasePos);
    this.camiloMesh.castShadow = true;
    this.roomGroup.add(this.camiloMesh);

    // --- C. 3D Floating Typing / Gaming Sparks above the RGB Keyboard ---
    const sparkColors = [0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15, 0x4ade80];
    for (let i = 0; i < 10; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: sparkColors[i % sparkColors.length],
        transparent: true,
        opacity: 0,
      });
      const sMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), sMat);
      sMesh.position.set(3.55, 2.35, -0.15);
      this.roomGroup.add(sMesh);
      this.typingParticles.push({
        mesh: sMesh,
        mat: sMat,
        age: i * 0.25,
        speed: 0.8 + (i % 3) * 0.25,
        offsetX: ((i % 5) - 2) * 0.14,
        offsetZ: ((i % 3) - 1) * 0.16,
      });
    }
  }

  bindInteractions() {
    window.addEventListener("pointermove", (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      this.pointerTarget.set(nx, ny);
    });

    window.addEventListener("resize", () => this.handleResize());
  }

  handleResize() {
    if (!this.canvas) return;
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  setMode(mode) {
    this.mode = mode;
    this.triggerKeyActivity();
    if (this.statusLabelEl) {
      const labels = {
        coding: "MODO: PROGRAMANDO & ESCRIBIENDO",
        gaming: "MODO: GAMING & MOUSE RGB",
        design: "MODO: DISEÑO CREATIVO & UI",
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
    this.cameraZoomed = !this.cameraZoomed;
    return this.cameraZoomed;
  }

  triggerKeyActivity() {
    this.keyEnergy = Math.min(1.6, this.keyEnergy + 0.5);
  }

  /**
   * Updates Seated Camilo's 2.5D sprite frame + rhythmic Lo-Fi bounce
   */
  updateCamiloAnimation(elapsed) {
    if (!this.camiloMesh || !this.camiloTextures) return;

    // 1. Lo-Fi Beat Head/Body Bobbing & Squash-Stretch
    const beatFreq = this.mode === "gaming" ? 5.2 : 3.6;
    const grooveWave = Math.sin(elapsed * beatFreq);
    const bounceY = Math.abs(grooveWave) * 0.032;
    const scaleY = 1 + grooveWave * 0.012;
    const scaleX = 1 - grooveWave * 0.008;
    const tiltZ = Math.sin(elapsed * (beatFreq * 0.5)) * 0.018;

    this.camiloMesh.position.y = this.camiloBasePos.y + bounceY;
    this.camiloMesh.scale.set(scaleX, scaleY, 1);
    this.camiloMesh.rotation.z = tiltZ;

    // Subtle chair swivel with the music
    if (this.chairGroup) {
      this.chairGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.035;
    }

    // 2. Natural Blinking Schedule
    if (elapsed > this.nextBlinkAt) {
      this.blinkUntil = elapsed + 0.22;
      this.nextBlinkAt = elapsed + 2.4 + Math.random() * 2.2;
    }
    const isBlinking = elapsed < this.blinkUntil;

    // 3. Frame Switching based on Activity Mode (Coding / Gaming / Design)
    const switchInterval = this.mode === "gaming" ? 0.14 : 0.17 - Math.min(0.07, this.keyEnergy * 0.04);

    if (elapsed - this.lastFrameSwitch > switchInterval) {
      this.lastFrameSwitch = elapsed;

      if (this.mode === "coding") {
        if (isBlinking) {
          this.currentPoseKey = "typingBlink";
        } else {
          this.currentPoseKey = this.currentPoseKey === "typing1" ? "typingAlt" : "typing1";
        }
      } else if (this.mode === "gaming") {
        if (isBlinking) {
          this.currentPoseKey = "typingBlink";
        } else {
          // Alternate between excited gaming mouse frame and fast WASD typing frames
          const cycle = Math.floor(elapsed * 3.5) % 4;
          this.currentPoseKey = cycle < 2 ? "gaming" : cycle === 2 ? "typing1" : "typingAlt";
        }
      } else if (this.mode === "design") {
        // Alternate between creative thinking pose and typing/designing on keyboard
        const cycle = Math.floor(elapsed * 0.8) % 3;
        if (cycle === 0) {
          this.currentPoseKey = "thinking";
        } else if (isBlinking) {
          this.currentPoseKey = "typingBlink";
        } else {
          this.currentPoseKey = this.currentPoseKey === "typing1" ? "typingAlt" : "typing1";
        }
      }

      const nextTex = this.camiloTextures[this.currentPoseKey] || this.camiloTextures.typing1;
      if (this.camiloMat.map !== nextTex) {
        this.camiloMat.map = nextTex;
        this.camiloMat.needsUpdate = true;
      }
    }

    // 4. Animate 3D typing sparks rising above the RGB keyboard
    for (const p of this.typingParticles) {
      p.age += 0.016 * p.speed * (1 + this.keyEnergy * 0.8);
      const t = p.age % 1;
      p.mesh.position.set(
        3.55 + p.offsetX + Math.sin(elapsed * 4 + p.age * 6) * 0.06,
        2.28 + t * 0.85,
        -0.15 + p.offsetZ
      );
      p.mesh.rotation.x += 0.06;
      p.mesh.rotation.y += 0.08;
      p.mat.opacity = this.currentPoseKey === "thinking" ? 0.15 * (1 - t) : Math.sin(t * Math.PI) * 0.85;
    }
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (!this.isVisible) return;

    const elapsed = this.clock.getElapsedTime();
    this.pointerCurrent.lerp(this.pointerTarget, 0.07);
    this.keyEnergy *= 0.93;

    // Smooth camera orbit / parallax + optional setup zoom
    const targetPos = this.cameraZoomed ? this.zoomCamPos : this.baseCamPos;
    const targetLook = this.cameraZoomed ? this.zoomLookAt : this.baseLookAt;

    const desiredPos = targetPos.clone();
    desiredPos.x += this.pointerCurrent.x * (this.cameraZoomed ? 0.65 : 1.15);
    desiredPos.y += this.pointerCurrent.y * (this.cameraZoomed ? 0.32 : 0.52);

    this.currentCamPos.lerp(desiredPos, 0.06);
    this.currentLookAt.lerp(targetLook, 0.06);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Update "G" monitor & laptop screens
    this.mainMonitorCtrl?.update(elapsed, this.mode, this.keyEnergy);
    this.laptopMonitorCtrl?.update(elapsed * 1.15, this.mode, this.keyEnergy);

    // Update Seated Camilo 2.5D Rig
    this.updateCamiloAnimation(elapsed);

    // Animate 3D RGB Keyboard keys pressing down while Camilo types!
    const typingSpeed = this.mode === "gaming" ? 18 : 14;
    for (const k of this.rgbKeyMeshes) {
      const wave = Math.sin(elapsed * typingSpeed + k.idx * 1.7);
      const isPressed = wave > 0.76 && this.currentPoseKey !== "thinking";
      k.mesh.position.y = isPressed ? k.baseY - 0.024 : k.baseY;
      k.mat.emissiveIntensity = isPressed ? 3.6 + this.keyEnergy : 1.4;
    }

    // Subtle mouse movement when gaming/designing
    if (this.mouseMesh) {
      const mRange = this.mode === "gaming" ? 0.12 : 0.04;
      this.mouseMesh.position.z = 0.72 + Math.sin(elapsed * 5.2) * mRange;
      this.mouseMesh.position.x = -0.62 + Math.cos(elapsed * 3.8) * (mRange * 0.6);
    }

    // Subtle Funko head bob & hanging vine sway
    for (const fh of this.funkoHeads) {
      fh.mesh.rotation.z = Math.sin(elapsed * 2.2 + fh.phase) * 0.05;
    }
    for (const vine of this.floatingVines) {
      vine.mesh.rotation.z = Math.sin(elapsed * 1.6 + vine.phase) * 0.04;
    }

    this.leftNeonLight.intensity = 21 + Math.sin(elapsed * 2.8) * 2.2;
    this.rightDeskLight.intensity = 24 + Math.cos(elapsed * 3.4) * 2.5 + this.keyEnergy * 6;

    this.renderer.render(this.scene, this.camera);
  }
}
