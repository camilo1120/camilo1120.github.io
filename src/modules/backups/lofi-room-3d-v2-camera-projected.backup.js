import * as THREE from "three";

const ASPECT_REF = 2477 / 1383; // 1.791034

/**
 * Projects UV coordinates (u, v) onto a 3D BufferGeometry from the reference perspective camera,
 * so that low-poly 3D blocks (walls, bed, desk, monitors, shelves, mini-fridge, rug, pipes)
 * wear the exact high-resolution image textures of the Fallout Shelter Lo-Fi Room!
 */
function projectGeometryUVsFromCamera(geometry, worldMatrix, refCamera) {
  const posAttr = geometry.attributes.position;
  const uvAttr = geometry.attributes.uv || new THREE.BufferAttribute(new Float32Array(posAttr.count * 2), 2);
  const v = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i);
    v.applyMatrix4(worldMatrix);
    v.project(refCamera);

    const u = THREE.MathUtils.clamp(v.x * 0.5 + 0.5, 0.001, 0.999);
    const uvY = THREE.MathUtils.clamp(v.y * 0.5 + 0.5, 0.001, 0.999);
    uvAttr.setXY(i, u, uvY);
  }

  geometry.setAttribute("uv", uvAttr);
  uvAttr.needsUpdate = true;
}

/**
 * Dynamic CanvasTexture overlay for the Main "G" Monitor & Laptop so the screens
 * actively animate with code lines, equalizer bars, and glowing "G" pulse!
 */
function createLiveScreenOverlay(isLaptop = false) {
  const canvas = document.createElement("canvas");
  canvas.width = isLaptop ? 384 : 512;
  canvas.height = isLaptop ? 256 : 340;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  function update(time, mode = "coding", keyPulse = 0) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle scanline + mode tint overlay
    ctx.fillStyle =
      mode === "gaming"
        ? "rgba(217, 70, 239, 0.16)"
        : mode === "design"
          ? "rgba(56, 189, 248, 0.14)"
          : "rgba(168, 85, 247, 0.12)";
    ctx.fillRect(0, 0, w, h);

    // Animated code / equalizer bars on the left side of the monitor
    const rows = isLaptop ? 6 : 9;
    ctx.fillStyle = mode === "gaming" ? "rgba(56, 189, 248, 0.65)" : "rgba(250, 232, 255, 0.55)";
    for (let i = 0; i < rows; i++) {
      const wave = Math.sin(time * 5.8 + i * 1.1) * 0.5 + 0.5;
      const barW = (isLaptop ? 42 : 76) * (0.25 + wave * 0.75 + keyPulse * 0.35);
      ctx.fillRect(18, 22 + i * (isLaptop ? 22 : 24), barW, 6);
    }

    // Bottom status bar pulse
    ctx.fillStyle = "rgba(232, 121, 249, 0.75)";
    const progW = ((time * 45) % (w * 0.45)) + 20;
    ctx.fillRect(18, h - 18, progW, 4);

    texture.needsUpdate = true;
  }

  update(0, "coding", 0);
  return { texture, update };
}

