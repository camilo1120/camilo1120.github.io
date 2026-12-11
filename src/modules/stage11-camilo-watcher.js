// ============================================================================
// STAGE 15: CAMILO SENTADO — RIG 2.5D POR CAPAS RECORTADAS (PUPPET ENGINE)
// Duplica y anima las 4 capas limpias recortadas de la ilustración original:
//   1) Zapatilla trasera (contra-pulso al ritmo)
//   2) Hoodie + Pantalón (respiración squash & stretch suave)
//   3) Zapatilla frontal (zapateo rítmico con pivote en el talón)
//   4) Cabeza + Gafas + Mano en mentón (pivote anatómico en cuello/muñeca)
//   5) Parpadeo natural + destellos en lentes + notas musicales + silbido WebAudio
// ============================================================================

const LINK_TARGETS = {
  wa: {
    id: 'wa',
    label: 'WHATSAPP ↗',
    accent: '#4ade80',
    targetTilt: -0.068,
    targetLeanX: 3.5,
    targetBobY: -3.5,
    rayAngle: -0.28,
    quote:
      '♪ ♫ «¡Escríbeme directo al WhatsApp <strong>313 802 0261</strong> para cotizar o arrancar tu proyecto!»',
  },
  li: {
    id: 'li',
    label: 'LINKEDIN ↗',
    accent: '#38bdf8',
    targetTilt: -0.098,
    targetLeanX: 7.5,
    targetBobY: -5.5,
    rayAngle: -0.18,
    quote:
      '♫ ♬ «¿Eres reclutador, director creativo o agencia? Conecta conmigo en <strong>LinkedIn</strong>.»',
  },
  gh: {
    id: 'gh',
    label: 'GITHUB ↗',
    accent: '#a855f7',
    targetTilt: 0.042,
    targetLeanX: 4.0,
    targetBobY: 2.0,
    rayAngle: 0.14,
    quote:
      '♪ ♩ «Mira mis repositorios de Web 3D, Shaders, Blender e IA en <strong>github.com/camilo1120</strong>.»',
  },
  ig: {
    id: 'ig',
    label: 'INSTAGRAM ↗',
    accent: '#ff4d6d',
    targetTilt: 0.064,
    targetLeanX: 8.5,
    targetBobY: 3.0,
    rayAngle: 0.24,
    quote:
      '♬ ♪ «Explora mis reels, motion design, renders 3D y dirección de arte en <strong>@camilo1120_</strong>.»',
  },
};

const LINK_ORDER = ['wa', 'li', 'gh', 'ig'];
const NOTE_GLYPHS = ['♪', '♫', '♬', '♩'];
const NOTE_COLORS = ['#38bdf8', '#4ade80', '#facc15', '#ff4d6d', '#c084fc'];

const LAYER_URLS = {
  backShoe: '/assets/stage11-layers/layer-back-sneaker.png',
  body: '/assets/stage11-layers/layer-body-hoodie.png',
  frontShoe: '/assets/stage11-layers/layer-front-sneaker.png',
  head: '/assets/stage11-layers/layer-head-hand.png',
};

