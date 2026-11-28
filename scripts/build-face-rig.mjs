import sharp from "sharp";
import fs from "fs";
import path from "path";
import potrace from "potrace";

const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";
const outDir = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/face-rig";
const partsOutDir = path.join(outDir, "parts");
const recursosOutDir = "c:/Users/camil/Downloads/recursos/face-rig-vectorized";
fs.mkdirSync(partsOutDir, { recursive: true });
fs.mkdirSync(recursosOutDir, { recursive: true });

function traceBufferToSvg(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    potrace.trace(buffer, {
      turdSize: 4,
      alphaMax: 1,
      optCurve: true,
      optTolerance: 0.2,
      threshold: 140,
      ...options,
    }, (err, svg) => {
      if (err) reject(err);
      else resolve(svg);
    });
  });
}

// 1. Load front_view_crop.png (760 x 720)
const cropPath = `${scratch}/front_view_crop.png`;
const { data: raw, info } = await sharp(cropPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const idx = (x, y) => (y * W + x) * 4;
const lumAt = (buf, x, y) => {
  const i = idx(x, y);
  return 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2];
};

function isPaperOrGrid(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 110) return false;
  if (b - r > 18 && lum < 235) return false; // Cyan outer chromatic border
  if (r - b > 52 && lum < 222) return false; // Red-orange outer chromatic border
  if (lum > 218 && sat < 48) return true;
  if (lum >= 120 && lum <= 228 && sat < 38) return true; // Pencil grid lines
  return false;
}

// Flood fill from all border pixels to find exterior background
const visited = new Uint8Array(W * H);
const isExterior = new Uint8Array(W * H);
const queue = new Int32Array(W * H);
let qHead = 0, qTail = 0;

function push(x, y) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const p = y * W + x;
  if (visited[p]) return;
  visited[p] = 1;
  const i = p * 4;
  if (isPaperOrGrid(raw[i], raw[i + 1], raw[i + 2])) {
    isExterior[p] = 1;
    queue[qTail++] = p;
  }
}

for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }

while (qHead < qTail) {
  const p = queue[qHead++];
  const x = p % W;
  const y = (p / W) | 0;
  push(x + 1, y);
  push(x - 1, y);
  push(x, y + 1);
  push(x, y - 1);
}

// Keep ONLY the main head connected component
const isMainHead = new Uint8Array(W * H);
let hHead = 0, hTail = 0;
const centerP = 360 * W + 380;
isMainHead[centerP] = 1;
queue[hTail++] = centerP;

while (hHead < hTail) {
  const p = queue[hHead++];
  const x = p % W;
  const y = (p / W) | 0;
  const neighbors = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
  for (const [nx, ny] of neighbors) {
    if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
    const np = ny * W + nx;
    if (!isMainHead[np] && !isExterior[np]) {
      isMainHead[np] = 1;
      queue[hTail++] = np;
    }
  }
}

const fullHead = Buffer.from(raw);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const p = y * W + x;
    if (!isMainHead[p]) {
      fullHead[p * 4 + 3] = 0;
    } else {
      let extNeighbors = 0;
      if (x > 0 && !isMainHead[p - 1]) extNeighbors++;
      if (x < W - 1 && !isMainHead[p + 1]) extNeighbors++;
      if (y > 0 && !isMainHead[p - W]) extNeighbors++;
      if (y < H - 1 && !isMainHead[p + W]) extNeighbors++;
      if (extNeighbors >= 2) fullHead[p * 4 + 3] = 180;
    }
  }
}

