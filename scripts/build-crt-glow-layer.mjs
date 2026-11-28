import sharp from "sharp";
import path from "path";

const rigDir = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/face-rig";
const slide1Path = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/slides/slide-01.jpg";
const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";

// 1. Load camilo-head-full.png (760 x 720) to build the blazing CRT TV Silhouette Neon Rim + Pixel Sparks layer
const { data: headRaw, info } = await sharp(path.join(rigDir, "camilo-head-full.png"))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const W = info.width;
const H = info.height;

// Compute distance-to-silhouette edge for every pixel to create a crisp golden-white core + fiery orange outer bloom + pixel sparks
const alphaMap = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  alphaMap[i] = headRaw[i * 4 + 3] > 80 ? 1 : 0;
}

// Find boundary pixels (pixels where alphaMap is 1 and at least one 4-neighbor is 0)
const boundaryCoords = [];
for (let y = 1; y < H - 1; y++) {
  for (let x = 1; x < W - 1; x++) {
    const p = y * W + x;
    if (alphaMap[p]) {
      if (!alphaMap[p - 1] || !alphaMap[p + 1] || !alphaMap[p - W] || !alphaMap[p + W]) {
        boundaryCoords.push([x, y]);
      }
    }
  }
}

console.log("Boundary pixels count:", boundaryCoords.length);

// Create a 760x720 rim + pixel-spark image before Gaussian blur & sharp layering
const rimCoreBuf = Buffer.alloc(W * H * 4, 0);
const sparksBuf = Buffer.alloc(W * H * 4, 0);

// Draw thick golden-orange neon stroke along every boundary pixel
for (const [bx, by] of boundaryCoords) {
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 6.2) continue;
      const nx = bx + dx;
      const ny = by + dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const ni = (ny * W + nx) * 4;
      // Bright yellow-gold core close to edge, fiery orange further out
      const intensity = Math.max(0, 1 - dist / 6.2);
      const a = Math.round(intensity * intensity * 255);
      if (a > rimCoreBuf[ni + 3]) {
        rimCoreBuf[ni] = 255;
        rimCoreBuf[ni + 1] = dist < 2.2 ? 235 : 145;
        rimCoreBuf[ni + 2] = dist < 1.5 ? 140 : 20;
        rimCoreBuf[ni + 3] = a;
      }
    }
  }
}

// Add authentic CRT pixel sparks (4x4 and 6x6 glowing amber/gold squares) radiating near the silhouette contour (like Page 1 of PDF!)
let seed = 1337;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

for (let s = 0; s < 140; s++) {
  const [bx, by] = boundaryCoords[Math.floor(rand() * boundaryCoords.length)];
  // Push outward from center (380, 380)
  const vx = bx - 380;
  const vy = by - 380;
  const len = Math.hypot(vx, vy) || 1;
  const distOut = 4 + rand() * 24;
  const sx = Math.round(bx + (vx / len) * distOut + (rand() - 0.5) * 8);
  const sy = Math.round(by + (vy / len) * distOut + (rand() - 0.5) * 8);
  const size = rand() > 0.65 ? 5 : 3;
  const isBrightGold = rand() > 0.4;

  for (let dy = 0; dy < size; dy++) {
    for (let dx = 0; dx < size; dx++) {
      const px = sx + dx, py = sy + dy;
      if (px >= 0 && px < W && py >= 0 && py < H && !alphaMap[py * W + px]) {
        const pi = (py * W + px) * 4;
        sparksBuf[pi] = 255;
        sparksBuf[pi + 1] = isBrightGold ? 225 : 130;
        sparksBuf[pi + 2] = isBrightGold ? 110 : 18;
        sparksBuf[pi + 3] = Math.round((0.65 + rand() * 0.35) * 255);
      }
    }
  }
}

// Create wide outer orange-red halation blur + medium amber blur + crisp core + pixel sparks
const wideBloom = await sharp(rimCoreBuf, { raw: { width: W, height: H, channels: 4 } })
  .blur(18)
  .modulate({ brightness: 1.4, saturation: 1.3 })
  .png()
  .toBuffer();

const midBloom = await sharp(rimCoreBuf, { raw: { width: W, height: H, channels: 4 } })
  .blur(6)
  .png()
  .toBuffer();

const crispCore = await sharp(rimCoreBuf, { raw: { width: W, height: H, channels: 4 } })
  .blur(1.2)
  .png()
  .toBuffer();

const sparksPng = await sharp(sparksBuf, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toBuffer();

await sharp({
  create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
})
  .composite([
    { input: wideBloom, blend: "screen" },
    { input: midBloom, blend: "screen" },
    { input: crispCore, blend: "over" },
    { input: sparksPng, blend: "over" },
  ])
  .png()
  .toFile(path.join(rigDir, "camilo-head-glow.png"));

// 2. Also create a clean Vortex Background from slide-01.jpg where the central head area is smoothly darkened into the black vortex well
// so our live interactive rig sits in the center of the authentic Page 1 vortex with zero ghosting!
const sMeta = await sharp(slide1Path).metadata();
const sw = sMeta.width, sh = sMeta.height;
// Center of slide-01.jpg is (sw/2, sh/2) = (1238, 691), head radius is ~ 430px
const darkCenterSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sw} ${sh}" width="${sw}" height="${sh}">
  <defs>
    <radialGradient id="well" cx="50%" cy="50%" r="24%">
      <stop offset="0%" stop-color="#060505" stop-opacity="1"/>
      <stop offset="74%" stop-color="#070505" stop-opacity="0.98"/>
      <stop offset="88%" stop-color="#120904" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="${sw}" height="${sh}" fill="url(#well)"/>
</svg>`;

await sharp(slide1Path)
  .composite([{ input: Buffer.from(darkCenterSvg), blend: "over" }])
  .jpeg({ quality: 92 })
  .toFile(path.join(rigDir, "vortex-backdrop.jpg"));

console.log("Generated camilo-head-glow.png and vortex-backdrop.jpg!");
