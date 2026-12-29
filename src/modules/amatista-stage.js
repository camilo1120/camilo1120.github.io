import { createPortrait } from "./amatista-renderer.js";
import { period, blinkAt, presenceAt } from "./amatista-motion.js";
import { NokiaMirror } from "./nokia-mirror.js";

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const initialView = () => ({ time: 0, trackX: 0, trackY: 0, zoom: 1, FX: 0, FY: 0, force: 0 });

export class AmatistaStage {
  constructor(stage, sound) {
    this.stage = stage;
    const find = id => stage.querySelector("#" + id);
    this.canvas = find("amatista-canvas");
    this.pause = find("amatista-pause");
    this.hint = find("amatista-hint");
    this.status = find("amatista-state");
    this.reset = find("amatista-reset");
    this.plus = find("amatista-more");
    this.minus = find("amatista-less");
    this.mirrorKey = find("btn-knight-ascii-mirror");
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.paused = this.motion.matches;
    this.view = initialView();
    this.aim = { ...this.view };
    this.released = 0;
    this.frame = 0;
    this.mirror = new NokiaMirror({
      stageEl: stage, canvasEl: find("nokia-canvas"), soundEngine: sound,
      portraitFrame: () => {
        // Keep the portrait legible even if the shutter lands inside a dissolve.
        if (this.renderer && this.renderer.draw({ ...this.view, blink: 0, presence: 1 })) return this.canvas;
        return this.stage.querySelector(".am-preview");
      },
      onActiveChange: (active, paired) => {
        stage.classList.toggle("am-paired", !!paired);
        stage.classList.toggle("is-nokia", active);
        this.sync();
        this.translate();
      },
    });
    this.tick = this.tick.bind(this);
    this.interactions(sound);
    this.motion.addEventListener("change", () => this.setPause(this.motion.matches));
    window.addEventListener("portfolio-lang-change", () => {
      this.translate();
      // Previous stages reflow during translation. Keep the portrait and camera
      // controls in view only if this was the active stage before that reflow.
      if (this.centered) requestAnimationFrame(() => {
        stage.scrollIntoView({ behavior: "instant", block: "start" });
      });
    });
    this.translate();
    this.observer = new IntersectionObserver(entries => {
      const entry = entries.at(-1);
      this.centered = entry.intersectionRatio >= .65;
      const wasVisible = this.inView;
      this.inView = entry.isIntersecting && entry.intersectionRatio >= .08;
      if (!this.inView && this.mirror.active) this.mirror.stop();
      if (wasVisible !== this.inView) this.sync();
    }, { threshold: [0,.08,.65] });
    this.observer.observe(stage);
    document.addEventListener("visibilitychange", () => this.sync());
    window.addEventListener("pagehide", () => {
      if (this.mirror.active) this.mirror.stop();
      this.suspend();
    });
    window.addEventListener("pageshow", () => this.sync());
    this.resize = new ResizeObserver(() => this.invalidate());
    this.resize.observe(this.canvas);
    this.canvas.addEventListener("webglcontextlost", e => {
      e.preventDefault();
      this.suspend();
      this.renderer = null;
      this.phase("fallback");
    });
    this.canvas.addEventListener("webglcontextrestored", () => {
      this.phase("waiting");
      this.sync();
    });
  }

  get enabled() {
    return this.inView && !document.hidden && (!this.mirror.active || this.mirror.paired);
  }

  phase(state) {
    this.stage.dataset.portrait = state;
    this.translate();
  }

  translate() {
    const en = document.documentElement.lang === "en";
    const text = (es, eng) => en ? eng : es;
    const state = this.stage.dataset.portrait;
    this.pause.setAttribute("aria-pressed", String(this.paused));
    this.pause.querySelector("span").textContent = this.paused ? text("REANUDAR", "RESUME") : text("PAUSA", "PAUSE");
    this.mirrorKey.querySelector("span").textContent = this.mirror.active
      ? text("VOLVER A AMATISTA", "BACK TO AMATISTA") : text("ESPEJO NOKIA", "NOKIA MIRROR");
    this.mirrorKey.title = this.mirror.active ? text("Cerrar el espejo", "Close the mirror")
      : text("Cámara opcional · Procesamiento local", "Optional camera · Local processing");
    this.hint.textContent = text("Arrastra para girar · Pulsa para dispersar la luz", "Drag to orbit · Press to scatter the light");
    this.status.textContent = state === "fallback" ? text("Vista fija · El retrato interactivo requiere WebGL 2", "Still view · The interactive portrait needs WebGL 2")
      : state === "loading" ? text("Cargando retrato 3D…", "Loading 3D portrait…") : "";
    for (const [key, label] of [
      [this.plus, text("Acercar", "Zoom in")], [this.minus, text("Alejar", "Zoom out")],
      [this.reset, text("Restablecer vista", "Reset view") + " (R)"],
    ]) {
      key.title = label;
      key.setAttribute("aria-label", label);
    }
  }

