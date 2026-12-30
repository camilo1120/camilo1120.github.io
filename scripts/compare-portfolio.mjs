// Compare two unchanged production builds. Run this separately from other Chrome tests.
// node scripts/compare-portfolio.mjs --before old/dist --after new/dist --out output/playwright/ab --rounds 2 --seconds 13
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { preview } from "vite";

const { values } = parseArgs({ options: {
  before: { type: "string" }, after: { type: "string" },
  out: { type: "string", default: "output/playwright/ab" },
  profile: { type: "string", default: "all" },
  rounds: { type: "string", default: "2" }, seconds: { type: "string", default: "13" },
} });
assert.ok(values.before && values.after, "Specify --before and --after (two build directories)");
const rounds = Number(values.rounds), seconds = Number(values.seconds);
assert.ok(Number.isInteger(rounds) && rounds >= 1 && Number.isFinite(seconds) && seconds >= 1);
const profiles = [
  { name: "desktop", width: 1440, height: 900, dpr: 1, mobile: false },
  { name: "mobile", width: 390, height: 844, dpr: 2, mobile: true },
].filter(p => values.profile === "all" || values.profile === p.name);
assert.ok(profiles.length, "Use desktop, mobile or all");
const out = resolve(values.out);
mkdirSync(out, { recursive: true });
const report = {
  startedAt: new Date().toISOString(), rounds, seconds, profiles, builds: {}, runs: [], errors: [],
  scope: "Local Vite previews, fresh browser contexts, no network or CPU throttle. Mobile emulates viewport, DPR and touch on the same computer. Canvas draw submissions and RAF callbacks are not guaranteed presentations by the GPU. Cover timing is a fixed observation window; LCP is provisional.",
};
const save = () => writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2) + "\n");

// Installed before application code in the test page only. Intercept each relevant
// context once, avoiding per-glyph wrappers in the original ASCII flower.
function instrument() {
  performance.setResourceTimingBufferSize(4000);
  const probe = window.__ab = { frames: [], portrait: [], logos: [], tasks: [], lcp: [], marks: {} };
  const tick = stamp => { probe.frames.push(stamp); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  for (const type of ["longtask", "largest-contentful-paint"]) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (type === "longtask") probe.tasks.push([e.startTime, e.duration]);
        else probe.lcp.push(e.startTime);
      }
    }).observe({ type, buffered: true });
  }
  const handled = new WeakSet();
  let firstLogo;
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const ctx = get.apply(this, args);
    if (!ctx || handled.has(ctx)) return ctx;
    handled.add(ctx);
    if (this.id === "knight-ascii-canvas" && args[0] === "2d") {
      // Final telemetry line, once per complete frame, after the glyph batch.
      const text = ctx.fillText.bind(ctx);
      ctx.fillText = (...a) => {
        text(...a);
        if (String(a[0]).includes("glyphs")) probe.portrait.push(performance.now());
      };
    } else if (this.id === "amatista-canvas" && args[0] === "webgl2") {
      // Count only the final screen-space composite, excluding bloom layers.
      const bind = ctx.bindFramebuffer.bind(ctx), draw = ctx.drawArrays.bind(ctx);
      let framebuffer = null;
      ctx.bindFramebuffer = (target, value) => {
        bind(target, value);
        if (target === ctx.FRAMEBUFFER || target === ctx.DRAW_FRAMEBUFFER) framebuffer = value;
      };
      ctx.drawArrays = (mode, start, count) => {
        draw(mode, start, count);
        if (!framebuffer && mode === ctx.TRIANGLES && count === 3) probe.portrait.push(performance.now());
      };
    } else if (args[0] === "2d" && this.parentElement?.classList.contains("lev-logo-card")) {
      // A single representative logo: each paint updates all 28 matrices.
      const put = ctx.putImageData.bind(ctx);
      ctx.putImageData = (...a) => { put(...a); if (this === (firstLogo ||= document.querySelector(".lev-logo-card canvas"))) probe.logos.push(performance.now()); };
    }
    return ctx;
  };
  probe.go = number => {
    const sections = [...document.querySelectorAll("#portfolio-scroll-container > section")];
    if (sections.length !== 15) throw Error("Expected 15 stages");
    const el = sections[number - 1];
    probe.marks[number] = performance.now();
    el.scrollIntoView({ behavior: "instant", block: "start" });
    return el.id;
  };
}

