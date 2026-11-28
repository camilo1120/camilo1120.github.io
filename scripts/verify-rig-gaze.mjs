import sharp from "sharp";
import path from "path";

const rigDir = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/face-rig";
const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";

// Composite the layered rig at 3 gaze vectors: Left (-18, 0), Center (0, 0), Up-Right (+18, -14)
async function renderRigAtGaze(dx, dy, browLiftL, browLiftR) {
  const W = 760, H = 720;
  const svgOverlay = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 720" width="760" height="720">
    <defs>
      <mask id="sclera-mask">
        <image href="${rigDir}/camilo-sclera-mask.png" x="0" y="0" width="760" height="720"/>
      </mask>
    </defs>
    <g mask="url(#sclera-mask)">
      <g transform="translate(${dx}, ${dy})">
        <path d="M 265.47 413.68 A 31 52 0 1 1 265.47 454.32 L 291.52 434.00 Z" fill="#1b782c" opacity="0.88" transform="translate(-3.2, 0)"/>
        <path d="M 265.47 413.68 A 31 52 0 1 1 265.47 454.32 L 291.52 434.00 Z" fill="#161213"/>
        <path d="M 506.53 454.32 A 31 52 0 1 1 506.53 413.68 L 480.48 434.00 Z" fill="#7c281e" opacity="0.82" transform="translate(3.0, 0)"/>
        <path d="M 506.53 454.32 A 31 52 0 1 1 506.53 413.68 L 480.48 434.00 Z" fill="#161213"/>
      </g>
    </g>
  </svg>`;

  // Load sclera mask to manually mask the pupils in raw buffer (since librsvg doesn't load local file:// images by default)
  const { data: base } = await sharp(path.join(rigDir, "camilo-head-base.png")).raw().toBuffer({ resolveWithObject: true });
  const { data: mask } = await sharp(path.join(rigDir, "camilo-sclera-mask.png")).raw().toBuffer({ resolveWithObject: true });
  const { data: pupils } = await sharp(Buffer.from(svgOverlay.replace(/mask="url\(#sclera-mask\)"/, ""))).raw().toBuffer({ resolveWithObject: true });
  const { data: fg } = await sharp(path.join(rigDir, "camilo-glasses-eyelids-fg.png")).raw().toBuffer({ resolveWithObject: true });
  const { data: browL } = await sharp(path.join(rigDir, "camilo-brow-left.png")).raw().toBuffer({ resolveWithObject: true });
  const { data: browR } = await sharp(path.join(rigDir, "camilo-brow-right.png")).raw().toBuffer({ resolveWithObject: true });

  const out = Buffer.from(base);

  function alphaBlend(dst, di, src, si) {
    const sa = src[si + 3] / 255;
    if (sa <= 0) return;
    const da = dst[di + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0) return;
    dst[di] = Math.round((src[si] * sa + dst[di] * da * (1 - sa)) / outA);
    dst[di + 1] = Math.round((src[si + 1] * sa + dst[di + 1] * da * (1 - sa)) / outA);
    dst[di + 2] = Math.round((src[si + 2] * sa + dst[di + 2] * da * (1 - sa)) / outA);
    dst[di + 3] = Math.round(outA * 255);
  }

  for (let i = 0; i < W * H * 4; i += 4) {
    if (mask[i + 3] > 128 && pupils[i + 3] > 0) {
      alphaBlend(out, i, pupils, i);
    }
    if (fg[i + 3] > 0) {
      alphaBlend(out, i, fg, i);
    }
  }

  // Blend shifted eyebrows
  for (let y = 250; y <= 360; y++) {
    for (let x = 190; x <= 580; x++) {
      const di = (y * W + x) * 4;
      const syL = y - browLiftL;
      if (syL >= 0 && syL < H) {
        const siL = (syL * W + x) * 4;
        if (browL[siL + 3] > 0) alphaBlend(out, di, browL, siL);
      }
      const syR = y - browLiftR;
      if (syR >= 0 && syR < H) {
        const siR = (syR * W + x) * 4;
        if (browR[siR + 3] > 0) alphaBlend(out, di, browR, siR);
      }
    }
  }

  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).resize({ width: 380 }).png().toBuffer();
}

const leftBuf = await renderRigAtGaze(-18, 2, -6, 3);
const centerBuf = await renderRigAtGaze(0, 0, 0, 0);
const rightBuf = await renderRigAtGaze(18, -12, -10, -10);

await sharp({
  create: { width: 380 * 3, height: 360, channels: 4, background: { r: 14, g: 9, b: 6, alpha: 1 } }
})
  .composite([
    { input: leftBuf, left: 0, top: 0 },
    { input: centerBuf, left: 380, top: 0 },
    { input: rightBuf, left: 760, top: 0 },
  ])
  .png()
  .toFile(`${scratch}/rig_gaze_triptych.png`);

console.log("Rig gaze triptych rendered!");
