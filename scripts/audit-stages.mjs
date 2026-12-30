// Checks a local production build or the public portfolio with --live. No user profile, clipboard, camera or external navigation.
import { strict as assert } from "node:assert";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { preview } from "vite";

const { values } = parseArgs({ options: {
  from: { type: "string", default: "1" },
  to: { type: "string", default: "15" },
  live: { type: "boolean", default: false },
  dist: { type: "string", default: "dist" },
  out: { type: "string", default: "output/playwright/audit" },
  profile: { type: "string", default: "all" },
} });
const from=Number(values.from), to=Number(values.to);
assert.ok(Number.isInteger(from) && Number.isInteger(to) && 1<=from && from<=to && to<=15);
const dist = resolve(values.dist), out = resolve(values.out);
assert.ok(values.live || existsSync(join(dist, "index.html")), "Ejecuta npm run build o especifica --dist CARPETA");
assert.ok(["desktop", "mobile", "all"].includes(values.profile), "Usa desktop, mobile o all");
const profiles = [
  { name: "desktop", width: 1440, height: 900, touch: false },
  { name: "mobile", width: 390, height: 844, touch: true },
].filter(p => values.profile === "all" || p.name === values.profile);

const report = { startedAt: new Date().toISOString(), profiles, stages: [], errors: [], warnings: [] };
mkdirSync(out, { recursive: true });
const save = () => writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2) + "\n");
const names = ["Portada", "Perfil", "Servicios", "IA", "Reels", "Packaging", "Galería", "Habitación",
  "MOON", "Casete", "Estudio", "Éxodo", "Amatista", "Marcas", "Contacto"];

