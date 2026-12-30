import { buildBed } from "./bed.js";
import { buildDiecast, buildVinyl } from "./collectibles.js";
import { paint } from "./art.js";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const v = (x, y, z) => new THREE.Vector3(x, y, z);

function rounded(parent, material, size, position, radius = .08, segments = 2) {
  const mesh = new THREE.Mesh(
    new RoundedBoxGeometry(size[0], size[1], size[2], Math.min(segments, size[0]<.7 ? 1 : 2), radius),
    material,
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function tube(parent, points, radius, material, tubular = 32, radial = 4) {
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => v(...p))), tubular, radius, radial, false),
    material,
  );
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

function orb(parent, material, position, size, segments = 10) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, Math.max(6, segments >> 1)), material);
  mesh.position.set(...position);
  mesh.scale.set(...size);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function roundedPrism(parent, points, depth, material, position, radius = .045) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) shape.lineTo(x, y);
  shape.closePath();
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: radius,
      bevelThickness: radius,
      curveSegments: 5,
    }),
    material,
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}


function collection(room,mat) {
  const rack=new THREE.Group();
  room.roomGroup.add(rack);
  rack.position.set(-5.13,0,-3.035);
  const metal=new THREE.MeshStandardMaterial({color:0x465064,metalness:.56,roughness:.32});
  const white=new THREE.MeshStandardMaterial({color:0xd9e4eb});
  const red=new THREE.MeshStandardMaterial({color:0xf34e1f});
  const led=new THREE.MeshBasicMaterial({color:0xffdfac,toneMapped:false});
  const box=(m,x,y,z,w,h,d)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
    mesh.position.set(x,y,z);rack.add(mesh);return mesh;};
  // Steel brackets, inset diffusers and a charcoal display plinth.
  for(const y of [3.15,4.68]){
    rounded(rack,mat.dark,[3.18,.12,1.02],[0,y,0],.041,1);
    box(metal,0,y-.008,.505,3.08,.066,.021);
    box(led,0,y-.05,.515,2.84,.018,.018);
    for(const s of [-1,1]){
      box(mat.dark,s*1.402,y-.122,-.315,.09,.27,.105);
      box(metal,s*1.402,y-.158,-.208,.056,.075,.37).rotation.x=-.62;
    }
  }
  const diecast=buildDiecast(room);
  diecast.position.set(-.26,4.81,-.022);
  diecast.rotation.y=-.16;
  rack.add(diecast);
  rounded(rack,mat.dark,[2.19,.085,.929],[-.21,4.78,.032],.025,1);
  box(red,-.21,4.775,.499,2.10,.026,.012);
  // A race number board and a garage chequer, painted once.
  const plateTex=paint(256,304,(c)=>{
    c.fillStyle="#0a1629";c.fillRect(0,0,256,304);
    c.fillStyle="#f55d28";c.fillRect(15,14,226,27);
    c.fillStyle="#fce8c3";c.font="italic 1000 154px Arial";c.textAlign="center";
    c.fillText("08",123,190);
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%2)c.fillRect(16+i*28,225+j*28,28,28);
  });
  box(mat.dark,1.067,5.179,-.16,.737,.886,.078);
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.674,.817),new THREE.MeshBasicMaterial({map:plateTex}));
  plate.position.set(1.067,5.18,-.115);rack.add(plate);
  const vinyl=buildVinyl(room);
  vinyl.position.set(.617,3.21,.12);
  vinyl.rotation.y=.165;vinyl.scale.setScalar(1.095);
  rack.add(vinyl);
  // Miniature handheld on its own kickstand. Raised pad, speaker slots and buttons.
  const game=new THREE.Group();game.position.set(-.445,3.674,.128);rack.add(game);
  game.rotation.set(-.175,.22,0);
  rounded(game,white,[.607,.934,.135],[0,0,0],.051,1);
  rounded(game,mat.dark,[.532,.468,.046],[0,.151,.073],.033,1);
  const terrain=paint(120,102,(c)=>{
    c.fillStyle="#15274a";c.fillRect(0,0,120,102);
    c.fillStyle="#50e1e0";c.fillRect(4,4,112,94);
    c.fillStyle="#fff391";c.fillRect(74,20,20,20);
    for(let i=0;i<15;i++){
      c.fillStyle="#195072";c.fillRect(i*8,64-8*Math.abs(4-i%8),8,68);
      c.fillStyle="#112041";c.fillRect(i*8,72+8*Math.floor(Math.sin(i*.95)),8,48);
    }
    c.fillStyle="#ff8e31";c.fillRect(40,56,12,16);c.fillStyle="#fff";c.fillRect(47,58,6,4);
  });
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(.456,.377),new THREE.MeshBasicMaterial({map:terrain}));
  screen.position.set(0,.157,.10);game.add(screen);
  for(const [w,h] of [[.176,.058],[.058,.176]])rounded(game,mat.dark,[w,h,.03],[-.147,-.197,.082],.008,1);
  for(const k of [0,1])orb(game,red,[.111+k*.105,-.203+.042*k,.082],[.046,.046,.025],8);
  for(let i=0;i<2;i++)rounded(game,metal,[.083,.025,.014],[-.056+i*.116,-.348,.072],.006,1);
  for(let i=0;i<4;i++){
    const x=-1.29+i*.127;
    box([red,white,metal,mat.dark][i],x,3.536,0,.118,.65,.386);
    box(mat.dark,x,3.666,.197,.089,.134,.011);
    box(white,x,3.308,.197,.094,.025,.012);
  }
  room.tagInteractive(rack,"collection");
}