const round = v => Math.round(v * 100) / 100;
function percent(values, q) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q, i = Math.floor(pos);
  return round(sorted[i] + (sorted[Math.ceil(pos)] - sorted[i]) * (pos - i));
}
function rates(times, start, end) {
  const ts = times.filter(t => t >= start && t < end);
  const dt = ts.slice(1).map((t, i) => t - ts[i]);
  return { count: ts.length, fps: round(ts.length * 1000 / (end - start)),
    p50ms: percent(dt, .5), p95ms: percent(dt, .95), maxMs: percent(dt, 1),
    over50ms: dt.filter(x => x > 50).length };
}
function analyze(raw) {
  const { portrait, logos, frames, tasks, resources, marks: m } = raw;
  const windowStats = (start, end) => {
    const durations = tasks.filter(([at]) => at >= start && at < end).map(([, d]) => d);
    return { durationMs: round(end - start), raf: rates(frames, start, end),
      longTasks: durations.length, longTaskMs: round(durations.reduce((n, d) => n + d, 0)),
      longTaskMaxMs: durations.length ? round(Math.max(...durations)) : 0 };
  };
  const transfer = (start, end) => {
    const entries = resources.filter(r => r.start >= start && r.start < end);
    return { requests: entries.length, transferBytes: entries.reduce((n, r) => n + r.transferBytes, 0),
      encodedBytes: entries.reduce((n, r) => n + r.encodedBytes, 0),
      decodedBytes: entries.reduce((n, r) => n + r.decodedBytes, 0),
      portrait: entries.filter(r => r.portrait), resources: entries };
  };
  const first = (ts, start) => round(ts.find(t => t >= start) - start);
  return {
    cover: { ...windowStats(0, m[13]), ...raw.cover, network: transfer(0, m[13]),
      cloudOnCover: resources.some(r => r.start < m[13] && r.url.endsWith("compilo-amatista.bin")),
      rafSettled: rates(frames, m.coverWarm, m[13]) },
    stage13: { ...windowStats(m.s13, m[14]), draws: rates(portrait, m.s13, m[14]),
      firstDrawMs: first(portrait, m[13]), entry: windowStats(m[13], m.s13),
      network: transfer(m[13], m[14]), ...raw.stage13 },
    stage14: { ...windowStats(m.s14, m.end), draws: rates(logos, m.s14, m.end),
      firstDrawMs: first(logos, m[14]), readyMs: round(m.ready14 - m[14]),
      entry: windowStats(m[14], m.s14), network: transfer(m[14], m.end),
      stage13DrawsAfter500ms: portrait.filter(t => t >= m[14] + 500 && t < m.end).length,
      stage13DrawsSettled: rates(portrait, m.s14, m.end).count, ...raw.stage14 },
    renderer: raw.renderer, supported: raw.supported, externalRequests: raw.externalRequests,
  };
}

