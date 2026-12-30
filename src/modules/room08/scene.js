import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paint, skyline, carpet, oak } from "./art.js";

// The apartment is built in world units. The back wall is at -3.65 and the
// front stays open so the camera can dolly into the illustration.
export function buildRoom(room, makeSign, palette) {
  const root=room.roomGroup;
  const matte=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.74,...opts});
  const ink=matte(0x24213c), brass=matte(0xe9a359,{metalness:.22,roughness:.4}),
    purple=matte(0x4b4277),dark=matte(0x161b36), bone=matte(0xffe7c9),
    trim=matte(0x705998),wood=matte(0xea9669,{map:oak()}),cocoa=matte(0x93546a),
    mint=matte(0x53ccaf),forest=matte(0x227881), orange=matte(0xfe6554);
  const lamp=new T.MeshBasicMaterial({color:0xffda94,toneMapped:false});
  const {neonCyan:cyan,neonPurple:pink,neonViolet:iris}=room.mats;
  function put(parent,geo,mat,x,y,z,rx=0,ry=0,rz=0) {
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);
    obj.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial;
    obj.receiveShadow=!mat.isMeshBasicMaterial;
    parent.add(obj);return obj;
  }
  function group(x,y,z,ry=0,parent=root) {
    const obj=new T.Group();obj.position.set(x,y,z);obj.rotation.y=ry;parent.add(obj);return obj;
  }
  function box(parent,mat,x,y,z,w,h,d,r=0) {
    return put(parent,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  const cyl=(p,m,x,y,z,r,h,rt=r)=>put(p,new T.CylinderGeometry(rt,r,h,16),m,x,y,z);
  const face=(p,m,x,y,z,w,h)=>put(p,new T.PlaneGeometry(w,h),m,x,y,z);
  const halo=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,"#fff");g.addColorStop(.24,"#ffffffac");g.addColorStop(.55,"#ffffff40");g.addColorStop(1,"#ffffff00");
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const glows=new Map();
  function pool(p,x,y,z,w,h,color,opacity,flat=false,shadow=false) {
    const id=[color,opacity,shadow].join("-");
    if(!glows.has(id))glows.set(id,new T.MeshBasicMaterial({color,map:halo,transparent:true,opacity,
      depthWrite:false,blending:shadow?T.NormalBlending:T.AdditiveBlending,toneMapped:false}));
    const plane=face(p,glows.get(id),x,y,z,w,h);
    if(flat)plane.rotation.x=-Math.PI/2;
    plane.renderOrder=shadow?1:2;
    return plane;
  }
  const contact=(x,y,z,w,h)=>pool(root,x,y,z,w,h,0x0d0726,.91,true,true);
  function plant(x,y,z,size) {
    const g=group(x,y,z);g.scale.setScalar(size);
    cyl(g,bone,0,.16,0,.17,.32,.22);cyl(g,brass,0,.3,0,.23,.045);
    cyl(g,ink,0,.332,0,.194,.018);
    for(let i=0;i<13;i++){
      const a=i*2.4,d=.14+(i%3)*.055,h=.32+(i%5)*.04;
      const leaf=put(g,new T.SphereGeometry(1,6,4),i%3?forest:mint,d*Math.sin(a),h+.14,d*Math.cos(a));
      leaf.rotation.set(0,a,0);leaf.rotateX(.7+(i%4)*.24);leaf.scale.set(.085,.31,.045);
    }
  }

  // Recessed shell, floorboards and perimeter lighting.
  const wall=matte(0x444276),ceiling=matte(0x30284a);
  box(root,wall,0,3.45,-3.8,14.5,6.9,.3).castShadow=false;
  for(const side of [-1,1]){
    const g=group(7.05*side,0,0,-side*Math.PI/2);
    box(g,wall,0,3.45,-.15,9.1,7,.3).castShadow=false;
    box(g,ink,0,.28,.035,9,.56,.09);
    box(g,wood,0,.58,.075,9,.07,.1);
    box(g,ink,0,6.51,.095,9,.24,.24);
    box(g,iris,0,6.34,.145,9,.046,.065);
    for(let i=-4;i<4;i++)box(g,purple,i,3.52,.02,.035,5.6,.04);
    pool(g,0,5.94,.05,11,2.4,0x8562ff,.43);
  }
  box(root,ceiling,0,7.05,.48,14.3,.3,8.7).castShadow=false;
  box(root,ink,0,6.54,-3.52,14.1,.34,.28);
  box(root,wood,0,6.42,-3.34,14,.068,.05);
  box(root,pink,0,6.31,-3.5,14,.046,.05);
  box(root,dark,0,.21,-3.52,14,.42,.28);
  box(root,wood,0,.39,-3.34,14,.072,.06);
  const plank=[0x785773,0x624667,0x73516c].map(color=>matte(color,{map:wood.map,roughness:.42}));
  box(root,ink,0,-.12,1,14.25,.2,10).castShadow=false;
  for(let i=0;i<20;i++){
    const r=((i*17)%7)*.49;
    for(let j=0;j<5;j++) {
      const x1=Math.max(-7.08,-10.75+4*j+r),x2=Math.min(7.08,-6.75+4*j+r);
      if(x2-x1>.05)box(root,plank[(i*2+j)%3],(x1+x2)/2,-.051,-3.55+.48*i,x2-x1-.011,.1,.471).castShadow=false;
    }
  }
  // Ribbed walls behind the shelves are kept clear of the window.
  for(const side of [-1,1]){
    const g=group(4.955*side,0,-3.64);
    box(g,dark,0,3.36,0,4.18,5.93,.08);
    for(let i=0;i<31;i++)box(g,i%4?purple:trim,(i-15)*.134,3.385,.065,.078,5.9,.077);
    box(g,wood,-2.06*side,3.35,.095,.13,6.02,.16);
    pool(g,0,6.22,.18,6.2,2.8,0xd14eff,.54);
    pool(g,0,2.95,.17,5.65,5.65,side>0?0x3b93ff:0x388bde,.36);
  }
  for(const [x,y,z,w,h,col,alpha] of [
    [-4.1,.009,-1.7,6.5,4.2,0x297cc8,.38],[.1,.01,-1.25,6.6,5.7,0xff937b,.43],
    [4.1,.012,-.15,6.6,5.3,0x4aaeff,.65],[5.6,.013,2,3.2,3.3,0x61dbff,.34]
  ])pool(root,x,y,z,w,h,col,alpha,true);
  contact(-4.91,.015,.75,7.65,5.75);contact(-3.7,.018,-2.37,3.4,2.3);
  contact(0,.015,-2.6,7.7,2.6);contact(4.8,.019,-.1,7.8,5.8);
  // A woven sunset rug grounds both the desk and the illustrated chair.
  const rug=group(.22,0,1.38,-.028);
  const textile=matte(0xfffcff,{map:carpet(),roughness:.98});
  box(rug,ink,0,.033,0,6.04,.064,3.52,.03);
  face(rug,textile,0,.066,0,6.025,3.50).rotation.x=-Math.PI/2;
  contact(2.61,.079,.25,3.38,1.84);contact(2.31,.081,.25,1.82,1.17);
  contact(3.20,.085,.55,1.5,.96);contact(5.24,.026,1.34,2.91,2.08);contact(4.6,.022,.5,2.61,3.39);
  pool(root,3.09,.082,.67,3.5,1.9,0x53baff,.26,true);

  // Reflected light from the recessed platform and the bed reading strip.
  pool(root,-4.88,.024,2.19,5.87,1.37,0x34b6ff,.62,true);
  pool(root,-2.963,.024,.75,1.41,4.35,0x38a3ff,.45,true);
  pool(root,-6.485,2.042,.75,4.22,.81,0xffa150,.40).rotation.y=Math.PI/2;
  // The shutters sit in front of the recessed window, with a lit wooden reveal.
  const frame=group(-.04,3.94,-3.46);
  box(frame,ink,0,0,0,5.78,4.45,.34,.13);
  const city=new T.MeshBasicMaterial({map:skyline(),toneMapped:false});
  face(frame,city,0,0,.182,5.4,4.06);
  for(const s of [-1,1]){
    box(frame,wood,2.77*s,0,.205,.134,4.35,.21,.023);
    box(frame,ink,1.83*s,0,.23,.062,4.07,.063);
    box(frame,brass,1.83*s-.021*s,0,.268,.008,4.07,.014);
    box(frame,s<0?pink:cyan,2.675*s,0,.27,.021,3.96,.03);
    box(frame,wood,0,2.096*s,.22,5.6,.12,.21,.025);
    box(frame,ink,0,s*1.39,.252,5.4,.045,.038);
  }
  box(frame,wood,0,-2.146,.37,5.87,.16,.65,.035);
  box(frame,lamp,0,-2.225,.54,5.42,.025,.033);
  box(frame,dark,0,2.03,.32,5.78,.228,.32,.04);
  box(frame,cocoa,0,2.04,.485,5.55,.12,.015);
  box(frame,brass,0,1.934,.48,5.62,.018,.02);
  pool(frame,0,-2,.33,7.3,1.37,0xff7751,.44);
  const shutter=matte(0x655c91,{metalness:.18});
  for(let i=0;i<13;i++){
    const closedY=-1.83+i*.308,openY=1.54+i*.038;
    const slat=box(frame,shutter,0,openY,.498,5.32,.302,.029);
    slat.castShadow=false;
    room.windowSlats.push({mesh:slat,closedY,openY,idx:i});
  }
  room.tagInteractive(frame,"window");

  // Turntable console with a curved game system, a tiny controller and records.
  const credenza=group(.04,0,-2.86);
  const shelf=(mat,x,y,z,w,h,d,r=0)=>box(credenza,mat,x,y,z,w,h,d,r);
  for(const x of [-2.27,2.27])for(const z of [-.34,.36])shelf(ink,x,.17,z,.115,.34,.13);
  shelf(dark,0,.77,-.36,5.11,1.1,.14);
  for(const x of [-2.5,-1.1,.60,1.77,2.5])shelf(cocoa,x,.73,0,.092,1,.98);
  for(const y of [.25,1.22])shelf(wood,0,y,0,5.22,.13,1.05,.042);
  shelf(lamp,0,1.12,.437,4.92,.013,.048);
  shelf(ink,-.23,.71,.02,1.45,.76,.97,.065);
  shelf(purple,-.23,.72,.52,1.34,.63,.052);
  for(let i=0;i<2;i++){
    const speaker=cyl(credenza,dark,-.69+i*.9,.72,.57,.23,.074);speaker.rotation.x=Math.PI/2;
    const cone=cyl(credenza,trim,-.69+i*.9,.72,.617,.14,.034);cone.rotation.x=Math.PI/2;
    const core=cyl(credenza,ink,-.69+i*.9,.72,.65,.079,.04);core.rotation.x=Math.PI/2;
  }
  shelf(lamp,-.24,.85,.56,.3,.04,.02);
  for(let i=0;i<6;i++)shelf(i%2?cyan:orange,-.38+i*.058,.646,.56,.033,.07+(i%3)*.068,.02);
  for(let i=0;i<17;i++){
    const x=i<11?-2.36+i*.107:.74+(i-11)*.145;
    const h=.64+(i%4)*.043;
    const m=[orange,wood,iris,ink,bone,mint,purple][i%7];
    shelf(m,x,.32+h/2,.14,.09,h,.58).rotation.z=i===10?-.17:.01;
    shelf(brass,x,.47,.438,.063,.026,.018);
  }
  shelf(trim,2.12,.62,.068,.56,.59,.87,.055);shelf(ink,2.12,.77,.511,.21,.072,.027);
  // A record player and a lamp with a warm pool on the cabinet.
  shelf(ink,-.65,1.38,.06,1.45,.19,.83,.043);shelf(cocoa,-.65,1.48,.06,1.39,.045,.81);
  cyl(credenza,dark,-.78,1.515,.071,.372,.06);cyl(credenza,orange,-.78,1.55,.071,.116,.012);
  shelf(bone,-.19,1.57,.054,.035,.034,.51).rotation.y=-.39;
  shelf(pink,-.25,1.389,.49,.15,.027,.014);
  plant(1.99,1.286,-2.88,1.55);
  cyl(credenza,brass,1.12,1.332,.05,.22,.093);
  cyl(credenza,brass,1.12,1.62,.05,.035,.5);
  cyl(credenza,lamp,1.12,1.97,.05,.33,.39,.183);
  cyl(credenza,brass,1.12,1.78,.05,.338,.024);
  pool(credenza,1.12,1.9,.43,2.62,2.42,0xff934c,.76);
  pool(credenza,1.12,1.3,.05,1.74,1.24,0xff943e,.61,true);
  const console=group(-2.12,1.29,-2.82,.28);
  cyl(console,dark,0,.035,0,.34,.07);
  box(console,ink,0,.66,0,.36,1.21,.56,.055);
  for(const s of [-1,1]){
    const geo=new T.BoxGeometry(.053,1.46,.72,1,10,4);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const r=(pos.getY(i)+.73)/1.46;
      pos.setX(i,pos.getX(i)+s*(.17+.153*r*r+.012*Math.sin(r*7)-pos.getZ(i)*r*.16));
      pos.setY(i,pos.getY(i)-r*pos.getZ(i)*.284);
    }
    geo.computeVertexNormals();put(console,geo,bone,0,.78,0);
    box(console,cyan,s*.17,.68,.3,.018,1.15,.036);
  }
  box(console,brass,0,.38,.292,.08,.024,.03);
  box(console,dark,.08,.85,.292,.025,.39,.017);
  const pad=group(.53,.22,.24,-.16,console);
  box(pad,ink,0,0,0,.52,.22,.17,.08);
  for(const s of [-1,1]){
    box(pad,bone,s*.207,0,0,.176,.35,.17,.075).rotation.z=s*.4;
    const stick=cyl(pad,ink,s*.139,.024,.102,.056,.058);stick.rotation.x=Math.PI/2;
  }
  room.tagInteractive(console,"ps5");

  // Streamer wall: dimensional backplates, diffuser faces and soft spill.
  const lights=group(4.15,4.82,-3.34);
  const positions=[[-.99,.16],[-.74,-.27],[-.49,.16],[-.24,.59],[.01,.16],[.26,-.27],[.51,.16],[.76,.59],[1.01,.16]];
  const hex=new T.CylinderGeometry(.274,.274,.065,6);
  hex.rotateX(Math.PI/2);
  for(const [i,[x,y]] of positions.entries()){
    const color=palette[i%palette.length];
    put(lights,hex,ink,x,y,0).scale.set(1.075,1.075,1.7);
    const mat=matte(color,{emissive:color,emissiveIntensity:.65});
    const mesh=put(lights,hex,mat,x,y,.082);
    room.nanoleafPanels.push({mesh,mat,idx:i});
    pool(lights,x,y,-.112,1.5,1.5,color,.54);
  }
  lights.scale.setScalar(.91);room.tagInteractive(lights,"nanoleaf");
  const sign=group(6.10,4.91,-3.33);
  room.onAirTexOn=makeSign(true); room.onAirTexOff=makeSign(false);
  room.onAirMat=matte(0xffd6df,{map:room.onAirTexOn,emissive:0xff879b,emissiveMap:room.onAirTexOn,emissiveIntensity:1.4});
  box(sign,ink,0,0,0,1.57,.696,.18,.07);
  face(sign,room.onAirMat,0,0,.097,1.469,.582);
  room.tagInteractive(sign,"on-air");
  room.liveGlow=pool(root,6.08,4.91,-3.467,3.1,1.94,0xff3163,.52);
  // Soft accent lighting on the work surfaces and the bookcase.
  pool(root,-5.1,3.19,-3.45,4.6,1.9,0x689dff,.52);
  pool(root,-5.6,4.73,-3.45,4.2,1.4,0xffb476,.48);
  pool(root,4.64,3.23,-3.42,3.6,2.4,0x58d9ff,.68);
  pool(root,4.55,2.14,-.28,2.16,3.63,0x64c1ff,.48,true);
  pool(root,-3.28,1.85,-3.29,2.94,3.94,0xff619c,.36);
  // Leafy silhouettes soften the two sides and add foreground parallax.
  for (const side of [-1,1]){
    const g=group(side*6.86,5.8,-1.72,-side*.25);
    const vine=new T.CatmullRomCurve3([new T.Vector3(0,.59,-.5),new T.Vector3(-side*.17,.21,-.38),
      new T.Vector3(-side*.06,-.39,-.26),new T.Vector3(-side*.29,-1.14,.11),new T.Vector3(-side*.126,-1.76,.16)]);
    put(g,new T.TubeGeometry(vine,19,.018,4,false),forest,0,0,0);
    for(let j=0;j<17;j++){
      const p=vine.getPoint(j/17),sign=j%2?1:-1;
      const leaf=put(g,new T.SphereGeometry(1,6,4),j%3===0?mint:forest,p.x+sign*.074,p.y,p.z);
      leaf.scale.set(.094,.178,.036);leaf.rotation.z=sign*.59;
      leaf.rotation.y=sign*.47;
    }
  }
  // Suspended fairy lights and a little brass trim above the window.
  for(let s of [-1,1]){
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(s*6.98,6.34,-2.88),new T.Vector3(s*4.7,5.46,-2.64),new T.Vector3(s*2.06,6.32,-3));
    put(root,new T.TubeGeometry(curve,20,.013,4,false),ink,0,0,0);
    for(let j=0;j<10;j++){
      const v=curve.getPoint((j+.4)/10), y=v.y-.12-.08*(j%2);
      box(root,ink,v.x,(y+v.y)/2,v.z,.015,v.y-y,.015);
      put(root,new T.SphereGeometry(.045,6,4),lamp,v.x,y,v.z);
      pool(root,v.x,y,v.z+.05,.53,.53,0xffac58,.8);
    }
  }
}
