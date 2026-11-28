import sharp from "sharp";
import path from "path";

const rigDir = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/face-rig";
const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";

// Generate a baked CRT Phosphor Dot-Matrix + Inner Tube Glow overlay PNG (760x720) masked to camilo-head-full.png
// so we can use it directly as a layer in the live rig AND verify how it looks!
const { data: headFull, info } = await sharp(path.join(rigDir, "camilo-head-full.png"))
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const W = info.width;
const H = info.height;

// Build an authentic CRT phosphor dot-matrix + warm inner TV tube glow + edge halation texture (760x720)
const crtFaceOverlay = Buffer.alloc(W * H * 4, 0);

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const a = headFull[i + 3];
    if (a < 20) continue;

    // 4x4 CRT Phosphor Dot-Matrix Cell (like Page 1 of portafolio boceto.pdf & reference photo)
    const cellX = x % 4;
    const cellY = y % 4;
    const isGridGap = cellX === 0 || cellY === 0;
    const isScanlineDark = y % 3 === 0;

    // Distance from face center (380, 410) for warm CRT glass bulb bloom
    const dx = (x - 380) / 290;
    const dy = (y - 410) / 310;
    const radialDist = Math.hypot(dx, dy);

    if (isGridGap) {
      // Subtle dark phosphor matrix mesh line with warm amber tint
      crtFaceOverlay[i] = 45;
      crtFaceOverlay[i + 1] = 16;
      crtFaceOverlay[i + 2] = 4;
      crtFaceOverlay[i + 3] = Math.round(0.32 * a);
    } else {
      // Glowing warm amber-gold CRT phosphor dot + edge rim warmth
      const edgeWarmth = Math.min(1, Math.max(0, (radialDist - 0.55) / 0.45));
      crtFaceOverlay[i] = 255;
      crtFaceOverlay[i + 1] = Math.round(215 - edgeWarmth * 65);
      crtFaceOverlay[i + 2] = Math.round(125 - edgeWarmth * 95);
      const dotAlpha = isScanlineDark ? 0.14 : (0.24 + edgeWarmth * 0.28);
      crtFaceOverlay[i + 3] = Math.round(dotAlpha * a);
    }
  }
}

await sharp(crtFaceOverlay, { raw: { width: W, height: H, channels: 4 } })
  .png()
  .toFile(path.join(rigDir, "camilo-crt-face-overlay.png"));

console.log("Generated camilo-crt-face-overlay.png!");

// Render a full preview comparing our assembled glowing CRT TV head against Page 1 of the PDF
const glowPath = path.join(rigDir, "camilo-head-glow.png");
const basePath = path.join(rigDir, "camilo-head-base.png");
const fgPath = path.join(rigDir, "camilo-glasses-eyelids-fg.png");
const browLPath = path.join(rigDir, "camilo-brow-left.png");
const browRPath = path.join(rigDir, "camilo-brow-right.png");
const overlayPath = path.join(rigDir, "camilo-crt-face-overlay.png");

const pupilsSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 720" width="760" height="720">
  <path d="M 265.47 413.68 A 31 52 0 1 1 265.47 454.32 L 291.52 434.00 Z" fill="#1b782c" opacity="0.88" transform="translate(-3.2, 0)"/>
  <path d="M 265.47 413.68 A 31 52 0 1 1 265.47 454.32 L 291.52 434.00 Z" fill="#161213"/>
  <path d="M 506.53 454.32 A 31 52 0 1 1 506.53 413.68 L 480.48 434.00 Z" fill="#7c281e" opacity="0.82" transform="translate(3.0, 0)"/>
  <path d="M 506.53 454.32 A 31 52 0 1 1 506.53 413.68 L 480.48 434.00 Z" fill="#161213"/>
</svg>`;

const vortexBgSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 760" width="960" height="760">
  <defs>
    <radialGradient id="amberHalo" cx="50%" cy="50%" r="42%">
      <stop offset="0%" stop-color="#ff8c1a" stop-opacity="0.45"/>
      <stop offset="58%" stop-color="#ff4500" stop-opacity="0.28"/>
      <stop offset="82%" stop-color="#050608" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#030405" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="960" height="760" fill="#040507"/>
  <circle cx="480" cy="380" r="360" fill="none" stroke="rgba(180,200,220,0.16)" stroke-width="18"/>
  <circle cx="480" cy="380" r="305" fill="none" stroke="rgba(140,165,190,0.12)" stroke-width="10"/>
  <circle cx="480" cy="380" r="260" fill="url(#amberHalo)"/>
</svg>`;

await sharp(Buffer.from(vortexBgSvg))
  .composite([
    { input: glowPath, left: 100, top: 20, blend: "screen" },
    { input: glowPath, left: 100, top: 20, blend: "over" },
    { input: basePath, left: 100, top: 20, blend: "over" },
    { input: Buffer.from(pupilsSvg), left: 100, top: 20, blend: "over" },
    { input: fgPath, left: 100, top: 20, blend: "over" },
    { input: browLPath, left: 100, top: 20, blend: "over" },
    { input: browRPath, left: 100, top: 20, blend: "over" },
    { input: overlayPath, left: 100, top: 20, blend: "over" },
  ])
  .png()
  .toFile(`${scratch}/portada_head_preview.png`);

console.log("Rendered portada_head_preview.png!");