export function buildLeft(room, makeArcadeScreen) {
  const root=room.roomGroup;
  const mat={
    dark:new THREE.MeshStandardMaterial({color:0x141c2d,roughness:.39}),
    gold:new THREE.MeshStandardMaterial({color:0xe4bd83,roughness:.31,metalness:.55}),
    amber:new THREE.MeshStandardMaterial({color:0xffcd80,emissive:0xb56522,emissiveIntensity:.42}),
    pink:new THREE.MeshStandardMaterial({color:0xff7385,emissive:0xa62e47,emissiveIntensity:.65}),
  };
  buildBed(room);
  collection(room,mat);

  // A sculpted tabletop arcade cabinet. The whole figure is the original click target.
  const arcade=new THREE.Group();
  arcade.position.set(-3.27,.01,-2.42);arcade.scale.set(1.27,1.30,1.27);
  arcade.rotation.y=.13;
  root.add(arcade);
  const cabinetMat=new THREE.MeshStandardMaterial({color:0x30213d,roughness:.29,metalness:.47});
  const insetMat=new THREE.MeshStandardMaterial({color:0x111222,roughness:.34,metalness:.37});
  const shell=roundedPrism(arcade,[[-.51,.17],[-.53,2.39],[-.44,2.55],[.44,2.55],[.53,2.39],[.58,.17]],
    .75,cabinetMat,[-.02,0,-.39],.065);
  // Glowing pinstripe in a rich purple and ice-blue split, milled into the cabinet edges.
  tube(arcade,[[-.495,.31,.399],[-.50,1.18,.401],[-.475,2.20,.400],[-.38,2.43,.400],[.37,2.43,.400],[.48,2.18,.400],[.52,1.45,.400]],.018,room.mats.neonPurple,52,5);
  tube(arcade,[[-.445,.40,.416],[-.445,1.06,.416]],.012,room.mats.neonCyan,9,4);
  // The printed marquee is an in-memory canvas, independently refreshed as before.
  const banner=document.createElement("canvas");
  banner.width=512;banner.height=144;
  const b= banner.getContext("2d");
  b.fillStyle="#121226";b.fillRect(0,0,512,144);
  const bg=b.createLinearGradient(0,0,512,144);
  bg.addColorStop(0,"#ff7bb9");bg.addColorStop(.54,"#aa77fb");bg.addColorStop(1,"#60dce8");
  b.fillStyle=bg;b.fillRect(10,10,492,124);
  b.fillStyle="#191628";b.fillRect(17,17,478,110);
  b.strokeStyle="#f6d991";b.lineWidth=3;b.strokeRect(22,22,468,100);
  b.textAlign="center";
  b.shadowColor="#f88dc8";b.shadowBlur=15;b.fillStyle="#fff0dc";
  b.font="700 56px system-ui, sans-serif";b.fillText("NIGHT / DRIVE",256,76);
  b.shadowBlur=0;b.fillStyle="#91e6ef";b.font="600 20px system-ui, sans-serif";
  b.fillText("INSERT COIN  ·  1P START",256,108);
  const bannerTex=new THREE.CanvasTexture(banner);
  bannerTex.colorSpace=THREE.SRGBColorSpace;
  bannerTex.anisotropy=2;
  room.arcadeMarqueeMat=new THREE.MeshStandardMaterial({map:bannerTex,emissive:0xc050a5,emissiveIntensity:.54,roughness:.35});
  rounded(arcade,room.arcadeMarqueeMat,[.86,.27,.025],[0,2.31,.413],.038,3);
  const casing=rounded(arcade,insetMat,[.92,1.00,.10],[.01,1.68,.428],.075,4);
  const screen=makeArcadeScreen();
  room.arcadeScreenCtrl=screen;
  const screenMat=new THREE.MeshBasicMaterial({map:screen.texture,toneMapped:false});
  rounded(arcade,screenMat,[.78,.78,.025],[.01,1.68,.491],.035,3);
  rounded(arcade,room.mats.neonCyan,[.53,.018,.015],[.01,1.205,.472],.007,2);
  // Angled woodgrain deck, brass lip, six separate luminous convex buttons and stick.
  const deck=new THREE.Mesh(new THREE.BoxGeometry(.96,.105,.49),new THREE.MeshStandardMaterial({
    color:0x705064,roughness:.32,metalness:.31
  }));
  deck.position.set(.01,1.08,.53);
  deck.rotation.x=-.21;
  deck.castShadow=true;
  arcade.add(deck);
  tube(arcade,[[-.45,1.126,.746],[.46,1.126,.746]],.014,mat.gold,12,4);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.023,.03,.20,10),mat.gold);
  post.position.set(-.24,1.20,.56);post.rotation.x=-.20;arcade.add(post);
  orb(arcade,mat.pink,[-.24,1.31,.56],[.050,.047,.050],12);
  for (let i=0;i<6;i++) {
    const color=i%3===0?room.mats.neonCyan:i%3===1?mat.pink:mat.amber;
    const button=orb(arcade,color,[.075+(i%3)*.115,1.151,.51+Math.floor(i/3)*.112],[.045,.028,.042],10);
    button.scale.set(button.scale.x,.022,button.scale.z);
  }
  // Hidden, shallow plinth and brass slot; keeps the silhouette rooted.
  rounded(arcade,mat.dark,[.92,.14,.76],[0,.13,.02],.055,3);
  rounded(arcade,mat.gold,[.25,.028,.018],[0,.56,.396],.009,2);
  const footLine=rounded(arcade,room.mats.neonViolet,[.36,.018,.02],[0,.32,.399],.007,2);
  footLine.castShadow=false;
  room.tagInteractive(arcade,"arcade");
}
