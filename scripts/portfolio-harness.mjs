// npm run harness [-- --smoke] · use CHROME_PATH for a nonstandard Chromium install.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { preview } from "vite";

const output = "output/playwright";
const smoke = process.argv.includes("--smoke");
const report = { startedAt: new Date().toISOString(), smoke, checks: [], errors: [], captures: [], motion: {}, portrait: {} };
const EXODUS = "stage-04-exodo-hermes";
const PORTRAIT = "stage-05-knight-ascii";
const LOGOS = "stage-14-levitating-logos";
const CONTACT = "stage-11-contact";
const profiles = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844, touch: true },
  { name: "landscape", width: 844, height: 390, touch: true, reduced: true },
];

async function check(label, run) {
  const start = Date.now();
  try {
    const result = await run();
    report.checks.push({ label, ok: true, ms: Date.now() - start });
    console.log(`PASS ${label}`);
    return result;
  } catch (error) {
    report.checks.push({ label, ok: false, ms: Date.now() - start });
    throw new Error(`${label}: ${error.message}`, { cause: error });
  }
}

async function verifyNavigation(page) {
  const menu = await page.evaluate(() => {
    const collect = (selector, key) => [...document.querySelectorAll(selector)].map(el => el.getAttribute(key));
    return {
      sections: collect("#portfolio-scroll-container > section", "id"),
      desktop: collect("#recruiter-quick-nav [data-jump-stage]", "data-jump-stage"),
      mobile: collect("#mobile-stage-drawer [data-mgh-jump]", "data-mgh-jump"),
    };
  });
  assert.equal(menu.sections.length, 15);
  assert.equal(new Set(menu.sections).size, 15);
  assert.deepEqual(menu.desktop, menu.sections);
  assert.deepEqual(menu.mobile, menu.sections);
  assert.deepEqual(menu.sections.slice(11), [EXODUS, PORTRAIT, LOGOS, CONTACT]);
}

async function verifyPortrait(page, profile) {
  const stage = page.locator("#" + PORTRAIT);
  const canvas = stage.locator("#amatista-canvas");
  const pause = stage.locator("#amatista-pause");
  await page.locator(`#${PORTRAIT}[data-portrait="ready"] #amatista-canvas`).waitFor({ timeout: 35000 });
  assert.ok(await canvas.evaluate(el => {
    const gl = el.getContext("webgl2");
    return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0 && gl.drawingBufferHeight > 0;
  }), "Amatista WebGL2 context is missing");
  assert.ok(await stage.locator("#btn-knight-ascii-mirror").isVisible(), "Nokia mirror control is missing");
  assert.ok(await stage.locator("#knight-mirror-hud").evaluate(el => el.hidden), "Mirror opened without user action");
  assert.ok(await stage.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "Horizontal overflow in Stage 13");
  const initiallyPaused = !!profile.reduced;
  const toggle = () => profile.touch ? pause.tap() : pause.press("Enter");
  assert.equal(await pause.getAttribute("aria-pressed"), String(initiallyPaused));
  if (!initiallyPaused) await toggle();
  assert.equal(await pause.getAttribute("aria-pressed"), "true");

  // WebGL can discard the drawing buffer after compositing. Sample the visible portrait,
  // excluding the buttons, so changing a button label cannot pass the animation check.
  const box = await canvas.boundingBox();
  const clip = { x: box.x + box.width * .30, y: box.y + box.height * .30,
    width: box.width * .40, height: box.height * .40 };
  const sample = async () => sharp(await page.screenshot({ clip, scale: "css" }))
    .removeAlpha().resize(80, 48, { fit: "fill" }).raw().toBuffer();
  const changed = (a, b) => a.reduce((n, v, i) => n + Number(Math.abs(v - b[i]) > 3), 0);
  const filename = `stage13-${profile.name}.png`;
  await page.screenshot({ path: `${output}/${filename}`, scale: "css" });
  report.captures.push(filename);
  const still = await sample();
  assert.ok(Math.max(...still) - Math.min(...still) > 35, "Amatista appears blank");
  await page.waitForTimeout(240);
  const drift = changed(still, await sample());
  assert.ok(drift < still.length * .01, "Portrait kept changing while paused");
  await toggle();
  assert.equal(await pause.getAttribute("aria-pressed"), "false");
  const minMotion = drift + 12;
  let motion = 0;
  for (let attempt = 0; attempt < 5 && motion < minMotion; attempt++) {
    await page.waitForTimeout(260);
    motion = changed(still, await sample());
  }
  report.portrait[profile.name] = {
    initiallyPaused, sampledChannels: still.length, pausedChanges: drift, resumedChanges: motion,
  };
  assert.ok(motion >= minMotion, "Amatista did not animate after resuming");
  if (initiallyPaused) await toggle();
  assert.equal(await pause.getAttribute("aria-pressed"), String(initiallyPaused));
}

