import * as THREE from "three";
import { paint } from "./art.js";

/** Build the studio desk and interactive drinks fridge.
 * World X range 3.45..6.9, floor Y 0, front Z positive.
 */
export function buildDesk(room, makeScreen) {
  const T=room.roomGroup;
  const mat=(color,roughness=.52,metalness=.18,options={})=>
    new THREE.MeshStandardMaterial({color,roughness,metalness,...options});
  const alloy=mat(0x55647c,.35,.5),accent=mat(0xf76620,.45,.2);
  const ivory=mat(0xe8e1e5,.28,.33);
  const graphite=mat(0x212839,.30,.40),darkMetal=mat(0x3c4658,.28,.65);
  const black=mat(0x080d1a,.24,.40),rim=mat(0xbab1c3,.30,.55);
  const lilac=mat(0xca87ff,.25,.24,{emissive:0x62229a,emissiveIntensity:.56});
  const cyan=room.mats.neonCyan,violet=room.mats.neonPurple;
  const pink=mat(0xff6caa,.28,.22,{emissive:0xaa194f,emissiveIntensity:.5});
  const screenBody=mat(0x0b1021,.22,.36);
  const glass=mat(0x78cde5,.22,.45,{transparent:true,opacity:.15,depthWrite:false});
  function box(parent,material,x,y,z,w,h,d) {
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;
  }
  function sphere(parent,material,x,y,z,sx,sy,sz,detail=10) {
    const o=new THREE.Mesh(new THREE.SphereGeometry(1,detail,Math.max(6,Math.floor(detail*.65))),material);
    o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
  }
  function cylinder(parent,material,x,y,z,rt,rb,h,n=14,rotation) {
    const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),material);
    o.position.set(x,y,z);if(rotation)o.rotation.set(...rotation);parent.add(o);return o;
  }
  function panel(parent,material,x,y,z,w,h,d,r=.085) {
    r=Math.min(r,w*.48,h*.48);
    const s=new THREE.Shape();
    s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.003,bevelThickness:.003,curveSegments:2});
    g.translate(0,0,-d/2);
    const o=new THREE.Mesh(g,material);o.position.set(x,y,z);parent.add(o);o.receiveShadow=true;return o;
  }
  function torus(parent,material,x,y,z,r,tube,n=7,segments=24,rotation=[0,0,0]) {
    const o=new THREE.Mesh(new THREE.TorusGeometry(r,tube,n,segments),material);
    o.position.set(x,y,z);o.rotation.set(...rotation);parent.add(o);return o;
  }
  function tube(parent,material,points,r=.018) {
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const o=new THREE.Mesh(new THREE.TubeGeometry(path,Math.max(8,points.length*4),r,5,false),material);
    parent.add(o);return o;
  }
  // Along the right wall. The local front (+Z) faces the seated player (-X).
  const desk=new THREE.Group();
  desk.name="gamer-desk";
  desk.position.set(4.76,0,-.25);
  desk.rotation.y=-Math.PI/2;
  desk.scale.x=1.18;
  T.add(desk);

  // A mitred surround and a full-width inset, built in the XZ plane.
  function slab(material,shape,bottom,thickness){
    const contour=new THREE.Shape(shape.map(([x,z])=>new THREE.Vector2(x,-z)));
    const g=new THREE.ExtrudeGeometry(contour,{depth:thickness,steps:1,bevelEnabled:false});
    g.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(g,material);mesh.position.y=bottom;desk.add(mesh);return mesh;
  }
  function beam(parent,m,p,q,w,d) {
    const a=new THREE.Vector3(...p),b=new THREE.Vector3(...q);
    const axis=b.clone().sub(a),center=a.lerp(b,.5);
    const part=box(parent,m,center.x,center.y,center.z,w,axis.length(),d);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    return part;
  }
  const outline=[[-1.68,-1.38],[-1.55,-1.49],[1.54,-1.49],[1.72,-1.31],[1.72,1.13],
    [1.53,1.324],[.89,1.324],[.67,1.18],[-1.44,1.18],[-1.68,.96]];
  slab(black,outline,1.925,.097);
  // Twin light guides follow the cut corners. They use the room's live RGB palette.
  const guide=new THREE.ShaderMaterial({
    toneMapped:false,uniforms:{a:{value:cyan.emissive},b:{value:violet.emissive}},
    vertexShader:`varying vec3 local;
      void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 local;
      uniform vec3 a,b;
      void main(){
        float t=.5+.5*sin(2.4*local.x-.85*local.z);
        vec3 led=mix(a,b,t);
        gl_FragColor=vec4(led*1.36+vec3(.05),1.);
        #include <colorspace_fragment>
      }`
  });
  slab(guide,outline,2.022,.034);
  slab(graphite,outline,2.056,.062);
  const pad=paint(640,320,(c)=>{
    const g=c.createLinearGradient(0,0,640,220);
    g.addColorStop(0,"#0f1625");g.addColorStop(.6,"#1c243a");g.addColorStop(1,"#112c46");
    c.fillStyle=g;c.fillRect(0,0,640,320);
    for(let i=0;i<19;i++){
      c.strokeStyle=i%6===0?"#4085a8":"#2f536d";c.lineWidth=i%6===0?2:1.3;c.beginPath();
      c.moveTo(125+13*i,328);c.bezierCurveTo(534+10*i,306-4*i,290+i*15,50,520+13*i,-15);c.stroke();
    }
    c.lineWidth=6;c.strokeStyle="#476487";c.strokeRect(2,2,636,316);
    c.fillStyle="#a8e5ff";
    for(let i=0;i<3;i++){c.save();c.translate(51+i*19,269);c.transform(1,0,-.5,1,0,0);c.fillRect(0,0,12,30);c.restore()}
  });
  const matSurface=new THREE.Mesh(new THREE.PlaneGeometry(2.906,1.42),mat(0xffffff,.68,.04,{map:pad}));
  matSurface.rotation.x=-Math.PI/2;matSurface.position.set(.025,2.125,.40);desk.add(matSurface);
  // Steel Z frames with wide shoes and luminous inlays. Space below the tray stays open.
  for(const sign of [-1,1]){
    const x=sign<0?-1.297:.661;
    panel(desk,graphite,x,.113,-.10,.241,.166,2.08,.045);
    for(const z of [-1.015,.776])box(desk,black,x,.045,z,.264,.074,.36);
    beam(desk,graphite,[x,.148,.60],[x,1.9,-.73],.26,.22);
    beam(desk,alloy,[x+.1,.21,.58],[x+.1,1.9,-.69],.049,.24);
    beam(desk,cyan,[x-.015,.34,.60],[x-.015,1.744,-.466],.041,.025);
    beam(desk,darkMetal,[x,.54,.31],[x,1.89,.838],.19,.162);
    box(desk,graphite,x,1.89,0,.26,.114,2.031);
    box(desk,cyan,x,.125,.944,.147,.022,.012);
  }
  box(desk,black,.286,1.578,-1.102,2.19,.388,.133);
  for(let i=0;i<11;i++)box(desk,alloy,-.599+.166*i,1.587,-1.032,.052,.244,.022).rotation.z=-.27;
  // Suspended keyboard surface maintains the reach of the original hand poses.
  for(const x of [-.17,1.09])box(desk,darkMetal,x,1.83,.844,.085,.288,.126);
  panel(desk,black,.532,1.702,1.33,1.86,.098,1.22,.033);
  box(desk,cyan,.282,1.713,1.944,1.22,.018,.012);
  box(desk,violet,1.168,1.713,1.944,.51,.018,.012);
  for(let i=0;i<3;i++)box(desk,black,.994+i*.092,2.038,1.33,.046,.085,.025).rotation.z=-.37;

  // Black aquarium case. The side has its own motherboard, memory and lit GPU.
  const pc=new THREE.Group();pc.position.set(1.02,2.147,-.941);pc.rotation.y=1.35;desk.add(pc);
  const cw=.724,ch=1.508,cd=1.095,face=cd/2+.033;
  panel(pc,black,.036,ch/2,0,cw-.074,ch,cd,.051);
  for(const y of [.058,ch-.05])panel(pc,graphite,0,y,0,cw+.035,.102,cd+.025,.028);
  for(const z of [-.504,.499])box(pc,darkMetal,-.349,.751,z,.049,1.455,.059);
  box(pc,glass,-.375,.747,0,.011,1.287,1.013);
  box(pc,alloy,-.324,.372,-.046,.068,.115,.774);
  box(pc,cyan,-.361,.381,-.046,.008,.041,.744);
  for(let i=0;i<3;i++)box(pc,i===1?cyan:violet,-.327,1.06,.11+i*.09,.045,.505,.049);
  torus(pc,violet,-.332,.972,-.18,.167,.022,4,22,[0,Math.PI/2,0]);
  panel(pc,graphite,0,ch/2,cd/2,cw,ch,.034,.069);
  panel(pc,black,0,ch/2,cd/2+.018,cw-.066,ch-.061,.014,.052);
  room.pcFanRotors=[];
  const bladeGeo=new THREE.CircleGeometry(.169,20);
  const fanPlate=mat(0x171c2b,.4,.56);
  for(let i=0;i<3;i++){
    const y=.284+i*.47;
    const cover=new THREE.Mesh(bladeGeo,fanPlate);cover.position.set(0,y,face);pc.add(cover);
    torus(pc,alloy,0,y,face,.212,.021,4,24);
    torus(pc,i===1?violet:cyan,0,y,face+.016,.193,.019,5,28);
    torus(pc,i===1?cyan:violet,0,y,face+.021,.164,.008,4,24);
    const rotor=new THREE.Group();rotor.position.set(0,y,face+.028);pc.add(rotor);
    const vaneGeo=new THREE.ShapeGeometry(new THREE.Shape([[.01,.017],[.05,.078],[.043,.142],[-.017,.156],[-.002,.084],[-.017,.026]].map(p=>new THREE.Vector2(...p))));
    for(let b=0;b<7;b++){
      const vane=new THREE.Mesh(vaneGeo,alloy);vane.rotation.z=b*Math.PI*2/7;rotor.add(vane);
    }
    cylinder(pc,black,0,y,face+.042,.059,.059,.018,16,[Math.PI/2,0,0]);
    torus(pc,cyan,0,y,face+.054,.038,.008,4,14);
    room.pcFanRotors.push(rotor);
  }
  for(const x of [-.233,.233])for(const z of [-.45,.45])box(pc,black,x,-.009,z,.117,.04,.139);
  for(let i=0;i<4;i++)box(pc,i===0?cyan:alloy,.257,1.38-i*.063,face,.049,.019,.022);
  room.tagInteractive(pc,"pc-tower");

  // Arm-mounted ultrawide with a continuous curved bezel and a vertical side display.
  const displays=new THREE.Group();desk.add(displays);
  const main=makeScreen("main"),vertical=makeScreen("vertical");
  room.mainMonitorCtrl=main;room.vertMonitorCtrl=vertical;
  box(displays,graphite,-.74,2.465,-1.203,.098,.702,.103);
  panel(displays,black,-.74,2.166,-1.215,.461,.083,.39,.027);
  beam(displays,graphite,[-.74,2.652,-1.194],[-.457,3.065,-.291],.091,.091);
  beam(displays,graphite,[-.74,2.652,-1.194],[-1.59,3.18,.674],.091,.091);
  function monitor(x,y,w,h,ctrl,z,rot,bend){
    const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;displays.add(g);
    const shell=(width,height,depth,material,surface=false)=>{
      const geo=surface?new THREE.PlaneGeometry(width,height,20,1):new THREE.BoxGeometry(width,height,.072,20,1,1);
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const u=2*pos.getX(i)/w;
        pos.setZ(i,pos.getZ(i)+u*u*bend);
      }
      geo.computeVertexNormals();
      const item=new THREE.Mesh(geo,material);item.position.z=depth;g.add(item);
    };
    shell(w+.13,h+.105,-.06,graphite);
    shell(w+.095,h+.079,-.038,alloy);
    shell(w+.074,h+.065,-.024,screenBody);
    shell(w,h,.014,new THREE.MeshBasicMaterial({map:ctrl.texture,toneMapped:false}),true);
    box(g,cyan,0,-h/2-.024,.019,w*.125,.012,.01);
    if(bend) {
      panel(g,black,0,h/2+.076,.02,.91,.064,.093,.02);
      box(g,ivory,0,h/2+.062,.069,.795,.018,.013);
    }
  }
  monitor(-.404,3.065,1.992,1.054,main,-.226,.362,.113);
  monitor(-1.53,3.26,.65,1.228,vertical,.722,1.12,0);
  room.tagInteractive(displays,"monitors");

  // Spring-loaded microphone boom, clamped on the left edge clear of the screen.
  const micRoot=new THREE.Group();micRoot.position.set(1.86,0,.929);desk.add(micRoot);
  const joints=[[-1.49,2.18,.16],[-1.72,2.59,.066],[-1.546,2.924,.04]];
  for(let i=0;i<2;i++){
    const a=joints[i],b=joints[i+1];
    for(const off of [-.023,.023])beam(micRoot,graphite,[a[0]+off,a[1],a[2]],[b[0]+off,b[1],b[2]],.025,.037);
  }
  for(const [x,y,z] of joints){
    cylinder(micRoot,darkMetal,x,y,z,.06,.06,.079,12,[Math.PI/2,0,0]);
    cylinder(micRoot,rim,x,y,z+.045,.025,.025,.017,10,[Math.PI/2,0,0]);
  }
  box(micRoot,graphite,-1.49,2.151,.16,.193,.12,.146);
  const mic=new THREE.Group();mic.position.set(-1.518,2.813,.082);mic.rotation.z=-.438;micRoot.add(mic);
  cylinder(mic,black,0,0,0,.089,.083,.284,14);
  for(let i=0;i<5;i++)cylinder(mic,alloy,0,-.122+i*.021,0,.089,.089,.008,12);
  cylinder(mic,cyan,0,.045,0,.089,.089,.02,14);
  sphere(mic,black,0,-.129,0,.085,.056,.085);
  room.tagInteractive(micRoot,"monitors");

  const tray=new THREE.Group();desk.add(tray);
  tray.position.set(.73,-.373,.759);
  panel(tray,graphite,-.39,2.132,.67,1.19,.027,.85,.025);
  const keyColors=[0x1e293e,0x354766,0x8068db,0x27defa,0xd9ecff,0xff5f33];
  const keyMats=keyColors.map(c=>mat(c,.34,.14,{emissive:c,emissiveIntensity:.20}));
  const keyGeo=new THREE.BoxGeometry(.069,.045,.082);
  room.rgbKeyMeshes=[];
  for(let r=0;r<5;r++)for(let c=0;c<13;c++){
    const x=-.91+c*.087+(r===4?.025:0),y=2.177+(c%5===2?.004:0);
    const m=keyMats[r===0&&c===0?5:c===12?3:r===0?2:(r===1&&c===2||r===2&&c>0&&c<4)?4:(c+r)%2];
    const k=new THREE.Mesh(keyGeo,m);k.position.set(x,y,.35+r*.135);tray.add(k);
    room.rgbKeyMeshes.push({mesh:k,mat:m,baseY:y,idx:r*13+c});
  }
  box(tray,cyan,-.39,2.178,1.03,.41,.035,.082);
  room.mouseMesh=sphere(tray,ivory,.406,2.177,.785,.103,.067,.176,12);
  box(tray,graphite,.406,2.24,.742,.018,.02,.091);
  tube(tray,graphite,[[.406,2.18,.61],[.435,2.157,.36],[.37,2.147,.18],[.33,2.26,-.09]],.008);

  // Compact mixer with illuminated level meters and two knurled knobs.
  panel(desk,graphite,-.597,2.241,.265,.718,.195,.39,.028);
  panel(desk,black,-.597,2.241,.467,.671,.16,.024,.017);
  for(let i=0;i<2;i++){
    cylinder(desk,alloy,-.821+i*.144,2.244,.491,.056,.056,.054,12,[Math.PI/2,0,0]);
    box(desk,ivory,-.821+i*.144,2.266,.521,.012,.03,.004);
  }
  for(let i=0;i<6;i++)box(desk,i===5?accent:cyan,-.536+i*.038,2.23,.483,.021,.034+.014*(i%4),.007);

  // Oversized headphones on the front hook, with two cushioned ear cups.
  const phones=new THREE.Group();phones.position.set(1.855,1.735,.763);phones.rotation.y=2.072;desk.add(phones);
  box(desk,graphite,1.775,1.861,.763,.34,.16,.125);
  const band=[[-.299,-.22,0],[-.3,.018,0],[-.19,.152,0],[0,.197,0],[.19,.152,0],[.3,.018,0],[.299,-.22,0]];
  tube(phones,black,band,.047);
  tube(phones,alloy,band.map(([x,y])=>[x,y+.009,.042]),.014);
  for(const side of [-1,1]){
    const cup=new THREE.Group();cup.position.set(side*.272,-.274,0);
    cup.rotation.set(.10,side*.27,-side*.17);phones.add(cup);
    sphere(cup,black,-side*.064,0,0,.08,.189,.15);
    cylinder(cup,graphite,side*.021,0,0,.15,.15,.116,16,[0,0,Math.PI/2]);
    torus(cup,cyan,side*.085,0,0,.116,.012,5,20,[0,Math.PI/2,0]);
    cylinder(cup,alloy,side*.094,0,0,.066,.066,.018,10,[0,0,Math.PI/2]);
  }
  // Wireless gamepad on its cradle, in front of the tower.
  const padGroup=new THREE.Group();padGroup.position.set(1.348,2.352,.112);
  padGroup.rotation.set(-.28,1.19,0);desk.add(padGroup);
  panel(desk,black,1.341,2.165,.112,.533,.066,.346,.032).rotation.y=1.19;
  box(desk,graphite,1.243,2.25,.084,.147,.198,.141);
  panel(padGroup,ivory,0,.011,0,.587,.229,.142,.095);
  panel(padGroup,black,0,-.006,.079,.316,.205,.036,.075);
  for(const side of [-1,1]){
    const grip=sphere(padGroup,ivory,side*.243,-.048,0,.102,.208,.091,12);
    grip.rotation.z=side*.378;
    cylinder(padGroup,graphite,side*.09,-.065,.123,.044,.047,.053,12,[Math.PI/2,0,0]);
    box(padGroup,black,side*.19,.131,-.011,.138,.052,.097);
  }
  for(let i=0;i<4;i++)cylinder(padGroup,[cyan,accent,violet,black][i],.216+Math.cos(i*1.571)*.045,.024+Math.sin(i*1.571)*.045,.093,.018,.018,.019,8,[Math.PI/2,0,0]);
  for(const [w,h]of[[.029,.098],[.098,.029]])box(padGroup,black,-.212,.019,.092,w,h,.026);
  box(padGroup,cyan,0,.033,.106,.088,.012,.012);

  // Refrigerated glass door sits at the far edge, with cans visible on three shelves.
  const fridge=new THREE.Group();fridge.position.set(1.31,0,-.482);desk.add(fridge);
  panel(fridge,graphite,0,.81,0,.90,1.55,.88,.12);
  panel(fridge,black,0,.82,.451,.78,1.39,.025,.08);
  panel(fridge,lilac,0,.82,.468,.72,1.32,.016,.065);
  const cold=mat(0x26485d,.31,.18,{emissive:0x122f48,emissiveIntensity:.34});
  panel(fridge,cold,0,.82,.50,.58,1.15,.012,.055);
  for(let s=0;s<3;s++){
    const y=.39+s*.37;panel(fridge,graphite,-.02,y,.528,.57,.025,.24,.015);
    for(let c=0;c<3;c++){
      const x=-.20+c*.19,can=[pink,cyan,lilac][(s+c)%3];
      cylinder(fridge,can,x,y+.093,.61,.047,.045,.164,10);
      cylinder(fridge,ivory,x,y+.178,.61,.032,.032,.018,8);
      torus(fridge,alloy,x,y+.093,.613,.047,.006,4,12,[Math.PI/2,0,0]);
    }
  }
  const hinge=new THREE.Group();hinge.position.set(-.36,.82,.69);fridge.add(hinge);fridge.rotation.y=1.476;
  panel(hinge,glass,.36,0,0,.72,1.31,.024,.05);

  for(const [x,y,w,h]of[[0,0,.04,1.30],[.72,0,.04,1.30],[.36,.65,.73,.04],[.36,-.65,.73,.04]])
    box(hinge,alloy,x,y,.032,w,h,.024);
  box(hinge,cyan,.60,0,.049,.028,.14,.026);
  cylinder(hinge,pink,.60,0,.070,.04,.04,.025,12,[Math.PI/2,0,0]);
  room.fridgeDoorPivot=hinge;room.tagInteractive(fridge,"fridge");
}