await sharp(fullHead, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-head-full.png"));

// 2. Build Base Head WITHOUT eyebrows and WITHOUT pupils
const baseHead = Buffer.from(fullHead);
const browLeftLayer = Buffer.alloc(W * H * 4, 0);
const browRightLayer = Buffer.alloc(W * H * 4, 0);
const isBrowMask = new Uint8Array(W * H);

function extractBrow(xMin, xMax, yMin, yMax, targetBuf, isLeft) {
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      // Exclude the thin brow-bone crease right above the glasses (y > 321 in the center-inner span)
      const maxBrowY = isLeft ? (x < 242 ? 336 : 321) : (x > 530 ? 336 : 321);
      if (y > maxBrowY) continue;
      const i = idx(x, y);
      const r = fullHead[i], g = fullHead[i + 1], b = fullHead[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < 192) {
        isBrowMask[y * W + x] = 1;
        const alpha = Math.min(1, Math.max(0, (195 - lum) / 135));
        targetBuf[i] = r;
        targetBuf[i + 1] = g;
        targetBuf[i + 2] = b;
        targetBuf[i + 3] = Math.round(alpha * 255);
      }
    }
  }
  for (let y = yMin - 3; y <= yMax + 3; y++) {
    for (let x = xMin - 3; x <= xMax + 3; x++) {
      let nearBrow = false;
      for (let dy = -3; dy <= 3 && !nearBrow; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (isBrowMask[(y + dy) * W + (x + dx)]) {
            nearBrow = true;
            break;
          }
        }
      }
      if (nearBrow) {
        const i = idx(x, y);
        const sampleX = 365 + ((x * 7 + y * 13) % 42);
        const sampleY = Math.min(325, Math.max(278, y));
        const si = idx(sampleX, sampleY);
        baseHead[i] = fullHead[si];
        baseHead[i + 1] = fullHead[si + 1];
        baseHead[i + 2] = fullHead[si + 2];
      }
    }
  }
}

extractBrow(198, 338, 270, 336, browLeftLayer, true);
extractBrow(436, 574, 270, 336, browRightLayer, false);

// Also clean the thin brow-bone crease right above the top glasses frame (y=334..341) on baseHead
for (let y = 333; y <= 341; y++) {
  for (let x = 235; x <= 535; x++) {
    if ((x >= 240 && x <= 315) || (x >= 460 && x <= 532)) {
      const i = idx(x, y);
      const sampleX = 365 + ((x * 7 + y * 13) % 42);
      const si = idx(sampleX, 315);
      baseHead[i] = fullHead[si];
      baseHead[i + 1] = fullHead[si + 1];
      baseHead[i + 2] = fullHead[si + 2];
    }
  }
}