// Read the rendered dots instead of relying on CSS classes or a particular animation speed.
async function verifyMotion(stage, profile) {
  const pause = stage.locator("#btn-logos-pause");
  const color = stage.locator("#btn-logos-color");
  const sample = () => stage.locator("canvas.lev-detail").evaluate(async canvas => {
    const ctx = canvas.getContext("2d");
    let previous, transitions = 0, tint = 0;
    for (let frame = 0; frame < 16; frame++) {
      await new Promise(requestAnimationFrame);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      // Chrome can round channels by one unit when switching GPU readback to CPU.
      // Compare the rendered colors, not an exact hash of the underlying buffer.
      let changed = false;
      for (let y = 2; y < canvas.height; y += 4) {
        for (let x = 2; x < canvas.width; x += 4) {
          const i = 4 * (y * canvas.width + x);
          if (!previous) tint += (pixels[i] - pixels[i + 2]) * pixels[i + 3];
          else if (!changed) {
            for (let k = i; k < i + 4; k++) {
              if (Math.abs(pixels[k] - previous[k]) > 2) changed = true;
            }
          }
        }
      }
      if (changed) transitions++;
      previous = pixels;
    }
    return { transitions, tint };
  });

  // Count actual blue/green pixels on several marks, independently of the inspector selection.
  const hasBrandColors = () => stage.locator(".lev-logo-card canvas").evaluateAll(nodes =>
    nodes.some(canvas => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 100 && Math.max(data[i + 1], data[i + 2]) > data[i] + 40) return true;
      }
      return false;
    }));
  const startPaused = !!profile.reduced;
  assert.equal(await pause.getAttribute("aria-pressed"), String(startPaused));
  if (!startPaused) await pause.click();
  assert.equal(await color.getAttribute("aria-pressed"), "false");
  assert.equal((await color.textContent()).trim(), "Rojo CRT");
  const brandDefault = await hasBrandColors();
  assert.equal(brandDefault, true, "Stage 14 must start in brand colors");
  const paused = await sample();
  await color.click();
  assert.equal(await color.getAttribute("aria-pressed"), "true");
  const red = await sample();
  assert.equal(await hasBrandColors(), false, "CRT red left blue or green marks on screen");
  await color.click();
  assert.equal(await color.getAttribute("aria-pressed"), "false");
  assert.equal(await hasBrandColors(), true, "Brand colors did not return");
  await pause.click();
  assert.equal(await pause.getAttribute("aria-pressed"), "false");
  const playing = await sample();
  if (startPaused) await pause.click();
  report.motion[profile.name] = {
    samplesPerMode: 16, pausedTransitions: paused.transitions,
    playingTransitions: playing.transitions, brandDefault, colorChanged: red.tint !== paused.tint,
  };
  assert.equal(paused.transitions, 0, "The paused logo kept changing");
  assert.equal(red.transitions, 0, "CRT red restarted the paused animation");
  assert.notEqual(red.tint, paused.tint, "CRT red did not change the logo pixels");
  assert.ok(playing.transitions > 0, "The logo stayed frozen after resuming");
}

