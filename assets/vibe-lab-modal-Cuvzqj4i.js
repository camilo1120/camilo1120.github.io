function P(p){return String(p||"").replace(/[<>"'`]/g,"").trim().slice(0,36)}function L({soundEngine:p}={}){let l="";try{const a=new URLSearchParams(window.location.search);l=P(a.get("for")||"")}catch{l=""}if(l){window.__vipCompany=l;const a=document.querySelector(".game-title-cluster");if(a&&!document.getElementById("vip-company-banner")){const r=document.createElement("div");r.id="vip-company-banner",r.className="vip-company-banner";const b=document.documentElement.lang==="en";r.textContent=b?`★ VIP DECK PREPARED FOR ${l.toUpperCase()}`:`★ PORTAFOLIO PREPARADO PARA ${l.toUpperCase()}`,a.appendChild(r)}const e=document.querySelector(".moon-chat-bubble p");if(e&&!e.dataset.vipInjected){e.dataset.vipInjected="1";const r=document.documentElement.lang==="en";e.textContent=r?`Welcome ${l} team! I'm MOON, the AI assistant built by Camilo Álvarez. Ask me anything about his 3D work, Premios Élite awards (Ktronix & Alkosto) or how he can add value to ${l}.`:`¡Hola equipo de ${l}! Soy MOON, la asistente IA creada por Camilo Álvarez. Pregúntame sobre sus casos 3D, Premios Élite (Ktronix & Alkosto) o cómo puede aportar valor a ${l}.`}}const u=document.getElementById("btn-open-vibe-sandbox");let t=null,g="roi";const C={roi:{prompt:`> Crea una calculadora ejecutiva de impacto ROI para campañas BTL & Digital
> Benchmark real: Premios Élite (Ktronix 2024 · Alkosto 2025)`,pipeline:["Google Antigravity","Three.js + UX","QA Playwright"]},brief:{prompt:`> Construye un generador de Brief Express de 3 clics con envío directo a WhatsApp
> Incluye Asesorías 1:1 con IA, Campañas 360°, 3D y Vibe Coding`,pipeline:["Prompting Estructurado","CRO Funnel","WhatsApp API"]},qr:{prompt:`> Diseña un Menú QR interactivo para restaurante con carrito y pedido a WhatsApp
> Cero fricción móvil · Arquitectura ligera sin servidor`,pipeline:["Vibe Coding PWA","Mobile-First UI","Zero-Backend"]}};function h(){var a;return t||(t=document.createElement("div"),t.id="vibe-sandbox-modal",t.className="vibe-modal-backdrop",t.hidden=!0,t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Demo interactiva Vibe Coding en Vivo"),t.innerHTML=`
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
    `,document.body.appendChild(t),(a=t.querySelector("#btn-close-vibe-sb"))==null||a.addEventListener("click",y),t.addEventListener("keydown",e=>{var b,m;const r=[...t.querySelectorAll("button:not(:disabled),input,select,textarea,a[href]")].filter(i=>i.getClientRects().length);e.key==="Tab"&&e.shiftKey&&document.activeElement===r[0]?(e.preventDefault(),(b=r.at(-1))==null||b.focus()):e.key==="Tab"&&!e.shiftKey&&document.activeElement===r.at(-1)&&(e.preventDefault(),(m=r[0])==null||m.focus()),e.key==="Escape"&&(e.stopPropagation(),y())}),t.addEventListener("click",e=>{e.target===t&&y()}),window.addEventListener("keydown",e=>{e.key==="Escape"&&t&&!t.hidden&&y()}),t.querySelectorAll("[data-vibe-tab]").forEach(e=>{e.addEventListener("click",()=>{p==null||p.playKeyDown("Enter"),A(e.getAttribute("data-vibe-tab")||"roi")})}),t)}function y(){t&&(t.hidden=!0),u==null||u.focus({preventScroll:!0})}function A(a){var S;g=a;const e=h(),r=C[a]||C.roi;e.querySelectorAll("[data-vibe-tab]").forEach(o=>{o.classList.toggle("is-active",o.getAttribute("data-vibe-tab")===a),o.setAttribute("role","tab"),o.setAttribute("aria-selected",String(o.dataset.vibeTab===a))}),(S=e.querySelector(".vibe-sb-tab.is-active"))==null||S.focus({preventScroll:!0});const b=e.querySelector("#vibe-prompt-code"),m=e.querySelector("#vibe-pipeline-chips"),i=e.querySelector("#vibe-live-preview");if(b&&(b.textContent=r.prompt),m&&(m.innerHTML=r.pipeline.map(o=>`<span class="vibe-pipe-chip">✓ ${o}</span>`).join("")),!!i)if(a==="roi"){i.innerHTML=`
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
      `;const o=i.querySelector("#roi-budget"),v=i.querySelector("#roi-lift"),d=()=>{const s=Number(o.value),n=Number(v.value);i.querySelector("#roi-budget-val").textContent=`$${s.toLocaleString("en-US")}`,i.querySelector("#roi-lift-val").textContent=`+${n}%`,i.querySelector("#roi-reach").textContent=Math.round(s*34*(1+n/100)).toLocaleString("en-US"),i.querySelector("#roi-leads").textContent=Math.round(s*.25*(1+n/100)).toLocaleString("en-US"),i.querySelector("#roi-roas").textContent=`${(2.8+n/100*4.2).toFixed(1)}x`};o.addEventListener("input",d),v.addEventListener("input",d),d()}else if(a==="brief"){let o="Asesoría Personalizada IA 1:1",v="Esta semana";i.innerHTML=`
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
      `;const d=()=>{const n=`Hola Camilo${l?` (Equipo ${l})`:""}, vi tu portafolio y me interesa: ${o}. Tiempo estimado: ${v}. ¿Agendamos una llamada?`;i.querySelector("#brief-output").textContent=n,i.querySelector("#brief-wa-link").href=`https://wa.me/573138020261?text=${encodeURIComponent(n)}`};i.querySelectorAll("#brief-need .vibe-sel-chip").forEach(s=>s.addEventListener("click",()=>{i.querySelectorAll("#brief-need .vibe-sel-chip").forEach(n=>n.classList.remove("is-active")),s.classList.add("is-active"),o=s.dataset.v,d()})),i.querySelectorAll("#brief-when .vibe-sel-chip").forEach(s=>s.addEventListener("click",()=>{i.querySelectorAll("#brief-when .vibe-sel-chip").forEach(n=>n.classList.remove("is-active")),s.classList.add("is-active"),v=s.dataset.v,d()})),d()}else{const o={burger:1,soda:1,fries:0},v=[{k:"burger",n:"🍔 Chevo Lechona Burger",p:24e3},{k:"soda",n:"🥤 Limonada Cerezada",p:9e3},{k:"fries",n:"🍟 Papas Criollas Trufa",p:12e3}];i.innerHTML=`
        <div class="vibe-mini-app">
          <h4>📱 Demo Menú QR Interactivo</h4>
          <div class="vibe-qr-list" id="qr-list"></div>
          <div class="vibe-qr-total"><span>Total Pedido:</span><strong id="qr-total">$33.000 COP</strong></div>
          <a id="qr-wa-btn" class="stage07-util-pill stage07-util-pill--accent" target="_blank" rel="noopener noreferrer" style="text-decoration:none;justify-content:center;">
            🚀 SIMULAR PEDIDO POR WHATSAPP ↗
          </a>
        </div>
      `;const d=()=>{const s=i.querySelector("#qr-list");let n=0;const E=[];s.innerHTML=v.map(c=>{const f=o[c.k];return n+=f*c.p,f>0&&E.push(`${f}x ${c.n}`),`<div class="vibe-qr-row"><span>${c.n} · $${c.p.toLocaleString("es-CO")}</span>
              <span class="vibe-qr-qty"><button type="button" data-d="-1" data-k="${c.k}">−</button><b>${f}</b><button type="button" data-d="1" data-k="${c.k}">+</button></span></div>`}).join(""),i.querySelector("#qr-total").textContent=`$${n.toLocaleString("es-CO")} COP`;const q=`Hola Camilo, probé tu demo de Menú QR (${E.join(", ")||"Demo"} · Total $${n.toLocaleString("es-CO")} COP). ¡Quiero uno para mi marca!`;i.querySelector("#qr-wa-btn").href=`https://wa.me/573138020261?text=${encodeURIComponent(q)}`,s.querySelectorAll("button").forEach(c=>c.addEventListener("click",()=>{o[c.dataset.k]=Math.max(0,o[c.dataset.k]+Number(c.dataset.d)),d()}))};d()}}return u==null||u.addEventListener("click",()=>{p==null||p.playKeyDown("Enter");const a=h();a.hidden=!1,A(g)}),{vipCompany:l,openSandbox:(a="roi")=>{const e=h();e.hidden=!1,A(a)}}}export{L as initAudit10Upgrades};
