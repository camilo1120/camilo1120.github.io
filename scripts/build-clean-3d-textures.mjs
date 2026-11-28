import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const EMPTY_PLATE =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/lofi_room_empty_plate_1793892732172.jpg";
const OUT_DIR = "public/assets/room-textures";

fs.mkdirSync(OUT_DIR, { recursive: true });

const W = 2477;
const H = 1383;

const emptyRaw = await sharp(EMPTY_PLATE)
  .resize(W, H, { kernel: sharp.kernel.lanczos3 })
  .ensureAlpha()
  .raw()
  .toBuffer();

async function unwarpQuad(srcBuf, quad, outW, outH, outName) {
  const [tl, tr, br, bl] = quad;
  const out = Buffer.alloc(outW * outH * 4);

  for (let vIdx = 0; vIdx < outH; vIdx++) {
    const v = vIdx / Math.max(1, outH - 1);
    for (let uIdx = 0; uIdx < outW; uIdx++) {
      const u = uIdx / Math.max(1, outW - 1);

      const topX = tl[0] * (1 - u) + tr[0] * u;
      const topY = tl[1] * (1 - u) + tr[1] * u;
      const botX = bl[0] * (1 - u) + br[0] * u;
      const botY = bl[1] * (1 - u) + br[1] * u;

      const sx = Math.min(W - 1, Math.max(0, Math.round(topX * (1 - v) + botX * v)));
      const sy = Math.min(H - 1, Math.max(0, Math.round(topY * (1 - v) + botY * v)));

      const srcOff = (sy * W + sx) * 4;
      const dstOff = (vIdx * outW + uIdx) * 4;
      out[dstOff] = srcBuf[srcOff];
      out[dstOff + 1] = srcBuf[srcOff + 1];
      out[dstOff + 2] = srcBuf[srcOff + 2];
      out[dstOff + 3] = 255;
    }
  }

  await sharp(out, { raw: { width: outW, height: outH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, outName));
  console.log(`Saved ${outName} (${outW}x${outH})`);
}

// 1. Clean Tufted Headboard Fabric Texture
await unwarpQuad(
  emptyRaw,
  [
    [225, 618],
    [535, 642],
    [535, 765],
    [225, 760],
  ],
  512,
  512,
  "tex-bed-tufted.png"
);

// 2. Clean Quilted Navy/Purple Duvet Texture (pure quilted blue squares, zero pillow overlap!)
await unwarpQuad(
  emptyRaw,
  [
    [685, 868],
    [838, 865],
    [775, 985],
    [595, 988],
  ],
  512,
  512,
  "tex-bed-quilt.png"
);

// 3. Clean Fluffy Shag Rug / Throw Fur Texture
await unwarpQuad(
  emptyRaw,
  [
    [1220, 1045],
    [1665, 1045],
    [1745, 1185],
    [1180, 1185],
  ],
  512,
  512,
  "tex-shag-fur.png"
);

// 4. Clean PlayStation ("PS") Pillow Texture
await unwarpQuad(
  emptyRaw,
  [
    [475, 772],
    [605, 762],
    [640, 862],
    [515, 882],
  ],
  512,
  512,
  "prop-ps-pillow.png"
);

// 5. Clean "GAME ON" Framed Poster Texture
await unwarpQuad(
  emptyRaw,
  [
    [2068, 305],
    [2208, 252],
    [2208, 535],
    [2068, 542],
  ],
  512,
  680,
  "prop-game-on-poster.png"
);

// 6. Clean Slatted Window Blinds Texture
await unwarpQuad(
  emptyRaw,
  [
    [885, 415],
    [1418, 415],
    [1418, 805],
    [885, 805],
  ],
  768,
  560,
  "prop-window-blinds.png"
);

// 7. Clean Main "G" Monitor Screen Wallpaper Texture
await unwarpQuad(
  emptyRaw,
  [
    [1884, 678],
    [2048, 682],
    [2048, 838],
    [1884, 808],
  ],
  512,
  340,
  "prop-monitor-g.png"
);

// 8. Clean Fallout Shelter Metallic Bunker Floor Tile Texture (1024x1024)
// Extracted strictly from the clean concrete floor strip between the back wall and the rug (x=1140..1640, y=972..1018)
{
  const floorPatch = await sharp(emptyRaw, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: 1140, top: 972, width: 500, height: 46 })
    .resize(1024, 1024, { kernel: sharp.kernel.lanczos3 })
    .raw()
    .toBuffer();

  const out = Buffer.from(floorPatch);
  for (let y = 0; y < 1024; y++) {
    for (let x = 0; x < 1024; x++) {
      const idx = (y * 1024 + x) * 4;
      const tx = x % 256;
      const ty = y % 256;
      const borderX = Math.min(tx, 256 - tx);
      const borderY = Math.min(ty, 256 - ty);
      const minBorder = Math.min(borderX, borderY);

      let delta = 0;
      if (minBorder < 3) delta = -26;
      else if (minBorder < 6) delta = 11;

      // Corner rivets like Fallout Shelter bunker floor plates
      const cornerDist = Math.hypot(borderX - 16, borderY - 16);
      if (cornerDist < 4.5) delta = -20;

      // Subtle concrete/stone tile mottling
      const mottle =
        Math.sin(x * 0.045 + y * 0.032) * 5 +
        Math.cos(x * 0.11 - y * 0.08) * 3.5 +
        (((Math.sin(x * 19.1 + y * 47.7) * 12345.67) % 1) * 5 - 2.5);

      out[idx] = Math.min(255, Math.max(0, Math.round(out[idx] + delta + mottle)));
      out[idx + 1] = Math.min(255, Math.max(0, Math.round(out[idx + 1] + delta + mottle)));
      out[idx + 2] = Math.min(255, Math.max(0, Math.round(out[idx + 2] + delta + mottle)));
      out[idx + 3] = 255;
    }
  }

  await sharp(out, { raw: { width: 1024, height: 1024, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, "tex-floor-tiles.png"));
  console.log("Saved clean tex-floor-tiles.png (1024x1024)");
}

// 9. Clean Brushed Steel / Concrete Bunker Frame Texture (512x512)
{
  const steelPatch = await sharp(emptyRaw, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: 180, top: 68, width: 420, height: 46 })
    .resize(512, 512, { kernel: sharp.kernel.lanczos3 })
    .raw()
    .toBuffer();

  const out = Buffer.from(steelPatch);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const idx = (y * 512 + x) * 4;
      const seam = Math.min(x % 128, 128 - (x % 128)) < 2 ? -14 : 0;
      const brush = Math.sin(y * 0.6 + x * 0.05) * 4;
      out[idx] = Math.min(255, Math.max(0, Math.round(out[idx] + seam + brush)));
      out[idx + 1] = Math.min(255, Math.max(0, Math.round(out[idx + 1] + seam + brush)));
      out[idx + 2] = Math.min(255, Math.max(0, Math.round(out[idx + 2] + seam + brush)));
      out[idx + 3] = 255;
    }
  }

  await sharp(out, { raw: { width: 512, height: 512, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, "tex-vault-steel.png"));
  console.log("Saved clean tex-vault-steel.png (512x512)");
}

// 10. Clean Matte Carbon/Dark Wood Desk Surface Texture (512x512)
{
  const out = Buffer.alloc(512 * 512 * 4);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const idx = (y * 512 + x) * 4;
      const grain =
        Math.sin(x * 0.25 + Math.sin(y * 0.04) * 3) * 4 +
        (((Math.sin(x * 13.7 + y * 91.3) * 43758.5) % 1) * 4 - 2);
      out[idx] = Math.min(255, Math.max(0, Math.round(32 + grain)));
      out[idx + 1] = Math.min(255, Math.max(0, Math.round(26 + grain)));
      out[idx + 2] = Math.min(255, Math.max(0, Math.round(48 + grain * 1.2)));
      out[idx + 3] = 255;
    }
  }
  await sharp(out, { raw: { width: 512, height: 512, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, "tex-desk-carbon.png"));
  console.log("Saved tex-desk-carbon.png (512x512)");
}
