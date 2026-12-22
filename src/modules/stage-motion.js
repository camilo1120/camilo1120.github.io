// Presentation enhancements for stages 02–15. No frame loop runs here.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const pending = new WeakMap();

function reveal(el, dy = 9, delay = 0) {
  if (!el || !el.animate || reduce.matches || document.hidden) return;
  pending.get(el)?.cancel();
  const effect = el.animate([
    { opacity: .32, translate: "0 " + dy + "px" },
    { opacity: 1, translate: "0 0" },
  ], { duration: 330, delay, fill: "backwards", easing: "cubic-bezier(.2,.8,.24,1)" });
  pending.set(el, effect);
}

const entrances = {
  "stage-03-persona-hub": ".p5-apps-logo-strip > button",
  "stage-07-petdex": ".stage07-headline-col, .service-card-body",
  "stage-ai-arsenal": ".stage07-headline-col, .arsenal-kpi-box",
  "stage-09-crt-tv": "#crt-info-cat, #crt-info-title, #crt-info-desc",
  "stage-08-packaging-lab": "#stage08-giant-title, #stage08-description, #stage08-specs-pills",
  "stage-09-gallery": ".stage09-header, .stage09-contact-footer",
  "stage-02-lofi-room": ".game-prompt-pill",
  "stage-06-moon-assistant": "#moon-chat-feed, #moon-chat-input",
  "stage-boombox-deck": "#boombox-track-title, #boombox-track-subtitle",
  "stage-pokemon-petdex": ".pokemon-controls-col, .pokemon-dialog-box",
  "stage-04-exodo-hermes": ".exodo-main-verse, .exodo-telemetry-card",
  "stage-05-knight-ascii": ".knight-ctrl-chip",
  "stage-14-levitating-logos": ".lev-header, .lev-inspector",
  "stage-11-contact": ".holo-contact-sticker",
};

function onChange(target, fn) {
  if (!target) return;
  new MutationObserver(fn).observe(target, { childList: true, characterData: true, subtree: true });
}

export function setupStageMotion(sections, jumpToStage, getDestination) {
  const visible = new Set();
  const shown = new WeakSet();
  const pause = el => el.classList.toggle("stage-away", document.hidden || !visible.has(el));
  const enter = el => {
    visible.add(el);
    if (getDestination() && getDestination() !== el) return;
    pause(el);
    if (shown.has(el)) return;
    shown.add(el);
    if (el.id === "stage-07-petdex" || el.id === "stage-ai-arsenal") {
      import("./service-art.js").then(({ decorate }) => decorate(el, jumpToStage));
    }
    const selector = entrances[el.id];
    if (selector) el.querySelectorAll(selector).forEach((child, i) => reveal(child, 11, i * 25));
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) enter(e.target);
        else {
          visible.delete(e.target);
          pause(e.target);
        }
      }
    });
    sections.forEach(el => { pause(el); observer.observe(el); });
  } else sections.forEach(enter);
  document.addEventListener("visibilitychange", () => sections.forEach(pause));

  // Content changes, including keyboard navigation, use the same feedback.
  for (const id of ["crt-info-title", "stage08-giant-title", "stage09-hover-title",
    "lofi-mode-status", "boombox-track-title", "pokemon-dex-name", "stage11-bubble-text"]) {
    const target = document.getElementById(id);
    const section = target?.closest("section");
    onChange(target, () => { if (visible.has(section)) reveal(target, 6); });
  }
  const sticker = document.getElementById("btn-stage11-copy-email");
  sticker?.addEventListener("click", () => reveal(sticker, 4));

  const controls = document.querySelectorAll("[data-knight-physics], [data-knight-render]");
  controls.forEach(btn => {
    const sync = () => btn.setAttribute("aria-pressed", String(btn.classList.contains("is-active")));
    new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ["class"] });
    sync();
    btn.addEventListener("click", () => reveal(btn, -4));
  });

  const marks = document.getElementById("stage-14-levitating-logos");
  marks?.querySelectorAll("[data-logo-filter]").forEach(btn => {
    btn.addEventListener("click", () => queueMicrotask(() => {
      if (reduce.matches || document.querySelector("#btn-logos-pause")?.getAttribute("aria-pressed") === "true") return;
      marks.querySelectorAll(".lev-logo-card:not([hidden]) canvas")
        .forEach((item, i) => reveal(item, 7, Math.min(i * 12, 134)));
    }));
  });
  return () => visible.forEach(enter);
}