async function verifyLogos(page, profile, logos) {
  const stage = page.locator("#" + LOGOS);
  const field = stage.locator("#levitating-logos-field");
  const visible = field.locator("button[data-logo-id]:visible");
  const inspect = stage.locator("#logos-inspector-name");
  const selected = field.locator('button[data-logo-id][aria-pressed="true"]');

  await visible.first().waitFor();
  const controls = await stage.locator("[data-logo-filter]").evaluateAll(nodes => nodes.map(n => n.dataset.logoFilter));
  assert.deepEqual(controls.sort(), ["ai", "all", "brands", "design"]);

  async function matches(category) {
    const expected = logos.filter(item => category === "all" || item.cat === category);
    const pressed = stage.locator('[data-logo-filter][aria-pressed="true"]');
    assert.equal(await pressed.getAttribute("data-logo-filter"), category);
    const actualIds = await visible.evaluateAll(nodes => nodes.map(node => node.dataset.logoId));
    assert.deepEqual(actualIds.sort(), expected.map(item => item.id).sort());
    const count = await stage.locator("#logos-active-count").textContent();
    assert.equal(Number(count.match(/\d+/)?.[0]), expected.length);
    return expected;
  }

  await matches("all");
  assert.equal(await visible.locator("canvas").count(), logos.length, "Expected one dot matrix per logo");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.querySelectorAll("#levitating-logos-field button canvas")].every(el => el.dataset.source));
  const failed = await field.locator('canvas[data-source="fallback"]').evaluateAll(nodes => nodes.map(el => el.parentElement.dataset.logoId));
  assert.deepEqual(failed, []);
  await check(`${profile.name} · visible logo matrices & controls`, async () => {
    await page.waitForFunction(() => {
      const nodes = document.querySelectorAll("#levitating-logos-field button canvas");
      return [...nodes].every(canvas => {
        if (!canvas.width || !canvas.height) return false;
        const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
        const rgba = new Uint32Array(pixels.buffer);
        return rgba.some(pixel => pixel !== rgba[0]);
      });
    });
    const outside = await stage.locator(".lev-footer button, .lev-logo-card, .lev-filters button").evaluateAll(nodes =>
      nodes.filter(node => {
        const r = node.getBoundingClientRect();
        return !r.width || !r.height || r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1;
      }).map(node => node.id || node.dataset.logoId || node.dataset.logoFilter));
    assert.deepEqual(outside, [], "Stage 14 has inaccessible controls");
  });
  assert.ok(await stage.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "Horizontal overflow in Stage 14");
  const filename = `stage14-${profile.name}.png`;
  await page.screenshot({ path: `${output}/${filename}`, scale: "css" });
  report.captures.push(filename);

  await check(`${profile.name} · pause, brand colors by default, CRT red & resume`, () => verifyMotion(stage, profile));

  for (const category of ["brands", "ai", "design", "all"]) {
    await stage.locator(`[data-logo-filter="${category}"]`).click();
    const expected = await matches(category);
    const previous = await inspect.textContent();
    const target = expected.find(item => item.name !== previous);
    assert.ok(target, `No selectable logo in ${category}`);
    const button = field.locator(`button[data-logo-id="${target.id}"]`);
    if (profile.touch) await button.tap();
    else if (category === "ai") await button.press("Enter");
    else await button.click();
    assert.equal(await inspect.textContent(), target.name);
    assert.equal(await selected.getAttribute("data-logo-id"), target.id);
    if (!profile.touch && category === "ai") {
      await page.keyboard.press("ArrowRight");
      const next = expected[(expected.indexOf(target) + 1) % expected.length];
      assert.equal(await inspect.textContent(), next.name);
      assert.equal(await selected.getAttribute("data-logo-id"), next.id);
    }
  }
  const language = page.locator(profile.touch ? "#mgh-lang" : "#btn-lang-toggle");
  const role = stage.locator("#logos-inspector-role");
  const spanish = await role.textContent();
  await language.click();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.notEqual(await role.textContent(), spanish);
  assert.equal((await stage.locator("#btn-logos-color").innerText()).trim().toLowerCase(), "crt red");
  await language.click();
  assert.equal(await role.textContent(), spanish);
  await stage.locator("#btn-logos-antigrav").click();
  await matches("all");
}

