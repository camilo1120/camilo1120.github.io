import sharp from "sharp";
import fs from "fs";
import path from "path";

const recursosDir = "c:/Users/camil/Downloads/recursos";
const outPublic = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/petdex-camilo";
const outRecursos = path.join(recursosDir, "sprites-petdex");
fs.mkdirSync(outPublic, { recursive: true });
fs.mkdirSync(outRecursos, { recursive: true });

const pixelSheetPath = path.join(recursosDir, "Do_it_in_pixel_art_e7e836cd_2K.jpg");
const cartoonSheetPath = path.join(recursosDir, "Put_on_the_purple_Adidas._3af56187_2K.jpg");

// Helper: remove exterior white/cream background and vertical divider lines via border flood-fill
async function extractCleanCharacter(sheetPath, box, opts = {}) {
  const { data: raw, info } = await sharp(sheetPath)
    .extract(box)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;

  function isBg(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // White or cream background or light beige turnaround guide lines
    if (lum > 215 && sat < 45) return true;
    if (lum > 160 && sat < 34) return true;
    return false;
  }

  const visited = new Uint8Array(W * H);
  const isExt = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let qH = 0, qT = 0;

  function push(x, y) {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const p = y * W + x;
    if (visited[p]) return;
    visited[p] = 1;
    const i = p * 4;
    if (isBg(raw[i], raw[i + 1], raw[i + 2])) {
      isExt[p] = 1;
      q[qT++] = p;
    }
  }

  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (qH < qT) {
    const p = q[qH++];
    const x = p % W, y = (p / W) | 0;
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }

  // Keep largest connected component near the center of the crop (the character body!)
  const isChar = new Uint8Array(W * H);
  let cH = 0, cT = 0;
  const startP = Math.floor(H * 0.45) * W + Math.floor(W * 0.5);
  isChar[startP] = 1;
  q[cT++] = startP;

  while (cH < cT) {
    const p = q[cH++];
    const x = p % W, y = (p / W) | 0;
    const nbs = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    for (const [nx, ny] of nbs) {
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const np = ny * W + nx;
      if (!isChar[np] && !isExt[np]) {
        isChar[np] = 1;
        q[cT++] = np;
      }
    }
  }

  for (let p = 0; p < W * H; p++) {
    if (!isChar[p]) {
      raw[p * 4 + 3] = 0;
    }
  }

  // Trim transparent borders to get tight character bounds
  const trimmed = await sharp(raw, { raw: { width: W, height: H, channels: 4 } })
    .trim()
    .png()
    .toBuffer({ resolveWithObject: true });

  return trimmed;
}

const pMeta = await sharp(pixelSheetPath).metadata();
const cMeta = await sharp(cartoonSheetPath).metadata();
console.log("Pixel sheet:", pMeta.width, "x", pMeta.height, "| Cartoon sheet:", cMeta.width, "x", cMeta.height);

// Both sheets are 2752 x 1536 with 3 poses: Front (left), Three-Quarter (middle), Back (right)
const poses = [
  { name: "front", left: 120, top: 60, width: 780, height: 1420 },
  { name: "three-quarter", left: 960, top: 60, width: 820, height: 1420 },
  { name: "back", left: 1840, top: 60, width: 790, height: 1420 },
];

const pixelPoses = {};
const cartoonPoses = {};

for (const pose of poses) {
  const pRes = await extractCleanCharacter(pixelSheetPath, pose);
  pixelPoses[pose.name] = pRes;
  await fs.promises.writeFile(path.join(outPublic, `pixel-${pose.name}.png`), pRes.data);
  await fs.promises.writeFile(path.join(outRecursos, `pixel-${pose.name}.png`), pRes.data);

  const cRes = await extractCleanCharacter(cartoonSheetPath, pose);
  cartoonPoses[pose.name] = cRes;
  await fs.promises.writeFile(path.join(outPublic, `cartoon-${pose.name}.png`), cRes.data);
  await fs.promises.writeFile(path.join(outRecursos, `cartoon-${pose.name}.png`), cRes.data);
}

