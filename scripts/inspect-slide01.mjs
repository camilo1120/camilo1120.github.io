import sharp from "sharp";

const slide1Path = "c:/Users/camil/Downloads/portafolio web camilo/public/assets/slides/slide-01.jpg";
const meta = await sharp(slide1Path).metadata();
console.log("slide-01.jpg:", meta.width, "x", meta.height);
