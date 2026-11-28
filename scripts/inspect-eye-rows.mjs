import sharp from "sharp";
const scratch = "C:/Users/camil/.gemini/antigravity/brain/ca537d43-c4f1-456d-b7cd-a5f32810596d/scratch";
const { data, info } = await sharp(`${scratch}/front_view_crop.png`).raw().toBuffer({ resolveWithObject: true });
const W = info.width, C = info.channels;
const lumAt = (x, y) => {
  const i = (y * W + x) * C;
  return Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
};

for (let y = 346; y <= 512; y += 4) {
  let lStr = `y=${y} L: `;
  for (let x = 220; x <= 345; x += 4) {
    const l = lumAt(x, y);
    lStr += l < 95 ? `#(${x}) ` : l < 185 ? `+(${x}) ` : `.(${x}) `;
  }
  console.log(lStr);
}
