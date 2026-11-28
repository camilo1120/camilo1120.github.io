// ============================================================================
// STAGE 11: CAMILO SENTADO ANIMADO — SILBANDO, MOVIENDO LA CABEZA Y VIENDO LINKS
// Mesh-warp 2D en tiempo real sobre HTML5 Canvas + Notas musicales de silbido +
// Síntesis Web Audio de silbido humano con vibrato + Seguimiento de mirada a
// las 4 pegatinas holográficas (WhatsApp, LinkedIn, GitHub, Instagram).
// ============================================================================

const LINK_TARGETS = {
  wa: {
    id: 'wa',
    label: 'WHATSAPP ↗',
    accent: '#4ade80',
    targetTilt: -0.075,
    targetLeanX: 3,
    targetBobY: -4,
    rayAngle: -0.28,
    quote:
      '♪ ♫ «¡Escríbeme directo al WhatsApp <strong>313 802 0261</strong> para cotizar o arrancar tu proyecto!»',
  },
  li: {
    id: 'li',
    label: 'LINKEDIN ↗',
    accent: '#38bdf8',
    targetTilt: -0.105,
    targetLeanX: 8,
    targetBobY: -6,
    rayAngle: -0.18,
    quote:
      '♫ ♬ «¿Eres reclutador, director creativo o agencia? Conecta conmigo en <strong>LinkedIn</strong>.»',
  },
  gh: {
    id: 'gh',
    label: 'GITHUB ↗',
    accent: '#a855f7',
    targetTilt: 0.035,
    targetLeanX: 4,
    targetBobY: 2,
    rayAngle: 0.14,
    quote:
      '♪ ♩ «Mira mis repositorios de Web 3D, Shaders, Blender e IA en <strong>github.com/camilo1120</strong>.»',
  },
  ig: {
    id: 'ig',
    label: 'INSTAGRAM ↗',
    accent: '#ff4d6d',
    targetTilt: 0.055,
    targetLeanX: 9,
    targetBobY: 3,
    rayAngle: 0.24,
    quote:
      '♬ ♪ «Explora mis reels, motion design, renders 3D y dirección de arte en <strong>@camilo1120_</strong>.»',
  },
};

