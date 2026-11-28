const SPRITE_URL = "/assets/petdex/noir-webling/spritesheet.webp";
const CELL = { width: 192, height: 208 };
const ROWS = {
  idle: { index: 0, frames: 6, fps: 7 },
  wave: { index: 3, frames: 4, fps: 10 },
  jump: { index: 4, frames: 5, fps: 8 },
};
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function mountRoamingPet(image, root, buttons, status) {
  const canvas = document.createElement("canvas");
  canvas.className = "petdex-roamer";
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.petdexRoamer = "";
  document.body.append(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) { canvas.remove(); return () => {}; }
  let width = 0;
  let height = 0;
  let frameId = 0;
  let time = 0;
  let mode = "idle";
  let shot = null;
  let pointer = { x: 0, y: 0 };
  let current = { x: 64, y: 160 };
  let target = { ...current };
  let activeRoom = 0;
  const buttonHandlers = new Map();

  const sectionAtViewport = () => {
    const sections = [...document.querySelectorAll("main .world-section")];
    const line = window.innerHeight * 0.54;
    let winner = 0;
    let closest = Infinity;
    sections.forEach((section, index) => {
      const rect = section.getBoundingClientRect();
      const distance = rect.top <= line && rect.bottom >= line ? 0 : Math.min(Math.abs(rect.top - line), Math.abs(rect.bottom - line));
      if (distance < closest) { closest = distance; winner = index; }
    });
    return { index: winner, count: sections.length };
  };

  const chooseWall = () => {
    const { index, count } = sectionAtViewport();
    activeRoom = index;
    const margin = Math.min(58, Math.max(34, width * 0.055));
    const leftSide = index % 2 === 0;
    const x = leftSide ? margin : width - margin;
    const yRatio = index === count - 1 ? 0.86 : [0.25, 0.7, 0.42][index % 3];
    target = { x, y: Math.max(104, Math.min(height - 92, height * yRatio)) };
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    chooseWall();
    draw(performance.now());
  };

  const web = (x1, y1, x2, y2, progress) => {
    const endX = x1 + (x2 - x1) * progress;
    const endY = y1 + (y2 - y1) * progress;
    ctx.save();
    ctx.strokeStyle = "rgba(238,247,255,.93)";
    ctx.lineWidth = 1.7;
    ctx.shadowColor = "rgba(207,235,255,.85)";
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + endX) / 2 - 9, (y1 + endY) / 2, endX, endY);
    ctx.stroke();
    ctx.restore();
  };

  function draw(now) {
    if (!width || !height || !canvas.isConnected) return;
    time = now;
    ctx.clearRect(0, 0, width, height);
    const { x: tx, y: ty } = target;
    current.x += (tx - current.x) * 0.065;
    current.y += (ty - current.y) * 0.065;
    const size = Math.min(82, Math.max(64, height * 0.105));
    const idleBob = reducedMotion.matches ? 0 : Math.sin(now / 330) * 3.4;
    const swinging = mode === "swing" && !reducedMotion.matches;
    const swingAngle = swinging ? Math.sin(now / 360) * 0.62 : 0;
    let x = current.x + (swinging ? Math.sin(swingAngle) * 26 : 0);
    let y = current.y + (swinging ? Math.cos(swingAngle) * 18 : idleBob);

    if (swinging) {
      const anchorX = activeRoom % 2 === 0 ? Math.max(25, width * 0.12) : Math.min(width - 25, width * 0.88);
      ctx.save();
      ctx.strokeStyle = "rgba(231,243,255,.76)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(231,243,255,.5)";
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.moveTo(anchorX, 54);
      ctx.lineTo(x, y - size * 0.37);
      ctx.stroke();
      ctx.restore();
    }

    if (shot && now - shot.startedAt < 720) {
      const age = now - shot.startedAt;
      web(x + (activeRoom % 2 === 0 ? 12 : -12), y - 6, shot.x, shot.y, reducedMotion.matches ? 1 : Math.min(1, age / 210));
    } else if (shot) shot = null;

    const row = shot ? ROWS.wave : (swinging ? ROWS.jump : ROWS.idle);
    const frame = reducedMotion.matches ? 0 : Math.floor(now / (1000 / row.fps)) % row.frames;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swinging ? swingAngle * 0.18 : 0);
    ctx.imageSmoothingEnabled = false;
    if (image.complete && image.naturalWidth) {
      ctx.drawImage(image, frame * CELL.width, row.index * CELL.height, CELL.width, CELL.height, -size / 2, -size / 2, size, size * CELL.height / CELL.width);
    }
    ctx.restore();

    if (!reducedMotion.matches || shot || mode === "swing") frameId = requestAnimationFrame(draw);
    else frameId = 0;
  }

  const queueDraw = () => { if (!frameId) frameId = requestAnimationFrame(draw); };
  const fire = (x = pointer.x || width * 0.78, y = pointer.y || height * 0.45) => {
    const activeShot = { x: Math.max(8, Math.min(width - 8, x)), y: Math.max(82, Math.min(height - 8, y)), startedAt: performance.now() };
    shot = activeShot;
    if (status) status.textContent = "TELARAÑA · EXPLORANDO EL CUARTO";
    queueDraw();
    window.setTimeout(() => {
      if (shot !== activeShot) return;
      shot = null;
      if (status && mode === "idle") status.textContent = "EN ESPERA · ELIGE UNA ACCIÓN";
      queueDraw();
    }, 740);
  };
  const toggleSwing = () => {
    mode = mode === "swing" ? "idle" : "swing";
    buttons.forEach((button) => {
      if (button.dataset.spiderAction === "swing") button.setAttribute("aria-pressed", String(mode === "swing"));
    });
    queueDraw();
  };
  const onPointerMove = (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    if (mode === "swing") {
      const margin = Math.min(58, Math.max(34, width * 0.055));
      target = {
        x: activeRoom % 2 === 0 ? margin : width - margin,
        y: Math.max(104, Math.min(height - 92, event.clientY)),
      };
      queueDraw();
    }
  };
  const onClick = (event) => {
    if (event.target.closest("a,button,input,textarea,select,summary,[role='button'],.petdex-stage")) return;
    fire(event.clientX, event.clientY);
  };
  const onKeyDown = (event) => {
    if (event.target.matches("input,textarea,select,[contenteditable='true']")) return;
    if (event.key.toLowerCase() === "w") { event.preventDefault(); toggleSwing(); }
    if (event.key.toLowerCase() === "f") fire();
  };
  buttons.forEach((button) => {
    const handler = () => {
    if (button.dataset.spiderAction === "swing") toggleSwing();
    else fire();
    };
    buttonHandlers.set(button, handler);
    button.addEventListener("click", handler);
  });
  const onRoomChange = () => { chooseWall(); queueDraw(); };
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", onRoomChange, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick);
  window.addEventListener("keydown", onKeyDown);
  image.addEventListener("load", queueDraw, { once: true });
  resize();
  if (!reducedMotion.matches) queueDraw();

  return () => {
    if (frameId) cancelAnimationFrame(frameId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", onRoomChange);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("click", onClick);
    window.removeEventListener("keydown", onKeyDown);
    buttonHandlers.forEach((handler, button) => button.removeEventListener("click", handler));
    canvas.remove();
  };
}

