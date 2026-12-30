import * as T from "three";

// Small original display models. Front is +Z. All dimensions are in room units.
const palette = {
  orange: 0xf0570c, light: 0xffb34b, ink: 0x17182a, rubber: 0x242431,
  silver: 0xb9c7d6, blue: 0x236d8a, white: 0xf4e7de,
  skin: 0xd89371, hair: 0x30202a, hoodie: 0x5e427b, seam: 0xa994d3,
};

function paints() {
  return Object.fromEntries(Object.entries(palette).map(([name, color]) => [
    name, new T.MeshStandardMaterial({
      color, roughness: name === "silver" ? .32 : name === "rubber" ? .87 : .59,
      metalness: name === "silver" ? .62 : name === "orange" ? .28 : .06,
    }),
  ]));
}

function add(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
function box(p,m,x,y,z,a,b,c) {
  return add(p,new T.BoxGeometry(a,b,c),m,x,y,z);
}
function oval(p,m,x,y,z,a,b,c) {
  const obj=add(p,new T.SphereGeometry(1,9,6),m,x,y,z);
  obj.scale.set(a,b,c);
  return obj;
}
function cylinderZ(p,m,x,y,z,r,d,n=12) {
  const obj=add(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);
  obj.rotation.x=Math.PI/2;
  return obj;
}
function profile(p,m,points,depth,z,bevel=0) {
  const s=new T.Shape();
  s.moveTo(...points[0]);
  for (const xy of points.slice(1)) s.lineTo(...xy);
  s.closePath();
  const g=new T.ExtrudeGeometry(s,{
    depth,steps:1,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,
    bevelSegments:1,curveSegments:2,
  });
  return add(p,g,m,0,0,z);
}
function ring(p,m,x,y,z,r,t) {
  return add(p,new T.TorusGeometry(r,t,4,14),m,x,y,z);
}

export function buildDiecast(room) {
  const p=paints(), car=new T.Group();
  // Low wedge body, raised cockpit and an inset dark chassis.
  box(car,p.ink,0,.17,0,1.58,.12,.55);
  profile(car,p.orange,[
    [-.87,.22],[-.85,.40],[-.61,.47],[-.43,.47],
    [-.29,.61],[.11,.61],[.38,.44],[.76,.38],[.88,.29],[.84,.22],
  ],.58,-.29,.025);
  profile(car,p.ink,[[-.40,.47],[-.26,.595],[.095,.595],[.32,.455]],.605,-.3025);
  // Window panes and a center pillar on both sides.
  for (const sign of [-1,1]) {
    const z=sign*.310;
    box(car,p.blue,-.11,.529,z,.025,.113,.012);
    profile(car,p.blue,[[-.365,.479],[-.25,.578],[-.14,.578],[-.14,.48]],.008,z);
    profile(car,p.blue,[[-.082,.48],[-.082,.579],[.079,.579],[.25,.48]],.008,z);
    // Two competition stripes, side intake and sill.
    box(car,p.light,.06,.325,sign*.322,1.02,.033,.012);
    box(car,p.ink,-.29,.385,sign*.329,.23,.075,.014);
    for(let i=0;i<3;i++) box(car,p.silver,-.36+i*.068,.384,sign*.34,.018,.052,.01);
    box(car,p.white,.31,.351,sign*.325,.13,.06,.013);
  }
  box(car,p.white,.51,.407,0,.43,.019,.085).rotation.z=-.15;
  box(car,p.light,.49,.418,.10,.43,.014,.025).rotation.z=-.15;
  box(car,p.silver,.85,.23,0,.075,.055,.65);
  for(const z of [-.205,.205]) {
    box(car,p.white,.837,.315,z,.035,.058,.125).rotation.z=-.18;
    box(car,p.ink,-.70,.46,z,.055,.22,.055).rotation.z=.2;
  }
  box(car,p.orange,-.755,.573,0,.23,.055,.77).rotation.z=-.12;
  for(const z of [-.365,.365]) box(car,p.ink,-.77,.596,z,.22,.12,.022);
  for(const x of [-.54,.55]) for(const sign of [-1,1]) {
    const z=sign*.316;
    cylinderZ(car,p.rubber,x,.207,z,.198,.135,14);
    cylinderZ(car,p.silver,x,.207,z+sign*.073,.124,.016,12);
    cylinderZ(car,p.ink,x,.207,z+sign*.084,.091,.012,12);
    ring(car,p.orange,x,.207,z+sign*.092,.109,.009);
    for(let i=0;i<4;i++) {
      const a=i*Math.PI/4;
      box(car,p.silver,x,.207,z+sign*.092,.166,.016,.012).rotation.z=a;
    }
    cylinderZ(car,p.light,x,.207,z+sign*.101,.032,.018,8);
  }
  return car;
}

export function buildVinyl(room) {
  const p=paints(), figure=new T.Group();
  // Molded base, trainers, pants, and oversized hoodie.
  const base=add(figure,new T.CylinderGeometry(.38,.40,.055,16),p.ink,0,.028,0);
  base.scale.z=.70;
  for(const side of [-1,1]) {
    const x=side*.155;
    oval(figure,p.white,x,.105,.062,.137,.060,.218);
    oval(figure,p.hoodie,x,.151,.060,.127,.079,.196);
    for(let i=0;i<2;i++) box(figure,p.white,x,.202,.08+i*.055,.13,.012,.018);
    add(figure,new T.CylinderGeometry(.105,.094,.26,9),p.ink,x,.285,0);
  }
  const body=add(figure,new T.CylinderGeometry(.205,.245,.33,12),p.hoodie,0,.492,0);
  body.scale.z=.75;
  oval(figure,p.hoodie,0,.645,-.08,.225,.12,.135);
  box(figure,p.seam,0,.348,.005,.35,.025,.24);
  for(const side of [-1,1]) {
    const arm=oval(figure,p.hoodie,side*.249,.493,.005,.092,.195,.105);
    arm.rotation.z=side*.19;
    box(figure,p.seam,side*.317,.506,.01,.016,.22,.045).rotation.z=side*.19;
    oval(figure,p.skin,side*.275,.357,.051,.075,.082,.085);
    box(figure,p.white,side*.066,.563,.158,.014,.13,.018).rotation.z=side*.12;
  }
  const head=new T.Group();
  head.position.y=.61;
  head.scale.set(1.245,1.144,1.19);
  figure.add(head);
  // Head pivot at neck, so the animated head remains connected.
  oval(head,p.skin,0,.217,.008,.302,.264,.228);
  for(const side of [-1,1]) {
    oval(head,p.skin,side*.299,.185,.018,.055,.076,.049);
    cylinderZ(head,p.ink,side*.133,.214,.217,.087,.043,12);
    cylinderZ(head,p.skin,side*.133,.214,.243,.062,.012,12);
    oval(head,p.ink,side*.133,.213,.257,.039,.054,.018);
    oval(head,p.white,side*.133-.012,.232,.273,.010,.012,.006);
    box(head,p.ink,side*.245,.217,.184,.09,.027,.025).rotation.y=side*.48;
    const brow=oval(head,p.hair,side*.126,.327,.199,.083,.022,.03);
    brow.rotation.z=side*.12;
  }
  box(head,p.ink,0,.227,.25,.086,.025,.028);
  oval(head,p.skin,0,.161,.233,.047,.037,.046);
  oval(head,p.hair,0,.350,-.022,.323,.153,.248);
  // Sculpted curls sweep across the forehead.
  for(let i=0;i<7;i++) {
    const x=-.254+i*.083;
    const curl=oval(head,p.hair,x,.365+Math.sin(i*.65)*.040,.154,
      .082,.078,.075);
    curl.rotation.z=-.38;
  }
  for(const side of [-1,1]) oval(head,p.hair,side*.264,.273,-.029,.067,.136,.155);
  room.funkoHeads.push({mesh:head,phase:.65});
  return figure;
}
