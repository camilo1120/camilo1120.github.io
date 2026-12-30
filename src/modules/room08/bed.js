import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { oak, paint } from "./art.js";

// Tailored bedding. Shared vertex colours let the room batch the bed frame
// independently of the two fabrics, whose UVs continue around their edges.
function linen(throwBlanket) {
  return paint(512,512,(ctx,random,w,h)=>{
    ctx.fillStyle=throwBlanket?"#7690a5":"#354e6a";
    ctx.fillRect(0,0,w,h);
    if(throwBlanket){
      for(const [x,width,color] of [[40,7,"#c0ccd1"],[52,19,"#142236"],[73,4,"#142236"],
        [431,4,"#253143"],[437,22,"#152234"],[463,6,"#c6d4d9"]]){
        ctx.fillStyle=color;ctx.fillRect(x,0,width,h);
      }
      for(let j=-1;j<26;j++)for(let i=0;i<17;i++){
        ctx.strokeStyle="rgba(18,38,56,.25)";ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(i*32,j*22);ctx.lineTo(i*32+16,j*22+14);ctx.lineTo(i*32+32,j*22);ctx.stroke();
      }
    }else{
      for(let y=23;y<h;y+=92){
        ctx.fillStyle="#12243960";ctx.fillRect(0,y,w,3);
        ctx.fillStyle="#9caeca36";ctx.fillRect(0,y+4,w,2);
      }
      const shade=ctx.createLinearGradient(0,0,0,h);
      for(const [t,a] of [[0,.54],[.12,0],[.49,.02],[.55,.53],[.6,.19],[1,.26]])
        shade.addColorStop(t,"rgba(0,10,24,"+a+")");
      ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    }
    for(let y=0;y<h;y+=3){
      ctx.fillStyle=y%2?"#edf8ff10":"#06132810";ctx.fillRect(0,y,w,1);
    }
    for(let i=0;i<9000;i++){
      ctx.fillStyle=i%2?"#fafaff1f":"#00091322";ctx.fillRect(random()*w,random()*h,1.6,1);
    }
  });
}

