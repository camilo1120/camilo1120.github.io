function q(p){return String(p||"").replace(/[<>"'`]/g,"").trim().slice(0,36)}function P({soundEngine:p}={}){let r="";try{const i=new URLSearchParams(window.location.search);r=q(i.get("for")||"")}catch{r=""}if(r){window.__vipCompany=r;const i=document.querySelector(".game-title-cluster");if(i&&!document.getElementById("vip-company-banner")){const d=document.createElement("div");d.id="vip-company-banner",d.className="vip-company-banner";const v=document.documentElement.lang==="en";d.textContent=v?`★ VIP DECK PREPARED FOR ${r.toUpperCase()}`:`★ PORTAFOLIO PREPARADO PARA ${r.toUpperCase()}`,i.appendChild(d)}const a=document.querySelector(".moon-chat-bubble p");if(a&&!a.dataset.vipInjected){a.dataset.vipInjected="1";const d=document.documentElement.lang==="en";a.textContent=d?`Welcome ${r} team! I'm MOON, the AI assistant built by Camilo Álvarez. Ask me anything about his 3D work, Premios Élite awards (Ktronix & Alkosto) or how he can add value to ${r}.`:`¡Hola equipo de ${r}! Soy MOON, la asistente IA creada por Camilo Álvarez. Pregúntame sobre sus casos 3D, Premios Élite (Ktronix & Alkosto) o cómo puede aportar valor a ${r}.`}}const m=document.getElementById("btn-open-vibe-sandbox");let e=null,f="roi";const g={roi:{prompt:`> Crea una calculadora ejecutiva de impacto ROI para campañas BTL & Digital
> Benchmark real: Premios Élite (Ktronix 2024 · Alkosto 2025)`,pipeline:["Google Antigravity","Three.js + UX","QA Playwright"]},brief:{prompt:`> Construye un generador de Brief Express de 3 clics con envío directo a WhatsApp
> Incluye Asesorías 1:1 con IA, Campañas 360°, 3D y Vibe Coding`,pipeline:["Prompting Estructurado","CRO Funnel","WhatsApp API"]},qr:{prompt:`> Diseña un Menú QR interactivo para restaurante con carrito y pedido a WhatsApp
> Cero fricción móvil · Arquitectura ligera sin servidor`,pipeline:["Vibe Coding PWA","Mobile-First UI","Zero-Backend"]}};function y(){var i;return e||(e=document.createElement("div"),e.id="vibe-sandbox-modal",e.className="vibe-modal-backdrop",e.hidden=!0,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label","Demo interactiva Vibe Coding en Vivo"),e.innerHTML=`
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
    `,document.body.appendChild(e),(i=e.querySelector("#btn-close-vibe-sb"))==null||i.addEventListener("click",h),e.addEventListener("click",a=>{a.target===e&&h()}),window.addEventListener("keydown",a=>{a.key==="Escape"&&e&&!e.hidden&&h()}),e.querySelectorAll("[data-vibe-tab]").forEach(a=>{a.addEventListener("click",()=>{p==null||p.playKeyDown("Enter"),A(a.getAttribute("data-vibe-tab")||"roi")})}),e)}function h(){e&&(e.hidden=!0)}function A(i){f=i;const a=y(),d=g[i]||g.roi;a.querySelectorAll("[data-vibe-tab]").forEach(s=>{s.classList.toggle("is-active",s.getAttribute("data-vibe-tab")===i)});const v=a.querySelector("#vibe-prompt-code"),C=a.querySelector("#vibe-pipeline-chips"),t=a.querySelector("#vibe-live-preview");if(v&&(v.textContent=d.prompt),C&&(C.innerHTML=d.pipeline.map(s=>`<span class="vibe-pipe-chip">✓ ${s}</span>`).join("")),!!t)if(i==="roi"){t.innerHTML=`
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
      `;const s=t.querySelector("#roi-budget"),b=t.querySelector("#roi-lift"),c=()=>{const o=Number(s.value),n=Number(b.value);t.querySelector("#roi-budget-val").textContent=`$${o.toLocaleString("en-US")}`,t.querySelector("#roi-lift-val").textContent=`+${n}%`,t.querySelector("#roi-reach").textContent=Math.round(o*34*(1+n/100)).toLocaleString("en-US"),t.querySelector("#roi-leads").textContent=Math.round(o*.25*(1+n/100)).toLocaleString("en-US"),t.querySelector("#roi-roas").textContent=`${(2.8+n/100*4.2).toFixed(1)}x`};s.addEventListener("input",c),b.addEventListener("input",c),c()}else if(i==="brief"){let s="Asesoría Personalizada IA 1:1",b="Esta semana";t.innerHTML=`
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
      `;const c=()=>{const n=`Hola Camilo${r?` (Equipo ${r})`:""}, vi tu portafolio y me interesa: ${s}. Tiempo estimado: ${b}. ¿Agendamos una llamada?`;t.querySelector("#brief-output").textContent=n,t.querySelector("#brief-wa-link").href=`https://wa.me/573138020261?text=${encodeURIComponent(n)}`};t.querySelectorAll("#brief-need .vibe-sel-chip").forEach(o=>o.addEventListener("click",()=>{t.querySelectorAll("#brief-need .vibe-sel-chip").forEach(n=>n.classList.remove("is-active")),o.classList.add("is-active"),s=o.dataset.v,c()})),t.querySelectorAll("#brief-when .vibe-sel-chip").forEach(o=>o.addEventListener("click",()=>{t.querySelectorAll("#brief-when .vibe-sel-chip").forEach(n=>n.classList.remove("is-active")),o.classList.add("is-active"),b=o.dataset.v,c()})),c()}else{const s={burger:1,soda:1,fries:0},b=[{k:"burger",n:"🍔 Chevo Lechona Burger",p:24e3},{k:"soda",n:"🥤 Limonada Cerezada",p:9e3},{k:"fries",n:"🍟 Papas Criollas Trufa",p:12e3}];t.innerHTML=`
        <div class="vibe-mini-app">
          <h4>📱 Demo Menú QR Interactivo</h4>
          <div class="vibe-qr-list" id="qr-list"></div>
          <div class="vibe-qr-total"><span>Total Pedido:</span><strong id="qr-total">$33.000 COP</strong></div>
          <a id="qr-wa-btn" class="stage07-util-pill stage07-util-pill--accent" target="_blank" rel="noopener noreferrer" style="text-decoration:none;justify-content:center;">
            🚀 SIMULAR PEDIDO POR WHATSAPP ↗
          </a>
        </div>
      `;const c=()=>{const o=t.querySelector("#qr-list");let n=0;const S=[];o.innerHTML=b.map(l=>{const u=s[l.k];return n+=u*l.p,u>0&&S.push(`${u}x ${l.n}`),`<div class="vibe-qr-row"><span>${l.n} · $${l.p.toLocaleString("es-CO")}</span>
              <span class="vibe-qr-qty"><button type="button" data-d="-1" data-k="${l.k}">−</button><b>${u}</b><button type="button" data-d="1" data-k="${l.k}">+</button></span></div>`}).join(""),t.querySelector("#qr-total").textContent=`$${n.toLocaleString("es-CO")} COP`;const E=`Hola Camilo, probé tu demo de Menú QR (${S.join(", ")||"Demo"} · Total $${n.toLocaleString("es-CO")} COP). ¡Quiero uno para mi marca!`;t.querySelector("#qr-wa-btn").href=`https://wa.me/573138020261?text=${encodeURIComponent(E)}`,o.querySelectorAll("button").forEach(l=>l.addEventListener("click",()=>{s[l.dataset.k]=Math.max(0,s[l.dataset.k]+Number(l.dataset.d)),c()}))};c()}}return m==null||m.addEventListener("click",()=>{p==null||p.playKeyDown("Enter");const i=y();i.hidden=!1,A(f)}),{vipCompany:r,openSandbox:(i="roi")=>{const a=y();a.hidden=!1,A(i)}}}export{P as initAudit10Upgrades};
