import sharp from "sharp";

const width = 580;
const height = 700;
let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
for (let x = 0; x <= width; x += 50) {
  svg += `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="rgba(0,255,255,0.45)" stroke-width="1"/>`;
  svg += `<text x="${x + 2}" y="14" fill="#00ffff" font-size="11" font-family="monospace">${x}</text>`;
}
for (let y = 0; y <= height; y += 50) {
  svg += `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="rgba(255,255,0,0.45)" stroke-width="1"/>`;
  svg += `<text x="2" y="${y - 3}" fill="#ffff00" font-size="11" font-family="monospace">${y}</text>`;
}
svg += `</svg>`;

await sharp("public/assets/lofi-camilo-crop-preview.png")
  .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
  .toFile("public/assets/lofi-camilo-grid.png");

console.log("Grid saved to public/assets/lofi-camilo-grid.png");
