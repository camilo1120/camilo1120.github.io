import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SLIDE_HIRES = "public/assets/slides/slide-01.jpg"; // 2477 x 1383
const EMPTY_PLATE =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/lofi_room_empty_plate_1793892732172.jpg";
const OUT_DIR = "public/assets/room-textures";

fs.mkdirSync(OUT_DIR, { recursive: true });

const W = 2477;
const H = 1383;

// 1. Load 2477x1383 master and blend in the clean empty room plate (where Camilo & his chair are removed)
const baseRaw = await sharp(SLIDE_HIRES).ensureAlpha().raw().toBuffer();
const emptyUpscaled = await sharp(EMPTY_PLATE)
  .resize(W, H, { kernel: sharp.kernel.lanczos3 })
  .ensureAlpha()
  .raw()
  .toBuffer();

const roomNoChar = Buffer.from(baseRaw);

// Blend emptyUpscaled over the right half / center where Camilo & his chair were (x=1100..2150, y=450..1240)
// with soft 40px feathering so the rest of the 2477x1383 image keeps maximum native sharpness
for (let y = 450; y <= 1240; y++) {
  const fy = Math.min(1, (y - 450) / 40, (1240 - y) / 40);
  for (let x = 1100; x <= 2150; x++) {
    const fx = Math.min(1, (x - 1100) / 40, (2150 - x) / 40);
    const w = fx * fy;
    const idx = (y * W + x) * 4;
    roomNoChar[idx] = Math.round(emptyUpscaled[idx] * w + baseRaw[idx] * (1 - w));
    roomNoChar[idx + 1] = Math.round(emptyUpscaled[idx + 1] * w + baseRaw[idx + 1] * (1 - w));
    roomNoChar[idx + 2] = Math.round(emptyUpscaled[idx + 2] * w + baseRaw[idx + 2] * (1 - w));
  }
}

// Save full 2477x1383 clean empty room plate for 3D camera-projected UV mapping!
await sharp(roomNoChar, { raw: { width: W, height: H, channels: 4 } })
  .jpeg({ quality: 95 })
  .toFile(path.join(OUT_DIR, "room-clean-plate.jpg"));
console.log("Saved seamless room-clean-plate.jpg (2477x1383)");

/**
 * Helper: Inverse Bilinear Quad Unwarping
 */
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
  console.log(`Unwarped ${outName} (${outW}x${outH})`);
}

const TL_F = [82, 122];
const TR_F = [2395, 122];
const BL_F = [82, 1255];
const BR_F = [2395, 1255];

const TL_B = [572, 355];
const TR_B = [1862, 355];
const BL_B = [572, 995];
const BR_B = [1862, 995];

// Unwarp the 5 Room Box Surfaces
await unwarpQuad(roomNoChar, [TL_B, TR_B, BR_B, BL_B], 1536, 768, "wall-back.png");
await unwarpQuad(roomNoChar, [TL_F, TL_B, BL_B, BL_F], 1024, 768, "wall-left.png");
await unwarpQuad(roomNoChar, [TR_B, TR_F, BR_F, BR_B], 1024, 768, "wall-right.png");
await unwarpQuad(roomNoChar, [TL_F, TR_F, TR_B, TL_B], 1536, 640, "ceiling-vault.png");
await unwarpQuad(roomNoChar, [BL_B, BR_B, BR_F, BL_F], 1536, 640, "floor-vault.png");

// Outer Fallout Shelter Bunker Cutaway Frame (with transparent inner window)
const frameBuf = Buffer.from(roomNoChar);
for (let y = 132; y < 1242; y++) {
  for (let x = 96; x < 2382; x++) {
    const distLeft = x - 96;
    const distRight = 2381 - x;
    const distTop = y - 132;
    const distBot = 1241 - y;
    const minDist = Math.min(distLeft, distRight, distTop, distBot);
    const idx = (y * W + x) * 4;
    if (minDist >= 18) {
      frameBuf[idx + 3] = 0;
    } else {
      frameBuf[idx + 3] = Math.round(((18 - minDist) / 18) * 255);
    }
  }
}
await sharp(frameBuf, { raw: { width: W, height: H, channels: 4 } })
  .resize(1920, 1072)
  .png()
  .toFile(path.join(OUT_DIR, "vault-frame-front.png"));

// Extract Perspective-Unwarped Textures for 3D Low-Poly Furniture & Props
await unwarpQuad(
  roomNoChar,
  [
    [878, 410],
    [1425, 410],
    [1425, 810],
    [878, 810],
  ],
  768,
  560,
  "prop-window-blinds.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [215, 330],
    [432, 395],
    [432, 575],
    [215, 560],
  ],
  512,
  512,
  "prop-neon-gamepad.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [172, 608],
    [548, 632],
    [548, 995],
    [172, 1185],
  ],
  640,
  640,
  "prop-bed-headboard.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [515, 862],
    [1115, 858],
    [1082, 992],
    [262, 995],
  ],
  768,
  512,
  "prop-bed-top.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [255, 985],
    [1085, 985],
    [1085, 1195],
    [255, 1195],
  ],
  800,
  260,
  "prop-bed-front.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1075, 865],
    [1145, 915],
    [1140, 1150],
    [1075, 1195],
  ],
  256,
  384,
  "prop-bed-right.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [475, 785],
    [615, 775],
    [652, 888],
    [512, 912],
  ],
  384,
  384,
  "prop-ps-pillow.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1185, 1022],
    [1835, 1022],
    [1878, 1218],
    [1142, 1218],
  ],
  768,
  512,
  "prop-rug.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [2065, 326],
    [2222, 265],
    [2222, 562],
    [2065, 568],
  ],
  512,
  680,
  "prop-game-on-poster.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1878, 676],
    [2062, 682],
    [2062, 858],
    [1878, 818],
  ],
  640,
  420,
  "prop-monitor-g.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1768, 728],
    [1875, 732],
    [1868, 818],
    [1762, 812],
  ],
  384,
  280,
  "prop-laptop-g.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1765, 835],
    [1835, 825],
    [1948, 885],
    [1868, 912],
  ],
  512,
  256,
  "prop-keyboard-rgb.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [2072, 922],
    [2192, 978],
    [2192, 1242],
    [2072, 1165],
  ],
  420,
  640,
  "prop-fridge-front.png"
);
await unwarpQuad(
  roomNoChar,
  [
    [1882, 912],
    [2068, 918],
    [2068, 1182],
    [1882, 1175],
  ],
  480,
  560,
  "prop-desk-drawers.png"
);

console.log("All seamless empty-room textures generated!");
