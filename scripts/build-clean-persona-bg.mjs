import sharp from "sharp";

const cleanUploadPath =
  "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/.user_uploaded/media_1794241041487_3ee8f4ed.jpg";
const pdfPage3Path = "public/assets/persona-hub/pdf-img-3-1376x768-ch3.png";
const outPath = "public/assets/persona-hub/camilo-persona-clean.png";

const W = 1376;
const H = 768;

const { data: cleanBuf } = await sharp(cleanUploadPath)
  .resize(W, H, { fit: "cover" })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { data: p3Buf } = await sharp(pdfPage3Path)
  .resize(W, H, { fit: "cover" })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const outBuf = Buffer.from(cleanBuf);
const idx = (x, y) => (y * W + x) * 4;

function isNearCamiloAuraZone(x, y) {
  // 1. Head, hair, ears, glasses, neck (center)
  if (x >= 495 && x <= 845 && y >= 65 && y <= 550) return true;

  // 2. Upper-left raised forearm outline (strictly hugs top edge of forearm)
  if (x >= 325 && x <= 510 && y >= 198 + (x - 325) * 0.22 && y <= 214 + (x - 325) * 0.24) return true;

  // 3. Under-arm & inner elbow gap (between arm and head, x=340..530, y=415..520)
  if (x >= 340 && x <= 530 && y >= 415 && y <= 525) return true;

  // 4. Lower-left shirt torso outline (below sleeve, excluding GUN button shadow)
  if (x >= 238 && x <= 345 && y >= 578 && y <= 768 && y >= 625 - (x - 238) * 1.1) return true;

  // 5. Right shoulder & lower-right torso purple comic outline
  if (x >= 760 && x <= 948 && y >= 505 && y <= 638 && x <= 800 + (y - 505) * 1.15) return true;
  if (x >= 945 && x <= 1140 && y >= 635 && y <= 768) return true;

  return false;
}

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (!isNearCamiloAuraZone(x, y)) continue;
    const i = idx(x, y);
    const r = p3Buf[i];
    const g = p3Buf[i + 1];
    const b = p3Buf[i + 2];

    const cg = cleanBuf[i + 1];
    const isPurpleStroke = b > 175 && r > 95 && b - g > 95 && Math.abs(g - cg) > 28;
    if (isPurpleStroke) {
      outBuf[i] = r;
      outBuf[i + 1] = g;
      outBuf[i + 2] = b;
    }
  }
}

await sharp(outBuf, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(outPath);

console.log("Updated clean Camilo Persona background:", outPath);
