import fs from "fs";
import path from "path";
import sharp from "sharp";

const pdfPath = "c:/Users/camil/Downloads/trabajos/portafolio boceto.pdf";
const outDir = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/slides";
fs.mkdirSync(outDir, { recursive: true });

const buf = fs.readFileSync(pdfPath);
let pos = 0;
let imgIndex = 0;

while (pos < buf.length - 4) {
  // Look for JPEG SOI marker FF D8 FF
  if (buf[pos] === 0xff && buf[pos + 1] === 0xd8 && buf[pos + 2] === 0xff) {
    // Find EOI marker FF D9
    let end = pos + 3;
    while (end < buf.length - 1) {
      if (buf[end] === 0xff && buf[end + 1] === 0xd9) {
        end += 2;
        // Check if this is a valid large image (> 20KB)
        if (end - pos > 20000) {
          const jpgBuf = buf.subarray(pos, end);
          try {
            const meta = await sharp(jpgBuf).metadata();
            if (meta.width >= 400 && meta.height >= 300) {
              imgIndex++;
              const outName = `slide-${String(imgIndex).padStart(2, "0")}.jpg`;
              fs.writeFileSync(path.join(outDir, outName), jpgBuf);
              console.log(`Extracted ${outName}: ${meta.width}x${meta.height} (${Math.round(jpgBuf.length / 1024)} KB)`);
              pos = end;
              break;
            }
          } catch {
            // Continue searching for next FF D9 if thumbnail EOI was inside EXIF
          }
        }
      } else {
        end++;
      }
    }
    pos++;
  } else {
    pos++;
  }
}
