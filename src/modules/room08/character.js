import * as T from "three";
import outlines from "./outlines.json";

const names={
  typing1:"typing-1", typingAlt:"typing-alt", typingBlink:"typing-2", gaming:"gaming", thinking:"thinking"
};
const HEIGHT=3.60, THICKNESS=.28, FRONT=.19, COLLAR=254;

// Precomputed from the original PNG alpha mask, including the shared neck seam.
// Keep full precision so Three triangulates the same walls and openings.
function cutout(image,key){
  const [outer,...holes]=outlines[key].map(coords=>{
    const points=[];
    for(let i=0;i<coords.length;i+=2)points.push(new T.Vector2(coords[i],coords[i+1]));
    return points;
  });
  const shape=new T.Shape(outer);
  for(const hole of holes)shape.holes.push(new T.Path(hole));
  const geo=new T.ExtrudeGeometry(shape,{depth:THICKNESS,steps:1,bevelEnabled:false});
  geo.translate(0,0,FRONT-THICKNESS);
  const {position,uv}=geo.attributes,width=HEIGHT*image.width/image.height;
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/HEIGHT);
  }
  return geo;
}

// One shared atlas holds the soft, precomputed silhouette for each pose.
const HALO_WIDTH=2.5, HALO_HEIGHT=4.14;
const HALO_KEYS=["typing1","typingAlt","typingBlink","gaming","thinking"];

function makeHaloMaterial(room,texture){
  return new T.ShaderMaterial({
    uniforms:{rim:{value:texture},tile:{value:0},
      monitor:{value:room.mats.neonCyan.emissive},edge:{value:room.mats.neonPurple.emissive}},
    transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:`
      varying vec2 st;
      varying vec2 local;
      void main(){
        st=uv;
        local=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D rim;
      uniform float tile;
      uniform vec3 monitor,edge;
      varying vec2 st,local;
      void main(){
        float mask=texture2D(rim,vec2((st.x+tile)/5.,st.y)).r;
        vec3 cyan=mix(vec3(.008,.53,1.),monitor,.15);
        vec3 violet=mix(vec3(.28,.025,.94),edge,.18);
        vec3 warm=vec3(1.,.22,.045);
        vec3 tint=mix(violet,cyan,smoothstep(-1.15,.9,local.x));
        tint=mix(tint,warm,.21*(1.-smoothstep(-1.2,-.65,local.x)));
        gl_FragColor=vec4(tint,mask*.53);
        #include <colorspace_fragment>
      }`
  });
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
  const rim=new T.TextureLoader().load("/assets/lofi-camilo/rim.webp");
  rim.colorSpace=T.NoColorSpace;
  rim.minFilter=T.LinearFilter;
  rim.magFilter=T.LinearFilter;
  rim.generateMipmaps=false;
  const halo=new T.Mesh(new T.PlaneGeometry(HALO_WIDTH,HALO_HEIGHT),makeHaloMaterial(room,rim));
  halo.position.z=FRONT-.012;
  halo.raycast=()=>{};
  halo.renderOrder=3;
  mesh.add(halo);
  room.camiloHalo=halo;
  mesh.visible=false;
  room.camiloBasePos=new T.Vector3(2.64,1.83,.255);
  mesh.position.copy(room.camiloBasePos);
  room.roomGroup.add(mesh);
  room.tagInteractive(mesh,"camilo");
  room.poses={};
  const loader=new T.TextureLoader();
  const load=key=>loader.load("/assets/lofi-camilo/camilo-chair-"+names[key]+".webp",texture=>{
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    const portrait=key==="typingAlt"?room.poses.typing1.texture:texture;
    room.poses[key]={geo:cutout(texture.image,key),texture,portrait};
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
    room.camiloHalo.material.uniforms.tile.value=HALO_KEYS.indexOf(key in room.poses?key:"typing1");
    u.art.value=pose.texture;
    u.portrait.value=pose.portrait;
    mesh.visible=true;
  }
  u.power.value=.95+.075*Math.sin(t*2.4)+.18*room.keyEnergy;
}