export function mountPetdexSpider(root) {
  const canvas = root?.querySelector("[data-petdex-canvas]");
  const status = root?.querySelector("[data-spider-status]");
  if (!root || !canvas || !status) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) {
    status.textContent = "EL CANVAS NO ESTÁ DISPONIBLE EN ESTE NAVEGADOR";
    return;
  }

  const image = new Image();
  image.decoding = "async";
  let width = 0;
  let height = 0;
  let active = false;
  let frameId = 0;
  let lastPaint = 0;
  let mode = "idle";
  let shot = null;
  let pointer = { x: 0, y: 0, inside: false };
  let destroyed = false;
  const buttons = [...root.querySelectorAll("[data-spider-action]")];
  const cleanupRoamer = mountRoamingPet(image, root, buttons, status);

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width = bounds.width;
    height = bounds.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    paint(performance.now());
  }

  function setMode(nextMode) {
    mode = nextMode;
    buttons.forEach((button) => {
      const selected = button.dataset.spiderAction === "swing" && mode === "swing";
      button.setAttribute("aria-pressed", String(selected));
    });
    status.textContent = mode === "swing"
      ? "COLUMPÍO ACTIVO · PULSA W PARA DETENER"
      : "EN ESPERA · ELIGE UNA ACCIÓN";
    requestPaint();
  }

  function shootWeb(targetX = width * 0.84, targetY = height * 0.28) {
    if (!width || !height) return;
    shot = {
      startedAt: performance.now(),
      x: Math.max(12, Math.min(width - 12, targetX)),
      y: Math.max(35, Math.min(height - 16, targetY)),
    };
    status.textContent = "TELARAÑA LANZADA · APUNTA Y HAZ CLIC OTRA VEZ";
    requestPaint();
    const activeShot = shot;
    window.setTimeout(() => {
      if (!destroyed && shot === activeShot) {
        shot = null;
        status.textContent = mode === "swing" ? "COLUMPÍO ACTIVO" : "EN ESPERA · ELIGE UNA ACCIÓN";
        requestPaint();
      }
    }, 620);
  }

  function pointerPosition(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  function drawBackdrop(time) {
    const glow = context.createRadialGradient(width * 0.52, height * 0.67, 8, width * 0.52, height * 0.67, height * 0.62);
    glow.addColorStop(0, "rgba(242,49,77,.12)");
    glow.addColorStop(1, "rgba(242,49,77,0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    context.save();
    context.strokeStyle = "rgba(234,235,245,.12)";
    context.lineWidth = 0.8;
    context.beginPath();
    context.moveTo(width * 0.5, 28);
    context.lineTo(width * 0.23, height * 0.6);
    context.moveTo(width * 0.5, 28);
    context.lineTo(width * 0.77, height * 0.6);
    context.moveTo(width * 0.5, 28);
    context.lineTo(width * 0.08, height * 0.42);
    context.moveTo(width * 0.5, 28);
    context.lineTo(width * 0.92, height * 0.42);
    for (let row = 1; row <= 4; row += 1) {
      const y = 28 + row * height * 0.13;
      context.moveTo(width * (0.5 - row * 0.055), y);
      context.quadraticCurveTo(width * 0.5, y + height * 0.055, width * (0.5 + row * 0.055), y);
    }
    context.stroke();
    context.fillStyle = "rgba(217,255,80,.8)";
    context.beginPath();
    context.arc(width * 0.5, 28, 2 + Math.sin(time / 420) * 0.5, 0, Math.PI * 2);
    context.fill();
    context.restore();

    const floor = height * 0.9;
    context.strokeStyle = "rgba(244,234,211,.12)";
    context.beginPath();
    context.moveTo(width * 0.08, floor);
    context.lineTo(width * 0.92, floor);
    context.stroke();
    context.fillStyle = "rgba(0,0,0,.24)";
    context.beginPath();
    context.ellipse(width * 0.5, floor, Math.min(90, width * 0.2), 6, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawWeb(x1, y1, x2, y2, progress) {
    const endX = x1 + (x2 - x1) * progress;
    const endY = y1 + (y2 - y1) * progress;
    const dx = endX - x1;
    const dy = endY - y1;
    const length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length;
    const ny = dx / length;
    context.save();
    context.lineCap = "round";
    context.shadowColor = "rgba(217,255,255,.85)";
    context.shadowBlur = 9;
    context.strokeStyle = "rgba(229,247,255,.94)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x1 + dx * 0.34 + nx * 3, y1 + dy * 0.34 + ny * 3);
    context.lineTo(x1 + dx * 0.64 - nx * 2, y1 + dy * 0.64 - ny * 2);
    context.lineTo(endX, endY);
    context.stroke();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(242,49,77,.8)";
    context.lineWidth = 0.8;
    context.setLineDash([3, 5]);
    context.lineDashOffset = -performance.now() / 28;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(endX, endY);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = "#d9ff50";
    context.beginPath();
    context.arc(endX, endY, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawReticle() {
    if (!pointer.inside || shot) return;
    const { x, y } = pointer;
    context.save();
    context.strokeStyle = "rgba(217,255,80,.82)";
    context.lineWidth = 1;
    const gap = 5;
    const arm = 4;
    context.beginPath();
    context.moveTo(x - gap - arm, y); context.lineTo(x - gap, y);
    context.moveTo(x + gap, y); context.lineTo(x + gap + arm, y);
    context.moveTo(x, y - gap - arm); context.lineTo(x, y - gap);
    context.moveTo(x, y + gap); context.lineTo(x, y + gap + arm);
    context.stroke();
    context.restore();
  }

  function paint(time) {
    if (!width || !height || destroyed) return;
    context.clearRect(0, 0, width, height);
    drawBackdrop(time);

    const scale = Math.min(0.84, height * 0.69 / CELL.height, width * 0.38 / CELL.width);
    const petWidth = CELL.width * scale;
    const petHeight = CELL.height * scale;
    const swinging = mode === "swing";
    const angle = swinging && !reducedMotion.matches ? Math.sin(time / 330) * 0.56 : (swinging ? 0.24 : 0);
    const ropeLength = Math.min(62, height * 0.23);
    const anchorX = width * 0.5;
    const anchorY = 28;
    const centerX = swinging ? anchorX + Math.sin(angle) * ropeLength : width * 0.5 + (mode === "idle" && !reducedMotion.matches ? Math.sin(time / 580) * 3 : 0);
    const centerY = swinging
      ? anchorY + Math.cos(angle) * ropeLength + petHeight * 0.48
      : height * 0.64 + (mode === "idle" && !reducedMotion.matches ? Math.sin(time / 380) * 2 : 0);
    const shotAge = shot ? time - shot.startedAt : Infinity;
    const shooting = Boolean(shot && shotAge < 560);
    const row = shooting && shotAge < 390 ? ROWS.wave : (swinging ? ROWS.jump : ROWS.idle);
    const frame = row.frames > 1 && !reducedMotion.matches
      ? Math.floor(time / (1000 / row.fps)) % row.frames
      : 0;

    if (swinging) {
      context.save();
      context.strokeStyle = "rgba(230,242,255,.72)";
      context.lineWidth = 1.5;
      context.shadowColor = "rgba(230,242,255,.5)";
      context.shadowBlur = 5;
      context.beginPath();
      context.moveTo(anchorX, anchorY);
      context.lineTo(centerX, centerY - petHeight * 0.4);
      context.stroke();
      context.restore();
    }

    if (shooting) {
      const webStartX = centerX + petWidth * 0.22;
      const webStartY = centerY - petHeight * 0.1;
      const travel = reducedMotion.matches ? 1 : Math.min(1, shotAge / 260);
      drawWeb(webStartX, webStartY, shot.x, shot.y, travel);
    }

    context.save();
    context.translate(centerX, centerY);
    context.rotate(swinging ? angle * 0.24 : (shooting ? 0.04 : 0));
    if (image.complete && image.naturalWidth) {
      context.imageSmoothingEnabled = false;
      context.drawImage(
        image,
        frame * CELL.width,
        row.index * CELL.height,
        CELL.width,
        CELL.height,
        -petWidth / 2,
        -petHeight / 2,
        petWidth,
        petHeight,
      );
    } else {
      context.fillStyle = "rgba(244,234,211,.75)";
      context.font = "11px monospace";
      context.textAlign = "center";
      context.fillText("NOIR WEBLING", 0, 4);
    }
    context.restore();
    drawReticle();
  }

  function tick(time) {
    frameId = 0;
    if (!active || document.hidden || destroyed) return;
    if (time - lastPaint >= 1000 / 30 || !lastPaint) {
      paint(time);
      lastPaint = time;
    }
    if (!reducedMotion.matches || (shot && time - shot.startedAt < 600)) {
      frameId = requestAnimationFrame(tick);
    }
  }

  function requestPaint() {
    if (destroyed) return;
    if (!active || document.hidden) {
      if (width && height) paint(performance.now());
      return;
    }
    if (reducedMotion.matches) {
      paint(performance.now());
      return;
    }
    if (!frameId) frameId = requestAnimationFrame(tick);
  }

  function toggleSwing() {
    setMode(mode === "swing" ? "idle" : "swing");
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.spiderAction === "swing") toggleSwing();
      else shootWeb();
    });
  });

  canvas.addEventListener("pointermove", (event) => {
    pointer = { ...pointerPosition(event), inside: true };
    if (reducedMotion.matches) requestPaint();
  });
  canvas.addEventListener("pointerleave", () => {
    pointer.inside = false;
    if (reducedMotion.matches) requestPaint();
  });
  canvas.addEventListener("pointerdown", (event) => {
    const position = pointerPosition(event);
    shootWeb(position.x, position.y);
  });
  canvas.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      shootWeb();
    }
  });
  root.addEventListener("keydown", (event) => {
    if (event.target.matches("input,textarea,select,[contenteditable='true']")) return;
    if (event.key.toLowerCase() === "w") {
      event.preventDefault();
      toggleSwing();
    } else if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      shootWeb();
    }
  });

  const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  if (!resizeObserver) window.addEventListener("resize", resize);
  const visibilityObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
      active = Boolean(entries[0]?.isIntersecting);
      if (active) requestPaint();
      else if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }, { threshold: 0.04 })
    : null;
  visibilityObserver?.observe(root);
  const onVisibilityChange = () => {
    if (document.hidden && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    } else if (!document.hidden) requestPaint();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  image.addEventListener("load", requestPaint, { once: true });
  image.addEventListener("error", () => {
    status.textContent = "NO SE PUDO CARGAR EL SPRITE DE PETDEX";
  }, { once: true });

  if (!visibilityObserver) {
    active = true;
    resize();
  }
  image.src = SPRITE_URL;

  return () => {
    destroyed = true;
    resizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    if (!resizeObserver) window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    if (frameId) cancelAnimationFrame(frameId);
    cleanupRoamer();
  };
}