async function measure(browser, base, profile, run) {
  const { width, height, mobile, dpr } = profile;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr,
    isMobile: mobile, hasTouch: mobile, reducedMotion: "no-preference", locale: "es-CO",
    permissions: [], acceptDownloads: false, serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    page.on("pageerror", e => run.errors.push(e.message));
    page.on("response", r => {
      if (r.url().startsWith(base) && r.status() >= 400) run.errors.push(r.status() + " " + r.url());
    });
    await page.addInitScript(instrument);
    await page.goto(base + "?lang=es", { waitUntil: "domcontentloaded", timeout: 55000 });
    await page.evaluate(async () => {
      await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]);
      __ab.marks.coverWarm = performance.now();
    });
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      __ab.cover = {
        domReadyMs: nav.domContentLoadedEventEnd, loadMs: nav.loadEventEnd || null,
        fcpMs: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
        lcpMs: __ab.lcp.at(-1) ?? null,
      };
      __ab.go(13);
    });
    await page.waitForFunction(() => __ab.portrait.at(-1) >= __ab.marks[13] ||
      document.querySelector('[data-portrait="fallback"]'), null, { timeout: 55000 });
    await page.waitForTimeout(850);
    await page.evaluate(() => {
      const el = document.querySelectorAll("#portfolio-scroll-container > section")[12];
      const c = el.querySelector("#knight-ascii-canvas, #amatista-canvas");
      const r = el.getBoundingClientRect();
      if (!c || r.top > innerHeight / 2 || r.bottom < innerHeight / 2 ||
          (c.id === "amatista-canvas" && el.dataset.portrait !== "ready")) throw Error("Stage 13 unavailable");
      __ab.stage13 = { id: c.id, canvasWidth: c.width, canvasHeight: c.height, top: r.top };
      __ab.marks.s13 = performance.now();
    });
    await page.waitForTimeout(seconds * 1000);
    await page.evaluate(() => __ab.go(14));
    await page.waitForFunction(() => __ab.logos.at(-1) >= __ab.marks[14] &&
      document.querySelectorAll('.lev-logo-card canvas[data-source="logo"]').length === 28,
      null, { timeout: 50000 }).catch(async e => {
        run.logoDiagnostics = await page.evaluate(() => ({
          logos: document.querySelectorAll('.lev-logo-card canvas[data-source="logo"]').length,
          placeholders: document.querySelectorAll('.lev-logo-card canvas[data-source="fallback"]').length,
          draws: __ab.logos.length, top: document.querySelectorAll("#portfolio-scroll-container > section")[13]?.getBoundingClientRect().top
        }));
        throw e;
      });
    await page.evaluate(() => { __ab.marks.ready14 = performance.now(); });
    await page.waitForTimeout(500);
    await page.evaluate(() => { __ab.marks.s14 = performance.now(); });
    await page.waitForTimeout(Math.min(seconds, 2.5) * 1000);
    const raw = await page.evaluate(async () => {
      const p = window.__ab;
      p.marks.end = performance.now();
      const stages = document.querySelectorAll("#portfolio-scroll-container > section");
      const r = stages[13].getBoundingClientRect();
      if (r.top > innerHeight / 2 || r.bottom < innerHeight / 2) throw Error("Stage 14 not in view");
      p.stage14 = { top: r.top, previousBottom: stages[12].getBoundingClientRect().bottom };
      await new Promise(r => setTimeout(r, 100));
      const gl = document.getElementById("amatista-canvas")?.getContext("webgl2") ||
        document.createElement("canvas").getContext("webgl2");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      p.renderer = gl ? gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER) : "No WebGL 2";
      p.supported = PerformanceObserver.supportedEntryTypes;
      const own = e => e.name.startsWith(location.origin + "/");
      const all = performance.getEntriesByType("resource");
      const specific = new Set([...stages[12].querySelectorAll("img")].map(el => el.src));
      p.externalRequests = all.filter(e => !own(e)).length;
      p.resources = [...performance.getEntriesByType("navigation"), ...all].filter(own).map(e => ({
        url: new URL(e.name).pathname, start: e.startTime, durationMs: e.duration,
        transferBytes: e.transferSize, encodedBytes: e.encodedBodySize, decodedBytes: e.decodedBodySize,
        portrait: specific.has(e.name) || /amatista|knight-ascii-stage/.test(e.name),
      }));
      const { go, ...result } = p;
      return result;
    });
    Object.assign(run, analyze(raw));
    if (!run.stage13.draws.count || !run.stage14.draws.count) run.errors.push("No sustained canvas draws");
  } finally { await context.close(); }
}

const servers = {};
let browser;
try {
  for (const key of ["before", "after"]) {
    const dist = resolve(values[key]), data = readFileSync(join(dist, "index.html"));
    report.builds[key] = { dist, sha256: createHash("sha256").update(data).digest("hex") };
    servers[key] = await preview({ configFile: false, build: { outDir: dist },
      preview: { host: "127.0.0.1", port: 0, open: false } });
  }
  assert.notEqual(report.builds.before.sha256, report.builds.after.sha256, "Identical index.html in both builds");
  browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  report.browser = browser.version();
  for (let i = 0; i < rounds; i++) {
    for (const profile of profiles) {
      for (const version of i % 2 ? ["after", "before"] : ["before", "after"]) {
        const run = { round: i + 1, version, profile: profile.name, startedAt: new Date().toISOString(), errors: [] };
        report.runs.push(run);
        save();
        const label = [run.round, run.profile, run.version].join(" ");
        console.log("START", label);
        try {
          await measure(browser, "http://127.0.0.1:" + servers[version].httpServer.address().port + "/", profile, run);
        } catch (e) { run.errors.push(e.message); }
        run.finishedAt = new Date().toISOString();
        if (run.errors.length) {
          report.errors.push({ label, errors: run.errors });
          console.error("FAIL", label, run.errors);
        } else {
          console.log("PASS", label, "13:", run.stage13.draws.fps, "fps,", run.stage13.firstDrawMs,
            "ms to draw,", run.stage13.network.transferBytes, "bytes; 14:", run.stage14.draws.fps,
            "fps, 13 draws after 500ms:", run.stage14.stage13DrawsAfter500ms);
        }
        save();
      }
    }
  }
} catch (e) { report.errors.push(e.message); console.error(e); }
finally {
  await browser?.close();
  for (const server of Object.values(servers)) await server.close();
  report.ok = !report.errors.length && report.runs.length === rounds * profiles.length * 2;
  report.finishedAt = new Date().toISOString();
  save();
  if (!report.ok) process.exitCode = 1;
}