async function exercise(browser, url, profile, logos) {
  const { name, width, height, touch = false, reduced } = profile;
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: touch, hasTouch: touch, locale: "es-CO",
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(12000);
  const errors = new Set();
  page.on("pageerror", error => errors.add(error.message));
  page.on("response", response => {
    if (response.url().startsWith(url) && response.status() >= 400) {
      errors.add(`${response.status()} ${new URL(response.url()).pathname}`);
    }
  });
  // During the long jump to the portrait, lazy-loaded sections can change height.
  // Require it to occupy the center of the screen, then check the adjacent stops precisely.
  const at = id => page.evaluate(async ({ id, longJump }) => {
    const section = document.getElementById(id);
    const start = performance.now();
    let since = start, previous = section.getBoundingClientRect();
    // A smooth scroll may pass through the right coordinates before stopping.
    while (performance.now() - start < 12000) {
      await new Promise(requestAnimationFrame);
      const rect = section.getBoundingClientRect();
      const inPlace = longJump ? rect.top < innerHeight * .25 && rect.bottom > innerHeight * .75
        : Math.abs(rect.top) < 3;
      if (!inPlace || Math.abs(rect.top - previous.top) > .5 || Math.abs(rect.bottom - previous.bottom) > .5) {
        previous = rect;
        since = performance.now();
      } else if (performance.now() - since >= 300) return;
    }
    throw new Error(id + " failed to settle at destination, top=" + section.getBoundingClientRect().top);
  }, { id, longJump: id === PORTRAIT });
  try {
    await check(`${name} · 15 stages`, async () => {
      await page.goto(url + "?lang=es", { waitUntil: "domcontentloaded" });
      await verifyNavigation(page);
      await page.evaluate(() => document.fonts.ready);
    });
    await check(`${name} · 13 → 12 → 13`, async () => {
      if (touch) await page.locator("#mgh-stage-pill").tap();
      const attr = touch ? "data-mgh-jump" : "data-jump-stage";
      await page.locator(`[${attr}="${PORTRAIT}"]`).click();
      await at(PORTRAIT);
      await page.locator(touch ? "#mgh-prev" : "#btn-back-stage04").click();
      await at(EXODUS);
      if (touch) await page.locator("#mgh-next").tap();
      else {
        // The Stage 12 action moves on hover. Exercise keyboard activation
        // here and the pointer path in audit-stages.mjs.
        const forward = page.getByRole("button", { name: /STAGE 13.*AMATISTA/i }).and(page.locator("#btn-go-stage05"));
        await forward.waitFor({ state: "visible" });
        await forward.focus();
        assert.ok(await forward.evaluate(btn => btn === document.activeElement && !btn.disabled));
        await page.keyboard.press("Enter");
      }
      await at(PORTRAIT);
    });
    await check(`${name} · Amatista, Nokia entry, pause & resume`, () => verifyPortrait(page, profile));
    await check(`${name} · 13 → 14`, async () => {
      await page.locator(touch ? "#mgh-next" : "#btn-go-stage06").click();
      await at(LOGOS);
    });
    await check(`${name} · Stage 14`, () => verifyLogos(page, profile, logos));
    await check(`${name} · 14 → 15 → 14`, async () => {
      await page.locator(touch ? "#mgh-next" : "#btn-logos-go-stage15").click();
      await at(CONTACT);
      await page.locator(touch ? "#mgh-prev" : "#btn-stage11-back").click();
      await at(LOGOS);
    });
    await check(`${name} · browser`, () => assert.equal(errors.size, 0, "Page errors or failed resources"));
  } catch (error) {
    const file = `failure-${name}.png`;
    await page.screenshot({ path: `${output}/${file}`, timeout: 3000 })
      .then(() => report.captures.push(file)).catch(() => {});
    report.errors.push(error.message, ...[...errors].map(issue => `${name} · ${issue}`));
  } finally {
    await page.close();
  }
}

mkdirSync(output, { recursive: true });
let server, browser;
try {
  assert.ok(process.env.npm_execpath, "Run this check with npm run harness");
  for (const script of ["build", "test"]) {
    await check(`npm run ${script}`, () => execFileSync(process.execPath,
      [process.env.npm_execpath, "run", script], { stdio: "inherit" }));
  }
  const { LEVITATING_LOGOS } = await import("../src/modules/levitating-logos-stage.js");
  await check("Logo catalog", () => {
    report.logos = LEVITATING_LOGOS.length;
    assert.ok(report.logos > 0);
    assert.equal(new Set(LEVITATING_LOGOS.map(item => item.id)).size, report.logos);
    for (const logo of LEVITATING_LOGOS) {
      assert.ok(logo.id && logo.name && ["brands", "ai", "design"].includes(logo.cat), logo.id);
    }
  });
  server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
  const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" });
  report.browser = browser.version();
  for (const profile of smoke ? profiles.slice(0, 1) : profiles) {
    await exercise(browser, url, profile, LEVITATING_LOGOS);
  }
} catch (error) {
  report.errors.push(error.message);
} finally {
  await browser?.close().catch(error => report.errors.push(error.message));
  await server?.close().catch(error => report.errors.push(error.message));
  report.ok = report.errors.length === 0;
  report.finishedAt = new Date().toISOString();
  writeFileSync(`${output}/report.json`, JSON.stringify(report, null, 2) + "\n");
  for (const error of report.errors) console.error("FAIL", error);
  console.log(`Report: ${output}/report.json`);
  process.exitCode = report.ok ? 0 : 1;
}
