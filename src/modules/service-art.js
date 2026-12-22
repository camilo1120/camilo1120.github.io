// Original line illustrations. All geometry inherits the service's ink color.
const drawings = {
  "01": `<circle cx="55" cy="58" r="39" fill="#100c1f"/><circle cx="55" cy="58" r="29"/><circle cx="55" cy="58" r="18"/><circle fill="currentColor" cx="55" cy="58" r="7"/>
    <g class="sc-part"><path d="M55 58 94 19" stroke="#0c0916" stroke-width="10"/><path d="M55 58 94 19" stroke="#fff"/><path d="m76 36 4-17 17-14-2 15 15 1-18 15z" fill="currentColor"/></g>
    <path d="M17 18v12M11 24h12m68 55v14m-7-7h14" stroke="#fff"/>`,
  "02": `<g transform="rotate(-19 58 56)">
    <path d="M23 60h15l7 28H31z" fill="currentColor"/><path d="M10 39h33v28H10z" fill="#fcf8ed" stroke="#0d0a19"/>
    <path d="M40 39 80 18v70L40 67Z" fill="currentColor"/><ellipse cx="80" cy="53" rx="11" ry="35" fill="#0d0a19"/><ellipse cx="78" cy="53" rx="4" ry="12" fill="#fff"/>
    <path d="M19 45h13m-13 7h8" stroke="#0d0a19"/>
    <g class="sc-part" stroke="#fff"><path d="m96 42 10-8m-9 18h13M96 62l10 8"/></g></g>`,
  "03": `<g transform="rotate(-8 54 55)">
    <rect x="12" y="43" width="86" height="53" rx="5" fill="#100c1f"/>
    <path d="M12 43h86v12H12z" fill="currentColor"/>
    <g class="sc-part"><path d="M12 43 9 29l81-23 4 14Z" fill="currentColor"/><path d="m19 28 12 10m8-16 12 10m8-16 12 10m7-16 11 10" stroke-width="7" stroke="#100c1f"/></g>
    <path d="M47 64v22l20-11Z" stroke="#fff" fill="#fff"/><path d="M20 88h10m48-24h11"/></g>`,
  "04": `<path d="m56 24 34 17-34 17-34-17Z" fill="#100c1f"/>
    <path d="m22 41 34 17v42L22 82Z" fill="currentColor"/><path d="m56 58 34-17v41l-34 18Z" fill="#100c1f"/>
    <g class="sc-part" stroke="#fff"><path d="M56 58 43 71 9 54l13-13M56 58l13 13 34-17-13-13" fill="#100c1f"/></g>
    <path d="m56 42 0-34m-11 11L56 8l11 11M19 18v10m-5-5h10m63 3h10m-5-5v10"/>`,
  "05": `<path d="M18 21h29v33h45M18 86h29V54m29 0v32H61" stroke="#fff"/><rect x="9" y="13" width="18" height="18" fill="currentColor"/>
    <rect x="9" y="77" width="18" height="18" fill="#100c1f"/><circle cx="92" cy="54" r="10" fill="currentColor"/><path d="M31 54l16-16 16 16-16 16Z" fill="#100c1f"/>
    <g class="sc-part"><path d="m82 7 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#fff" stroke="#fff"/></g>`,
  "06": `<path d="M40 42h57v37H84v14L68 79H40Z" fill="currentColor"/>
    <g class="sc-part"><path d="M10 19h69v43H41L23 76V62H10Z" stroke="#fff" fill="#100c1f"/>
    <path d="m29 34-8 7 8 7m29-14 8 7-8 7M48 29l-9 24"/></g>`,
};
const routes = {
  "01": ["stage-03-persona-hub", "Ver perfil", "View profile"],
  "02": ["stage-09-gallery", "Ver premios", "View awards"],
  "03": ["stage-09-crt-tv", "Ver reels", "Watch reels"],
  "04": ["stage-08-packaging-lab", "Ver empaques", "View packaging"],
};

export function decorate(section, jump) {
  const labels = [];
  const sync = () => labels.forEach(([button, text, es, en, title]) => {
    text.textContent = document.documentElement.lang === "en" ? en : es;
    button.setAttribute("aria-label", text.textContent + " · " + title.textContent);
  });
  section.querySelectorAll("[data-service-card]").forEach(card => {
    const key = card.dataset.serviceCard;
    card.removeAttribute("tabindex");
    if (!drawings[key]) return;
    const art = document.createElement("div");
    art.className = "service-ink";
    art.setAttribute("aria-hidden", "true");
    art.innerHTML = `<svg viewBox="0 0 112 112" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${drawings[key]}</svg>`;
    card.querySelector(".service-card-body").append(art);
    card.classList.add("has-ink");
    if (!routes[key]) return;
    const [id, es, en] = routes[key];
    const btn = document.createElement("button");
    btn.className = "service-open";
    btn.type = "button";
    btn.innerHTML = '<span></span><b aria-hidden="true">↗</b>';
    labels.push([btn, btn.firstChild, es, en, card.querySelector(".service-title")]);
    card.classList.remove("is-active");
    card.append(btn);
    btn.addEventListener("click", () => {
      const destination = document.getElementById(id);
      if (!destination) return;
      jump(destination);
      if (key === "01") {
        const control = destination.querySelector('[data-p5-cmd="gun"]');
        if (control) control.focus({ preventScroll: true });
      } else {
        destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      }
    });
  });
  sync();
  window.addEventListener("portfolio-lang-change", sync);
}

