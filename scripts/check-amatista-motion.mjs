// Use the actual Stage 13 controller and observe uniforms on the portrait pass.
// Only that RAF callback gets a controlled timestamp. All other UI keeps its real clock.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { preview } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";

const server = await preview({ configFile: false, build: { outDir: "dist" },
  preview: { host: "127.0.0.1", port: 0, open: false } });
const url = "http://127.0.0.1:" + server.httpServer.address().port + "/?lang=es#stage-05-knight-ascii";
const output = "output/playwright/motion";
mkdirSync(output, { recursive: true });
function observe() {
  const qa = window.motionQA = { clock: 1000, frames: 0, state: {} };
  const raf = window.requestAnimationFrame.bind(window);
  let current, portrait;
  window.requestAnimationFrame = callback => raf(real => {
    current = callback;
    try { callback(callback === portrait ? qa.clock : real); }
    finally { current = null; }
  });
  const gl = WebGL2RenderingContext.prototype;
  const get = gl.getUniformLocation, set = gl.uniform1f, draw = gl.drawElements;
  const names = new WeakMap(), uniforms = {};
  gl.getUniformLocation = function(program, name) {
    const loc = get.call(this, program, name);
    if (loc && this.canvas.id === "amatista-canvas") names.set(loc, name);
    return loc;
  };
  gl.uniform1f = function(location, value) {
    const name = names.get(location);
    if (name) uniforms[name] = value;
    return set.call(this, location, value);
  };
  gl.drawElements = function(...args) {
    if (this.canvas.id === "amatista-canvas" && current) {
      portrait = current;
      const { blink, presence, clockAngle } = uniforms;
      qa.state = { blink, presence, clockAngle };
      qa.frames++;
    }
    return draw.apply(this, args);
  };
  qa.next = async (milliseconds = 0) => {
    const frame = qa.frames;
    qa.clock += milliseconds;
    for (let i = 0; i < 60 && qa.frames === frame; i++) await new Promise(raf);
    if (qa.frames === frame) throw Error("No llegó el siguiente fotograma de Amatista");
    return qa.state;
  };
}

const checks = {};
function expect(name, state, ok) {
  assert.ok(ok, name + " " + JSON.stringify(state));
  checks[name] = state;
  console.log("PASS", name);
}
const open = s => s.presence > .99 && s.blink < .01;
let browser;
try {
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  async function load(reducedMotion) {
    const page = await browser.newPage({ viewport: { width: 1024, height: 600 }, locale: "es-CO", reducedMotion });
    await page.addInitScript(observe);
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator("#stage-05-knight-ascii[data-portrait='ready']").waitFor();
    await page.waitForFunction(() => motionQA.frames > 0);
    return page;
  }
  const page = await load("no-preference");
  const tap = name => page.evaluate(id => {
    document.querySelector("#amatista-" + id).click();
    return motionQA.next();
  }, name);
  // Seek in steps below the controller's 75 ms cap, including across the seam.
  const advance = ms => page.evaluate(async ms => {
    while (ms > 75) { await motionQA.next(75); ms -= 75; }
    return motionQA.next(ms);
  }, ms);
  const pause = async label => {
    const s = await tap("pause");
    expect(label, s, open(s));
    const frames = await page.evaluate(() => { motionQA.clock += 900; return motionQA.frames; });
    await page.waitForTimeout(180);
    assert.equal(await page.evaluate(() => motionQA.frames), frames);
    const resumed = await tap("pause");
    expect(label + " · reanudar", resumed, open(resumed));
  };
  let s = await tap("reset");
  expect("Inicio de la nube", s, s.presence < .02);
  s = await advance(840);
  expect("Aparición parcial", s, s.presence > .2 && s.presence < .75);
  s = await advance(1060);
  expect("Rostro completo", s, open(s));
  s = await advance(1550);
  expect("Primer parpadeo", s, s.blink > .99);
  s = await advance(430);
  expect("Mirada abierta", s, open(s));
  s = await advance(4100);
  expect("Segundo parpadeo", s, s.blink > .99);
  s = await advance(2220);
  expect("Antes del fundido", s, open(s));
  s = await advance(800);
  expect("Desvanecimiento", s, s.presence > .2 && s.presence < .8);
  s = await advance(960);
  expect("Disolución completa", s, s.presence < .02);
  s = await advance(1950);
  expect("Reaparición en el ciclo siguiente", s, open(s));
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const count = await page.evaluate(() => { motionQA.clock += 1250; return motionQA.frames; });
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => motionQA.frames), count);
  const restored = await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
    return motionQA.next();
  });
  expect("Pestaña suspendida", restored, Math.abs(restored.clockAngle - s.clockAngle) < .001);
  s = await advance(1540);
  assert.ok(s.blink > .99);
  await pause("Pausa durante el cierre");
  await tap("reset");
  await advance(650);
  await pause("Pausa durante la transición");
  await page.close();
  const reduced = await load("reduce");
  await reduced.waitForTimeout(350);
  const frozen = await reduced.evaluate(() => ({ ...motionQA.state, frames: motionQA.frames }));
  await reduced.waitForTimeout(220);
  expect("Movimiento reducido", frozen, open(frozen) &&
    await reduced.evaluate(() => motionQA.frames) === frozen.frames);
  writeFileSync(output + "/checks.json", JSON.stringify({ ok: true, checks }, null, 2));
} finally {
  await browser?.close();
  await server.close();
}
