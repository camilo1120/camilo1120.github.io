import sharp from "sharp";

const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";
const img = sharp(`${scratch}/front_view_crop.png`);
const { width, height } = await img.metadata();

let svgGrid = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
for (let x = 0; x < width; x += 25) {
  const major = x % 100 === 0;
  const mid = x % 50 === 0;
  svgGrid += `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="${major ? 'rgba(255,0,100,0.65)' : mid ? 'rgba(255,0,100,0.35)' : 'rgba(255,0,100,0.18)'}" stroke-width="${major ? 1.5 : 0.7}"/>`;
  if (mid) svgGrid += `<text x="${x + 2}" y="13" fill="#ff0055" font-size="10" font-family="monospace" font-weight="bold">${x}</text>`;
}
for (let y = 0; y < height; y += 25) {
  const major = y % 100 === 0;
  const mid = y % 50 === 0;
  svgGrid += `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="${major ? 'rgba(0,140,255,0.65)' : mid ? 'rgba(0,140,255,0.35)' : 'rgba(0,140,255,0.18)'}" stroke-width="${major ? 1.5 : 0.7}"/>`;
  if (mid) svgGrid += `<text x="2" y="${y - 3}" fill="#0055ff" font-size="10" font-family="monospace" font-weight="bold">${y}</text>`;
}
svgGrid += `</svg>`;

await img
  .composite([{ input: Buffer.from(svgGrid), top: 0, left: 0 }])
  .toFile(`${scratch}/front_view_grid.png`);

// Also grid on Vectorizing_visible_face_parts_54da187d_2K.jpg
const partsPath = "c:/Users/camil/Downloads/recursos/Vectorizing_visible_face_parts_54da187d_2K.jpg";
const partsImg = sharp(partsPath);
const pm = await partsImg.metadata();
let pGrid = `<svg width="${pm.width}" height="${pm.height}" xmlns="http://www.w3.org/2000/svg">`;
for (let x = 0; x < pm.width; x += 100) {
  pGrid += `<line x1="${x}" y1="0" x2="${x}" y2="${pm.height}" stroke="rgba(255,0,100,0.5)" stroke-width="${x % 200 === 0 ? 2 : 1}"/>`;
  pGrid += `<text x="${x + 4}" y="24" fill="#ff0055" font-size="20" font-family="monospace" font-weight="bold">${x}</text>`;
}
for (let y = 0; y < pm.height; y += 100) {
  pGrid += `<line x1="0" y1="${y}" x2="${pm.width}" y2="${y}" stroke="rgba(0,140,255,0.5)" stroke-width="${y % 200 === 0 ? 2 : 1}"/>`;
  pGrid += `<text x="4" y="${y - 6}" fill="#0055ff" font-size="20" font-family="monospace" font-weight="bold">${y}</text>`;
}
pGrid += `</svg>`;

await partsImg
  .composite([{ input: Buffer.from(pGrid), top: 0, left: 0 }])
  .toFile(`${scratch}/parts_grid.png`);

console.log("Grids generated successfully");
