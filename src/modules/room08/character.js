import * as T from "three";

const names={
  typing1:"typing-1", typingAlt:"typing-alt", typingBlink:"typing-2", gaming:"gaming", thinking:"thinking"
};
const HEIGHT=3.60, THICKNESS=.28, FRONT=.19, COLLAR=254;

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
  const canvas=document.createElement("canvas");
  const w=canvas.width=image.width,h=canvas.height=image.height;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(image,0,0);
  // Trace the same neck seam used by the material so the typing animation
  // can change hands without switching between two different faces.
  if(head!==image){
    ctx.clearRect(0,0,w,COLLAR);
    ctx.drawImage(head,0,0,w,COLLAR,0,0,w,COLLAR);
  }
  const pixels=ctx.getImageData(0,0,w,h).data;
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
  const shape=new T.Shape(loops[0].points);
  for(const loop of loops)if(loop.area>0)shape.holes.push(new T.Path(loop.points));
  return shape;
}

function cutout(image,head){
  const geo=new T.ExtrudeGeometry(trace(image,head),{depth:THICKNESS,steps:1,bevelEnabled:false});
  geo.translate(0,0,FRONT-THICKNESS);
  const {position,uv}=geo.attributes,width=HEIGHT*image.width/image.height;
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/HEIGHT);
  }
  return geo;
}

export function buildCharacter(room){
  const material=new T.ShaderMaterial({
    uniforms:{
      art:{value:null},portrait:{value:null},monitor:{value:room.mats.neonCyan.emissive},
      edge:{value:room.mats.neonPurple.emissive},power:{value:1}
    },
    toneMapped:false,
    vertexShader:`
      varying vec2 st;
      varying vec3 surface;
      varying float depth;
      void main(){
        st=uv;
        surface=normal;
        depth=(position.z - (${FRONT-THICKNESS}))/${THICKNESS};
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D art,portrait;
      uniform vec3 monitor,edge;
      uniform float power;
      varying vec2 st;
      varying vec3 surface;
      varying float depth;
      void main(){
        vec3 cool=mix(vec3(.08,.65,1.),monitor,.62)*power;
        vec3 warm=vec3(1.,.42,.19);
        vec3 color;
        if(surface.z>.5){
          // Original print. Light changes the tint only, never the coordinates.
          float neck=1.-${COLLAR.toFixed(1)}/675.;
          vec4 ink=mix(texture2D(art,st),texture2D(portrait,st),smoothstep(neck-.006,neck+.006,st.y));
          vec3 tint=vec3(.89,.85,.96)+warm*.13*(1.-st.x)+cool*.17*st.x;
          color=mix(vec3(.009,.005,.018),ink.rgb*tint,smoothstep(.68,.98,ink.a));
        }else if(surface.z<-.5){
          color=vec3(.012,.008,.028);
        }else{
          float top=max(0.,surface.y);
          vec3 light=warm*max(-surface.x,0.)*.080+cool*max(surface.x,0.)*.16;
          light+=edge*.062+top*(warm*.11+cool*.071);
          color=vec3(.013,.008,.025)+light*(.48+.52*depth);
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  const mesh=room.camiloMesh=new T.Mesh(new T.BufferGeometry(),material);
  mesh.visible=false;
  room.camiloBasePos=new T.Vector3(2.64,1.83,.255);
  mesh.position.copy(room.camiloBasePos);
  room.roomGroup.add(mesh);
  room.tagInteractive(mesh,"camilo");
  room.poses={};
  const loader=new T.TextureLoader();
  const load=key=>loader.load("/assets/lofi-camilo/camilo-chair-"+names[key]+".png",texture=>{
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    const portrait=key==="typingAlt"?room.poses.typing1.texture:texture;
    room.poses[key]={geo:cutout(texture.image,portrait.image),texture,portrait};
    if(key==="typing1"){
      poseCharacter(room,key,0);
      for(const other of Object.keys(names))if(other!==key)load(other);
    }
  });
  load("typing1");
}

export function poseCharacter(room,key,t){
  const pose=room.poses[key]||room.poses.typing1;
  if(!pose)return;
  const mesh=room.camiloMesh,u=mesh.material.uniforms;
  if(mesh.geometry!==pose.geo){
    mesh.geometry=pose.geo;
    u.art.value=pose.texture;
    u.portrait.value=pose.portrait;
    mesh.visible=true;
  }
  u.power.value=.95+.075*Math.sin(t*2.4)+.18*room.keyEnergy;
}
