import fs from "node:fs";
import zlib from "node:zlib";
import sharp from "sharp";
import path from "node:path";

const pdfPath = "c:/Users/camil/Downloads/trabajos/portafolio boceto.pdf";
const outDir = "public/assets/persona-hub";
fs.mkdirSync(outDir, { recursive: true });

const buf = fs.readFileSync(pdfPath);
const str = buf.toString("latin1");

// Find all stream blocks in the PDF and inspect their preceding dictionary
let pos = 0;
let count = 0;
while (pos < str.length) {
  const streamIdx = str.indexOf("stream", pos);
  if (streamIdx === -1) break;

  // Check that it's not "endstream"
  if (streamIdx >= 3 && str.slice(streamIdx - 3, streamIdx) === "end") {
    pos = streamIdx + 6;
    continue;
  }

  const dictStart = str.lastIndexOf("<<", streamIdx);
  const dictEnd = str.lastIndexOf(">>", streamIdx);
  if (dictStart !== -1 && dictEnd !== -1 && dictEnd > dictStart && streamIdx - dictEnd < 20) {
    const dict = str.slice(dictStart, dictEnd + 2);
    if (dict.includes("/Image")) {
      const wMatch = /\/Width\s+(\d+)/.exec(dict);
      const hMatch = /\/Height\s+(\d+)/.exec(dict);
      const bpcMatch = /\/BitsPerComponent\s+(\d+)/.exec(dict);
      const filterMatch = /\/Filter\s*\/?\[?\s*\/(\w+)/.exec(dict);
      const smaskMatch = /\/SMask\s+(\d+)\s+0\s+R/.exec(dict);

      let dataStart = streamIdx + 6;
      if (buf[dataStart] === 0x0d && buf[dataStart + 1] === 0x0a) dataStart += 2;
      else if (buf[dataStart] === 0x0a || buf[dataStart] === 0x0d) dataStart += 1;

      const endStreamIdx = str.indexOf("endstream", dataStart);
      if (endStreamIdx !== -1 && wMatch && hMatch) {
        let dataEnd = endStreamIdx;
        if (buf[dataEnd - 2] === 0x0d && buf[dataEnd - 1] === 0x0a) dataEnd -= 2;
        else if (buf[dataEnd - 1] === 0x0a || buf[dataEnd - 1] === 0x0d) dataEnd -= 1;

        const W = Number(wMatch[1]);
        const H = Number(hMatch[1]);
        const filter = filterMatch ? filterMatch[1] : "unknown";
        const rawSlice = buf.subarray(dataStart, dataEnd);

        count++;
        console.log(
          `Image #${count}: ${W}x${H}, filter=${filter}, bytes=${rawSlice.length}, smask=${smaskMatch?.[1] || "none"}`
        );

        try {
          if (filter === "DCTDecode") {
            await sharp(rawSlice).toFile(path.join(outDir, `pdf-img-${count}-${W}x${H}.jpg`));
          } else if (filter === "FlateDecode" && W >= 200 && H >= 200) {
            const inflated = zlib.inflateSync(rawSlice);
            const channels = Math.round(inflated.length / (W * H));
            if (channels === 1 || channels === 3 || channels === 4) {
              await sharp(inflated, {
                raw: { width: W, height: H, channels },
              })
                .png()
                .toFile(path.join(outDir, `pdf-img-${count}-${W}x${H}-ch${channels}.png`));
            }
          }
        } catch (err) {
          console.log(`  Skipped #${count}: ${err.message}`);
        }
      }
      pos = endStreamIdx !== -1 ? endStreamIdx + 9 : streamIdx + 6;
      continue;
    }
  }
  pos = streamIdx + 6;
}