// Now build the Petdex Sprite Sheet (192x208 cell contract, 8 cols x 10 rows = 1536 x 2080)
// Baseline y = 188 inside each 192x208 cell!
const CELL_W = 192;
const CELL_H = 208;
const COLS = 8;
const ROWS = 10;
const BASELINE_Y = 188;

// Helper to render a character pose into a 192x208 cell with Upper-Body + Lower-Body split animation
// so the legs actually step/walk, the head/torso bobs, and the character tilts/jumps!
async function renderAnimatedCell(poseBuf, {
  flipX = false,
  bobY = 0,
  strideX = 0, // leg split shift
  jumpY = 0,
  crouchY = 0,
  tiltDeg = 0,
  waveRaise = 0,
} = {}) {
  // Fit character to height ~ 162px (or shorter if crouching)
  const targetH = Math.round(162 - crouchY);
  let img = sharp(poseBuf).resize({
    width: 140,
    height: targetH,
    fit: "contain",
    kernel: sharp.kernel.nearest,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });
  if (flipX) img = img.flop();

  const { data: cRaw, info: cInfo } = await img.raw().toBuffer({ resolveWithObject: true });
  const cw = cInfo.width, ch = cInfo.height;

  const cell = Buffer.alloc(CELL_W * CELL_H * 4, 0);
  const baseX = Math.round((CELL_W - cw) / 2);
  const baseY = Math.round(BASELINE_Y - ch + bobY - jumpY);

  // Split point between upper body (head/hoodie) and legs (around 68% down the sprite)
  const hipSplitY = Math.floor(ch * 0.68);
  const midX = Math.floor(cw * 0.5);

  for (let sy = 0; sy < ch; sy++) {
    for (let sx = 0; sx < cw; sx++) {
      const si = (sy * cw + sx) * 4;
      if (cRaw[si + 3] === 0) continue;

      let dx = baseX + sx;
      let dy = baseY + sy;

      // Apply upper/lower body animation offsets
      if (sy >= hipSplitY) {
        // Legs: left leg vs right leg opposite stride
        const isLeftLeg = sx < midX;
        const legFactor = (sy - hipSplitY) / (ch - hipSplitY);
        const legShiftX = Math.round((isLeftLeg ? strideX : -strideX) * legFactor);
        const legLiftY = Math.round(Math.abs(strideX) * 0.45 * (isLeftLeg && strideX > 0 ? legFactor : (!isLeftLeg && strideX < 0 ? legFactor : 0)));
        dx += legShiftX;
        dy -= legLiftY;
      } else if (waveRaise > 0 && sx > midX + 8 && sy > ch * 0.35 && sy < hipSplitY) {
        // Right arm wave lift
        dy -= Math.round(waveRaise * ((sx - midX) / (cw - midX)));
      }

      if (dx >= 0 && dx < CELL_W && dy >= 0 && dy < CELL_H) {
        const di = (dy * CELL_W + dx) * 4;
        cell[di] = cRaw[si];
        cell[di + 1] = cRaw[si + 1];
        cell[di + 2] = cRaw[si + 2];
        cell[di + 3] = cRaw[si + 3];
      }
    }
  }

  return cell;
}

const sheetBuf = Buffer.alloc((CELL_W * COLS) * (CELL_H * ROWS) * 4, 0);
const SHEET_W = CELL_W * COLS;

function blitCell(cellBuf, col, row) {
  const startX = col * CELL_W;
  const startY = row * CELL_H;
  for (let y = 0; y < CELL_H; y++) {
    for (let x = 0; x < CELL_W; x++) {
      const si = (y * CELL_W + x) * 4;
      const di = ((startY + y) * SHEET_W + (startX + x)) * 4;
      sheetBuf[di] = cellBuf[si];
      sheetBuf[di + 1] = cellBuf[si + 1];
      sheetBuf[di + 2] = cellBuf[si + 2];
      sheetBuf[di + 3] = cellBuf[si + 3];
    }
  }
}

