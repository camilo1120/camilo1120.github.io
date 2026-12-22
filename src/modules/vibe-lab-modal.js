/**
 * VIBE CODER LIVE SANDBOX (invocado limpiamente desde la Tarjeta 05 de Stage 03)
 * + MODO VIP PERSONALIZADO POR EMPRESA (?for=Ogilvy, ?for=Ktronix, ?for=Alkosto)
 * Cero botones flotantes en el riel: 100% discreto y a demanda.
 */

function sanitizeCompanyName(raw) {
  return String(raw || "")
    .replace(/[<>"'`]/g, "")
    .trim()
    .slice(0, 36);
}

export function initAudit10Upgrades({ soundEngine } = {}) {
  // 1. Modo VIP Personalizado por URL (?for=Ogilvy / ?for=Ktronix) — invisible si no hay parámetro
  let vipCompany = "";
  try {
    const params = new URLSearchParams(window.location.search);
    vipCompany = sanitizeCompanyName(params.get("for") || "");
  } catch (_e) {
    vipCompany = "";
  }

  if (vipCompany) {
    window.__vipCompany = vipCompany;
    const heroBrand = document.querySelector(".game-title-cluster");
    if (heroBrand && !document.getElementById("vip-company-banner")) {
      const banner = document.createElement("div");
      banner.id = "vip-company-banner";
      banner.className = "vip-company-banner";
      const isEn = document.documentElement.lang === "en";
      banner.textContent = isEn
        ? `★ VIP DECK PREPARED FOR ${vipCompany.toUpperCase()}`
        : `★ PORTAFOLIO PREPARADO PARA ${vipCompany.toUpperCase()}`;
      heroBrand.appendChild(banner);
    }

    const moonWelcome = document.querySelector(".moon-chat-bubble p");
    if (moonWelcome && !moonWelcome.dataset.vipInjected) {
      moonWelcome.dataset.vipInjected = "1";
      const isEn = document.documentElement.lang === "en";
      moonWelcome.textContent = isEn
        ? `Welcome ${vipCompany} team! I'm MOON, the AI assistant built by Camilo Álvarez. Ask me anything about his 3D work, Premios Élite awards (Ktronix & Alkosto) or how he can add value to ${vipCompany}.`
        : `¡Hola equipo de ${vipCompany}! Soy MOON, la asistente IA creada por Camilo Álvarez. Pregúntame sobre sus casos 3D, Premios Élite (Ktronix & Alkosto) o cómo puede aportar valor a ${vipCompany}.`;
    }
  }

  // 2. Modal Interactivo "VIBE CODING EN VIVO: PROMPT → PRODUCTO" (solo al hacer clic en Tarjeta 05)
  const triggerBtn = document.getElementById("btn-open-vibe-sandbox");
  let modal = null;
  let activeTab = "roi";

  const PROMPTS = {
    roi: {
      prompt: `> Crea una calculadora ejecutiva de impacto ROI para campañas BTL & Digital\n> Benchmark real: Premios Élite (Ktronix 2024 · Alkosto 2025)`,
      pipeline: ["Google Antigravity", "Three.js + UX", "QA Playwright"],
    },
    brief: {
      prompt: `> Construye un generador de Brief Express de 3 clics con envío directo a WhatsApp\n> Incluye Asesorías 1:1 con IA, Campañas 360°, 3D y Vibe Coding`,
      pipeline: ["Prompting Estructurado", "CRO Funnel", "WhatsApp API"],
    },
    qr: {
      prompt: `> Diseña un Menú QR interactivo para restaurante con carrito y pedido a WhatsApp\n> Cero fricción móvil · Arquitectura ligera sin servidor`,
      pipeline: ["Vibe Coding PWA", "Mobile-First UI", "Zero-Backend"],
    },
  };

  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "vibe-sandbox-modal";
    modal.className = "vibe-modal-backdrop";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Demo interactiva Vibe Coding en Vivo");

    modal.innerHTML = `
      <div class="vibe-sandbox-card">
        <div class="vibe-sb-head">
          <div class="vibe-sb-brand">
            <span class="vibe-sb-pill">⚡ VIBE CODING LIVE LAB</span>
            <strong>DE PROMPT A PRODUCTO FUNCIONAL EN SEGUNDOS</strong>
          </div>
          <button type="button" id="btn-close-vibe-sb" class="vibe-close-x">✕ ESC</button>
        </div>

        <div class="vibe-sb-tabs" role="tablist">
          <button type="button" class="vibe-sb-tab is-active" data-vibe-tab="roi">01 · Calculadora ROI BTL</button>
          <button type="button" class="vibe-sb-tab" data-vibe-tab="brief">02 · Brief Express → WhatsApp</button>
          <button type="button" class="vibe-sb-tab" data-vibe-tab="qr">03 · Menú QR Interactivo</button>
        </div>

        <div class="vibe-sb-body">
          <div class="vibe-sb-code-col">
            <div class="vibe-terminal-label">PROMPT + ORQUESTACIÓN AGÉNTICA</div>
            <pre id="vibe-prompt-code" class="vibe-terminal-pre"></pre>
            <div id="vibe-pipeline-chips" class="vibe-pipeline-row"></div>
            <div class="vibe-speedometer">
              <div class="vibe-spd-row"><span>Flujo Tradicional (4 roles)</span><strong>5–6 semanas</strong></div>
              <div class="vibe-spd-bar"><span style="width:94%;background:#f43f5e"></span></div>
              <div class="vibe-spd-row"><span>Flujo Camilo (Vibe Coding + IA)</span><strong style="color:#4ade80">4–7 días · QA Auto</strong></div>
              <div class="vibe-spd-bar"><span style="width:24%;background:#4ade80"></span></div>
            </div>
          </div>
          <div id="vibe-live-preview" class="vibe-sb-preview-col"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector("#btn-close-vibe-sb")?.addEventListener("click", closeModal);
    modal.addEventListener("keydown", event => {
      const items = [...modal.querySelectorAll("button:not(:disabled),input,select,textarea,a[href]")].filter(el => el.getClientRects().length);
      if (event.key === "Tab" && event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (event.key === "Tab" && !event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0]?.focus();
      }
      if (event.key === "Escape") {
        event.stopPropagation();
        closeModal();
      }
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.hidden) closeModal();
    });

    modal.querySelectorAll("[data-vibe-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        soundEngine?.playKeyDown("Enter");
        renderTab(btn.getAttribute("data-vibe-tab") || "roi");
      });
    });

    return modal;
  }

  function closeModal() {
    if (modal) modal.hidden = true;
    triggerBtn?.focus({ preventScroll: true });
  }

  function renderTab(tabId) {
    activeTab = tabId;
    const m = ensureModal();
    const cfg = PROMPTS[tabId] || PROMPTS.roi;

    m.querySelectorAll("[data-vibe-tab]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-vibe-tab") === tabId);
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(b.dataset.vibeTab === tabId));
    });

    m.querySelector(".vibe-sb-tab.is-active")?.focus({ preventScroll: true });
    const pre = m.querySelector("#vibe-prompt-code");
    const pipes = m.querySelector("#vibe-pipeline-chips");
    const preview = m.querySelector("#vibe-live-preview");
    if (pre) pre.textContent = cfg.prompt;
    if (pipes) {
      pipes.innerHTML = cfg.pipeline.map((p) => `<span class="vibe-pipe-chip">✓ ${p}</span>`).join("");
    }
    if (!preview) return;

    if (tabId === "roi") {
      preview.innerHTML = `
        <div class="vibe-mini-app">
          <h4>📊 Simulador ROI · Activación BTL + VFX</h4>
          <label class="vibe-field">Presupuesto Campaña (USD): <strong id="roi-budget-val">$4,000</strong>
            <input type="range" id="roi-budget" min="1000" max="20000" step="500" value="4000" />
          </label>
          <label class="vibe-field">Retención Creativa VFX / 3D: <strong id="roi-lift-val">+42%</strong>
            <input type="range" id="roi-lift" min="15" max="80" step="1" value="42" />
          </label>
          <div class="vibe-roi-grid">
            <div class="vibe-roi-kpi"><span>IMPACTO ESTIMADO</span><strong id="roi-reach">198,000</strong></div>
            <div class="vibe-roi-kpi"><span>LEADS CALIFICADOS</span><strong id="roi-leads">1,420</strong></div>
            <div class="vibe-roi-kpi"><span>ROAS PROYECTADO</span><strong id="roi-roas" style="color:#4ade80">4.6x</strong></div>
          </div>
        </div>
      `;
      const bIn = preview.querySelector("#roi-budget");
      const lIn = preview.querySelector("#roi-lift");
      const calc = () => {
        const b = Number(bIn.value);
        const l = Number(lIn.value);
        preview.querySelector("#roi-budget-val").textContent = `$${b.toLocaleString("en-US")}`;
        preview.querySelector("#roi-lift-val").textContent = `+${l}%`;
        preview.querySelector("#roi-reach").textContent = Math.round(b * 34 * (1 + l / 100)).toLocaleString("en-US");
        preview.querySelector("#roi-leads").textContent = Math.round(b * 0.25 * (1 + l / 100)).toLocaleString("en-US");
        preview.querySelector("#roi-roas").textContent = `${(2.8 + (l / 100) * 4.2).toFixed(1)}x`;
      };
      bIn.addEventListener("input", calc);
      lIn.addEventListener("input", calc);
      calc();
    } else if (tabId === "brief") {
      let need = "Asesoría Personalizada IA 1:1";
      let when = "Esta semana";
      preview.innerHTML = `
        <div class="vibe-mini-app">
          <h4>⚡ Generador de Brief Express (3 clics)</h4>
          <div class="vibe-field">1. ¿Qué necesitas?
            <div class="vibe-chip-select" id="brief-need">
              <button type="button" class="vibe-sel-chip is-active" data-v="Asesoría Personalizada IA 1:1">Asesoría IA 1:1</button>
              <button type="button" class="vibe-sel-chip" data-v="Campaña 360° & 3D">Campaña 360° & 3D</button>
              <button type="button" class="vibe-sel-chip" data-v="Web Interactiva + Vibe Coding">Web + Vibe Coding</button>
              <button type="button" class="vibe-sel-chip" data-v="Contratación Full-Time">Contratación</button>
            </div>
          </div>
          <div class="vibe-field">2. ¿Para cuándo?
            <div class="vibe-chip-select" id="brief-when">
              <button type="button" class="vibe-sel-chip is-active" data-v="Esta semana">Esta semana</button>
              <button type="button" class="vibe-sel-chip" data-v="Este mes">Este mes</button>
              <button type="button" class="vibe-sel-chip" data-v="Explorando opciones">Explorando</button>
            </div>
          </div>
          <div class="vibe-brief-preview" id="brief-output"></div>
          <a id="brief-wa-link" class="stage07-util-pill stage07-util-pill--accent" target="_blank" rel="noopener noreferrer" style="text-decoration:none;justify-content:center;">
            💬 ENVIAR BRIEF A WHATSAPP DE CAMILO ↗
          </a>
        </div>
      `;
      const sync = () => {
        const companyPart = vipCompany ? ` (Equipo ${vipCompany})` : "";
        const msg = `Hola Camilo${companyPart}, vi tu portafolio y me interesa: ${need}. Tiempo estimado: ${when}. ¿Agendamos una llamada?`;
        preview.querySelector("#brief-output").textContent = msg;
        preview.querySelector("#brief-wa-link").href = `https://wa.me/573138020261?text=${encodeURIComponent(msg)}`;
      };
      preview.querySelectorAll("#brief-need .vibe-sel-chip").forEach((b) =>
        b.addEventListener("click", () => {
          preview.querySelectorAll("#brief-need .vibe-sel-chip").forEach((x) => x.classList.remove("is-active"));
          b.classList.add("is-active");
          need = b.dataset.v;
          sync();
        })
      );
      preview.querySelectorAll("#brief-when .vibe-sel-chip").forEach((b) =>
        b.addEventListener("click", () => {
          preview.querySelectorAll("#brief-when .vibe-sel-chip").forEach((x) => x.classList.remove("is-active"));
          b.classList.add("is-active");
          when = b.dataset.v;
          sync();
        })
      );
      sync();
    } else {
      const cart = { burger: 1, soda: 1, fries: 0 };
      const items = [
        { k: "burger", n: "🍔 Chevo Lechona Burger", p: 24000 },
        { k: "soda", n: "🥤 Limonada Cerezada", p: 9000 },
        { k: "fries", n: "🍟 Papas Criollas Trufa", p: 12000 },
      ];
      preview.innerHTML = `
        <div class="vibe-mini-app">
          <h4>📱 Demo Menú QR Interactivo</h4>
          <div class="vibe-qr-list" id="qr-list"></div>
          <div class="vibe-qr-total"><span>Total Pedido:</span><strong id="qr-total">$33.000 COP</strong></div>
          <a id="qr-wa-btn" class="stage07-util-pill stage07-util-pill--accent" target="_blank" rel="noopener noreferrer" style="text-decoration:none;justify-content:center;">
            🚀 SIMULAR PEDIDO POR WHATSAPP ↗
          </a>
        </div>
      `;
      const renderQr = () => {
        const list = preview.querySelector("#qr-list");
        let total = 0;
        const lines = [];
        list.innerHTML = items
          .map((it) => {
            const q = cart[it.k];
            total += q * it.p;
            if (q > 0) lines.push(`${q}x ${it.n}`);
            return `<div class="vibe-qr-row"><span>${it.n} · $${it.p.toLocaleString("es-CO")}</span>
              <span class="vibe-qr-qty"><button type="button" data-d="-1" data-k="${it.k}">−</button><b>${q}</b><button type="button" data-d="1" data-k="${it.k}">+</button></span></div>`;
          })
          .join("");
        preview.querySelector("#qr-total").textContent = `$${total.toLocaleString("es-CO")} COP`;
        const msg = `Hola Camilo, probé tu demo de Menú QR (${lines.join(", ") || "Demo"} · Total $${total.toLocaleString("es-CO")} COP). ¡Quiero uno para mi marca!`;
        preview.querySelector("#qr-wa-btn").href = `https://wa.me/573138020261?text=${encodeURIComponent(msg)}`;
        list.querySelectorAll("button").forEach((b) =>
          b.addEventListener("click", () => {
            cart[b.dataset.k] = Math.max(0, cart[b.dataset.k] + Number(b.dataset.d));
            renderQr();
          })
        );
      };
      renderQr();
    }
  }

  triggerBtn?.addEventListener("click", () => {
    soundEngine?.playKeyDown("Enter");
    const m = ensureModal();
    m.hidden = false;
    renderTab(activeTab);
  });

  return {
    vipCompany,
    openSandbox: (tab = "roi") => {
      const m = ensureModal();
      m.hidden = false;
      renderTab(tab);
    },
  };
}
