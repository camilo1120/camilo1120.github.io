import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUB = path.join(ROOT, "public");
const DIST = path.join(ROOT, "dist");

let failed = false;

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    failed = true;
  } else {
    console.log(`PASS: ${msg}`);
  }
}

// 1. Verify dist/ exists and built cleanly
assert(fs.existsSync(path.join(DIST, "index.html")), "dist/index.html built");

// 2. Verify zero hardcoded ElevenLabs secrets anywhere in src/, index.html, api/, dist/
const secretRe = /sk_[a-fA-F0-9]{24,}/;
const scanDirs = ["src", "api", "dist", "scripts"];
const scanFiles = ["index.html", "vite.config.js"];
let leaked = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|mjs|html|css|py|json)$/i.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      if (secretRe.test(txt)) leaked.push(path.relative(ROOT, full));
    }
  }
}
scanDirs.forEach((d) => walk(path.join(ROOT, d)));
scanFiles.forEach((f) => {
  const full = path.join(ROOT, f);
  if (fs.existsSync(full) && secretRe.test(fs.readFileSync(full, "utf8"))) {
    leaked.push(f);
  }
});
assert(leaked.length === 0, `Zero secret key leaks (${leaked.join(", ") || "clean"})`);

// 3. Verify all 4 MP4 videos are compressed cleanly (< 10 MB combined)
const videoFiles = [
  "public/assets/entre-mitos.mp4",
  "public/assets/ikar-motion.mp4",
  "public/assets/videos/ikar-interior-render.mp4",
  "public/assets/videos/moon-anime-motion.mp4",
];
let videoBytes = 0;
for (const vf of videoFiles) {
  const full = path.join(ROOT, vf);
  assert(fs.existsSync(full), `Compressed video present: ${vf}`);
  if (fs.existsSync(full)) videoBytes += fs.statSync(full).size;
}
const videoMB = videoBytes / (1024 * 1024);
assert(videoMB < 10, `All 4 videos combined weight ${videoMB.toFixed(2)} MB < 10 MB`);

// 4. Verify critical portfolio deliverables exist
for (const rel of [
  "public/assets/CV-Camilo-Alvarez-2026.pdf",
  "public/assets/CV-Camilo-Alvarez-2026-EN.pdf",
  "public/assets/brands/logo-ktronix.svg",
  "public/assets/brands/logo-alkosto.svg",
  "public/og-camilo-2026.jpg",
  "api/moon-tts.js",
  "README.md",
]) {
  assert(fs.existsSync(path.join(ROOT, rel)), `Required file present: ${rel}`);
}

if (failed) process.exit(1);
console.log("ALL PORTFOLIO QUALITY & SECURITY CHECKS PASSED ✓");
