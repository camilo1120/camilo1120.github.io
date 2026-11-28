import sharp from "sharp";
import fs from "node:fs";

const marbleKnightPath =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/knight_marble_bust_1794274205222.jpg";
const outDir = "public/assets/hermes-stage";
fs.mkdirSync(outDir, { recursive: true });

// 4x4 True Halftone Dot Screen ("puntitos" on a 4px grid, exact match to Hermes reference)
const DOT_4X4 = [
  [0.80, 0.52, 0.56, 0.84],
  [0.46, 0.10, 0.16, 0.60],
  [0.50, 0.20, 0.08, 0.48],
  [0.86, 0.64, 0.54, 0.76],
];

function hash2d(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2d(xi, yi);
  const b = hash2d(xi + 1, yi);
  const c = hash2d(xi, yi + 1);
  const d = hash2d(xi + 1, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbm(x, y) {
  return (
    valueNoise(x, y) * 0.55 +
    valueNoise(x * 2.3, y * 2.3) * 0.28 +
    valueNoise(x * 5.1, y * 5.1) * 0.17
  );
}

async function buildMarbleKnightHermesDots() {
  const W = 1600;
  const H = 900;

  // Read metadata so we can frame the marble knight bust heroically like the Hermes bust
  const meta = await sharp(marbleKnightPath).metadata();
  const srcW = meta.width || 1408;
  const srcH = meta.height || 768;

  // Crop slightly closer on the marble bust (exclude bottom stone pedestal)
  const cropW = Math.round(srcW * 0.88);
  const cropH = Math.round(srcH * 0.88);
  const cropLeft = srcW - cropW;
  const cropTop = Math.round(srcH * 0.02);

  const { data: srcData } = await sharp(marbleKnightPath)
    .extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH })
    .resize(W, H, { kernel: sharp.kernel.lanczos3 })
    .blur(0.8)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rawOut = Buffer.alloc(W * H * 3);

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const idx = (y * W + x) * 3;

      const r0 = srcData[idx];
      const g0 = srcData[idx + 1];
      const b0 = srcData[idx + 2];

      // Photographic marble luminance (0..1)
      let marbleLum = (r0 * 0.3 + g0 * 0.59 + b0 * 0.11) / 255;

      // Boost midtones slightly (gamma curve 0.85) so marble relief is lush
      marbleLum = Math.pow(marbleLum, 0.85);

      // Distressed stone/grunge clouds & film grain (like the Hermes bust background)
      const cloud = fbm(nx * 6.5, ny * 5.0);
      const distress = fbm(nx * 34.0, ny * 34.0);
      const speckles = (hash2d(x >> 1, y >> 1) - 0.5) * 0.12;

      const leftAmbient = Math.exp(
        -Math.pow((nx - 0.25) / 0.4, 2) - Math.pow((ny - 0.32) / 0.45, 2)
      );

      let lum =
        marbleLum * 0.86 +
        leftAmbient * 0.12 +
        (cloud - 0.45) * 0.14 +
        (distress - 0.5) * 0.1 +
        speckles +
        0.1;

      // Visor eye-slit horizontal starlight flare (around nx=0.635, ny=0.315)
      const dxEye = nx - 0.635;
      const dyEye = ny - 0.315;
      const eyeCore = Math.exp(-(dxEye * dxEye) / 0.0012 - (dyEye * dyEye) / 0.0007);
      const eyeRay = Math.exp(-(dxEye * dxEye) / 0.015 - (dyEye * dyEye) / 0.00004);
      lum += eyeCore * 0.42 + eyeRay * 0.28;

      lum = Math.max(0.08, Math.min(0.97, lum));

      // 4x4 True Halftone Dot Screen ("puntitos")
      const dotThresh = DOT_4X4[y & 3][x & 3];
      const dotStrength = Math.max(
        0,
        Math.min(1, (lum - dotThresh + 0.26) / 0.52)
      );

      // Hermes palette translated from Ultramarine Blue to Royal Purple:
      // Shadow Base (between dots): Rich Saturated Violet-Indigo rgb(44, 8, 138)
      // Mid-tone Dot Ring: Vibrant Royal Purple rgb(106, 44, 214)
      // Highlight Dot Center ("puntito"): Luminous Lavender-Ice rgb(216, 190, 255)
      let r, g, b;
      if (dotStrength < 0.5) {
        const t = dotStrength * 2.0;
        r = 40 + t * (108 - 40);
        g = 7 + t * (44 - 7);
        b = 134 + t * (212 - 134);
      } else {
        const t = (dotStrength - 0.5) * 2.0;
        r = 108 + t * (222 - 108);
        g = 44 + t * (196 - 44);
        b = 212 + t * (255 - 212);
      }

      rawOut[idx] = Math.max(22, Math.min(255, Math.round(r)));
      rawOut[idx + 1] = Math.max(4, Math.min(255, Math.round(g)));
      rawOut[idx + 2] = Math.max(96, Math.min(255, Math.round(b)));
    }
  }

  const finalBuf = await sharp(rawOut, { raw: { width: W, height: H, channels: 3 } })
    .blur(0.5)
    .png({ compressionLevel: 8 })
    .toBuffer();

  fs.writeFileSync(`${outDir}/hermes-knight-purple.png`, finalBuf);

  await sharp(finalBuf)
    .extract({ left: 820, top: 40, width: 680, height: 560 })
    .png()
    .toFile(`${outDir}/hermes-knight-crop-preview.png`);

  console.log("Built photorealistic marble knight with Hermes 4x4 halftone dots ('puntitos') in purple!");
}

buildMarbleKnightHermesDots();