function drape(parent,throwBlanket) {
  const cols=36,rows=throwBlanket?10:25,pos=[],uv=[],indices=[];
  // The fabric curls around the front corners, following the mattress radius.
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const s=i/cols,v=j/rows,u=2*s-1;
    const edge=Math.max(0,(Math.abs(u)-.88)/.12)*1.54;
    const foot=throwBlanket?0:Math.max(0,(v-.84)/.16)*1.53;
    const along=throwBlanket ? .54+v*.25:v;
    const x=Math.sign(u)*(1.38*Math.min(1,Math.abs(u)/.88)+(throwBlanket ? .214 : .18)*Math.sin(edge));
    let z=-.78+2.55*Math.min(1,along/.84)+.178*Math.sin(foot);
    const stitched=.018*Math.cos(along*34.96+.6);
    const crease=.018*Math.sin(11*u+along*2.65)+.015*Math.cos(u*20-along*4.4);
    const lip=.08*Math.exp(-Math.pow((along-.1)*21,2));
    let y=1.017+.073*(1-u*u)+crease*(1-.5*along)+lip+stitched;
    y-=(1-Math.cos(edge))*.275+(1-Math.cos(foot))*.315;
    if(throwBlanket) {
      z+=u*.046;
      y+=.069+.018*Math.sin(3.14*v)-.181*(1-Math.cos(edge));
    }
    pos.push(x,y,z);uv.push(s,1-v);
    if(i<cols&&j<rows){
      const k=j*(cols+1)+i,below=k+cols+1;
      indices.push(k,below,k+1,k+1,below,below+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  parent.add(new T.Mesh(g,new T.MeshStandardMaterial({map:linen(throwBlanket),side:T.DoubleSide,roughness:.94})));
  // Visible binding on the top edge, the foot and the two ends of the throw.
  const edges=throwBlanket?[0,rows]:[0,rows,3];
  for (const j of edges) {
    const points=[];
    for(let i=0;i<=cols;i+=2)points.push(new T.Vector3().fromArray(pos,(j*(cols+1)+i)*3));
    const piping=new T.TubeGeometry(new T.CatmullRomCurve3(points),34,throwBlanket ? .022:.018,4,false);
    parent.add(new T.Mesh(piping,new T.MeshStandardMaterial({color:throwBlanket?0x374e66:0x14273f})));
  }
}

export function buildBed(room) {
  const bed=new T.Group();
  room.roomGroup.add(bed);
  // The headboard rests along the left wall, with the foot towards the rug.
  bed.name="platform-bed";
  bed.position.set(-4.91,0,.75);
  bed.rotation.y=Math.PI/2;
  bed.scale.set(.94,1.06,1.03);
  const matte=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.8,...opts});
  const dark=matte(0x131b2b),shadow=matte(0x080e19),slate=matte(0x303e52);
  const walnut=matte(0x886344,{map:oak(),roughness:.54});
  const trim=matte(0x5d6879,{metalness:.42});
  const lamp=new T.MeshBasicMaterial({color:0xffce83,toneMapped:false});
  const box=(m,w,h,d,x,y,z,r=0)=>{
    const mesh=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m);
    mesh.position.set(x,y,z);bed.add(mesh);return mesh;
  };
  // Recessed plinth, floating timber surround and an aluminium shadow gap.
  box(shadow,2.76,.35,3.24,0,.18,0,.044);
  box(room.mats.neonCyan,3.03,.043,3.66,0,.268,.027,.016);
  box(dark,3.36,.20,3.91,0,.377,.06,.064);
  box(walnut,3.37,.092,3.91,0,.485,.06,.03);
  box(shadow,3.22,.098,3.79,0,.548,.046,.03);
  box(slate,3.03,.378,3.62,0,.753,.014,.135);
  box(trim,3.05,.036,3.65,0,.66,.014,.017);
  box(dark,3.4,1.76,.195,0,1.225,-1.806,.068);
  box(walnut,3.41,1.77,.115,0,1.224,-1.72,.044);
  // Ribbed surround and two independent upholstered graphite backrests.
  for(const sign of [-1,1]){
    for(let j=0;j<4;j++)box(dark,.037,1.494,.05,sign*(1.464+.058*j),1.242,-1.658);
    box(shadow,1.397,1.215,.128,sign*.704,1.289,-1.595,.055);
    for(let j=0;j<3;j++){
      const x=sign*(.248+j*.46);
      box(slate,.455,1.146,.119,x,1.29,-1.525,.057);
    }
  }
  box(shadow,2.91,.091,.08,0,1.942,-1.632,.014);
  box(lamp,2.82,.035,.05,0,1.937,-1.579,.01);
  // Pinched seams and a soft central loft.
  function cushion(x,y,z,w,h,d,m,angle,roll) {
    const geometry=new RoundedBoxGeometry(w,h,d,2,Math.min(d*.46,.16));
    const attr=geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      const a=attr.getX(i),b=attr.getY(i),c=attr.getZ(i);
      const u=2*a/w,v=2*b/h;
      const bulge=(1-u*u)*(1-v*v);
      attr.setXYZ(i,a*(1+.075*v*v),b*(1+.04*u*u),c*(.82+.46*bulge-.08*Math.sin(15*u)*v*v));
    }
    geometry.computeVertexNormals();
    const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.rotation.set(angle,0,roll);bed.add(o);
  }
  const pillow=matte(0x9caebe),denim=matte(0x324a63);
  for(const side of [-1,1]){
    cushion(.685*side,1.314,-1.209,1.27,.749,.39,pillow,-.36,side*.042);
    cushion(.656*side,1.222,-.882,1.22,.565,.42,denim,-.55,side*.023);
  }
  drape(bed,false);drape(bed,true);
}
