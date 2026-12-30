// Build a grayscale glow atlas from the same contours used by the 3D cutouts.
// The atlas is data, so the runtime samples its red channel without sRGB conversion.
import sharp from "sharp";
import {fileURLToPath} from "node:url";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";

const outlines=JSON.parse(await readFile(new URL("../src/modules/room08/outlines.json",import.meta.url)));
const keys=["typing1","typingAlt","typingBlink","gaming","thinking"];
const W=224,H=320,worldW=2.5,worldH=4.14;
const dx=worldW/W,dy=worldH/H;

// Squared Euclidean distance transform of a 1D sampled function.
// The lower envelope of parabolas makes each pass linear in the pixel count.
function distanceLine(input,scale){
  const n=input.length,sites=new Int32Array(n),cuts=new Float64Array(n+1);
  const result=new Float64Array(n),s2=scale*scale;
  let k=-1;
  for(let q=0;q<n;q++){
    if(!Number.isFinite(input[q]))continue;
    let cross=-Infinity;
    while(k>=0){
      const p=sites[k];
      cross=((input[q]+s2*q*q)-(input[p]+s2*p*p))/(2*s2*(q-p));
      if(cross>cuts[k])break;
      k--;
    }
    sites[++k]=q;
    cuts[k]=k?cross:-Infinity;
    cuts[k+1]=Infinity;
  }
  if(k<0){result.fill(Infinity);return result;}
  let j=0;
  for(let q=0;q<n;q++){
    while(cuts[j+1]<q)j++;
    const p=sites[j];
    result[q]=input[p]+s2*(q-p)*(q-p);
  }
  return result;
}

async function maskFor(key){
  const loops=outlines[key];
  const paths=loops.map(coords=>{
    let d="";
    for(let i=0;i<coords.length;i+=2){
      const x=(coords[i]+worldW/2)/dx,y=(worldH/2-coords[i+1])/dy;
      d+=(i?"L":"M")+x.toFixed(3)+" "+y.toFixed(3);
    }
    return d+"Z";
  }).join(" ");
  // Supersampling keeps the edge smooth before the distance pass.
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W*3}" height="${H*3}" viewBox="0 0 ${W} ${H}"><path fill="white" fill-rule="evenodd" d="${paths}"/></svg>`);
  const alpha=await sharp(svg).resize(W,H).extractChannel("alpha").raw().toBuffer();
  const temp=new Float64Array(W*H),out=Buffer.alloc(W*H);
  for(let y=0;y<H;y++){
    const row=Float64Array.from({length:W},(_,x)=>alpha[y*W+x]>=128?0:Infinity);
    temp.set(distanceLine(row,dx),y*W);
  }
  for(let x=0;x<W;x++){
    const col=Float64Array.from({length:H},(_,y)=>temp[y*W+x]);
    const distances=distanceLine(col,dy);
    for(let y=0;y<H;y++){
      const i=y*W+x,d=Math.max(0,Math.sqrt(distances[y])-Math.min(dx,dy)*.5);
      const glow=.68*Math.exp(-((d/.045)**2))+.32*Math.exp(-((d/.115)**2));
      out[i]=Math.round(255*glow);
    }
  }
  for(let x=0;x<W;x++)assert.equal(out[x]+out[(H-1)*W+x],0,"Margen vertical insuficiente");
  for(let y=0;y<H;y++)assert.equal(out[y*W]+out[(y+1)*W-1],0,'Margen horizontal insuficiente');
  return out;
}

const masks=await Promise.all(keys.map(maskFor));
const atlas=Buffer.alloc(W*keys.length*H);
for(let y=0;y<H;y++)for(let k=0;k<keys.length;k++)
  masks[k].copy(atlas,y*W*keys.length+k*W,y*W,(y+1)*W);
await sharp(atlas,{raw:{width:W*keys.length,height:H,channels:1}})
  .toColourspace("b-w").webp({lossless:true,effort:6})
  .toFile(fileURLToPath(new URL("../public/assets/lofi-camilo/rim.webp",import.meta.url)));