export function initStage11CamiloWatcher({ soundEngine } = {}) {
  const section = document.getElementById('stage-11-contact');
  const canvas = document.getElementById('stage11-camilo-canvas');
  const fallbackImg = document.getElementById('stage11-camilo-fallback');
  const rigBox = document.getElementById('stage11-camilo-rig');
  const bubble = document.getElementById('stage11-camilo-bubble');
  const gazePill = document.getElementById('stage11-gaze-pill');
  const bubbleText = document.getElementById('stage11-bubble-text');
  const btnWhistle = document.getElementById('btn-stage11-whistle');
  const btnNextLink = document.getElementById('btn-stage11-next-link');

  if (!section || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const stickers = Array.from(
    section.querySelectorAll('.holo-contact-sticker[data-sticker-id]')
  );

  // Estado de animación, mirada y parpadeo natural
  let currentLinkIdx = 0;
  let activeKey = 'wa';
  let isHoverLocked = false;
  let lastAutoSwitch = performance.now();
  let whistleBoostUntil = 0;
  let clickBounceUntil = 0;

  // Parpadeo orgánico
  let blinkPhase = 0; // 0 = abierto, 1 = cerrado
  let blinkStartAt = 0;
  let nextBlinkAt = performance.now() + 2400;

  // Interpolación suave (resortes) de cabeza y mirada
  let curTilt = LINK_TARGETS.wa.targetTilt;
  let curLeanX = LINK_TARGETS.wa.targetLeanX;
  let curBobY = LINK_TARGETS.wa.targetBobY;
  let curRayAngle = LINK_TARGETS.wa.rayAngle;

  // Partículas de silbido (notas musicales y anillos de aire)
  const whistleNotes = [];
  const airRings = [];
  let lastNoteSpawn = 0;

  // Cargar las 4 capas recortadas del personaje + fallback completo
  const layers = {};
  let loadedCount = 0;
  let layersReady = false;
  const layerKeys = Object.keys(LAYER_URLS);

  layerKeys.forEach((k) => {
    const img = new Image();
    img.onload = () => {
      loadedCount += 1;
      if (loadedCount === layerKeys.length) {
        layersReady = true;
        if (fallbackImg) fallbackImg.classList.add('is-canvas-ready');
      }
    };
    img.src = LAYER_URLS[k];
    layers[k] = img;
  });

  function triggerBlink(now = performance.now()) {
    blinkStartAt = now;
    nextBlinkAt = now + 2600 + Math.random() * 2400;
  }

  function setGazeTarget(key, { fromHover = false, burstNotes = false } = {}) {
    const target = LINK_TARGETS[key];
    if (!target) return;
    activeKey = key;
    currentLinkIdx = LINK_ORDER.indexOf(key);
    if (currentLinkIdx < 0) currentLinkIdx = 0;

    if (bubble) {
      bubble.setAttribute('data-gaze-target', key);
      bubble.style.setProperty('--watcher-accent', target.accent);
    }
    if (gazePill) {
      gazePill.textContent = `MIRANDO: ${target.label}`;
      gazePill.style.background = target.accent;
    }
    if (bubbleText) {
      bubbleText.innerHTML = target.quote;
    }

    stickers.forEach((el) => {
      const id = el.getAttribute('data-sticker-id');
      el.classList.toggle('is-camilo-gazing', id === key);
    });

    if (burstNotes) {
      spawnWhistleBurst(4, target.accent);
      triggerBlink();
    }
    if (!fromHover) {
      lastAutoSwitch = performance.now();
    }
  }

  function spawnWhistleNote(customColor = null, fast = false) {
    const glyph = NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)];
    const color =
      customColor || NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
    const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;

    whistleNotes.push({
      x: 206 + (Math.random() * 14 - 7),
      y: 136 + (Math.random() * 10 - 5),
      vx: (fast ? 1.55 : 0.95) + Math.random() * 0.75,
      vy: -(fast ? 1.25 : 0.78) - Math.random() * 0.55 + target.rayAngle * 0.7,
      glyph,
      color,
      size: 19 + Math.random() * 7,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: fast ? 78 : 105,
    });

    airRings.push({
      x: 198,
      y: 139,
      vx: 0.9 + Math.random() * 0.35,
      vy: -0.35 + target.rayAngle * 0.45,
      r: 3,
      maxR: 13 + Math.random() * 6,
      color: target.accent,
      life: 0,
      maxLife: 38,
    });
  }

  function spawnWhistleBurst(count = 6, accentColor = null) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        spawnWhistleNote(i % 2 === 0 ? accentColor : null, true);
      }, i * 75);
    }
  }

  // Síntesis Web Audio de un silbido humano alegre con vibrato LFO
  function playWhistleMelody() {
    const nowMs = performance.now();
    whistleBoostUntil = nowMs + 2600;
    clickBounceUntil = nowMs + 520;
    triggerBlink(nowMs);
    const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;
    spawnWhistleBurst(7, target.accent);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const actx = soundEngine?.ctx || new AudioCtx();
      if (actx.state === 'suspended') {
        actx.resume().catch(() => {});
      }

      const now = actx.currentTime;
      const notes = [
        { freq: 1046.5, start: 0.0, dur: 0.16 },
        { freq: 1174.66, start: 0.17, dur: 0.15 },
        { freq: 1318.51, start: 0.34, dur: 0.22 },
        { freq: 1567.98, start: 0.58, dur: 0.18 },
        { freq: 1318.51, start: 0.78, dur: 0.28 },
      ];

      const osc = actx.createOscillator();
      const gain = actx.createGain();
      const lfo = actx.createOscillator();
      const lfoGain = actx.createGain();

      osc.type = 'sine';
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.8, now);
      lfoGain.gain.setValueAtTime(14, now);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(gain);
      gain.connect(actx.destination);

      gain.gain.setValueAtTime(0.0001, now);

      notes.forEach((n) => {
        const t0 = now + n.start;
        const t1 = t0 + n.dur;
        osc.frequency.setValueAtTime(n.freq * 0.96, t0);
        osc.frequency.exponentialRampToValueAtTime(n.freq, t0 + 0.045);
        gain.gain.linearRampToValueAtTime(0.075, t0 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.012, t1 - 0.015);
      });

      const totalDur = 1.12;
      gain.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + totalDur + 0.04);
      lfo.stop(now + totalDur + 0.04);
    } catch (_) {
      // Silencio seguro si el navegador bloquea AudioContext antes de gesto
    }
  }

  stickers.forEach((sticker) => {
    const id = sticker.getAttribute('data-sticker-id');
    if (!id) return;
    sticker.addEventListener('mouseenter', () => {
      isHoverLocked = true;
      setGazeTarget(id, { fromHover: true, burstNotes: true });
    });
    sticker.addEventListener('focus', () => {
      isHoverLocked = true;
      setGazeTarget(id, { fromHover: true, burstNotes: true });
    });
    sticker.addEventListener('mouseleave', () => {
      isHoverLocked = false;
      lastAutoSwitch = performance.now();
    });
    sticker.addEventListener('blur', () => {
      isHoverLocked = false;
      lastAutoSwitch = performance.now();
    });
  });

  if (btnWhistle) {
    btnWhistle.addEventListener('click', () => playWhistleMelody());
  }

  if (btnNextLink) {
    btnNextLink.addEventListener('click', () => {
      const nextIdx = (currentLinkIdx + 1) % LINK_ORDER.length;
      setGazeTarget(LINK_ORDER[nextIdx], { fromHover: false, burstNotes: true });
      playWhistleMelody();
    });
  }

  if (rigBox) {
    rigBox.addEventListener('click', () => {
      const nextIdx = (currentLinkIdx + 1) % LINK_ORDER.length;
      setGazeTarget(LINK_ORDER[nextIdx], { fromHover: false, burstNotes: true });
      playWhistleMelody();
    });
    rigBox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playWhistleMelody();
      }
    });
  }

  for (let i = 0; i < 3; i++) {
    spawnWhistleNote(NOTE_COLORS[i], false);
    whistleNotes[i].life = i * 28;
    whistleNotes[i].x += i * 26;
    whistleNotes[i].y -= i * 18;
  }

  // Observador de visibilidad para ahorrar 100% GPU cuando está fuera de pantalla
  let isStageVisible = false;
  let watcherRafId = 0;
  const contactSection = document.getElementById('stage-11-contact') || canvas;
  const scrollRoot = document.getElementById('portfolio-scroll-container') || null;
  const resumeWatcherLoop = () => {
    if (!watcherRafId && isStageVisible && document.visibilityState === 'visible') {
      watcherRafId = requestAnimationFrame(renderFrame);
    }
  };
  if ('IntersectionObserver' in window && contactSection) {
    new IntersectionObserver(
      ([entry]) => {
        isStageVisible = entry.isIntersecting;
        if (isStageVisible) {
          resumeWatcherLoop();
        } else if (watcherRafId) {
          cancelAnimationFrame(watcherRafId);
          watcherRafId = 0;
        }
      },
      { root: scrollRoot, threshold: 0.03 }
    ).observe(contactSection);
  } else {
    isStageVisible = true;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      resumeWatcherLoop();
    } else if (watcherRafId) {
      cancelAnimationFrame(watcherRafId);
      watcherRafId = 0;
    }
  });

  // Render Loop 60fps — Rig Jerárquico 2.5D por Capas + Parpadeo + Zapateo + Notas
  function renderFrame(now) {
    if (!isStageVisible || document.visibilityState !== 'visible') {
      watcherRafId = 0;
      return;
    }
    watcherRafId = requestAnimationFrame(renderFrame);

    if (!isHoverLocked && now - lastAutoSwitch > 3600) {
      const nextIdx = (currentLinkIdx + 1) % LINK_ORDER.length;
      setGazeTarget(LINK_ORDER[nextIdx], { fromHover: false, burstNotes: false });
    }

    if (now >= nextBlinkAt) {
      triggerBlink(now);
    }
    const blinkElapsed = now - blinkStartAt;
    if (blinkElapsed >= 0 && blinkElapsed < 175) {
      blinkPhase = Math.sin((blinkElapsed / 175) * Math.PI);
    } else {
      blinkPhase = 0;
    }

    const isBoosted = now < whistleBoostUntil;
    const spawnInterval = isBoosted ? 240 : 600;
    if (now - lastNoteSpawn > spawnInterval) {
      lastNoteSpawn = now;
      const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;
      spawnWhistleNote(Math.random() > 0.45 ? target.accent : null, isBoosted);
    }

    const t = now * 0.001;
    const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;

    curTilt += (target.targetTilt - curTilt) * 0.095;
    curLeanX += (target.targetLeanX - curLeanX) * 0.095;
    curBobY += (target.targetBobY - curBobY) * 0.095;
    curRayAngle += (target.rayAngle - curRayAngle) * 0.095;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Ritmo lo-fi para cabeza, respiración y zapateo de zapatillas
    const speedMult = isBoosted ? 7.4 : 4.2;
    const ampMult = isBoosted ? 1.48 : 1.0;
    const beatSin = Math.sin(t * speedMult);
    const beatCos = Math.cos(t * speedMult * 0.5);
    const breathSin = Math.sin(t * 2.4);

    // Rebote elástico al hacer clic
    let popScaleX = 1;
    let popScaleY = 1;
    if (now < clickBounceUntil) {
      const p = 1 - (clickBounceUntil - now) / 520;
      const spring = Math.sin(p * Math.PI * 3) * Math.exp(-p * 4.5) * 0.065;
      popScaleX = 1 + spring;
      popScaleY = 1 - spring;
    }

    const headAngle = curTilt + beatSin * 0.072 * ampMult;
    const headShiftX = curLeanX * 0.72 + beatCos * 2.8 * ampMult;
    const headShiftY = curBobY * 0.65 + Math.abs(beatSin) * 3.8 * ampMult + breathSin * 1.4;
    const bodyScaleX = (1 + breathSin * 0.015) * popScaleX;
    const bodyScaleY = (1 - breathSin * 0.018) * popScaleY;
    const frontShoeRot = -Math.max(0, beatSin) * 0.135 * ampMult;
    const frontShoeLift = -Math.max(0, beatSin) * 4.2 * ampMult;
    const backShoeRot = -Math.max(0, -beatSin) * 0.075 * ampMult;

    // 0. Sombra de piso reactiva al pulso con halo neón del link activo
    ctx.save();
    const ringPulse = 1 + Math.max(0, beatSin) * 0.04;
    ctx.beginPath();
    ctx.ellipse(174, 337, 120 * ringPulse, 13.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 4, 14, 0.78)';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = target.accent + '66';
    ctx.stroke();
    ctx.restore();

    // Dibujar Rig Jerárquico de 4 Capas Recortadas (331x332 mapeado a 306x307 en (24, 30))
    if (layersReady) {
      const drawW = 306;
      const drawH = 307;
      const baseX = 24;
      const baseY = 30;
      const sx = drawW / 331;
      const sy = drawH / 332;

      // CAPA 1: ZAPATILLA TRASERA (contra-pulso en el talón trasero)
      const backPivotX = baseX + 258 * sx;
      const backPivotY = baseY + 306 * sy;
      ctx.save();
      ctx.translate(backPivotX, backPivotY);
      ctx.rotate(backShoeRot);
      ctx.drawImage(
        layers.backShoe,
        baseX - backPivotX,
        baseY - backPivotY,
        drawW,
        drawH
      );
      ctx.restore();

      // CAPA 2: HOODIE + BRAZOS + PANTALÓN (respiración suave desde cadera)
      const hipPivotX = baseX + 148 * sx;
      const hipPivotY = baseY + 305 * sy;
      ctx.save();
      ctx.translate(hipPivotX, hipPivotY);
      ctx.scale(bodyScaleX, bodyScaleY);
      ctx.rotate(breathSin * 0.012);
      ctx.drawImage(
        layers.body,
        baseX - hipPivotX,
        baseY - hipPivotY,
        drawW,
        drawH
      );
      ctx.restore();

      // CAPA 3: ZAPATILLA FRONTAL ADIDAS (zapateo limpio pivoteando en talón)
      const shoePivotX = baseX + 150 * sx;
      const shoePivotY = baseY + 308 * sy;
      ctx.save();
      ctx.translate(shoePivotX, shoePivotY + frontShoeLift);
      ctx.rotate(frontShoeRot);
      ctx.drawImage(
        layers.frontShoe,
        baseX - shoePivotX,
        baseY - shoePivotY,
        drawW,
        drawH
      );
      ctx.restore();

      // CAPA 4: CABEZA + GAFAS + MANO EN MENTÓN (pivote en cuello/muñeca)
      const neckPivotX = baseX + 152 * sx;
      const neckPivotY = baseY + 162 * sy;
      ctx.save();
      ctx.translate(neckPivotX + headShiftX, neckPivotY + headShiftY);
      ctx.rotate(headAngle);
      ctx.scale(popScaleX, popScaleY);
      ctx.drawImage(
        layers.head,
        baseX - neckPivotX,
        baseY - neckPivotY,
        drawW,
        drawH
      );

      // CAPA 5A: DESTELLO DE LENTES SUTIL + PÁRPADOS ANIMADOS AL PARPADEAR
      // Coordenadas locales exactas de ojos en sprite 331x332:
      // Ojo izq: (117, 111) r=(17, 20), Ojo der: (164, 96) r=(14, 18), inclinación gafas -14deg
      const leftEyeX = baseX - neckPivotX + 117 * sx;
      const leftEyeY = baseY - neckPivotY + 111 * sy;
      const rightEyeX = baseX - neckPivotX + 164 * sx;
      const rightEyeY = baseY - neckPivotY + 96 * sy;

      // Brillo ocular vivo (sigue ligeramente el ritmo)
      if (blinkPhase < 0.5) {
        const glintPulse = 0.65 + 0.35 * Math.sin(t * 5.2);
        ctx.fillStyle = `rgba(255, 255, 255, ${glintPulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(leftEyeX + 3.5, leftEyeY - 5.5, 2.3, 0, Math.PI * 2);
        ctx.arc(rightEyeX + 2.8, rightEyeY - 4.8, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Párpado cartoon cerrándose limpiamente dentro del marco de las gafas
      if (blinkPhase > 0.03) {
        const drawEyelid = (ex, ey, rx, ry) => {
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(-0.24);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.clip();

          // Párpado tono piel cálida descendiendo desde arriba
          const lidH = ry * 2.15 * blinkPhase;
          ctx.fillStyle = '#f2b88c';
          ctx.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, lidH);

          // Línea de pestaña cartoon en el borde inferior del párpado
          ctx.beginPath();
          ctx.moveTo(-rx - 1, -ry + lidH - 1);
          ctx.quadraticCurveTo(0, -ry + lidH + 3.2, rx + 1, -ry + lidH - 1);
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = '#1b110d';
          ctx.stroke();
          ctx.restore();
        };
        drawEyelid(leftEyeX, leftEyeY, 15.5, 18.5);
        drawEyelid(rightEyeX, rightEyeY, 13.0, 16.5);
      }

      // Reflejo diagonal neón sutil en el cristal al silbar
      if (isBoosted) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = target.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(leftEyeX - 11, leftEyeY - 9);
        ctx.lineTo(leftEyeX - 3, leftEyeY - 15);
        ctx.moveTo(rightEyeX - 9, rightEyeY - 8);
        ctx.lineTo(rightEyeX - 2, rightEyeY - 13);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    // Líneas de acción cómic (≡) animadas apuntando hacia el link activo
    const tickOriginX = 252 + headShiftX * 0.9;
    const tickOriginY = 114 + headShiftY * 0.9;
    const tickSpread = [-0.36, -0.04, 0.28];

    tickSpread.forEach((relAngle, idx) => {
      const angle = curRayAngle + relAngle + Math.sin(t * 6 + idx) * 0.05;
      const pulse = 1 + 0.18 * Math.sin(t * 7.5 - idx * 1.1);
      const r0 = 10;
      const r1 = (idx === 1 ? 38 : 31) * pulse;

      const x0 = tickOriginX + Math.cos(angle) * r0;
      const y0 = tickOriginY + Math.sin(angle) * r0;
      const x1 = tickOriginX + Math.cos(angle) * r1;
      const y1 = tickOriginY + Math.sin(angle) * r1;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 8.5;
      ctx.strokeStyle = '#090612';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = idx === 1 ? '#ffffff' : target.accent;
      ctx.stroke();
      ctx.restore();
    });

    // Anillos de aire de silbido saliendo de la boca
    for (let i = airRings.length - 1; i >= 0; i--) {
      const ring = airRings[i];
      ring.life += 1;
      if (ring.life >= ring.maxLife) {
        airRings.splice(i, 1);
        continue;
      }
      const p = ring.life / ring.maxLife;
      ring.x += ring.vx;
      ring.y += ring.vy;
      const radius = ring.r + (ring.maxR - ring.r) * p;
      const alpha = (1 - p) * 0.75;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(ring.x + headShiftX * 0.6, ring.y + headShiftY * 0.6, radius, -0.7, 0.9);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = ring.color;
      ctx.stroke();
      ctx.restore();
    }

    // Notas musicales flotantes del silbido (♪ ♫ ♬ ♩)
    for (let i = whistleNotes.length - 1; i >= 0; i--) {
      const n = whistleNotes[i];
      n.life += 1;
      if (n.life >= n.maxLife) {
        whistleNotes.splice(i, 1);
        continue;
      }
      const p = n.life / n.maxLife;
      n.x += n.vx;
      n.y += n.vy + Math.sin(t * 5 + n.phase) * 0.42;

      const fadeIn = Math.min(1, n.life / 10);
      const fadeOut = 1 - Math.pow(p, 1.6);
      const alpha = fadeIn * fadeOut;
      const scale = 0.85 + Math.sin(p * Math.PI) * 0.3;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(n.x, n.y);
      ctx.rotate(Math.sin(t * 4 + n.phase) * 0.22);
      ctx.scale(scale, scale);
      ctx.font = `900 ${Math.round(n.size)}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.lineWidth = 5;
      ctx.strokeStyle = '#090612';
      ctx.strokeText(n.glyph, 0, 0);

      ctx.fillStyle = n.color;
      ctx.fillText(n.glyph, 0, 0);
      ctx.restore();
    }
  }

  setGazeTarget('wa', { fromHover: false, burstNotes: false });
  resumeWatcherLoop();

  return {
    setGazeTarget,
    playWhistleMelody,
  };
}