  async prepare() {
    this.phase("loading");
    try {
      if (!this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false,
        stencil: false, powerPreference: "high-performance" })) throw Error("WebGL 2");
      if (!this.bytes) {
        const response = await fetch(import.meta.env.BASE_URL + "assets/amatista/compilo-amatista.bin");
        if (!response.ok) throw Error("Portrait data " + response.status);
        this.bytes = new Uint8Array(await response.arrayBuffer());
      }
      if (!this.enabled) { this.phase("waiting"); return; }
      this.renderer = createPortrait(this.canvas, this.bytes);
      this.sync();
    } catch (error) {
      this.phase("fallback");
      console.warn("Amatista ·", error);
    }
  }

  suspend() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
    this.pointer = null;
    this.aim.force = 0;
  }

  sync() {
    this.suspend();
    if (!this.enabled) return;
    if (this.renderer) this.invalidate();
    else if (this.stage.dataset.portrait === "waiting") this.prepare();
  }

  invalidate() {
    if (this.enabled && this.renderer && !this.frame) this.frame = requestAnimationFrame(this.tick);
  }

  tick(stamp) {
    this.frame = 0;
    if (!this.enabled || !this.renderer) return;
    const dt = this.last ? clamp((stamp - this.last) / 1000, 0, .075) : 0;
    this.last = stamp;
    const v = this.view, aim = this.aim;
    if (!this.paused) {
      v.time = (v.time + dt) % period;
      const ease = 1 - Math.exp(-dt * 6.5);
      if (this.pointer == null && stamp - this.released > 2500) {
        aim.trackX *= 1 - ease * .35;
        aim.trackY *= 1 - ease * .35;
      }
      for (const k of ["trackX", "trackY", "force", "zoom"]) v[k] += (aim[k] - v[k]) * ease;
      if (this.pointer == null) aim.force *= Math.exp(-dt * 2);
    }
    v.blink = this.paused ? 0 : blinkAt(v.time);
    v.presence = this.paused ? 1 : presenceAt(v.time);
    try {
      const ok = this.renderer.draw(v);
      if (ok && this.stage.dataset.portrait !== "ready") this.phase("ready");
    } catch (err) {
      this.renderer = null;
      this.phase("fallback");
      console.warn("Amatista ·", err);
      return;
    }
    if (!this.paused) this.invalidate();
  }

  setPause(value) {
    // Resume from a settled portrait instead of flashing back to a closed eye
    // or the empty part of the loop after a pause or a reduced-motion visit.
    if (!value && this.paused) {
      const t = this.view.time;
      if (presenceAt(t) < 1) this.view.time = 1.8;
      else if (blinkAt(t) > 0) this.view.time = t < 5 ? 3.72 : 8.43;
    }
    this.paused = value;
    this.translate();
    this.sync();
  }

  interactions(sound) {
    const canvas = this.canvas;
    const reset = () => {
      this.view = initialView();
      this.aim = { ...this.view };
      this.last = 0;
      this.invalidate();
    };
    const zoom = ratio => {
      this.aim.zoom = clamp(this.aim.zoom * ratio, .87, 1.65);
      if (this.paused) this.view.zoom = this.aim.zoom;
      this.invalidate();
    };
    const orbit = (x, y) => {
      this.aim.trackX = clamp(x, -.19, .19);
      this.aim.trackY = clamp(y, -.12, .12);
      if (this.paused) {
        this.view.trackX = this.aim.trackX;
        this.view.trackY = this.aim.trackY;
      }
      this.released = performance.now();
      this.invalidate();
    };
    const point = e => {
      const r = canvas.getBoundingClientRect();
      const ratio = r.width / r.height;
      const lensWidth = clamp(16 / 9 / ratio, 1, 1.88);
      const narrow = clamp((1.52 - ratio) / .88, 0, 1);
      const k = 1.58 / (this.view.zoom * lensWidth);
      this.view.FX = ((e.clientX - r.left) / r.width - .5) * k + .08 + .079 * narrow;
      this.view.FY = (.5 - (e.clientY - r.top) / r.height) * k / ratio + .09 - .048 * narrow;
    };
    for (const [btn, fn] of [[this.pause, () => this.setPause(!this.paused)],
      [this.reset, reset], [this.plus, () => zoom(1.12)], [this.minus, () => zoom(1 / 1.12)]]) {
      btn.addEventListener("click", () => { sound?.playKeyDown?.("Enter"); fn(); });
    }
    canvas.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0) return;
      this.pointer = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      this.origin = { x: e.clientX, y: e.clientY, yaw: this.aim.trackX, pitch: this.aim.trackY };
      point(e);
      this.aim.force = 1;
      if (this.paused) this.view.force = 1;
      this.invalidate();
    });
    canvas.addEventListener("pointermove", e => {
      if (e.pointerId !== this.pointer) return;
      const o = this.origin;
      point(e);
      orbit(o.yaw + (e.clientX-o.x)*.56/canvas.clientWidth, o.pitch + (o.y-e.clientY)*.32/canvas.clientHeight);
    });
    const release = e => {
      if (e.pointerId !== this.pointer) return;
      this.pointer = null;
      this.released = performance.now();
      if (this.paused) {
        this.view.force = this.aim.force = 0;
        this.invalidate();
      }
    };
    for (const type of ["pointercancel", "lostpointercapture", "pointerup"]) canvas.addEventListener(type, release);
    canvas.addEventListener("wheel", e => {
      // Ordinary wheel and vertical swipes must remain available for stage navigation.
      if (!e.shiftKey || e.ctrlKey) return;
      e.preventDefault();
      zoom(Math.exp(-(e.deltaY || e.deltaX) * .001));
    }, { passive: false });
    canvas.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      switch (e.code) {
        case "Space": if (!e.repeat) this.setPause(!this.paused); break;
        case "KeyR": reset(); break;
        case "Equal": case "NumpadAdd": zoom(1.12); break;
        case "Minus": case "NumpadSubtract": zoom(1 / 1.12); break;
        case "ArrowLeft": case "ArrowRight":
          orbit(this.aim.trackX + (e.code === "ArrowRight" ? .055 : -.055), this.aim.trackY); break;
        default: return;
      }
      e.preventDefault();
      e.stopPropagation();
    });
  }
}
