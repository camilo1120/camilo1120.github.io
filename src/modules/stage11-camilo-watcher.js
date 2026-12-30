// Stage 15. Animate registered parts of the original contact illustration.
import {createContactPuppet} from './contact-puppet.js';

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

const GAZE = { wa: [.45, -.58], li: [.96, -.42], gh: [.42, .8], ig: [.94, .61] };
const clamp = x => Math.max(-1, Math.min(1, x));
const smooth = x => x*x*(3-2*x);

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

  if (!section || !canvas || !fallbackImg) return null;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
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

  let puppet, lastDraw = 0, beatPhase = 0, boost = 0;
  let xLook = .45, yLook = -.58, lastChange = -1000;
  let hasDrawn = false;
  let isStageVisible = false, watcherRafId = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, until: 0, pending: false };
  // A direct review link should show Camilo even when mobile stacks the card
  // grid above the illustration. Stop aligning as soon as the visitor acts.
  if (location.hash === '#stage-11-contact' || location.hash === '#stage11-camilo-rig') {
    const guard = new AbortController();
    const stop = () => guard.abort();
    for (const type of ['pointerdown','touchstart','wheel','keydown','hashchange'])
      window.addEventListener(type,stop,{passive:true,signal:guard.signal});
    const align = () => {
      if (guard.signal.aborted) return;
      const board=section.querySelector('.stage11-stickers-board');
      const scroller=document.getElementById('portfolio-scroll-container');
      const inset=document.getElementById('mobile-game-hud')?.getBoundingClientRect().bottom || 0;
      if (board && scroller && inset>0) {
        const shelf=board.getBoundingClientRect();
        const figure=canvas.getBoundingClientRect();
        const top=Math.min(shelf.top,figure.top), bottom=Math.max(shelf.bottom,figure.bottom);
        const gap=innerHeight-inset-(bottom-top);
        // If both fit, show all four links with the character. On shorter
        // phones prioritize the figure, leaving the cards one swipe above.
        const delta=gap>=0 ? top-inset-gap/2 : figure.bottom-innerHeight+12;
        scroller.scrollBy({top:delta,behavior:'instant'});
        return;
      }
      const tall = section.getBoundingClientRect().height > innerHeight+10;
      (tall ? canvas : section).scrollIntoView({behavior:'instant',block:tall?'center':'start'});
    };
    requestAnimationFrame(align);
    document.fonts.ready.then(align);
    const timer = setTimeout(() => { align(); stop(); }, 1900);
    guard.signal.addEventListener('abort',() => clearTimeout(timer),{once:true});
  }
  const schedule = () => {
    if (!watcherRafId && puppet && isStageVisible && !document.hidden)
      watcherRafId = requestAnimationFrame(renderFrame);
  };
  const pause = () => {
    cancelAnimationFrame(watcherRafId);
    watcherRafId = lastDraw = 0;
    pointer.until = 0;
  };
  const fit = () => {
    const scale = Math.round(Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))*20)/20;
    if (canvas.width !== 400*scale || canvas.height !== 360*scale) {
      canvas.width = Math.round(400*scale);
      canvas.height = Math.round(360*scale);
      schedule();
    }
  };
  fit();
  window.addEventListener('resize', fit, {passive:true});
  // Share the fallback's decode. Keep the still visible until the first successful draw.
  const load = () => {
    if (!puppet && fallbackImg.naturalWidth) {
      puppet = createContactPuppet(fallbackImg);
      schedule();
    }
  };
  if (fallbackImg.complete) load();
  else fallbackImg.addEventListener('load', load, {once:true});

  section.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !isStageVisible || reduced.matches || isHoverLocked) return;
    pointer.clientX=e.clientX;
    pointer.clientY=e.clientY;
    pointer.pending=true;
    pointer.until = performance.now()+1250;
  }, {passive:true});
  section.addEventListener('pointerleave', () => { pointer.until=0; });

  function triggerBlink(now = performance.now()) {
    blinkStartAt = now;
    nextBlinkAt = now + 2600 + Math.random() * 2400;
  }

  function setGazeTarget(key, { fromHover = false, burstNotes = false } = {}) {
    const target = LINK_TARGETS[key];
    if (!target) return;
    if (activeKey !== key) lastChange = performance.now();
    activeKey = key;
    pointer.until = 0;
    schedule();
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

    if (burstNotes && !reduced.matches) {
      spawnWhistleBurst(4, target.accent);
      triggerBlink();
    }
    if (!fromHover) {
      lastAutoSwitch = performance.now();
    }
  }

  // The whistle uses a finite palette. Rasterize each glyph/colour once,
  // then scale its small sprite rather than stroke & lay out text per frame.
  const noteSprites = new Map();
  function noteSprite(glyph,color) {
    const key=glyph+color;
    if (!noteSprites.has(key)) {
      const tile=document.createElement('canvas');
      tile.width=tile.height=80;
      const brush=tile.getContext('2d');
      brush.font='900 48px "Chakra Petch",sans-serif';
      brush.textAlign='center';
      brush.textBaseline='middle';
      brush.lineJoin='round';
      brush.lineWidth=10;
      brush.strokeStyle='#090612';
      brush.strokeText(glyph,40,40);
      brush.fillStyle=color;
      brush.fillText(glyph,40,40);
      noteSprites.set(key,tile);
    }
    return noteSprites.get(key);
  }

  function spawnWhistleNote(customColor = null, fast = false) {
    const glyph = NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)];
    const color =
      customColor || NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
    const target = LINK_TARGETS[activeKey] || LINK_TARGETS.wa;

    if(whistleNotes.length>=20)whistleNotes.shift();
    if(airRings.length>=10)airRings.shift();
    whistleNotes.push({
      x: 212 + (Math.random() * 14 - 7),
      y: 145 + (Math.random() * 10 - 5),
      vx: (fast ? 1.55 : 0.95) + Math.random() * 0.75,
      vy: -(fast ? 1.25 : 0.78) - Math.random() * 0.55 + target.rayAngle * 0.7,
      sprite: noteSprite(glyph,color),
      size: 19 + Math.random() * 7,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: fast ? 78 : 105,
    });

    airRings.push({
      x: 193,
      y: 149,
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
    if (reduced.matches) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (!isStageVisible || document.hidden || reduced.matches) return;
        spawnWhistleNote(i % 2 === 0 ? accentColor : null, true);
      }, i * 75);
    }
  }

  // Síntesis Web Audio de un silbido humano alegre con vibrato LFO
  function playWhistleMelody() {
    const nowMs = performance.now();
    whistleBoostUntil = nowMs + 2600;
    lastChange = nowMs;
    schedule();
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
        if (!e.repeat) rigBox.click();
      }
    });
  }

  for (let i = 0; i < 3; i++) {
    spawnWhistleNote(NOTE_COLORS[i], false);
    whistleNotes[i].life = i * 28;
    whistleNotes[i].x += i * 26;
    whistleNotes[i].y -= i * 18;
  }

  function syncVisibility() {
    pause();
    if (isStageVisible && !document.hidden) {
      lastAutoSwitch = performance.now();
      nextBlinkAt = lastAutoSwitch + 1750;
      schedule();
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry=entries.at(-1);
      isStageVisible = entry.isIntersecting && entry.intersectionRatio >= .002;
      syncVisibility();
    }, {root:document.getElementById('portfolio-scroll-container'),threshold:.002}).observe(canvas);
  } else isStageVisible = true;
  document.addEventListener('visibilitychange',syncVisibility);
  reduced.addEventListener('change',syncVisibility);

  function renderFrame(now) {
    watcherRafId=0;
    if (!isStageVisible || document.hidden || !puppet) return;
    const still=reduced.matches;
    if (!still) {
      schedule();
      if (lastDraw && now-lastDraw < 1000/60-1) return;
    }
    const dt=lastDraw ? Math.min(50,now-lastDraw) : 1000/60;
    lastDraw=now;
    const frames=dt*.06;
    if (!still && !isHoverLocked && now-lastAutoSwitch>3600)
      setGazeTarget(LINK_ORDER[(currentLinkIdx+1)%LINK_ORDER.length]);
    if (!still && now>=nextBlinkAt) triggerBlink(now);
    const elapsed=now-blinkStartAt;
    blinkPhase=still||!blinkStartAt||elapsed<0||elapsed>=245 ? 0 :
      elapsed<81?smooth(elapsed/81):elapsed<116?1:1-smooth((elapsed-116)/129);
    const isBoosted=!still&&now<whistleBoostUntil;
    const target=LINK_TARGETS[activeKey];
    const [tx,ty]=GAZE[activeKey];
    const follow=!isHoverLocked && !still && now<pointer.until;
    // Eyes arrive first, head follows, the fringe settles last.
    if(follow&&pointer.pending){
      const r=canvas.getBoundingClientRect();
      pointer.x=clamp((pointer.clientX-r.left-r.width*.37)/(r.width*.58));
      pointer.y=clamp((pointer.clientY-r.top-r.height*.33)/(r.height*.46));
      pointer.pending=false;
    }
    const lead=still?1:1-Math.exp(-dt/62), settle=still?1:1-Math.exp(-dt/187);
    xLook+=((follow?pointer.x:tx)-xLook)*lead;
    yLook+=((follow?pointer.y:ty)-yLook)*lead;
    const tiltGoal=follow?yLook*.06:target.targetTilt*.72;
    const lag=tiltGoal-curTilt;
    curTilt+=lag*settle;
    curLeanX+=((follow?xLook*5:target.targetLeanX)-curLeanX)*settle;
    curBobY+=((follow?yLook*4:target.targetBobY)-curBobY)*settle;
    curRayAngle+=(target.rayAngle-curRayAngle)*settle;
    if (!still && now-lastNoteSpawn>(isBoosted?240:600)) {
      lastNoteSpawn=now;
      spawnWhistleNote(Math.random()>.45?target.accent:null,isBoosted);
    }
    boost+=((isBoosted?1:0)-boost)*(1-Math.exp(-dt/140));
    if(!still) beatPhase=(beatPhase+dt*.001*(4.2+boost*3.2))%(2*Math.PI);
    const beatSin=still?0:Math.sin(beatPhase);
    const t=still?0:now*.001;
    const breath=still?0:Math.sin(t*2.4);
    const p=still?1:Math.min(1,Math.max(0,(now-lastChange)/580));
    const spring=Math.sin(p*Math.PI)*Math.exp(-p*1.22);
    const click=still?0:Math.max(0,(clickBounceUntil-now)/520);
    const tap=Math.sin(click*Math.PI*2)*click;
    const headShiftX=curLeanX*.27;
    const headShiftY=curBobY*.22+Math.abs(beatSin)*1.6;
    ctx.setTransform(canvas.width/400,0,0,canvas.height/360,0,0);
    ctx.clearRect(0,0,400,360);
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

    puppet(ctx,{
      t,beat:beatSin*(1+.35*boost),breath,gazeX:xLook,gazeY:yLook,
      blink:blinkPhase,brow:2.1*spring+.25*boost,
      tilt:curTilt+.026*beatSin+.02*tap,sway:headShiftX,bob:headShiftY,tap,
      drag:still?0:clamp(lag*8+.65*Math.cos(beatPhase)+tap),
      accent:target.accent,sweep:p*2-1,shine:spring,
      whistle:isBoosted && now>whistleBoostUntil-2590 && now<whistleBoostUntil-1430 ? 1:0
    });
    if (!hasDrawn) { fallbackImg.classList.add('is-canvas-ready'); hasDrawn=true; }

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

    if (still) return;

    // Anillos de aire de silbido saliendo de la boca
    for (let i = airRings.length - 1; i >= 0; i--) {
      const ring = airRings[i];
      ring.life += frames;
      if (ring.life >= ring.maxLife) {
        airRings.splice(i, 1);
        continue;
      }
      const p = ring.life / ring.maxLife;
      ring.x += ring.vx*frames;
      ring.y += ring.vy*frames;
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
      n.life += frames;
      if (n.life >= n.maxLife) {
        whistleNotes.splice(i, 1);
        continue;
      }
      const p = n.life / n.maxLife;
      n.x += n.vx*frames;
      n.y += (n.vy + Math.sin(t * 5 + n.phase) * 0.42)*frames;

      const fadeIn = Math.min(1, n.life / 10);
      const fadeOut = 1 - Math.pow(p, 1.6);
      const alpha = fadeIn * fadeOut;
      const scale = 0.85 + Math.sin(p * Math.PI) * 0.3;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(n.x, n.y);
      ctx.rotate(Math.sin(t * 4 + n.phase) * 0.22);
      const radius = n.size*scale*20/24;
      ctx.drawImage(n.sprite,-radius,-radius,radius*2,radius*2);
      ctx.restore();
    }
  }

  setGazeTarget('wa', { fromHover: false, burstNotes: false });
  schedule();

  return {
    setGazeTarget,
    playWhistleMelody,
  };
}
