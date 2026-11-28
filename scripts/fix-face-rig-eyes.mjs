import sharp from "sharp";
import path from "node:path";

const outDir = "public/assets/face-rig";
const fullPath = path.join(outDir, "camilo-head-full.png");

const { data: fullHead, info } = await sharp(fullPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const W = info.width; // 760
const H = info.height; // 720
const idx = (x, y) => (y * W + x) * 4;
const lumAt = (buf, x, y) => {
  const i = idx(x, y);
  return 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2];
};

const baseHead = Buffer.from(fullHead);
const isBrowMask = new Uint8Array(W * H);

// 1. Cleanly remove eyebrows from baseHead with soft local skin sampling
function cleanBrowOnBase(xMin, xMax, yMin, yMax, isLeft) {
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const maxBrowY = isLeft ? (x < 242 ? 336 : 321) : (x > 530 ? 336 : 321);
      if (y > maxBrowY) continue;
      if (lumAt(fullHead, x, y) < 192) {
        isBrowMask[y * W + x] = 1;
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

cleanBrowOnBase(198, 338, 270, 336, true);
cleanBrowOnBase(436, 574, 270, 336, false);

// Clean thin brow-bone crease right above the top glasses frame (y=333..341)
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

// Helper: find outer (nasal) edge of the Left Eye's inner outline by scanning left from the peach skin gap
function findLeftEyeInnerOutlineOuterEdge(y) {
  const yClamped = Math.min(493, Math.max(366, y));
  const xStart =
    yClamped < 462
      ? 340
      : Math.round(340 - (yClamped - 462) * 0.42);
  for (let x = xStart; x >= 312; x--) {
    if (lumAt(fullHead, x, yClamped) < 165) {
      return x;
    }
  }
  return 328;
}

// Helper: find outer (nasal) edge of the Right Eye's inner outline by scanning right from the peach skin gap
function findRightEyeInnerOutlineOuterEdge(y) {
  const yClamped = Math.min(493, Math.max(366, y));
  const xStart =
    yClamped < 462
      ? 432
      : Math.round(432 + (yClamped - 462) * 0.42);
  for (let x = xStart; x <= 460; x++) {
    if (lumAt(fullHead, x, yClamped) < 165) {
      return x;
    }
  }
  return 444;
}

// Helper: for y=494..505, find where the black lower-inner glasses rim starts (to the right of the skin gap)
function getLeftGlassesRimStartX(y) {
  // Scan left from x=336 to find the peach skin gap first, or use the smooth geometric edge of the frame
  return Math.round(331 - Math.max(0, y - 493) * 1.25);
}

function getRightGlassesRimStartX(y) {
  return Math.round(441 + Math.max(0, y - 493) * 1.25);
}

// Initialize scleraMaskBuf with opaque black [0, 0, 0, 255] so SVG luminance mask is 100% crisp
const scleraMaskBuf = Buffer.alloc(W * H * 4, 0);
for (let i = 0; i < W * H * 4; i += 4) {
  scleraMaskBuf[i + 3] = 255;
}

for (let y = 360; y <= 505; y++) {
  // ================= LEFT EYE =================
  const yRef = Math.min(486, Math.max(366, y));

  let xL_outerOutline = 224;
  for (let x = 216; x <= 250; x++) {
    if (lumAt(fullHead, x, yRef) < 105) {
      xL_outerOutline = x;
      break;
    }
  }
  let xL_scleraMin = xL_outerOutline + 5;
  for (let x = xL_outerOutline; x <= 260; x++) {
    if (lumAt(fullHead, x, yRef) >= 135) {
      xL_scleraMin = x;
      break;
    }
  }

  const xL_innerOutlineOuter = findLeftEyeInnerOutlineOuterEdge(y);
  const xL_scleraMax = xL_innerOutlineOuter - 5;

  if (y <= 487) {
    for (let x = xL_scleraMin; x <= xL_scleraMax + 1; x++) {
      const mi = idx(x, y);
      const edgeAlpha = x === xL_scleraMin || x === xL_scleraMax + 1 ? 185 : 255;
      scleraMaskBuf[mi] = edgeAlpha;
      scleraMaskBuf[mi + 1] = edgeAlpha;
      scleraMaskBuf[mi + 2] = edgeAlpha;
      scleraMaskBuf[mi + 3] = 255;
    }

    // Erase the static pupil (y >= 372, x >= 262) while preserving the upper-eyelid lavender arch!
    if (y >= 372) {
      for (let x = 262; x <= xL_scleraMax + 1; x++) {
        const mi = idx(x, y);
        const r = fullHead[mi];
        const g = fullHead[mi + 1];
        const b = fullHead[mi + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const isPupilOrFringe =
          lum < 188 || g - r > 14 || r - b > 32 || x >= xL_scleraMax - 2;

        if (!isPupilOrFringe && y < 392) {
          continue; // Keep original upper-eyelid arch & clean sclera untouched
        }

        // Sample pure cream-white sclera from the clean middle-left sclera zone (y=405..465, x=246..258)
        const sampleY = 405 + ((x * 3 + y * 7) % 58);
        const sampleX = 246 + ((x * 5 + y * 3) % 12);
        const si = idx(sampleX, sampleY);

        if (x <= xL_scleraMax) {
          baseHead[mi] = fullHead[si];
          baseHead[mi + 1] = fullHead[si + 1];
          baseHead[mi + 2] = fullHead[si + 2];
        } else {
          // 1px anti-aliased inner rim transition at x = xL_scleraMax + 1
          const oi = idx(325, 388);
          baseHead[mi] = Math.round(fullHead[si] * 0.55 + fullHead[oi] * 0.45);
          baseHead[mi + 1] = Math.round(fullHead[si + 1] * 0.55 + fullHead[oi + 1] * 0.45);
          baseHead[mi + 2] = Math.round(fullHead[si + 2] * 0.55 + fullHead[oi + 2] * 0.45);
        }
      }

      for (let dx = -3; dx <= 0; dx++) {
        const ox = xL_innerOutlineOuter + dx;
        const oi = idx(ox, y);
        if (lumAt(fullHead, ox, y) < 45) {
          baseHead[oi] = Math.max(baseHead[oi], 42);
          baseHead[oi + 1] = Math.max(baseHead[oi + 1], 30);
          baseHead[oi + 2] = Math.max(baseHead[oi + 2], 32);
        }
      }
    }
  } else {
    // y = 488..505: Lower eyelid crease & sub-eyelid skin fold
    const xEnd =
      y <= 493
        ? xL_scleraMax + 1
        : getLeftGlassesRimStartX(y) - 2;

    for (let x = xL_scleraMin; x <= xL_scleraMax + 1; x++) {
      const u = Math.max(0, Math.min(1, (x - 262) / 54));
      const dy = x < 262 ? 0 : Math.round(Math.sin(u * Math.PI) * 1.0);
      const yCreaseTop = 491 + dy;
      if (y <= yCreaseTop) {
        const mi = idx(x, y);
        const alpha = y === yCreaseTop ? 170 : 255;
        scleraMaskBuf[mi] = alpha;
        scleraMaskBuf[mi + 1] = alpha;
        scleraMaskBuf[mi + 2] = alpha;
        scleraMaskBuf[mi + 3] = 255;
      }
    }

    for (let x = 262; x <= xEnd; x++) {
      const u = Math.max(0, Math.min(1, (x - 262) / 54));
      const dy = Math.round(Math.sin(u * Math.PI) * 1.0);
      const sampleX = 246 + ((x * 5 + y * 3) % 13);
      const sampleY = Math.min(505, Math.max(486, y - dy));
      const si = idx(sampleX, sampleY);
      const mi = idx(x, y);

      if (y <= 493 && x === xL_scleraMax + 1) {
        const oi = idx(325, 388);
        baseHead[mi] = Math.round(fullHead[si] * 0.55 + fullHead[oi] * 0.45);
        baseHead[mi + 1] = Math.round(fullHead[si + 1] * 0.55 + fullHead[oi + 1] * 0.45);
        baseHead[mi + 2] = Math.round(fullHead[si + 2] * 0.55 + fullHead[oi + 2] * 0.45);
      } else {
        baseHead[mi] = fullHead[si];
        baseHead[mi + 1] = fullHead[si + 1];
        baseHead[mi + 2] = fullHead[si + 2];
      }
    }
  }

  // ================= RIGHT EYE =================
  let xR_outerOutline = 548;
  for (let x = 556; x >= 522; x--) {
    if (lumAt(fullHead, x, yRef) < 105) {
      xR_outerOutline = x;
      break;
    }
  }
  let xR_scleraMax = xR_outerOutline - 5;
  for (let x = xR_outerOutline; x >= 512; x--) {
    if (lumAt(fullHead, x, yRef) >= 135) {
      xR_scleraMax = x;
      break;
    }
  }

  const xR_innerOutlineOuter = findRightEyeInnerOutlineOuterEdge(y);
  const xR_scleraMin = xR_innerOutlineOuter + 5;

  if (y <= 487) {
    for (let x = xR_scleraMin - 1; x <= xR_scleraMax; x++) {
      const mi = idx(x, y);
      const edgeAlpha = x === xR_scleraMin - 1 || x === xR_scleraMax ? 185 : 255;
      scleraMaskBuf[mi] = edgeAlpha;
      scleraMaskBuf[mi + 1] = edgeAlpha;
      scleraMaskBuf[mi + 2] = edgeAlpha;
      scleraMaskBuf[mi + 3] = 255;
    }

    if (y >= 372) {
      for (let x = xR_scleraMin - 1; x <= 510; x++) {
        const mi = idx(x, y);
        const r = fullHead[mi];
        const g = fullHead[mi + 1];
        const b = fullHead[mi + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const isPupilOrFringe =
          lum < 188 || g - r > 14 || r - b > 32 || x <= xR_scleraMin + 2;

        if (!isPupilOrFringe && y < 392) {
          continue;
        }

        const sampleY = 405 + ((x * 3 + y * 7) % 58);
        const sampleX = 526 - ((x * 5 + y * 3) % 12);
        const si = idx(sampleX, sampleY);

        if (x >= xR_scleraMin) {
          baseHead[mi] = fullHead[si];
          baseHead[mi + 1] = fullHead[si + 1];
          baseHead[mi + 2] = fullHead[si + 2];
        } else {
          const oi = idx(447, 388);
          baseHead[mi] = Math.round(fullHead[si] * 0.55 + fullHead[oi] * 0.45);
          baseHead[mi + 1] = Math.round(fullHead[si + 1] * 0.55 + fullHead[oi + 1] * 0.45);
          baseHead[mi + 2] = Math.round(fullHead[si + 2] * 0.55 + fullHead[oi + 2] * 0.45);
        }
      }

      for (let dx = 0; dx <= 3; dx++) {
        const ox = xR_innerOutlineOuter + dx;
        const oi = idx(ox, y);
        if (lumAt(fullHead, ox, y) < 45) {
          baseHead[oi] = Math.max(baseHead[oi], 42);
          baseHead[oi + 1] = Math.max(baseHead[oi + 1], 30);
          baseHead[oi + 2] = Math.max(baseHead[oi + 2], 32);
        }
      }
    }
  } else {
    const xStartR =
      y <= 493
        ? xR_scleraMin - 1
        : getRightGlassesRimStartX(y) + 2;

    for (let x = xR_scleraMin - 1; x <= xR_scleraMax; x++) {
      const u = Math.max(0, Math.min(1, (510 - x) / 54));
      const dy = x > 510 ? 0 : Math.round(Math.sin(u * Math.PI) * 1.0);
      const yCreaseTop = 491 + dy;
      if (y <= yCreaseTop) {
        const mi = idx(x, y);
        const alpha = y === yCreaseTop ? 170 : 255;
        scleraMaskBuf[mi] = alpha;
        scleraMaskBuf[mi + 1] = alpha;
        scleraMaskBuf[mi + 2] = alpha;
        scleraMaskBuf[mi + 3] = 255;
      }
    }

    for (let x = xStartR; x <= 510; x++) {
      const u = Math.max(0, Math.min(1, (510 - x) / 54));
      const dy = Math.round(Math.sin(u * Math.PI) * 1.0);
      const sampleX = 526 - ((x * 5 + y * 3) % 13);
      const sampleY = Math.min(505, Math.max(486, y - dy));
      const si = idx(sampleX, sampleY);
      const mi = idx(x, y);

      if (y <= 493 && x === xR_scleraMin - 1) {
        const oi = idx(447, 388);
        baseHead[mi] = Math.round(fullHead[si] * 0.55 + fullHead[oi] * 0.45);
        baseHead[mi + 1] = Math.round(fullHead[si + 1] * 0.55 + fullHead[oi + 1] * 0.45);
        baseHead[mi + 2] = Math.round(fullHead[si + 2] * 0.55 + fullHead[oi + 2] * 0.45);
      } else {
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

// 3. Build foreground glasses + eyelid rim layer from the CLEAN `baseHead`
const fgGlassesEyelids = Buffer.alloc(W * H * 4, 0);
for (let y = 334; y <= 545; y++) {
  for (let x = 145; x <= 618; x++) {
    const i = idx(x, y);
    if (scleraMaskBuf[i] < 220) {
      const lum = lumAt(baseHead, x, y);
      if (lum < 115) {
        fgGlassesEyelids[i] = baseHead[i];
        fgGlassesEyelids[i + 1] = baseHead[i + 1];
        fgGlassesEyelids[i + 2] = baseHead[i + 2];
        fgGlassesEyelids[i + 3] = Math.round(Math.min(1, (120 - lum) / 55) * 255);
      }
    }
  }
}

await sharp(fgGlassesEyelids, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(outDir, "camilo-glasses-eyelids-fg.png"));

console.log("Successfully rebuilt ultra-clean camilo-head-base.png, camilo-sclera-mask.png, and camilo-glasses-eyelids-fg.png!");