async function interact(page, stage, n, touch) {
  const activate = async selector => {
    const el = page.locator(selector).first();
    if (touch) await el.tap();
    else await el.click();
  };
  const active = async (selector, cls = "is-active") => {
    await activate(selector);
    await page.locator(selector + "." + cls).first().waitFor({ state: "attached" });
  };
  switch (n) {
    case 1:
      await activate("#btn-enter-portfolio");
      await page.waitForFunction(() => Math.abs(document.querySelector("#stage-03-persona-hub").getBoundingClientRect().top) < 4);
      return "Entrar al perfil";
    case 2:
      await activate("#btn-center-open-p5");
      await page.locator("#p5-command-modal.is-open").waitFor();
      await active('[data-p5-filter="3d"]');
      await activate("#btn-close-p5-modal");
      await page.locator("#p5-command-modal.is-open").waitFor({ state: "detached" });
      return "Abrir perfil, filtrar 3D y cerrar";
    case 3: {
      const cards = stage.locator("[data-service-card]");
      assert.equal(await cards.count(), 4);
      const action = cards.nth(1).locator(".service-open");
      if (await action.count()) {
        assert.equal(await stage.locator(".service-open").count(), 4);
        await action.focus();
        assert.ok(await action.evaluate(c => c.matches(":focus") && !!c.getAttribute("aria-label")));
        return "Cuatro servicios con accesos directos y foco de teclado";
      }
      await cards.nth(1).focus();
      assert.ok(await cards.nth(1).evaluate(c => c.matches(":focus") && c.innerText.trim().length > 30));
      return "Cuatro servicios y foco en el segundo";
    }
    case 4:
      await activate("#btn-open-vibe-sandbox");
      await page.locator("#btn-close-vibe-sb").waitFor();
      await activate("#btn-close-vibe-sb");
      await page.locator("#btn-close-vibe-sb").waitFor({ state: "hidden" });
      return "Abrir el laboratorio y cerrarlo";
    case 5:
      await active("#btn-crt-mode-reels");
      await active("#btn-crt-mode-tv");
      return "Alternar reels y TV";
    case 6:
      await active('[data-troquel-id="hotdog"]');
      await active('[data-troquel-id="cereal"]');
      await activate("#btn-go-stage09");
      await page.locator("#stage-09-gallery canvas").first().waitFor();
      await page.waitForFunction(() => Math.abs(document.getElementById("stage-09-gallery").getBoundingClientRect().top) < 5);
      return "Cambiar de troquel, volver al inicial y entrar en la galería";
    case 7: {
      const tabs = stage.locator("[data-gallery-room]");
      assert.deepEqual(await tabs.evaluateAll(els => els.map(el => el.dataset.galleryRoom)), ["posters", "awards"]);
      assert.match(await tabs.nth(0).innerText(), /SALA 01.*PÓSTERS/);
      assert.match(await tabs.nth(1).innerText(), /SALA 02.*REPISA/);
      const verifyRoom = async (room, count, first) => {
        assert.equal(await stage.getAttribute("data-active-room"), room);
        assert.equal(await stage.locator('.stage09-room-btn.is-active[aria-selected="true"]').getAttribute("data-gallery-room"), room);
        const pieces = stage.locator("#stage09-quick-index [data-gallery-item]");
        assert.equal(await pieces.count(), count);
        assert.equal(await pieces.first().getAttribute("data-gallery-item"), first);
      };
      await verifyRoom("posters", 6, "poster-kirby");
      await active('[data-gallery-room="awards"]');
      await verifyRoom("awards", 5, "premio-elite");
      await active('[data-gallery-room="posters"]');
      await verifyRoom("posters", 6, "poster-kirby");
      await activate("#btn-gallery-go-knights");
      await page.waitForFunction(() => Math.abs(document.getElementById("stage-09-gallery").nextElementSibling.getBoundingClientRect().top) < 5);
      return "Muro inicial de 6 pósters, repisa de 5 piezas, regreso al muro y salida al 08";
    }
    case 8:
      await active("#btn-mode-gaming", "is-active-mode");
      await active("#btn-mode-design", "is-active-mode");
      await active("#btn-mode-coding", "is-active-mode");
      await activate("#btn-toggle-bio");
      await page.locator('#btn-toggle-bio[aria-expanded="true"]').waitFor({ state: "attached" });
      await activate("#btn-close-bio");
      await page.locator('#btn-toggle-bio[aria-expanded="false"]').waitFor({ state: "attached" });
      return "Alternar los tres modos, abrir y cerrar biografía";
    case 9:
      await active('[data-ascii-physics="matrix"]');
      await active('[data-ascii-physics="shimmer"]');
      return "Alternar movimiento ASCII";
    case 10: {
      const volume = stage.locator("#boombox-volume-range");
      const original = await volume.inputValue();
      await volume.press("Home");
      if (original === await volume.inputValue()) await volume.press("End");
      assert.notEqual(await volume.inputValue(), original);
      await volume.fill(original);
      return "Ajustar y restaurar el volumen del reproductor";
    }
    case 11: {
      const button = stage.locator('button[id$="-rgb"]');
      const before = await button.innerText();
      if (touch) await button.tap(); else await button.click();
      assert.notEqual(await button.innerText(), before);
      const picker = stage.locator(".studio-spot select");
      if (await picker.count()) {
        assert.equal(await picker.locator("option").count(), 10);
        await picker.selectOption("window");
        await activate(".studio-spot button");
        assert.match(await stage.locator("#pokemon-dex-badge").innerText(), /ESTRELLAS/);
        return "Cambiar luz RGB y activar la ventana desde el selector de 10 objetos";
      }
      return "Cambiar luz RGB";
    }
    case 12:
      await active('[data-exodo-pillar="arte"]');
      await active('[data-exodo-pillar="all"]');
      await activate(touch ? "#mgh-next" : "#btn-go-stage05");
      await page.waitForFunction(() => Math.abs(document.getElementById("stage-05-knight-ascii").getBoundingClientRect().top) < 5);
      return "Seleccionar un pilar, restaurar todos y pasar a Amatista";
    case 13: {
      const pause = stage.locator("#amatista-pause");
      const canvas = stage.locator("#amatista-canvas");
      assert.equal(await pause.getAttribute("aria-pressed"), "false");
      await activate("#amatista-pause");
      assert.equal(await pause.getAttribute("aria-pressed"), "true");
      assert.ok(await stage.locator("#btn-knight-ascii-mirror").isVisible());
      assert.ok(await stage.locator("#knight-mirror-hud").evaluate(el => el.hidden));
      if (touch) await canvas.tap();
      else await canvas.click();
      await activate("#amatista-reset");
      assert.equal(await pause.getAttribute("aria-pressed"), "true", "Restablecer la vista debe conservar la pausa");
      await activate("#amatista-pause");
      assert.equal(await pause.getAttribute("aria-pressed"), "false");
      await activate(touch ? "#mgh-next" : "#btn-go-stage06");
      await page.waitForFunction(() => Math.abs(document.getElementById("stage-14-levitating-logos").getBoundingClientRect().top) < 5);
      return "Pausar el retrato, tocar el lienzo, restablecer la vista y continuar al Archivo CRT";
    }
    case 14:
      await stage.locator('.lev-logo-card canvas[data-source="logo"]').nth(27).waitFor({ state: "attached" });
      assert.equal(await stage.locator("#btn-logos-color").getAttribute("aria-pressed"), "false");
      await activate('[data-logo-filter="brands"]');
      assert.equal(await stage.locator(".lev-logo-card:visible").count(), 9);
      await activate('[data-logo-filter="all"]');
      assert.equal(await stage.locator(".lev-logo-card:visible").count(), 28);
      return "Filtrar marcas y recuperar 28 logos";
    case 15: {
      const target = stage.locator(".holo-contact-sticker.is-camilo-gazing");
      const old = await target.getAttribute("href");
      await activate("#btn-stage11-next-link");
      assert.notEqual(await target.getAttribute("href"), old);
      assert.match(await stage.locator("#btn-stage11-download-cv").getAttribute("href"), /^\/assets\/.+\.pdf$/i);
      return "Recorrer contactos y validar la ruta del CV sin abrir enlaces";
    }
  }
}