// Row 0 (Row 1 in 1-based): Idle loop (4 frames)
for (let c = 0; c < 4; c++) {
  const bob = [0, -2, -3, -1][c];
  blitCell(await renderAnimatedCell(pixelPoses["front"].data, { bobY: bob }), c, 0);
}

// Row 1 (Row 2): Look transitions (center -> right -> center -> left)
blitCell(await renderAnimatedCell(pixelPoses["front"].data, { bobY: 0 }), 0, 1);
blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, { flipX: false, bobY: -1 }), 1, 1);
blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, { flipX: false, bobY: 0 }), 2, 1);
blitCell(await renderAnimatedCell(pixelPoses["front"].data, { bobY: 0 }), 3, 1);
blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, { flipX: true, bobY: -1 }), 4, 1);
blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, { flipX: true, bobY: 0 }), 5, 1);

// Row 2 (Row 3): Walk / Run cycle (8 frames)
const walkStrides = [-8, -4, 0, 5, 8, 4, 0, -5];
const walkBobs = [-1, -3, 0, -2, -1, -3, 0, -2];
for (let c = 0; c < 8; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, {
    strideX: walkStrides[c],
    bobY: walkBobs[c],
  }), c, 2);
}

// Row 3 (Row 4): Wave / Taunt (6 frames)
const waveAmounts = [2, 8, 14, 8, 14, 4];
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["front"].data, {
    bobY: c % 2 === 0 ? 0 : -2,
    waveRaise: waveAmounts[c],
  }), c, 3);
}

// Row 4 (Row 5): Jump arc (6 frames)
const jumpHeights = [0, 10, 20, 22, 12, 0];
const jumpCrouch = [10, 0, 0, 0, 0, 8];
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, {
    jumpY: jumpHeights[c],
    crouchY: jumpCrouch[c],
    strideX: c >= 1 && c <= 4 ? 6 : 0,
  }), c, 4);
}

// Row 5 (Row 6): Crouch / Sneak (6 frames)
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, {
    crouchY: 18,
    strideX: [-5, 0, 5, 5, 0, -5][c],
  }), c, 5);
}

// Row 6 (Row 7): Turnaround / Inspect (6 frames using front, 3/4, back)
const turnSeq = [
  { p: "front", f: false },
  { p: "three-quarter", f: false },
  { p: "back", f: false },
  { p: "back", f: true },
  { p: "three-quarter", f: true },
  { p: "front", f: false },
];
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses[turnSeq[c].p].data, {
    flipX: turnSeq[c].f,
    bobY: c % 2 === 0 ? 0 : -2,
  }), c, 6);
}

// Row 7 (Row 8): Climb / Back view motion (6 frames)
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["back"].data, {
    strideX: [-6, -2, 4, 6, 2, -4][c],
    bobY: [-2, 0, -3, -2, 0, -3][c],
  }), c, 7);
}

// Row 8 (Row 9): React / Hop (6 frames)
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["front"].data, {
    jumpY: [4, 14, 8, 2, 0, 0][c],
    waveRaise: [10, 14, 10, 4, 0, 0][c],
  }), c, 8);
}

// Row 9 (Row 10): Work / Focus (6 frames)
for (let c = 0; c < 6; c++) {
  blitCell(await renderAnimatedCell(pixelPoses["three-quarter"].data, {
    bobY: [0, -1, -2, -1, 0, -1][c],
    waveRaise: [4, 8, 4, 8, 4, 6][c],
  }), c, 9);
}

await sharp(sheetBuf, { raw: { width: SHEET_W, height: CELL_H * ROWS, channels: 4 } })
  .png()
  .toFile(path.join(outPublic, "camilo-petdex-sheet.png"));

fs.copyFileSync(
  path.join(outPublic, "camilo-petdex-sheet.png"),
  path.join(outRecursos, "camilo-petdex-sheet.png")
);

console.log("Petdex sprites and 192x208 sprite sheet generated successfully!");
