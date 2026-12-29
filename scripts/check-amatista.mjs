// Dedicated Stage 13 browser checks. No camera or microphone permissions required.
// Supply frames from a generated canvas instead of touching a physical device.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import sharp from "sharp";
import { preview } from "vite";

const output = resolve("output/playwright/amatista");
mkdirSync(output, { recursive: true });
const report = [];
const server = await preview({ configFile: false, build: { outDir: resolve("dist") },
  preview: { host: "127.0.0.1", port: 0, open: false } });
const url = "http://127.0.0.1:" + server.httpServer.address().port + "/";
const id = "#stage-05-knight-ascii";
let browser;
try {
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  for (const [label, width, height, mode] of [
    ["desktop", 1366, 768, "stream"], ["mobile", 390, 844, "denied"],
    ["landscape", 844, 390, "stream"], ["fallback", 360, 740, "fallback"],
  ]) {
    const touch = width < 900;
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch,
      locale: "es-CO", acceptDownloads: true, permissions: [], reducedMotion: "reduce" });
    const faults = [], cloud = [];
    page.on("pageerror", err => faults.push(err.message));
    page.on("request", req => { if (req.url().endsWith("compilo-amatista.bin")) cloud.push(req.url()); });
    page.on("response", resp => {
      if (resp.url().startsWith(url) && resp.status() >= 400) faults.push(resp.status() + " " + resp.url());
    });
    page.setDefaultTimeout(30000);
    await page.addInitScript(mode => {
      const qa = window.qa = { asks: 0, tracks: [], frames: 0, canStream: mode === "stream" };
      const gl = WebGL2RenderingContext.prototype, draw = gl.drawElements;
      gl.drawElements = function (...args) {
        if (this.canvas.id === "amatista-canvas") qa.frames++;
        return draw.apply(this, args);
      };
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (name, ...rest) {
        if (name === "webgl2" && this.id === "amatista-canvas" && mode === "fallback") return null;
        return get.call(this, name, ...rest);
      };
      const media = navigator.mediaDevices;
      media.getUserMedia = async constraints => {
        qa.asks++;
        if (constraints.audio !== false) throw new Error("Unexpected audio request");
        if (!qa.canStream) throw new DOMException("Simulated denial", "NotAllowedError");
        const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
        canvas.width = 640; canvas.height = 480;
        ctx.fillStyle = "white"; ctx.fillRect(0, 0, 640, 480);
        ctx.fillStyle = "black"; ctx.fillRect(25, 90, 230, 289);
        const stream = canvas.captureStream(12);
        qa.tracks.push(...stream.getTracks());
        ctx.fillRect(30, 90, 228, 290);
        return stream;
      };
      media.enumerateDevices = async () => ["uno","dos"].map(deviceId =>
        ({ deviceId, kind: "videoinput", label: "Demo " + deviceId }));
    }, mode);
    const stage = page.locator(id);
    const click = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
    const wait = n => page.waitForTimeout(n);
    const snap = async suffix => page.screenshot({ path: join(output, label + "-" + suffix + ".png") });
    const capture = async (paired = false) => {
      const png = page.waitForEvent("download");
      await click("#btn-knight-mirror-snap");
      const file = join(output, label + (paired ? "-combined.png" : "-postcard.png"));
      await (await png).saveAs(file);
      const meta = await sharp(file).metadata();
      assert.ok(meta.format === "png" && meta.width >= 260 && meta.height >= 100);
      if (paired) {
        const pixels = await sharp(file).removeAlpha().raw().toBuffer();
        let violet = 0;
        for (let i=0; i<pixels.length; i+=3) if (pixels[i+2] > 70 && pixels[i+2] > pixels[i+1] * 1.3) violet++;
        assert.ok(violet > 1500, "The combined postcard is missing Amatista");
      }
      const { channels } = await sharp(file).stats();
      assert.ok(channels[1].max > 105 && channels[1].max - channels[1].min > 60, "No LCD image");
    };
    const tracksEnded = () => page.waitForFunction(() => qa.tracks.every(t => t.readyState === "ended"));
    try {
      if (label === "desktop") {
        await page.goto(url + "?lang=es", { waitUntil: "domcontentloaded" });
        await wait(850);
        assert.equal(cloud.length, 0, "Point cloud downloaded on the cover");
        await click('[data-jump-stage="stage-05-knight-ascii"]');
      } else await page.goto(url + "?lang=es" + id, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      const expected = mode === "fallback" ? "fallback" : "ready";
      await page.locator(id + '[data-portrait="' + expected + '"]').waitFor();
      await wait(1200);
      const box = await stage.boundingBox();
      assert.ok(Math.abs(box.y) < 52, "Stage 13 not aligned: " + box.y);
      assert.equal(cloud.length, Number(mode !== "fallback"));
      assert.equal(await page.evaluate(() => qa.asks), 0);
      assert.equal(await stage.locator("#knight-mirror-hud").isVisible(), false);
      await snap("portrait");
      if (mode !== "fallback") {
        const canvas = page.locator("#amatista-canvas");
        const picture = () => page.screenshot({ clip: { x: width*.34, y: height*.30, width: width*.33, height: height*.33 } });
        const before = await picture();
        await click("#amatista-more");
        await wait(300);
        assert.ok(!(await picture()).equals(before), "Zoom did not change the picture");
        await click("#amatista-reset");
        await wait(300);
        if (!touch) {
          await canvas.focus();
          await page.keyboard.press("ArrowRight");
          await wait(300);
          assert.ok(!(await picture()).equals(before), "Orbit did not move");
          await page.keyboard.press("r");
          await page.mouse.move(width*.56, height*.42);
          await page.mouse.down();
          await page.mouse.move(width*.69, height*.41, { steps: 4 });
          await wait(300);
          assert.ok(!(await picture()).equals(before), "No light pulse");
          await page.mouse.up();
          await page.keyboard.press("Space");
          assert.equal(await page.locator("#amatista-pause").getAttribute("aria-pressed"), "false");
        }
      }
      await click("#btn-knight-ascii-mirror");
      const demo = mode !== "stream";
      await page.waitForFunction(demo => document.querySelector("#knight-mirror-status").textContent
        .includes(demo ? "denegado" : "Cámara activa"), demo);
      await wait(420);
      await snap("nokia");
      const frozen = await page.evaluate(() => qa.frames);
      await capture();
      await click(touch ? "#mgh-lang" : "#btn-lang-toggle");
      await page.waitForFunction(() => document.documentElement.lang === "en");
      assert.match(await page.locator("#btn-knight-ascii-mirror").innerText(), /BACK TO AMATISTA/);
      if (demo) {
        await page.evaluate(() => { qa.canStream = true; });
        await click("#btn-knight-mirror-retry");
      }
      await page.locator("#knight-mirror-cam-select").waitFor();
      await page.locator("#knight-mirror-cam-select").selectOption("dos");
      await page.waitForFunction(() => qa.tracks.length >= 2 && qa.tracks[0].readyState === "ended" &&
        document.querySelector("#knight-mirror-status").textContent.includes("Camera active"));
      assert.equal(await page.evaluate(() => qa.frames), frozen, "Portrait drawing behind the mirror");
      assert.equal(await page.locator(".am-art").isVisible(), false);
      await click("#btn-knight-mirror-layout");
      await page.locator(".am-art").waitFor();
      await wait(500);
      await snap("paired");
      const pairedStage = await stage.boundingBox();
      assert.ok(Math.abs(pairedStage.y) < 4, "Paired layout moved the stage by " + pairedStage.y);
      const hud = await page.locator("#knight-mirror-hud").boundingBox();
      assert.ok(hud.y >= 0 && hud.y + hud.height <= height + 1, "Camera controls clipped");
      await capture(true);
      await click("#btn-knight-mirror-layout");
      await page.locator(".am-art").waitFor({state:"hidden"});
      await click("#btn-knight-mirror-stop");
      await tracksEnded();
      await page.locator("#knight-mirror-hud").waitFor({ state: "hidden" });
      if (mode !== "fallback") await page.waitForFunction(n => qa.frames > n, frozen);
      await click("#btn-knight-ascii-mirror");
      await page.waitForFunction(() => qa.tracks.length === 3 && qa.tracks[2].readyState === "live");
      await click(touch ? "#mgh-next" : "#btn-go-stage06");
      await tracksEnded();
      await page.waitForFunction(() => Math.abs(document.querySelector("#stage-14-levitating-logos").getBoundingClientRect().top) < 5);
      const left = await page.evaluate(() => qa.frames);
      await wait(350);
      assert.equal(await page.evaluate(() => qa.frames), left);
      assert.deepEqual(faults, []);
      report.push({ label, mode, ok: true, requests: cloud.length, ...await page.evaluate(() =>
        ({ tracks: qa.tracks.map(t => t.readyState), frames: qa.frames, prompts: qa.asks })) });
      console.log("PASS", label, mode, report.at(-1));
    } catch (e) {
      await snap("failure").catch(()=>{});
      console.error("FAIL", label, e.message, faults);
      report.push({ label, mode, ok: false, error: e.message, faults });
      process.exitCode = 1;
    } finally {
      writeFileSync(join(output,"results.json"), JSON.stringify(report,null,2));
      await page.close();
    }
  }
} finally {
  await browser?.close();
  await server.close();
}
