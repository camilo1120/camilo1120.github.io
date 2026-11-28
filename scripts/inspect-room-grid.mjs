import sharp from "sharp";

const W = 2477;
const H = 1383;
let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
for (let x = 0; x <= W; x += 200) {
  svg += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="rgba(0,255,255,0.65)" stroke-width="2"/>`;
  svg += `<text x="${x + 5}" y="34" fill="#00ffff" font-size="28" font-weight="bold" font-family="monospace">${x}</text>`;
}
for (let y = 0; y <= H; y += 100) {
  svg += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(255,255,0,0.65)" stroke-width="2"/>`;
  svg += `<text x="8" y="${y - 6}" fill="#ffff00" font-size="28" font-weight="bold" font-family="monospace">${y}</text>`;
}
svg += `</svg>`;

await sharp("public/assets/slides/slide-01.jpg")
  .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
  .toFile("public/assets/room-grid-inspect.jpg");

console.log("Room grid saved!");
