import * as T from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Move the repeating keys to one instanced draw. Other moving groups keep
// their transforms. Static pieces are batched by shading and interaction ID.
export function batchRoom(room){
  const root=room.roomGroup;
  const keys=room.rgbKeyMeshes;
  if(keys.length){
    const target=keys[0].mesh.parent;
    const mat=new T.MeshStandardMaterial({roughness:.4,emissive:0x7e51a2,emissiveIntensity:.36});
    const board=room.keyBoard=new T.InstancedMesh(keys[0].mesh.geometry,mat,keys.length);
    board.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(const key of keys){
      key.mesh.updateMatrix();
      board.setMatrixAt(key.idx,key.mesh.matrix);
      board.setColorAt(key.idx,key.mat.color);
      key.mesh.removeFromParent();
    }
    target.add(board);
  }
  const moving=new Set([room.fridgeDoorPivot,room.mouseMesh,...room.pcFanRotors,
    ...room.floatingVines.map(x=>x.mesh),...room.funkoHeads.map(x=>x.mesh),
    ...room.windowSlats.map(x=>x.mesh),...room.nanoleafPanels.map(x=>x.mesh)]);
  const batches=new Map();
  root.updateMatrixWorld(true);
  const preserve=new Set(Object.values(room.mats));
  function collect(o,parent=root){
    if(o.isInstancedMesh||!o.visible)return;
    if(moving.has(o)){
      for(const c of o.children)collect(c,o);
      return;
    }
    const m=o.material;
    if(o.isMesh && m && !Array.isArray(m) && (!m.transparent || (m.blending===T.AdditiveBlending && o!==room.liveGlow)) && m.visible && o.geometry.attributes.normal){
      const bake=m.isMeshStandardMaterial&&!m.map&&!m.emissiveMap&&!m.emissive.getHex()&&
        !preserve.has(m)&&!m.vertexColors&&m.side===T.FrontSide;
      const key=[parent.id,o.renderOrder,o.userData.interactId||"",bake?"solid":m.uuid].join(":");
      const bucket=batches.get(key)||{mat:bake?new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.08}):m,items:[],bake,parent};
      bucket.items.push(o);
      batches.set(key,bucket);
    }
    for(const c of o.children)collect(c,parent);
  }
  collect(root);
  for(const {mat,items,bake,parent} of batches.values()){
    if(items.length<2)continue;
    const geometries=[],inverse=parent.matrixWorld.clone().invert();
    for(const item of items){
      const g=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,item.matrixWorld));
      const size=g.attributes.position.count;
      for(const k in g.attributes)if(!["position","normal","uv"].includes(k))g.deleteAttribute(k);
      if(!g.attributes.uv)g.setAttribute("uv",new T.BufferAttribute(new Float32Array(size*2),2));
      if(bake){
        const colors=new Float32Array(size*3);
        for(let i=0;i<size;i++)item.material.color.toArray(colors,i*3);
        g.setAttribute("color",new T.BufferAttribute(colors,3));
      }
      geometries.push(g);
    }
    const combined=mergeGeometries(geometries);
    if(!combined)continue;
    const mesh=new T.Mesh(combined,mat);
    mesh.castShadow=items.every(it=>it.castShadow);
    mesh.receiveShadow=items.some(it=>it.receiveShadow);
    for(const item of items) item.removeFromParent();
    mesh.renderOrder=items[0].renderOrder;
    parent.add(mesh);
    const id=items[0].userData.interactId;
    if(id)room.tagInteractive(mesh,id);
  }
  room.interactiveTargets=room.interactiveTargets.filter(o=>o.parent && (o.isMesh||o.children.length));
}