await sharp(browLeftLayer, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-brow-left.png"));
await sharp(browRightLayer, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-brow-right.png"));

// 3. Clean Sclera by erasing ONLY the static pupils inside the eye sockets,
// preserving 100% of the original outer/inner outlines and the lower eyelid crease!
const scleraMaskBuf = Buffer.alloc(W * H * 4, 0);
const fgGlassesEyelids = Buffer.alloc(W * H * 4, 0);

for (let y = 360; y <= 502; y++) {
  // --- LEFT EYE ---
  let xL_outline = 224;
  for (let x = 216; x <= 250; x++) {
    if (lumAt(fullHead, x, Math.min(482, y)) < 105) { xL_outline = x; break; }
  }
  let xL_min = xL_outline + 5;
  for (let x = xL_outline; x <= 262; x++) {
    if (lumAt(fullHead, x, Math.min(482, y)) >= 125) { xL_min = x; break; }
  }

  let xL_innerEdge = 333;
  for (let x = 339; x >= 324; x--) {
    if (lumAt(fullHead, x, Math.min(482, y)) < 125) { xL_innerEdge = x; break; }
  }
  let xL_max = xL_innerEdge - 6;
  if (y < 374) {
    const t = (374 - y) / 14;
    xL_max = Math.min(xL_max, Math.round(326 - t * t * 18));
  }

  // Smooth inner-corner curve for the sclera mask near the bottom (y=470..485)
  const innerCornerCurve = y > 470 ? Math.round(((y - 470) / 15) ** 2 * 6) : 0;

  for (let x = xL_min; x <= xL_max; x++) {
    const mi = idx(x, y);
    if (y <= 485 && x <= xL_max - innerCornerCurve) {
      scleraMaskBuf[mi] = 255;
      scleraMaskBuf[mi + 1] = 255;
      scleraMaskBuf[mi + 2] = 255;
      scleraMaskBuf[mi + 3] = 255;
    }

    if (x >= 256) {
      if (y <= 485 && x > xL_max - innerCornerCurve) {
        baseHead[mi] = 28;
        baseHead[mi + 1] = 22;
        baseHead[mi + 2] = 24;
      } else if (y >= 486 && y <= 488 && x <= xL_max - 4) {
        // Continuous lower eyelid crease matching x=236..255
        const isCenter = y === 487;
        baseHead[mi] = isCenter ? 46 : 95;
        baseHead[mi + 1] = isCenter ? 35 : 74;
        baseHead[mi + 2] = isCenter ? 34 : 68;
      } else if (y > 485) {
        // Clean warm under-eye skin sampled from y=503..506 (x=242..254)
        const sampleYL = 503 + (y % 4);
        const sampleX = 242 + ((x * 5 + y * 3) % 12);
        const si = idx(sampleX, sampleYL);
        baseHead[mi] = fullHead[si];
        baseHead[mi + 1] = fullHead[si + 1];
        baseHead[mi + 2] = fullHead[si + 2];
      } else {
        const sampleYL = Math.max(366, y);
        const cleanLStart = y < 374 ? 250 : 244;
        const cleanLSpan = 12;
        const sampleX = cleanLStart + ((x * 5 + y * 3) % cleanLSpan);
        const si = idx(sampleX, sampleYL);
        baseHead[mi] = fullHead[si];
        baseHead[mi + 1] = fullHead[si + 1];
        baseHead[mi + 2] = fullHead[si + 2];
      }
    }
  }

  // --- RIGHT EYE ---
  let xR_innerEdge = 440;
  for (let x = 434; x <= 449; x++) {
    if (lumAt(fullHead, x, Math.min(482, y)) < 125) { xR_innerEdge = x; break; }
  }
  let xR_min = xR_innerEdge + 6;
  if (y < 374) {
    const t = (374 - y) / 14;
    xR_min = Math.max(xR_min, Math.round(446 + t * t * 18));
  }

  let xR_outline = 548;
  for (let x = 556; x >= 522; x--) {
    if (lumAt(fullHead, x, Math.min(482, y)) < 105) { xR_outline = x; break; }
  }
  let xR_max = xR_outline - 5;
  for (let x = xR_outline; x >= 510; x--) {
    if (lumAt(fullHead, x, Math.min(482, y)) >= 125) { xR_max = x; break; }
  }

  for (let x = xR_min; x <= xR_max; x++) {
    const mi = idx(x, y);
    if (y <= 485 && x >= xR_min + innerCornerCurve) {
      scleraMaskBuf[mi] = 255;
      scleraMaskBuf[mi + 1] = 255;
      scleraMaskBuf[mi + 2] = 255;
      scleraMaskBuf[mi + 3] = 255;
    }

    if (x <= 516) {
      if (y <= 485 && x < xR_min + innerCornerCurve) {
        baseHead[mi] = 28;
        baseHead[mi + 1] = 22;
        baseHead[mi + 2] = 24;
      } else if (y >= 486 && y <= 488 && x >= xR_min + 4) {
        const isCenter = y === 487;
        baseHead[mi] = isCenter ? 46 : 95;
        baseHead[mi + 1] = isCenter ? 35 : 74;
        baseHead[mi + 2] = isCenter ? 34 : 68;
      } else if (y > 485) {
        const sampleYR = 503 + (y % 4);
        const sampleX = 518 + ((x * 5 + y * 3) % 12);
        const si = idx(sampleX, sampleYR);
        baseHead[mi] = fullHead[si];
        baseHead[mi + 1] = fullHead[si + 1];
        baseHead[mi + 2] = fullHead[si + 2];
      } else {
        const sampleYR = Math.max(366, y);
        const cleanREnd = y < 374 ? 522 : 528;
        const cleanRSpan = 12;
        const sampleX = cleanREnd - ((x * 5 + y * 3) % cleanRSpan);
        const si = idx(sampleX, sampleYR);
        baseHead[mi] = fullHead[si];
        baseHead[mi + 1] = fullHead[si + 1];
        baseHead[mi + 2] = fullHead[si + 2];
      }
    }
  }
}

await sharp(baseHead, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-head-base.png"));

await sharp(scleraMaskBuf, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-sclera-mask.png"));

// Build foreground glasses + eyelid rim layer (strictly from the top of the glasses frame y=346 downward)
for (let y = 346; y <= 550; y++) {
  for (let x = 140; x <= 625; x++) {
    const i = idx(x, y);
    if (scleraMaskBuf[i + 3] === 0) {
      const lum = lumAt(fullHead, x, y);
      if (lum < 115) {
        fgGlassesEyelids[i] = fullHead[i];
        fgGlassesEyelids[i + 1] = fullHead[i + 1];
        fgGlassesEyelids[i + 2] = fullHead[i + 2];
        fgGlassesEyelids[i + 3] = Math.round(Math.min(1, (120 - lum) / 60) * 255);
      }
    }
  }
}

await sharp(fgGlassesEyelids, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-glasses-eyelids-fg.png"));

// 4. Extract & vectorize the 7 anatomical parts from Vectorizing_visible_face_parts_54da187d_2K.jpg
// using the exact coordinates verified in parts_grid.png!
const partsSheetPath = "c:/Users/camil/Downloads/recursos/Vectorizing_visible_face_parts_54da187d_2K.jpg";
const partsDefs = [
  { name: "hair", left: 165, top: 225, width: 650, height: 500 },
  { name: "glasses", left: 1030, top: 370, width: 700, height: 270 },
  { name: "eyebrows", left: 2010, top: 360, width: 570, height: 170 },
  { name: "eyes", left: 230, top: 960, width: 500, height: 390 },
  { name: "nose", left: 900, top: 1000, width: 290, height: 360 },
  { name: "mouth-cheeks", left: 1300, top: 1080, width: 560, height: 280 },
  { name: "head-ears", left: 1930, top: 680, width: 680, height: 730 },
];

for (const part of partsDefs) {
  const { data: pRaw, info: pInfo } = await sharp(partsSheetPath)
    .extract({ left: part.left, top: part.top, width: part.width, height: part.height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pw = pInfo.width, ph = pInfo.height;
  const pVis = new Uint8Array(pw * ph);
  const pExt = new Uint8Array(pw * ph);
  const pQ = new Int32Array(pw * ph);
  let pqH = 0, pqT = 0;
  function pPush(x, y) {
    if (x < 0 || x >= pw || y < 0 || y >= ph) return;
    const p = y * pw + x;
    if (pVis[p]) return;
    pVis[p] = 1;
    const i = p * 4;
    if (isPaperOrGrid(pRaw[i], pRaw[i + 1], pRaw[i + 2])) {
      pExt[p] = 1;
      pQ[pqT++] = p;
    }
  }
  for (let x = 0; x < pw; x++) { pPush(x, 0); pPush(x, ph - 1); }
  for (let y = 0; y < ph; y++) { pPush(0, y); pPush(pw - 1, y); }
  while (pqH < pqT) {
    const p = pQ[pqH++];
    const x = p % pw, y = (p / pw) | 0;
    pPush(x + 1, y); pPush(x - 1, y); pPush(x, y + 1); pPush(x, y - 1);
  }
  for (let p = 0; p < pw * ph; p++) {
    if (pExt[p]) pRaw[p * 4 + 3] = 0;
  }

  const pngBuf = await sharp(pRaw, { raw: { width: pw, height: ph, channels: 4 } }).png().toBuffer();
  await fs.promises.writeFile(path.join(partsOutDir, `${part.name}.png`), pngBuf);
  await fs.promises.writeFile(path.join(recursosOutDir, `${part.name}.png`), pngBuf);

  const svgStr = await traceBufferToSvg(pngBuf, { threshold: 155, turdSize: 6 });
  await fs.promises.writeFile(path.join(partsOutDir, `${part.name}.svg`), svgStr);
  await fs.promises.writeFile(path.join(recursosOutDir, `${part.name}.svg`), svgStr);
}

for (const f of ["camilo-head-full.png", "camilo-head-base.png", "camilo-brow-left.png", "camilo-brow-right.png", "camilo-sclera-mask.png", "camilo-glasses-eyelids-fg.png", "camilo-pupil-left.svg", "camilo-pupil-right.svg", "camilo-pupil-left.png", "camilo-pupil-right.png"]) {
  fs.copyFileSync(path.join(outDir, f), path.join(recursosOutDir, f));
}

console.log("All face rig layers and 7 anatomical parts extracted and vectorized!");
