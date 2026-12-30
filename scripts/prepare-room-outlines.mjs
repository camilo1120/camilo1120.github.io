// Rebuild the flat silhouettes after changing the source art. No GPU readbacks at runtime.
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import sharp from "sharp";
import * as T from "three";

const names={
  typing1:"typing-1", typingAlt:"typing-alt", typingBlink:"typing-2", gaming:"gaming", thinking:"thinking"
};
const HEIGHT=3.60, COLLAR=254;

// Simplify a closed path in source pixels, keeping the silhouette within
// a fraction of one pixel. Only the outline needs vertices on a flat cutout.
function simplify(loop){
  const points=[loop[0]];
  function split(first,last){
    const a=loop[first],b=loop[last%loop.length];
    let max=.62**2,pivot=-1;
    const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy||1;
    for(let i=first+1;i<last;i++){
      const x=loop[i].x-a.x,y=loop[i].y-a.y;
      const t=T.MathUtils.clamp((x*dx+y*dy)/den,0,1);
      const d=(x-t*dx)**2+(y-t*dy)**2;
      if(d>max){max=d;pivot=i;}
    }
    if(pivot===-1){
      if(last!==loop.length)points.push(b);
    }else{
      split(first,pivot);
      split(pivot,last);
    }
  }
  split(0,loop.length);
  return points;
}

// Intersect the alpha contour with the four edges of each pixel cell.
// Directed edges keep the outer profile and the gaps in the chair separate.
function trace(image,head){
  const {width:w,height:h,data:pixels}=image;
  if(head!==image)pixels.set(head.data.subarray(0,4*w*COLLAR));
  const alpha=i=>pixels[4*i+3]-173.5;
  const next=new Map();
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
    const i=y*w+x;
    const a=alpha(i)>0,b=alpha(i+1)>0,c=alpha(i+w+1)>0,d=alpha(i+w)>0;
    if(a===b && a===c && a===d)continue;
    // Horizontal and vertical intersections have even and odd keys.
    const edges=[2*i,2*i+3,2*(i+w),2*i+1],solid=[a,b,c,d];
    for(let k=0;k<4;k++){
      if(!solid[k] || solid[(k+1)%4])continue;
      let j=(k+3)%4;
      while(solid[j])j=(j+3)%4;
      next.set(edges[k],edges[j]);
    }
  }
  const loops=[];
  while(next.size){
    const first=next.keys().next().value,loop=[];
    let edge=first;
    do{
      const i=edge>>1,vertical=edge&1;
      const t=alpha(i)/(alpha(i)-alpha(i+(vertical?w:1)));
      const x=i%w+.5+(vertical?0:t),y=Math.floor(i/w)+.5+(vertical?t:0);
      loop.push(new T.Vector2(x-w*.5,h*.5-y));
      const target=next.get(edge);
      next.delete(edge);
      edge=target;
    }while(edge!==first && edge!==undefined);
    if(edge!==first||loop.length<6)continue;
    const points=simplify(loop);
    const area=T.ShapeUtils.area(points);
    if(Math.abs(area)>9)loops.push({points,area});
  }
  // All five illustrations have one connected outer contour and enclosed holes.
  loops.sort((a,b)=>a.area-b.area);
  const unit=HEIGHT/h;
  for(const loop of loops) for(const p of loop.points)p.multiplyScalar(unit);
  return [loops[0],...loops.filter(l=>l.area>0)].map(l=>l.points.flatMap(p=>[p.x,p.y]));
}

const src="public/assets/lofi-camilo/", shapes={};
const readPose=async name=>{
  const {data,info}=await sharp(src+"camilo-chair-"+name+".png").ensureAlpha().raw().toBuffer({resolveWithObject:true});
  return {data,width:info.width,height:info.height};
};
const base=await readPose(names.typing1);
for(const [key,name] of Object.entries(names)){
  const pose=await readPose(name);
  const webp=await sharp(src+"camilo-chair-"+name+".webp").ensureAlpha().raw().toBuffer();
  assert.ok(webp.equals(pose.data),name+" must match the original RGBA pixels");
  shapes[key]=trace(pose,key==="typingAlt"?base:pose);
}
writeFileSync("src/modules/room08/outlines.json",JSON.stringify(shapes)+"\n");
