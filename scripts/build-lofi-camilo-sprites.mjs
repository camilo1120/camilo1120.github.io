import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC_WITH_CHAIR =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/seated_camilo_rear_profile_spritesheet_1793889519159.jpg";
const SRC_NO_CHAIR =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/seated_spritesheet_camilo_1793889122798.jpg";
const OUT_DIR = "public/assets/lofi-camilo";
const BACKUP_DIR = "C:/Users/camil/Downloads/recursos/lofi-camilo";

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(BACKUP_DIR, { recursive: true });

async function extractConnectedPoses(srcPath, prefix) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;

  // 1. Flood-fill background from edges & inter-character white gaps
  const visited = new Uint8Array(W * H);
  const isBg = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let qHead = 0;
  let qTail = 0;

  function isNearWhite(idx) {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    return r > 228 && g > 228 && b > 228;
  }

  for (let x = 0; x < W; x++) {
    for (const y of [0, 20, H - 1]) {
      const idx = y * W + x;
      if (!visited[idx] && isNearWhite(idx * 4)) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    }
  }
  for (let y = 0; y < H; y++) {
    for (const x of [0, W - 1]) {
      const idx = y * W + x;
      if (!visited[idx] && isNearWhite(idx * 4)) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    }
  }

  // Seed enclosed white patches below chair seat / between caster legs
  for (let y = Math.floor(H * 0.72); y < H; y += 6) {
    for (let x = 0; x < W; x += 6) {
      const idx = y * W + x;
      if (!visited[idx] && data[idx * 4] > 245 && data[idx * 4 + 1] > 245 && data[idx * 4 + 2] > 245) {
        let allWhite = true;
        for (let dy = -3; dy <= 3 && allWhite; dy++) {
          for (let dx = -3; dx <= 3 && allWhite; dx++) {
            const nx = x + dx,
              ny = y + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
              const nIdx = (ny * W + nx) * 4;
              if (data[nIdx] < 244 || data[nIdx + 1] < 244 || data[nIdx + 2] < 244) {
                allWhite = false;
              }
            }
          }
        }
        if (allWhite && y > H * 0.76) {
          visited[idx] = 1;
          queue[qTail++] = idx;
        }
      }
    }
  }

  while (qHead < qTail) {
    const curr = queue[qHead++];
    isBg[curr] = 1;
    const cx = curr % W;
    const cy = (curr / W) | 0;

    if (cx > 0 && !visited[curr - 1] && isNearWhite((curr - 1) * 4)) {
      visited[curr - 1] = 1;
      queue[qTail++] = curr - 1;
    }
    if (cx < W - 1 && !visited[curr + 1] && isNearWhite((curr + 1) * 4)) {
      visited[curr + 1] = 1;
      queue[qTail++] = curr + 1;
    }
    if (cy > 0 && !visited[curr - W] && isNearWhite((curr - W) * 4)) {
      visited[curr - W] = 1;
      queue[qTail++] = curr - W;
    }
    if (cy < H - 1 && !visited[curr + W] && isNearWhite((curr + W) * 4)) {
      visited[curr + W] = 1;
      queue[qTail++] = curr + W;
    }
  }

  const rgba = Buffer.from(data);
  for (let i = 0; i < W * H; i++) {
    if (isBg[i]) {
      rgba[i * 4 + 3] = 0;
    } else {
      const cx = i % W;
      const cy = (i / W) | 0;
      const adjBg =
        (cx > 0 && isBg[i - 1]) ||
        (cx < W - 1 && isBg[i + 1]) ||
        (cy > 0 && isBg[i - W]) ||
        (cy < H - 1 && isBg[i + W]);
      if (adjBg) {
        const lum = (rgba[i * 4] + rgba[i * 4 + 1] + rgba[i * 4 + 2]) / 3;
        if (lum > 175) {
          rgba[i * 4 + 3] = Math.max(0, Math.round(((242 - lum) / 67) * 255));
        }
      }
    }
  }

  // Separate the 1px contact between Pose 2's back shoe tip (x=729, y=640..666) and Pose 3's chair wheel (x=731, y=650..690)
  if (prefix === "camilo-chair") {
    for (let y = 0; y < 585; y++) {
      rgba[(y * W + 708) * 4 + 3] = 0;
    }
    for (let y = 585; y < H; y++) {
      rgba[(y * W + 730) * 4 + 3] = 0;
    }
  }

  // 2. Connected-Component Labeling on Foreground Pixels (alpha > 20)
  const compId = new Int32Array(W * H);
  const components = [];
  let nextId = 1;

  for (let i = 0; i < W * H; i++) {
    if (rgba[i * 4 + 3] > 20 && compId[i] === 0) {
      const id = nextId++;
      let count = 0;
      let minX = W,
        maxX = 0,
        minY = H,
        maxY = 0;
      let sumX = 0;

      qHead = 0;
      qTail = 0;
      compId[i] = id;
      queue[qTail++] = i;

      while (qHead < qTail) {
        const curr = queue[qHead++];
        count++;
        const cx = curr % W;
        const cy = (curr / W) | 0;
        sumX += cx;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        if (cx > 0 && compId[curr - 1] === 0 && rgba[(curr - 1) * 4 + 3] > 20) {
          compId[curr - 1] = id;
          queue[qTail++] = curr - 1;
        }
        if (cx < W - 1 && compId[curr + 1] === 0 && rgba[(curr + 1) * 4 + 3] > 20) {
          compId[curr + 1] = id;
          queue[qTail++] = curr + 1;
        }
        if (cy > 0 && compId[curr - W] === 0 && rgba[(curr - W) * 4 + 3] > 20) {
          compId[curr - W] = id;
          queue[qTail++] = curr - W;
        }
        if (cy < H - 1 && compId[curr + W] === 0 && rgba[(curr + W) * 4 + 3] > 20) {
          compId[curr + W] = id;
          queue[qTail++] = curr + W;
        }
      }

      if (count > 5000) {
        components.push({
          id,
          count,
          minX,
          maxX,
          minY,
          maxY,
          width: maxX - minX + 1,
          height: maxY - minY + 1,
          centerX: sumX / count,
        });
      }
    }
  }

  components.sort((a, b) => a.centerX - b.centerX);
  console.log(
    `${prefix}: Found ${components.length} character islands:`,
    components.map((c) => ({ id: c.id, minX: c.minX, maxX: c.maxX, width: c.width, height: c.height }))
  );

  const frameNames = ["typing-1", "typing-2", "gaming", "thinking"];
  const OUT_W = Math.max(...components.map((c) => c.width)) + 32;
  const OUT_H = Math.max(...components.map((c) => c.height)) + 32;

  for (let idx = 0; idx < Math.min(4, components.length); idx++) {
    const comp = components[idx];
    const name = frameNames[idx];

    const frameBuf = Buffer.alloc(OUT_W * OUT_H * 4);
    const padLeft = 16;
    const padTop = OUT_H - 16 - comp.height;

    for (let y = comp.minY; y <= comp.maxY; y++) {
      for (let x = comp.minX; x <= comp.maxX; x++) {
        const srcIdx = y * W + x;
        if (compId[srcIdx] === comp.id) {
          const dstX = padLeft + (x - comp.minX);
          const dstY = padTop + (y - comp.minY);
          const dstOff = (dstY * OUT_W + dstX) * 4;
          const srcOff = srcIdx * 4;
          frameBuf[dstOff] = rgba[srcOff];
          frameBuf[dstOff + 1] = rgba[srcOff + 1];
          frameBuf[dstOff + 2] = rgba[srcOff + 2];
          frameBuf[dstOff + 3] = rgba[srcOff + 3];
        }
      }
    }

    const pngBuf = await sharp(frameBuf, {
      raw: { width: OUT_W, height: OUT_H, channels: 4 },
    })
      .png()
      .toBuffer();

    const fileName = `${prefix}-${name}.png`;
    fs.writeFileSync(path.join(OUT_DIR, fileName), pngBuf);
    fs.writeFileSync(path.join(BACKUP_DIR, fileName), pngBuf);
    console.log(`Saved clean island ${fileName} (${OUT_W}x${OUT_H})`);
  }
}

await extractConnectedPoses(SRC_WITH_CHAIR, "camilo-chair");
await extractConnectedPoses(SRC_NO_CHAIR, "camilo-seated");
