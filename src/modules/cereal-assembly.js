import * as THREE from "three";

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

const dieline = {
  front: [0.119, 0.131, 0.302, 0.752],
  back: [0.528, 0.131, 0.285, 0.752],
  leftSide: [0.022, 0.131, 0.097, 0.752],
  rightSide: [0.421, 0.131, 0.107, 0.752],
  topFlap: [0.119, 0.031, 0.302, 0.1],
  backTopFlap: [0.528, 0.031, 0.285, 0.1],
  bottomFlap: [0.119, 0.884, 0.302, 0.099],
  backBottomFlap: [0.528, 0.884, 0.285, 0.099],
};

function cropTexture(image, crop, width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return null;
  const [x, y, w, h] = crop;
  context.drawImage(
    image,
    Math.round(x * image.naturalWidth),
    Math.round(y * image.naturalHeight),
    Math.round(w * image.naturalWidth),
    Math.round(h * image.naturalHeight),
    0,
    0,
    width,
    height,
  );
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Mount an interactive folding carton made from the supplied dieline atlas.
 * The host should have a defined height (roughly 420-560px works well).
 */
export function mountCerealAssembly(host, options = {}) {
  if (!host || !THREE.WebGLRenderer) return { dispose() {} };

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const width = 2.35;
  const depth = 0.94;
  const height = 3.7;
  const totalFlatWidth = width * 2 + depth * 2;
  const canvas = document.createElement("canvas");
  canvas.className = "cereal-assembly-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Caja de cereal Cereal Toon Galaxy: plantilla plana que se pliega para formar el empaque.");

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return { dispose() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 3.05, 12.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xe7dcff, 0x251725, 1.75));
  const keyLight = new THREE.DirectionalLight(0xffebc9, 2.2);
  keyLight.position.set(-4.5, 7, 6);
  scene.add(keyLight);
  const edgeLight = new THREE.DirectionalLight(0x8470ff, 1.35);
  edgeLight.position.set(5, 3, -4);
  scene.add(edgeLight);

  const model = new THREE.Group();
  scene.add(model);
  const foldRoot = new THREE.Group();
  model.add(foldRoot);

  const geometries = [];
  const materials = [];
  const textures = [];
  const surface = (color = 0x28202c, map = null) => {
    const material = new THREE.MeshStandardMaterial({
      color,
      map,
      roughness: 0.87,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    materials.push(material);
    return material;
  };
  const makePanel = (parent, panelWidth, panelHeight, map = null, color = 0x28202c) => {
    const geometry = new THREE.PlaneGeometry(panelWidth, panelHeight);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, surface(color, map));
    mesh.position.set(panelWidth / 2, 0, 0);
    parent.add(mesh);
    return mesh;
  };

  const front = new THREE.Group();
  foldRoot.add(front);
  makePanel(front, width, height, null, 0x174746);

  const rightSide = new THREE.Group();
  rightSide.position.x = width;
  front.add(rightSide);
  makePanel(rightSide, depth, height, null, 0x172916);

  const back = new THREE.Group();
  back.position.x = depth;
  rightSide.add(back);
  makePanel(back, width, height, null, 0x152b1b);

  const leftSide = new THREE.Group();
  leftSide.position.x = width;
  back.add(leftSide);
  makePanel(leftSide, depth, height, null, 0x302348);

  const halfDepth = depth / 2;
  const addFlap = (parent, isTop, color) => {
    const hinge = new THREE.Group();
    hinge.position.set(0, isTop ? height / 2 : -height / 2, 0);
    parent.add(hinge);
    const geometry = new THREE.PlaneGeometry(width, halfDepth);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, surface(color));
    mesh.position.set(width / 2, isTop ? halfDepth / 2 : -halfDepth / 2, 0);
    hinge.add(mesh);
    return hinge;
  };
  const frontTop = addFlap(front, true, 0x252026);
  const rearTop = addFlap(back, true, 0x252026);
  const frontBottom = addFlap(front, false, 0x18151d);
  const rearBottom = addFlap(back, false, 0x18151d);

  const toggle = document.createElement("button");
  toggle.className = "cereal-assembly-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-pressed", "true");
  toggle.textContent = "VER LA PLANTILLA";
  host.append(canvas, toggle);

  const reducedMotion = motionPreference.matches;
  let progress = reducedMotion ? 1 : 0;
  let targetProgress = 1;
  let animationFrom = progress;
  let animationStart = 0;
  let animationDuration = 2300;
  let hasPlayed = reducedMotion;
  let isVisible = false;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragBaseX = -0.075;
  let dragBaseY = -0.17;
  let targetRotationX = dragBaseX;
  let targetRotationY = dragBaseY;
  let frameRequest = 0;
  let resizeObserver;
  let disposed = false;
  let atlasTexture;

  const setTarget = (value) => {
    targetProgress = clamp01(value);
    animationFrom = progress;
    animationStart = performance.now();
    animationDuration = motionPreference.matches ? 0 : Math.max(700, 2300 * Math.abs(targetProgress - progress));
    toggle.textContent = targetProgress > 0.5 ? "VER LA PLANTILLA" : "ARMAR CAJA";
    toggle.setAttribute("aria-pressed", String(targetProgress > 0.5));
    wake();
  };

  const foldAmount = (p, start, end) => smooth((p - start) / (end - start));
  const applyProgress = (now) => {
    if (progress !== targetProgress) {
      const elapsed = animationStart ? (now - animationStart) / animationDuration : 1;
      const t = smooth(elapsed);
      progress = animationFrom + (targetProgress - animationFrom) * t;
      if (elapsed >= 1) progress = targetProgress;
    }

    const rightFold = foldAmount(progress, 0, 0.45);
    const backFold = foldAmount(progress, 0.12, 0.72);
    const leftFold = foldAmount(progress, 0.42, 1);
    rightSide.rotation.y = rightFold * Math.PI / 2;
    back.rotation.y = backFold * Math.PI / 2;
    leftSide.rotation.y = leftFold * Math.PI / 2;
    const closeFlaps = foldAmount(progress, 0.65, 1) * Math.PI / 2;
    frontTop.rotation.x = -closeFlaps;
    rearTop.rotation.x = -closeFlaps;
    frontBottom.rotation.x = closeFlaps;
    rearBottom.rotation.x = closeFlaps;

    const rootStart = -totalFlatWidth / 2;
    const rootEnd = -width / 2;
    foldRoot.position.x = THREE.MathUtils.lerp(rootStart, rootEnd, progress);
    foldRoot.position.z = depth / 2 * progress;
    const cameraZ = THREE.MathUtils.lerp(12.4, 6.9, progress);
    camera.position.z = cameraZ;
    camera.position.y = THREE.MathUtils.lerp(3.05, 2.55, progress);
    camera.lookAt(0, 0, 0);
  };

  const render = (now = performance.now()) => {
    if (disposed) return;
    applyProgress(now);
    model.rotation.x = THREE.MathUtils.damp(model.rotation.x, targetRotationX, 6, 1 / 60);
    model.rotation.y = THREE.MathUtils.damp(model.rotation.y, targetRotationY, 6, 1 / 60);
    renderer.render(scene, camera);

    if (isVisible && (progress !== targetProgress || Math.abs(model.rotation.x - targetRotationX) > 0.001 || Math.abs(model.rotation.y - targetRotationY) > 0.001)) {
      frameRequest = requestAnimationFrame(render);
    } else {
      frameRequest = 0;
    }
  };

  function wake() {
    if (!frameRequest && !disposed) frameRequest = requestAnimationFrame(render);
  }

  const resize = () => {
    const bounds = host.getBoundingClientRect();
    const w = Math.max(1, bounds.width);
    const h = Math.max(1, bounds.height - (toggle.offsetHeight || 0));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        if (!hasPlayed && !motionPreference.matches) {
          hasPlayed = true;
          setTarget(1);
        }
        wake();
      } else if (frameRequest && progress === targetProgress) {
        cancelAnimationFrame(frameRequest);
        frameRequest = 0;
      }
    }, { threshold: 0.12 })
    : null;
  observer?.observe(host);
  if (!observer) {
    isVisible = true;
    if (!reducedMotion) {
      hasPlayed = true;
      setTarget(1);
    }
  }

  resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(host);
  window.addEventListener("resize", resize, { passive: true });
  toggle.addEventListener("click", () => setTarget(targetProgress > 0.5 ? 0 : 1));

  const pointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = clamp01((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = clamp01((event.clientY - rect.top) / rect.height) * 2 - 1;
    if (dragging) {
      targetRotationY = dragBaseY + (event.clientX - dragStartX) * 0.009;
      targetRotationX = THREE.MathUtils.clamp(dragBaseX + (event.clientY - dragStartY) * 0.006, -0.92, 0.92);
    } else if (!motionPreference.matches) {
      targetRotationY = dragBaseY + x * 0.2;
      targetRotationX = dragBaseX + y * 0.11;
    }
    wake();
  };
  const pointerDown = (event) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    dragging = true;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragBaseX = targetRotationX;
    dragBaseY = targetRotationY;
    canvas.setPointerCapture?.(event.pointerId);
    canvas.classList.add("is-dragging");
  };
  const pointerUp = (event) => {
    if (!dragging) return;
    dragging = false;
    dragBaseX = targetRotationX;
    dragBaseY = targetRotationY;
    canvas.classList.remove("is-dragging");
    if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  };
  const pointerLeave = () => {
    if (!dragging && !motionPreference.matches) {
      targetRotationX = dragBaseX;
      targetRotationY = dragBaseY;
      wake();
    }
  };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointercancel", pointerUp);
  canvas.addEventListener("pointerleave", pointerLeave);
  const source = options.textureUrl || "/assets/cereal-toon-galaxy.png";
  atlasTexture = new THREE.TextureLoader().load(source, (atlas) => {
    if (disposed) {
      atlas.dispose();
      return;
    }
    atlas.colorSpace = THREE.SRGBColorSpace;
    const image = atlas.image;
    const mapping = [
      [front.children[0].material, dieline.front, 768, 1024],
      [rightSide.children[0].material, dieline.rightSide, 384, 1024],
      [back.children[0].material, dieline.back, 768, 1024],
      [leftSide.children[0].material, dieline.leftSide, 384, 1024],
      [frontTop.children[0].material, dieline.topFlap, 768, 192],
      [rearTop.children[0].material, dieline.backTopFlap, 768, 192],
      [frontBottom.children[0].material, dieline.bottomFlap, 768, 192],
      [rearBottom.children[0].material, dieline.backBottomFlap, 768, 192],
    ];
    for (const [material, crop, texWidth, texHeight] of mapping) {
      const map = cropTexture(image, crop, texWidth, texHeight);
      if (!map) continue;
      textures.push(map);
      material.map = map;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    }
    atlas.dispose();
    wake();
  }, undefined, () => wake());

  resize();
  if (isVisible) wake();

  return {
    assemble: () => setTarget(1),
    unfold: () => setTarget(0),
    setProgress: (value) => setTarget(value),
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frameRequest) cancelAnimationFrame(frameRequest);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", pointerUp);
      canvas.removeEventListener("pointerleave", pointerLeave);
      atlasTexture?.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      textures.forEach((texture) => texture.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      canvas.remove();
      toggle.remove();
    },
  };
}