/**
 * Image-Textured Low-Poly 3D "Fallout Shelter" Lo-Fi Gamer Room Controller.
 * Combines camera-projected & UV-unwarped real image textures on 3D low-poly geometry
 * with the multi-frame animated Seated Camilo rig at the desk.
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
    this.nextBlinkAt = 2.2;
    this.blinkUntil = 0;

    this.pointerTarget = new THREE.Vector2(0, 0);
    this.pointerCurrent = new THREE.Vector2(0, 0);
    this.isVisible = true;

    this.clock = new THREE.Clock();
    this.rgbKeyMeshes = [];
    this.typingParticles = [];
    this.projectedMeshes = [];

    this.initScene();
    this.buildImageTexturedLowPolyRoom();
    this.buildAnimatedCamiloInChair();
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
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x06040b);

    // Reference projection camera (matches the exact perspective frustum of the 2477x1383 room artwork)
    this.refCamera = new THREE.PerspectiveCamera(38, ASPECT_REF, 0.1, 100);
    this.refCamera.position.set(0, 0, 11.0);
    this.refCamera.lookAt(0, 0, 0);
    this.refCamera.updateMatrixWorld(true);
    this.refCamera.updateProjectionMatrix();

    // Live interactive 3D camera
    this.camera = new THREE.PerspectiveCamera(38, ASPECT_REF, 0.1, 100);
    this.baseCamPos = new THREE.Vector3(0, 0, 10.85);
    this.baseLookAt = new THREE.Vector3(0, 0, 0);

    // Zoomed-in 3D camera focusing on Seated Camilo, the "G" monitors, RGB keyboard & Mini-Fridge
    this.zoomCamPos = new THREE.Vector3(1.65, -0.35, 6.45);
    this.zoomLookAt = new THREE.Vector3(2.15, -0.55, 0.35);

    this.currentCamPos = this.baseCamPos.clone();
    this.currentLookAt = this.baseLookAt.clone();
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);

    // Ambient + Dynamic 3D Point Lights so the low-poly faces react to neon & typing energy!
    const ambient = new THREE.AmbientLight(0xffffff, 1.55);
    this.scene.add(ambient);

    this.leftNeonLight = new THREE.PointLight(0xd946ef, 3.2, 9, 1.5);
    this.leftNeonLight.position.set(-4.5, 1.2, 1.2);
    this.roomGroup.add(this.leftNeonLight);

    this.rightMonitorLight = new THREE.PointLight(0xa855f7, 4.0, 8, 1.5);
    this.rightMonitorLight.position.set(3.2, -0.2, 1.4);
    this.roomGroup.add(this.rightMonitorLight);

    this.fridgeCyanLight = new THREE.PointLight(0x38bdf8, 2.8, 5, 1.6);
    this.fridgeCyanLight.position.set(4.2, -1.8, 2.6);
    this.roomGroup.add(this.fridgeCyanLight);

    this.handleResize();
  }

  /**
   * Helper: Creates a subdivided low-poly 3D box or plane, places it in 3D space,
   * projects its UVs from the reference camera onto the seamless room plate texture,
   * and adds a subtle low-poly wireframe edge highlight.
   */
  addProjectedLowPolyBox(pos, size, rot = [0, 0, 0], segs = [10, 10, 10], showEdges = true) {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2], segs[0], segs[1], segs[2]);
    const mesh = new THREE.Mesh(geo, this.roomPlateMat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.updateMatrixWorld(true);

    projectGeometryUVsFromCamera(geo, mesh.matrixWorld, this.refCamera);
    this.roomGroup.add(mesh);

    if (showEdges) {
      const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(size[0], size[1], size[2], 2, 2, 2));
      const edgeLines = new THREE.LineSegments(edgeGeo, this.lowPolyEdgeMat);
      mesh.add(edgeLines);
    }

    return mesh;
  }

  /**
   * Builds the 3D Low-Poly "Fallout Shelter" Room using Image-Textured 3D Geometry:
   * - 5 Frustum-matched 3D Room Walls/Ceiling/Floor
   * - 3D Low-Poly Extruded Blocks for the Bed, Headboard, Pillows, Window, Shelves,
   *   Desk, Monitors, Laptop, Keyboard, Mini-Fridge, Rug, Ceiling Lamp/Pipes, and Bunker Frame.
   */
  buildImageTexturedLowPolyRoom() {
    const loader = new THREE.TextureLoader();
    const loadTex = (url) => {
      const t = loader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      return t;
    };

    // Seamless 2477x1383 Empty Room Plate Texture (with Camilo & chair cleanly removed)
    this.roomPlateTex = loadTex("/assets/room-textures/room-clean-plate.jpg");
    this.vaultFrameTex = loadTex("/assets/room-textures/vault-frame-front.png");

    // Unwarped dedicated prop textures for crisp side/angled faces
    this.psPillowTex = loadTex("/assets/room-textures/prop-ps-pillow.png");
    this.gameOnTex = loadTex("/assets/room-textures/prop-game-on-poster.png");
    this.fridgeFrontTex = loadTex("/assets/room-textures/prop-fridge-front.png");
    this.monitorGTex = loadTex("/assets/room-textures/prop-monitor-g.png");
    this.laptopGTex = loadTex("/assets/room-textures/prop-laptop-g.png");
    this.keyboardRgbTex = loadTex("/assets/room-textures/prop-keyboard-rgb.png");

    this.roomPlateMat = new THREE.MeshStandardMaterial({
      map: this.roomPlateTex,
      roughness: 0.78,
      metalness: 0.08,
      flatShading: true,
    });

    // Subtle low-poly edge highlight so the 3D low-poly geometry reads clearly like the reference images!
    this.lowPolyEdgeMat = new THREE.LineBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.085,
    });

    // ========================================================================
    // 1. 3D FRUSTUM ROOM SHELL (Back Wall, Left Wall, Right Wall, Ceiling, Floor)
    // ========================================================================
    // Exact frustum planes connecting Front Opening (z = +3.6) to Back Wall (z = -3.6)
    const zFront = 3.6;
    const zBack = -3.6;

    // At zFront (d = 7.4 from refCamera at z=11):
    // Inner room opening in NDC is x: [-0.93, +0.93], y: [-0.82, +0.82]
    const xF = 4.42;
    const yF_top = 2.18;
    const yF_bot = -2.18;

    // At zBack (d = 14.6 from refCamera at z=11):
    // Back wall corners in NDC are x: [-0.538, +0.504], y: [-0.439, +0.486]
    const xB_left = -5.05;
    const xB_right = 4.75;
    const yB_top = 2.52;
    const yB_bot = -2.28;

    const buildQuadPlane = (p0, p1, p2, p3, segsX = 24, segsY = 16) => {
      const geo = new THREE.BufferGeometry();
      const vertices = [];
      const indices = [];

      for (let iy = 0; iy <= segsY; iy++) {
        const v = iy / segsY;
        for (let ix = 0; ix <= segsX; ix++) {
          const u = ix / segsX;
          // Bilinear interpolation of 3D quad corners
          const topX = p0[0] * (1 - u) + p1[0] * u;
          const topY = p0[1] * (1 - u) + p1[1] * u;
          const topZ = p0[2] * (1 - u) + p1[2] * u;

          const botX = p3[0] * (1 - u) + p2[0] * u;
          const botY = p3[1] * (1 - u) + p2[1] * u;
          const botZ = p3[2] * (1 - u) + p2[2] * u;

          vertices.push(
            topX * (1 - v) + botX * v,
            topY * (1 - v) + botY * v,
            topZ * (1 - v) + botZ * v
          );
        }
      }

      for (let iy = 0; iy < segsY; iy++) {
        for (let ix = 0; ix < segsX; ix++) {
          const a = iy * (segsX + 1) + ix;
          const b = iy * (segsX + 1) + ix + 1;
          const c = (iy + 1) * (segsX + 1) + ix + 1;
          const d = (iy + 1) * (segsX + 1) + ix;
          indices.push(a, d, b, b, d, c);
        }
      }

      geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, this.roomPlateMat);
      mesh.updateMatrixWorld(true);
      projectGeometryUVsFromCamera(geo, mesh.matrixWorld, this.refCamera);
      this.roomGroup.add(mesh);
      return mesh;
    };

    // Back Wall 3D Mesh
    buildQuadPlane(
      [xB_left, yB_top, zBack],
      [xB_right, yB_top, zBack],
      [xB_right, yB_bot, zBack],
      [xB_left, yB_bot, zBack],
      32,
      20
    );

    // Left Wall 3D Mesh
    buildQuadPlane(
      [-xF, yF_top, zFront],
      [xB_left, yB_top, zBack],
      [xB_left, yB_bot, zBack],
      [-xF, yF_bot, zFront],
      24,
      20
    );

    // Right Wall 3D Mesh
    buildQuadPlane(
      [xB_right, yB_top, zBack],
      [xF, yF_top, zFront],
      [xF, yF_bot, zFront],
      [xB_right, yB_bot, zBack],
      24,
      20
    );

    // Ceiling 3D Mesh
    buildQuadPlane(
      [-xF, yF_top, zFront],
      [xF, yF_top, zFront],
      [xB_right, yB_top, zBack],
      [xB_left, yB_top, zBack],
      28,
      20
    );

    // Vault Floor 3D Mesh
    buildQuadPlane(
      [xB_left, yB_bot, zBack],
      [xB_right, yB_bot, zBack],
      [xF, yF_bot, zFront],
      [-xF, yF_bot, zFront],
      28,
      20
    );

    // ========================================================================
    // 2. 3D LOW-POLY EXTRUDED FURNITURE & PROPS (Image-Textured 3D Models!)
    // ========================================================================

    // --- A. 3D Ceiling Bunker Light & Industrial HVAC Pipe Boxes ---
    this.addProjectedLowPolyBox([-0.08, 2.15, -0.35], [1.45, 0.24, 1.35], [0, 0, 0], [8, 4, 8]);
    this.addProjectedLowPolyBox([1.25, 2.25, -0.55], [1.1, 0.32, 1.2], [0, 0, 0], [6, 4, 6]);
    this.addProjectedLowPolyBox([-1.45, 2.25, -0.75], [1.2, 0.22, 0.9], [0, 0, 0], [6, 4, 6]);

    // --- B. Left Side: 3D Neon Gamepad Sign + 3D Tufted Bed + 3D Pillows ---
    // 3D Neon Gamepad Sign protruding from Left Wall
    this.addProjectedLowPolyBox([-3.85, 0.65, 1.15], [0.22, 1.15, 1.35], [0, 0.08, 0], [4, 8, 8]);

    // 3D Tufted Headboard Box against Left Wall
    this.addProjectedLowPolyBox([-3.75, -0.65, 0.35], [0.55, 2.25, 3.85], [0, 0, 0], [6, 12, 12]);

    // 3D Bed Mattress, Quilted Navy Duvet & Throw Blanket Volume
    this.addProjectedLowPolyBox([-2.25, -1.28, -0.15], [2.95, 0.96, 3.65], [0, 0, 0], [14, 8, 14]);
    // 3D Raised Fluffy Throw Blanket at the foot of the bed
    this.addProjectedLowPolyBox([-1.15, -1.18, -0.15], [0.95, 1.05, 3.72], [0, 0, 0], [10, 8, 12]);

    // 3D Angled Pillows & PlayStation ("PS") Pillow on the Bed
    this.addProjectedLowPolyBox([-2.95, -0.62, -0.25], [0.85, 0.58, 2.25], [0, 0.12, -0.25], [8, 6, 10]);

    // --- C. Back Wall: 3D Recessed Slatted Window + 3D Floating Funko Shelves ---
    // 3D Window Frame & Slats
    this.addProjectedLowPolyBox([-0.42, 0.52, -3.42], [3.95, 2.15, 0.28], [0, 0, 0], [14, 12, 4]);

    // 3D Back-Left Shelves & Funko Pops
    this.addProjectedLowPolyBox([-3.15, 0.95, -3.15], [1.85, 1.55, 0.55], [0, 0, 0], [10, 10, 6]);
    // 3D Back-Right Shelves & Funko Pops
    this.addProjectedLowPolyBox([2.45, 0.92, -3.15], [2.45, 1.45, 0.55], [0, 0, 0], [12, 10, 6]);

    // --- D. Center Floor: 3D Low-Poly Shag Rug Slab ---
    this.addProjectedLowPolyBox([1.15, -1.88, 0.65], [3.35, 0.12, 2.65], [0, 0, 0], [14, 2, 12]);

    // --- E. Right Side: 3D Gaming Desk, Drawer Unit, "G" Monitors, RGB Keyboard & Mini-Fridge ---
    // 3D Right-Wall Funko Shelves & Hanging Plants
    this.addProjectedLowPolyBox([3.75, 0.78, -0.45], [0.55, 1.35, 2.85], [0, 0, 0], [6, 8, 12]);

    // 3D Framed "GAME ON" Poster on Right Wall
    this.addProjectedLowPolyBox([3.95, 0.95, 1.15], [0.18, 1.35, 1.05], [0, 0, 0], [4, 8, 8]);

    // 3D Gaming Desk Tabletop + Drawer Cabinets
    this.addProjectedLowPolyBox([3.15, -1.05, -0.25], [1.45, 1.15, 3.45], [0, 0, 0], [10, 8, 14]);

    // 3D Glass-Front Mini-Fridge with Illuminated Soda Cans (Foreground Right!)
    this.addProjectedLowPolyBox([3.55, -1.12, 2.05], [1.15, 1.38, 1.25], [0, 0, 0], [10, 10, 10]);
    // 3D Potted Plant on top of Mini-Fridge
    this.addProjectedLowPolyBox([3.65, -0.25, 1.95], [0.45, 0.52, 0.45], [0, 0, 0], [6, 6, 6]);

    // 3D Main Widescreen "G" Monitor Box + Live Animated Overlay
    this.addProjectedLowPolyBox([3.35, -0.18, -0.15], [0.22, 0.88, 1.35], [0, -0.12, 0], [4, 8, 10]);
    this.mainScreenOverlay = createLiveScreenOverlay(false);
    const monOverlayGeo = new THREE.PlaneGeometry(1.12, 0.68);
    const monOverlayMat = new THREE.MeshBasicMaterial({
      map: this.mainScreenOverlay.texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
    });
    const monOverlayMesh = new THREE.Mesh(monOverlayGeo, monOverlayMat);
    monOverlayMesh.position.set(3.22, -0.18, -0.12);
    monOverlayMesh.rotation.y = -Math.PI / 2 - 0.18;
    this.roomGroup.add(monOverlayMesh);

    // 3D Laptop on Stand
    this.addProjectedLowPolyBox([2.85, -0.32, -1.45], [0.65, 0.58, 0.75], [0, -0.35, 0], [6, 6, 6]);

    // 3D Angled RGB Mechanical Keyboard Box + Live Flashing 3D Keycap Bars
    this.addProjectedLowPolyBox([2.82, -0.68, 0.15], [0.48, 0.14, 0.95], [0, -0.12, 0.15], [8, 4, 10]);

    const rgbPalette = [0x4ade80, 0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15];
    for (let k = 0; k < 14; k++) {
      const kColor = rgbPalette[k % rgbPalette.length];
      const kMat = new THREE.MeshBasicMaterial({
        color: kColor,
        transparent: true,
        opacity: 0.75,
      });
      const kMesh = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.045), kMat);
      kMesh.position.set(
        2.74 + (k % 3) * 0.055,
        -0.59,
        -0.18 + Math.floor(k / 3) * 0.12
      );
      this.roomGroup.add(kMesh);
      this.rgbKeyMeshes.push({ mesh: kMesh, mat: kMat, baseY: -0.59, idx: k });
    }

    // ========================================================================
    // 3. OUTER FALLOUT SHELTER BUNKER CUTAWAY FRAME (Front Bezel at z = +3.65)
    // ========================================================================
    const frameDist = this.refCamera.position.z - 3.65; // 7.35
    const frameH = 2 * frameDist * Math.tan(THREE.MathUtils.degToRad(this.refCamera.fov * 0.5));
    const frameW = frameH * ASPECT_REF;

    const frameGeo = new THREE.PlaneGeometry(frameW, frameH);
    const frameMat = new THREE.MeshBasicMaterial({
      map: this.vaultFrameTex,
      transparent: true,
      alphaTest: 0.02,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.set(0, 0, 3.65);
    this.roomGroup.add(frameMesh);
  }

  /**
   * Places Animated Seated Camilo in his Gaming Chair inside the 3D Low-Poly Room
   * right at the desk so his hands type on the 3D RGB keyboard!
   */
  buildAnimatedCamiloInChair() {
    const loader = new THREE.TextureLoader();
    const loadSprite = (url) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      return tex;
    };

    // Use the spotless 4+1 seated Camilo + Gaming Chair frames (399x675)
    this.camiloTextures = {
      typing1: loadSprite("/assets/lofi-camilo/camilo-chair-typing-1.png"),
      typingAlt: loadSprite("/assets/lofi-camilo/camilo-chair-typing-alt.png"),
      typingBlink: loadSprite("/assets/lofi-camilo/camilo-chair-typing-2.png"),
      gaming: loadSprite("/assets/lofi-camilo/camilo-chair-gaming.png"),
      thinking: loadSprite("/assets/lofi-camilo/camilo-chair-thinking.png"),
    };

    const charHeight = 2.82;
    const charWidth = charHeight * (399 / 675);
    const charGeo = new THREE.PlaneGeometry(charWidth, charHeight);

    this.camiloMat = new THREE.MeshStandardMaterial({
      map: this.camiloTextures.typing1,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.65,
      metalness: 0.05,
      emissive: new THREE.Color(0x581c87),
      emissiveIntensity: 0.18,
      side: THREE.DoubleSide,
    });

    this.camiloMesh = new THREE.Mesh(charGeo, this.camiloMat);
    // Exact 3D position placing his chair wheels on the 3D shag rug and his hands on the 3D RGB keyboard!
    this.camiloBasePos = new THREE.Vector3(1.62, -0.78, 1.25);
    this.camiloMesh.position.copy(this.camiloBasePos);
    this.roomGroup.add(this.camiloMesh);

    // 3D Floating Typing / Gaming Sparks rising from the RGB Keyboard
    const sparkColors = [0x38bdf8, 0xa855f7, 0xf43f5e, 0xfacc15, 0x4ade80];
    for (let i = 0; i < 10; i++) {
      const sMat = new THREE.MeshBasicMaterial({
        color: sparkColors[i % sparkColors.length],
        transparent: true,
        opacity: 0,
      });
      const sMesh = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.055), sMat);
      sMesh.position.set(2.45, -0.45, 1.15);
      this.roomGroup.add(sMesh);
      this.typingParticles.push({
        mesh: sMesh,
        mat: sMat,
        age: i * 0.22,
        speed: 0.85 + (i % 3) * 0.25,
        offsetX: ((i % 5) - 2) * 0.11,
        offsetZ: ((i % 3) - 1) * 0.12,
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

  toggleCameraZoom() {
    this.cameraZoomed = !this.cameraZoomed;
    return this.cameraZoomed;
  }

  triggerKeyActivity() {
    this.keyEnergy = Math.min(1.6, this.keyEnergy + 0.5);
  }

  updateCamiloAnimation(elapsed) {
    if (!this.camiloMesh || !this.camiloTextures) return;

    // 1. Lo-Fi Beat Head/Body Bobbing & Squash-Stretch
    const beatFreq = this.mode === "gaming" ? 5.2 : 3.6;
    const grooveWave = Math.sin(elapsed * beatFreq);
    const bounceY = Math.abs(grooveWave) * 0.026;
    const scaleY = 1 + grooveWave * 0.011;
    const scaleX = 1 - grooveWave * 0.007;
    const tiltZ = Math.sin(elapsed * (beatFreq * 0.5)) * 0.014;

    this.camiloMesh.position.y = this.camiloBasePos.y + bounceY;
    this.camiloMesh.scale.set(scaleX, scaleY, 1);
    this.camiloMesh.rotation.z = tiltZ;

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
          const cycle = Math.floor(elapsed * 3.5) % 4;
          this.currentPoseKey = cycle < 2 ? "gaming" : cycle === 2 ? "typing1" : "typingAlt";
        }
      } else if (this.mode === "design") {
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
        2.42 + p.offsetX + Math.sin(elapsed * 4 + p.age * 6) * 0.05,
        -0.48 + t * 0.72,
        1.15 + p.offsetZ
      );
      p.mesh.rotation.x += 0.06;
      p.mesh.rotation.y += 0.08;
      p.mat.opacity = this.currentPoseKey === "thinking" ? 0.12 * (1 - t) : Math.sin(t * Math.PI) * 0.85;
    }
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (!this.isVisible) return;

    const elapsed = this.clock.getElapsedTime();
    this.pointerCurrent.lerp(this.pointerTarget, 0.07);
    this.keyEnergy *= 0.93;

    // Smooth 3D Camera Orbit / Parallax + Optional Setup Zoom
    const targetPos = this.cameraZoomed ? this.zoomCamPos : this.baseCamPos;
    const targetLook = this.cameraZoomed ? this.zoomLookAt : this.baseLookAt;

    const desiredPos = targetPos.clone();
    desiredPos.x += this.pointerCurrent.x * (this.cameraZoomed ? 0.55 : 0.88);
    desiredPos.y += this.pointerCurrent.y * (this.cameraZoomed ? 0.28 : 0.44);

    this.currentCamPos.lerp(desiredPos, 0.06);
    this.currentLookAt.lerp(targetLook, 0.06);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);

    // Subtle 3D Diorama Tilt on the room group
    this.roomGroup.rotation.y = this.pointerCurrent.x * 0.045;
    this.roomGroup.rotation.x = -this.pointerCurrent.y * 0.028;

    // Update live "G" monitor overlay
    this.mainScreenOverlay?.update(elapsed, this.mode, this.keyEnergy);

    // Update Seated Camilo 2.5D Rig
    this.updateCamiloAnimation(elapsed);

    // Animate 3D RGB Keyboard keys pressing down while Camilo types!
    const typingSpeed = this.mode === "gaming" ? 18 : 14;
    for (const k of this.rgbKeyMeshes) {
      const wave = Math.sin(elapsed * typingSpeed + k.idx * 1.7);
      const isPressed = wave > 0.75 && this.currentPoseKey !== "thinking";
      k.mesh.position.y = isPressed ? k.baseY - 0.02 : k.baseY;
      k.mat.opacity = isPressed ? 0.95 : 0.35;
    }

    this.leftNeonLight.intensity = 3.0 + Math.sin(elapsed * 2.8) * 0.4;
    this.rightMonitorLight.intensity = 3.8 + Math.cos(elapsed * 3.4) * 0.5 + this.keyEnergy * 1.8;

    this.renderer.render(this.scene, this.camera);
  }
}