async function audit(browser, url, profile) {
  const { name, width, height, touch } = profile;
  const page = await browser.newPage({ viewport: { width, height }, locale: "es-CO",
    deviceScaleFactor: values.live && touch ? 2 : 1, isMobile: touch, hasTouch: touch, permissions: [], acceptDownloads: false });
  page.setDefaultTimeout(values.live ? 60000 : 30000);
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(4000);
    window.qaTasks = [];
    if (PerformanceObserver.supportedEntryTypes.includes("longtask"))
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.qaTasks.push([e.startTime, e.duration]);
      }).observe({type:"longtask", buffered:true});
  });
  const issue = msg => report.errors.push(name + " · " + msg);
  page.on("pageerror", e => issue(e.message));
  page.on("response", r => {
    if (r.url().startsWith(url) && r.status() >= 400) issue(r.status() + " " + new URL(r.url()).pathname);
  });
  try {
    await page.goto(url + "?lang=es", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    const ids = await page.locator("#portfolio-scroll-container > section").evaluateAll(items => items.map(x => x.id));
    assert.equal(new Set(ids).size, 15);
    for (const attr of ["data-jump-stage", "data-mgh-jump"]) {
      assert.deepEqual(await page.locator("[" + attr + "]").evaluateAll((els, attr) =>
        els.map(el => el.getAttribute(attr)), attr), ids);
    }
    for (const [index, id] of ids.entries()) {
      const n = index + 1, number = String(n).padStart(2, "0");
      if(n < from || n > to) continue;
      const stage = page.locator("#" + id), label = name + "-" + number;
      const item = { profile: name, stage: n, title: names[index], ok: false };
      report.stages.push(item);
      const start = Date.now();
      try {
        // Isolate each scene from the previous action, including long mobile sections.
        const align = () => stage.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
        await align();
        await page.waitForTimeout(n === 1 ? 1900 : 480);
        await align();
        // WebGL and 2D canvases mount lazily. A loaded button alone does not prove a scene exists.
        if (n === 1 || n >= 5) {
          await page.waitForFunction(id => [...document.getElementById(id).querySelectorAll("canvas")]
            .some(c => c.offsetWidth > 0 && c.offsetHeight > 0 && c.width > 0 && c.height > 0), id,
            { timeout: 25000 });
        }
        if (n === 13) await page.locator(`#${id}[data-portrait="ready"] #amatista-canvas`).waitFor({ timeout: 60000 });
        if (n === 14) await stage.locator('.lev-logo-card canvas[data-source="logo"]').nth(27).waitFor({ state: "attached" });
        const stats = await stage.evaluate(async (el, live) => {
          // Short diagnostic sample, not a sustained frame rate or a benchmarking threshold.
          const frames = [], began = performance.now();
          let last = await new Promise(requestAnimationFrame);
          for (let sample = 0; sample < 12 || (live && sample < 240 && performance.now() - began < 1600); sample++) {
            const now = await new Promise(requestAnimationFrame);
            frames.push(now - last);
            last = now;
          }
          frames.sort((a,b) => a-b);
          const r = el.getBoundingClientRect();
          const shown = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
          return {
            top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width),
            frameMedianMs: +frames[Math.floor(frames.length / 2)].toFixed(1), frameMaxMs: +frames.at(-1).toFixed(1),
            p95Ms: +frames[Math.ceil(.95 * frames.length) - 1].toFixed(1),
            rafFPS: +(1000 * frames.length / frames.reduce((a, b) => a + b, 0)).toFixed(1),
            samples: frames.length, dpr: devicePixelRatio,
            longTasks: window.qaTasks.filter(([t]) => t >= began && t <= last).length,
            overflowX: Math.max(0, el.scrollWidth - el.clientWidth),
            outside: [...el.querySelectorAll("button, a[href], input, select")].filter(shown).filter(e => {
              const b = e.getBoundingClientRect();
              return b.top < innerHeight && b.bottom > 0 && (b.left < -2 || b.right > innerWidth + 2);
            }).map(e => e.id || e.className),
            brokenImages: [...el.querySelectorAll("img[src]")].filter(shown)
              .filter(img => img.getAttribute("src") && img.complete && img.naturalWidth === 0)
              .map(img => img.getAttribute("src")),
            canvases: [...el.querySelectorAll("canvas")].filter(shown).length,
          };
        }, values.live);
        Object.assign(item, stats);
        if (n === 1 || n === 13) item.portrait = await page.evaluate(() =>
          performance.getEntriesByType("resource").filter(e => /amatista/.test(e.name)).map(e => ({
            path: new URL(e.name).pathname, start: e.startTime, durationMs: e.duration,
            transferBytes: e.transferSize, encodedBytes: e.encodedBodySize
          })));
        const capture = label + ".png";
        await page.screenshot({ path: join(out, capture), scale: "css", timeout: 25000 });
        item.capture = capture;
        if (stats.overflowX > 1 || stats.outside.length) {
          report.warnings.push(label + " · Revisar desbordamiento horizontal (" + stats.overflowX +
            " px, " + stats.outside.length + " controles fuera de pantalla)");
        }
        assert.ok(stats.top < height / 2 && stats.top + stats.height > height / 2, "Sección fuera de vista");
        assert.deepEqual(stats.brokenImages, [], "Imagen visible sin recurso");
        item.interaction = await interact(page, stage, n, touch);
        item.ok = true;
      } catch (error) {
        item.error = error.message.slice(0, 510);
        issue(number + " · " + item.error);
        await page.keyboard.press("Escape").catch(() => {});
      }
      item.durationMs = Date.now() - start;
      console.log(item.ok ? "PASS" : "FAIL", label, item.interaction || item.error);
      save();
    }
  } finally { await page.close(); }
}

let browser, server;
try {
  if (!values.live) server = await preview({ configFile: false, build: { outDir: dist },
    preview: { host: "127.0.0.1", port: 0, open: false } });
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  report.browser = browser.version();
  const url = values.live ? "https://camilo1120.github.io/" : "http://127.0.0.1:" + server.httpServer.address().port + "/";
  report.url = url;
  for (const p of profiles) {
    try { await audit(browser, url, p); } catch (error) { report.errors.push(p.name + " · " + error.message); }
  }
} catch (error) { report.errors.push(error.message); }
finally {
  await browser?.close();
  await server?.close();
  report.ok = report.errors.length === 0 && report.stages.length === profiles.length * (to - from + 1);
  report.finishedAt = new Date().toISOString();
  save();
  console.log("Report", join(out, "report.json"));
  if (!report.ok) process.exitCode = 1;
}
