import{_ as v}from"./index-pioEO9Bw.js";import{PACKAGING_TROQUELES as h}from"./packaging-lab-3d-CJO8CIek.js";import"./gsap-DdEiTQuA.js";import"./three-dcbAHp_v.js";import"./BufferGeometryUtils-DMtMkmka.js";const p="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js";let m=null;function g(){return customElements.get("model-viewer")?Promise.resolve():(m||(m=new Promise((d,e)=>{if(document.querySelector(`script[src="${p}"]`)){customElements.whenDefined("model-viewer").then(d).catch(e);return}const r=document.createElement("script");r.type="module",r.src=p,r.onload=()=>{customElements.whenDefined("model-viewer").then(d).catch(d)},r.onerror=()=>e(new Error("No se pudo cargar Google <model-viewer>")),document.head.appendChild(r)})),m)}function E(){return/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||"")}class D{constructor({packagingLab:e,soundEngine:a}={}){this.lab=e,this.sound=a,this.currentBlobUrl=null,this.currentFilename="empaque-camilo-ar.glb",this.modal=null,this.isOpen=!1,this.bindTrigger(),this.checkInitialArDeepLink()}bindTrigger(){const e=document.getElementById("btn-open-packaging-ar");e==null||e.addEventListener("click",()=>{var a;(a=this.sound)==null||a.playKeyDown("Enter"),this.open()})}checkInitialArDeepLink(){try{const a=(new URLSearchParams(window.location.search).get("ar")||"").trim().toLowerCase();if(!a)return;const r=h.find(t=>t.id===a),o=r?r.id:"cereal";setTimeout(()=>{var i;const t=document.getElementById("stage-08-packaging-lab");t==null||t.scrollIntoView({behavior:"smooth",block:"start"}),(i=this.lab)==null||i.selectPiece(o),setTimeout(()=>this.open(o),520)},650)}catch{}}ensureModalDOM(){var r,o;if(this.modal)return this.modal;const e=document.createElement("div");e.id="packaging-ar-modal",e.className="ar-modal-backdrop",e.hidden=!0,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label","Ver empaque 3D en Realidad Aumentada"),e.innerHTML=`
      <div class="ar-modal-card">
        <div class="ar-modal-header">
          <div class="ar-modal-title-group">
            <span class="ar-modal-badge">📱 WEBAR · REALIDAD AUMENTADA 3D</span>
            <h3 id="ar-modal-piece-title" class="ar-modal-title">VER EN TU ESCRITORIO</h3>
          </div>
          <button type="button" id="btn-close-ar-modal" class="ar-modal-close" aria-label="Cerrar modal AR">✕ ESC</button>
        </div>

        <div class="ar-piece-switcher" id="ar-piece-switcher" role="tablist" aria-label="Cambiar pieza 3D en AR"></div>

        <div class="ar-modal-grid">
          <div class="ar-viewer-col">
            <div id="ar-viewer-host" class="ar-viewer-host">
              <div id="ar-viewer-loader" class="ar-viewer-loader">Preparando modelo .GLB para tu escritorio...</div>
            </div>
            <div class="ar-viewer-actions">
              <button type="button" id="btn-ar-launch-native" class="ar-btn ar-btn--primary">
                🚀 COLOCAR EN MI ESCRITORIO (AR)
              </button>
              <a id="btn-ar-download-glb" class="ar-btn ar-btn--secondary" download="empaque-camilo-ar.glb" href="#">
                ⬇ DESCARGAR .GLB
              </a>
            </div>
          </div>

          <div class="ar-qr-col">
            <div class="ar-qr-card">
              <span class="ar-qr-label" id="ar-qr-label">ESCANEA DESDE TU CELULAR (iOS / ANDROID)</span>
              <div class="ar-qr-frame">
                <img id="ar-qr-img" class="ar-qr-img" alt="Código QR para abrir pieza 3D en Realidad Aumentada" />
              </div>
              <p id="ar-qr-caption" class="ar-qr-caption">
                Apunta con la cámara de tu iPhone (Quick Look) o Android (Scene Viewer) para poner esta pieza en escala real sobre tu escritorio en 3 segundos.
              </p>
              <div id="ar-local-hint" class="ar-local-hint" hidden>
                💡 En modo local (<code>127.0.0.1</code>) puedes girar el <code>&lt;model-viewer&gt;</code> aquí o descargar el <code>.GLB</code>. Al desplegar en Vercel HTTPS, este QR abre AR directo en cualquier teléfono.
              </div>
            </div>

            <ol class="ar-steps-list" id="ar-steps-list">
              <li><strong>01.</strong> Selecciona cualquiera de los 7 empaques o la camisa oversized 3D.</li>
              <li><strong>02.</strong> Escanea el QR en escritorio o pulsa <em>Colocar en mi escritorio</em> en celular.</li>
              <li><strong>03.</strong> Apunta a una superficie plana y gira el empaque en tamaño real (~28 cm).</li>
            </ol>
          </div>
        </div>
      </div>
    `,document.body.appendChild(e),this.modal=e;const a=e.querySelector("#ar-piece-switcher");return h.forEach(t=>{const i=document.createElement("button");i.type="button",i.className="ar-piece-pill",i.setAttribute("data-ar-piece",t.id),i.textContent=t.tabLabel,i.addEventListener("click",()=>{var l,c;(l=this.sound)==null||l.playKeyDown("Enter"),(c=this.lab)==null||c.selectPiece(t.id),setTimeout(()=>this.loadActivePieceIntoViewer(),160)}),a.appendChild(i)}),(r=e.querySelector("#btn-close-ar-modal"))==null||r.addEventListener("click",()=>this.close()),e.addEventListener("click",t=>{t.target===e&&this.close()}),window.addEventListener("keydown",t=>{t.key==="Escape"&&this.isOpen&&this.close()}),(o=e.querySelector("#btn-ar-launch-native"))==null||o.addEventListener("click",()=>{var i;(i=this.sound)==null||i.playKeyDown(" ");const t=e.querySelector("model-viewer");if(t&&typeof t.activateAR=="function"&&t.canActivateAR)t.activateAR();else{const l=e.querySelector("#ar-qr-caption");l&&(l.classList.add("is-pulse"),setTimeout(()=>l.classList.remove("is-pulse"),900))}}),e}async open(e=null){if(!this.lab)return;e&&this.lab.selectPiece(e);const a=this.ensureModalDOM();this.syncLanguageUI(),a.hidden=!1,this.isOpen=!0,await this.loadActivePieceIntoViewer()}close(){this.modal&&(this.modal.hidden=!0,this.isOpen=!1,this.revokeBlob())}revokeBlob(){this.currentBlobUrl&&(URL.revokeObjectURL(this.currentBlobUrl),this.currentBlobUrl=null)}syncLanguageUI(){if(!this.modal)return;const e=document.documentElement.lang==="en",a=this.modal.querySelector(".ar-modal-badge"),r=this.modal.querySelector("#ar-qr-label"),o=this.modal.querySelector("#ar-qr-caption"),t=this.modal.querySelector("#btn-ar-launch-native"),i=this.modal.querySelector("#btn-ar-download-glb"),l=this.modal.querySelector("#ar-steps-list");a&&(a.textContent=e?"📱 WEBAR · 3D AUGMENTED REALITY":"📱 WEBAR · REALIDAD AUMENTADA 3D"),r&&(r.textContent=e?"SCAN FROM YOUR PHONE (iOS / ANDROID)":"ESCANEA DESDE TU CELULAR (iOS / ANDROID)"),o&&(o.textContent=e?"Point your iPhone (Quick Look) or Android (Scene Viewer) camera to place this 3D packaging at real scale on your desk in 3 seconds.":"Apunta con la cámara de tu iPhone (Quick Look) o Android (Scene Viewer) para poner esta pieza en escala real sobre tu escritorio en 3 segundos."),t&&(t.textContent=e?"🚀 PLACE ON MY DESK (AR)":"🚀 COLOCAR EN MI ESCRITORIO (AR)"),i&&(i.textContent=e?"⬇ DOWNLOAD .GLB":"⬇ DESCARGAR .GLB"),l&&(l.innerHTML=e?`
          <li><strong>01.</strong> Pick any of the 7 3D packaging pieces or the oversized tee.</li>
          <li><strong>02.</strong> Scan the QR on desktop, or tap <em>Place on my desk</em> on mobile.</li>
          <li><strong>03.</strong> Point at a flat surface to inspect the piece at real tabletop scale (~28 cm).</li>
        `:`
          <li><strong>01.</strong> Selecciona cualquiera de los 7 empaques o la camisa oversized 3D.</li>
          <li><strong>02.</strong> Escanea el QR en escritorio o pulsa <em>Colocar en mi escritorio</em> en celular.</li>
          <li><strong>03.</strong> Apunta a una superficie plana y gira el empaque en tamaño real (~28 cm).</li>
        `)}async loadActivePieceIntoViewer(){if(!this.modal||!this.lab)return;const e=document.documentElement.lang==="en",a=this.lab.getPieceMeta(),r=this.modal.querySelector("#ar-modal-piece-title"),o=this.modal.querySelector("#ar-viewer-host"),t=this.modal.querySelector("#btn-ar-download-glb"),i=this.modal.querySelector("#btn-ar-launch-native"),l=this.modal.querySelector("#ar-qr-img"),c=this.modal.querySelector("#ar-local-hint");r&&(r.textContent=`${a.shortName.toUpperCase()} — AR 3D`),this.modal.querySelectorAll(".ar-piece-pill").forEach(n=>{n.classList.toggle("is-active",n.getAttribute("data-ar-piece")===a.id)}),o&&(o.innerHTML=`<div class="ar-viewer-loader">${e?"Exporting live 3D .GLB for WebAR...":"Preparando modelo .GLB en vivo para WebAR..."}</div>`);const b=`${window.location.origin}${window.location.pathname}?ar=${encodeURIComponent(a.id)}`,A=/^(127\.0\.0\.1|localhost)$/i.test(window.location.hostname);c&&(c.hidden=!A),v(()=>import("./browser-CqDbEFy1.js").then(n=>n.b),[]).then(n=>n.toDataURL(b,{width:240,margin:2,color:{dark:"#080514",light:"#ffffff"}})).then(n=>{l&&(l.src=n)}).catch(()=>{});try{const[,n]=await Promise.all([g().catch(()=>{}),this.lab.exportActivePieceGLB()]);if(this.revokeBlob(),n.isBlob&&(this.currentBlobUrl=n.url),this.currentFilename=n.filename,t&&(t.href=n.url,t.setAttribute("download",n.filename)),o){o.innerHTML="";const s=document.createElement("model-viewer");s.setAttribute("src",n.url),s.setAttribute("alt",`${a.shortName} — Modelo 3D WebAR de Camilo Álvarez`),s.setAttribute("ar",""),s.setAttribute("ar-modes","webxr scene-viewer quick-look"),s.setAttribute("camera-controls",""),s.setAttribute("auto-rotate",""),s.setAttribute("touch-action","pan-y"),s.setAttribute("shadow-intensity","1.2"),s.setAttribute("shadow-softness","0.85"),s.setAttribute("exposure","1.08"),s.className="ar-model-viewer";const u=document.createElement("button");u.setAttribute("slot","ar-button"),u.className="ar-slot-native-btn",u.textContent=e?"📱 OPEN IN AR":"📱 ABRIR EN AR",s.appendChild(u),o.appendChild(s)}i&&(i.title=E()?e?"Launch native AR camera":"Abrir cámara AR nativa":e?"Scan QR on iOS/Android for physical desk AR":"Escanea el QR desde iPhone o Android para verlo sobre tu escritorio")}catch{o&&(o.innerHTML=`<div class="ar-viewer-loader">${e?"Interactive 3D preview ready — scan QR or download GLB.":"Error preparando modelo AR. Intenta seleccionar otra pieza."}</div>`)}}}export{D as PackagingARController};