const LINK_ORDER = ['wa', 'li', 'gh', 'ig'];
const NOTE_GLYPHS = ['♪', '♫', '♬', '♩'];
const NOTE_COLORS = ['#38bdf8', '#4ade80', '#facc15', '#ff4d6d', '#c084fc'];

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

  // Estado de animación y mirada
  let currentLinkIdx = 0;
  let activeKey = 'wa';
  let isHoverLocked = false;
  let lastAutoSwitch = performance.now();
  let whistleBoostUntil = 0;

  // Interpolación suave de cabeza y mirada
  let curTilt = LINK_TARGETS.wa.targetTilt;
  let curLeanX = LINK_TARGETS.wa.targetLeanX;
  let curBobY = LINK_TARGETS.wa.targetBobY;
  let curRayAngle = LINK_TARGETS.wa.rayAngle;

  // Partículas de silbido (notas musicales y anillos de aire)
  const whistleNotes = [];
  const airRings = [];
  let lastNoteSpawn = 0;

  // Cargar sprite limpio sin ticks estáticos
  const sprite = new Image();
  let spriteLoaded = false;
  sprite.onload = () => {
    spriteLoaded = true;
    if (fallbackImg) {
      fallbackImg.classList.add('is-canvas-ready');
    }
  };
  sprite.src = '/assets/stage11-camilo-sitting-noticks.png';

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
      x: 205 + (Math.random() * 14 - 7),
      y: 138 + (Math.random() * 10 - 5),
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
      y: 141,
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
    whistleBoostUntil = performance.now() + 2600;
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
      // Melodía pentatónica alegre de silbido lo-fi (5 notas con glissando)
      const notes = [
        { freq: 1046.5, start: 0.0, dur: 0.16 }, // C6
        { freq: 1174.66, start: 0.17, dur: 0.15 }, // D6
        { freq: 1318.51, start: 0.34, dur: 0.22 }, // E6
        { freq: 1567.98, start: 0.58, dur: 0.18 }, // G6
        { freq: 1318.51, start: 0.78, dur: 0.28 }, // E6
      ];

      const osc = actx.createOscillator();
      const gain = actx.createGain();
      const lfo = actx.createOscillator();
      const lfoGain = actx.createGain();

      osc.type = 'sine';
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.8, now); // Vibrato natural de silbido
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

  // Eventos de hover sobre las 4 pegatinas holográficas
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
    btnWhistle.addEventListener('click', () => {
      playWhistleMelody();
    });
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

  // Semilla inicial de notas musicales para que siempre se vea vivo desde el frame 1
  for (let i = 0; i < 3; i++) {
    spawnWhistleNote(NOTE_COLORS[i], false);
    whistleNotes[i].life = i * 28;
    whistleNotes[i].x += i * 26;
    whistleNotes[i].y -= i * 18;
  }

  // Observador de visibilidad para ahorrar 100% GPU cuando Stage 14 está fuera de pantalla (cancela RAF real)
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

  // Render Loop 60fps (Mesh-Warp 2D + Ticks Cómic + Notas de Silbido)
  function renderFrame(now) {
    if (!isStageVisible || document.visibilityState !== 'visible') {
      watcherRafId = 0;
      return;
    }
    watcherRafId = requestAnimationFrame(renderFrame);

    // Rotación automática de mirada cada 3.6s cuando el usuario no hace hover
    if (!isHoverLocked && now - lastAutoSwitch > 3600) {
      const nextIdx = (currentLinkIdx + 1) % LINK_ORDER.length;
      setGazeTarget(LINK_ORDER[nextIdx], { fromHover: false, burstNotes: false });
    }

    // Spawn periódico de notas de silbido
    const isBoosted = now < whistleBoostUntil;
    const spawnInterval = isBoosted ? 260 : 620;
    if (now - lastNoteSpawn > spawnInterval) {
      lastNoteSpawn = now;
      const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;
      spawnWhistleNote(Math.random() > 0.45 ? target.accent : null, isBoosted);
    }

    const t = now * 0.001;
    const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;

    // Suavizado exponencial hacia el link que Camilo está mirando
    curTilt += (target.targetTilt - curTilt) * 0.09;
    curLeanX += (target.targetLeanX - curLeanX) * 0.09;
    curBobY += (target.targetBobY - curBobY) * 0.09;
    curRayAngle += (target.rayAngle - curRayAngle) * 0.09;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Sombra de piso cartoon debajo de las zapatillas de Camilo
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(175, 336, 118, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 4, 12, 0.72)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.stroke();
    ctx.restore();

    // Ritmo de movimiento de cabeza (head-bob lo-fi + silbido)
    const speedMult = isBoosted ? 7.2 : 4.1;
    const ampMult = isBoosted ? 1.55 : 1.0;
    const beatSin = Math.sin(t * speedMult);
    const beatCos = Math.cos(t * speedMult * 0.5);

    const headNodAngle = curTilt + beatSin * 0.068 * ampMult;
    const headShiftX = curLeanX + beatCos * 4.2 * ampMult;
    const headShiftY = curBobY + Math.abs(beatSin) * 5.2 * ampMult;
    const breathY = Math.sin(t * 2.3) * 2.1;
    const shoeTapY = Math.max(0, beatSin) * -3.2 * ampMult;

    // Dibujar el personaje con Mesh-Warping horizontal de 56 franjas para que
    // la cabeza y la mano en el mentón se muevan de verdad sin cortes
    if (spriteLoaded) {
      const sw = sprite.width;
      const sh = sprite.height;
      const drawW = 306;
      const drawH = 307;
      const baseX = 24;
      const baseY = 30;
      const slices = 56;
      const sliceSrcH = sh / slices;
      const sliceDstH = drawH / slices;

      // Pivote del cuello / mentón apoyado en la mano
      const pivotX = baseX + drawW * 0.52;
      const pivotY = baseY + drawH * 0.49;

      for (let i = 0; i < slices; i++) {
        const yNorm = i / slices; // 0 = cabello arriba, 1 = suela zapatillas

        // Peso de influencia de la cabeza (1.0 en la cabeza, transición coseno suave en cuello 0.44..0.58, 0 en cuerpo)
        let headWeight = 0;
        if (yNorm < 0.44) {
          headWeight = 1.0;
        } else if (yNorm < 0.58) {
          const u = (yNorm - 0.44) / (0.58 - 0.44);
          headWeight = 0.5 * (1 + Math.cos(Math.PI * u));
        }

        // Peso de respiración en torso (0.50..0.85)
        const torsoWeight =
          yNorm >= 0.46 && yNorm <= 0.88
            ? Math.sin(((yNorm - 0.46) / 0.42) * Math.PI)
            : 0;

        // Peso de zapateo al ritmo en las zapatillas azules (0.84..1.0)
        const shoeWeight = yNorm > 0.84 ? (yNorm - 0.84) / 0.16 : 0;

        const sliceY = baseY + i * sliceDstH;
        const dyFromPivot = sliceY - pivotY;

        // Desplazamiento horizontal y vertical por rotación de cabeza alrededor del mentón
        const rotOffsetX = -dyFromPivot * Math.sin(headNodAngle) * headWeight;
        const rotOffsetY =
          dyFromPivot * (Math.cos(headNodAngle) - 1) * headWeight;

        const dx =
          rotOffsetX +
          headShiftX * headWeight +
          torsoWeight * 1.4 * Math.sin(t * 2.3);
        const dy =
          rotOffsetY +
          headShiftY * headWeight +
          breathY * torsoWeight +
          shoeTapY * shoeWeight;

        ctx.save();
        ctx.translate(pivotX + dx, sliceY + dy);
        ctx.rotate(headNodAngle * headWeight * 0.38);
        ctx.drawImage(
          sprite,
          0,
          i * sliceSrcH,
          sw,
          sliceSrcH + 0.9,
          baseX - pivotX,
          0,
          drawW,
          sliceDstH + 0.9
        );
        ctx.restore();
      }
    }

    // Dibujar las 3 líneas de acción cómic (≡) animadas apuntando hacia el link activo
    const tickOriginX = 252 + headShiftX * 0.85;
    const tickOriginY = 115 + headShiftY * 0.85;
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
      // Contorno negro grueso cartoon
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 8.5;
      ctx.strokeStyle = '#090612';
      ctx.stroke();

      // Relleno neón del color de la red social que está mirando
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 4.2;
      ctx.strokeStyle = idx === 1 ? '#ffffff' : target.accent;
      ctx.stroke();
      ctx.restore();
    });

    // Dibujar anillos de aire de silbido saliendo de la boca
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
      ctx.arc(
        ring.x + headShiftX * 0.6,
        ring.y + headShiftY * 0.6,
        radius,
        -0.7,
        0.9
      );
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = ring.color;
      ctx.stroke();
      ctx.restore();
    }

    // Dibujar notas musicales flotantes del silbido (♪ ♫ ♬ ♩)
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

      // Sombra y borde negro cartoon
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
