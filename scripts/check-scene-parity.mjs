// Offline regression test. Instrument only the two Vite preview servers.
import { preview } from "vite";
import { chromium } from "playwright-core";
import { resolve,join } from "node:path";
import { mkdirSync,writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import assert from "node:assert/strict";
const {values:v}=parseArgs({options:{
  before:{type:"string"},after:{type:"string",default:"dist"},
  out:{type:"string",default:"output/playwright/parity"}
}});
assert.ok(v.before,"Provide --before PATH to the reference build");
const out=resolve(v.out);
mkdirSync(out,{recursive:true});
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"});
const report={ok:false,browser:browser.version(),errors:[],samples:{}};
const save=()=>writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
try {
 for(const [key,dir] of [['before',v.before],['after',v.after]]){
  const srv=await preview({configFile:false,build:{outDir:resolve(dir)},preview:{host:"127.0.0.1",port:0,open:false}});
  const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:"es-CO",permissions:[]});
  p.setDefaultTimeout(35000);
  p.on('pageerror',e=>report.errors.push(key+' '+e.message));
  const data=report.samples[key]={};
  try {
   for(const [chunk,method,name] of [['lofi-room-3d','initScene','room'],['moon-ascii-stage','setupScrollGreetingObserver','moon'],['hermes-stage','initAmbientVisuals','exodo']]){
    await p.route('**/'+chunk+'-*.js',async route=>{
     const response=await route.fetch(),match='this.'+method+'()';
     const body=(await response.text()).replace(match,'(window.'+name+'=this,'+match+')');
     await route.fulfill({response,body});
    });
   }
   await p.goto('http://127.0.0.1:'+srv.httpServer.address().port+'/?lang=es#stage-02-lofi-room',{waitUntil:'domcontentloaded',timeout:60000});
   await p.evaluate(()=>document.fonts.ready);
   await p.waitForFunction(()=>window.room?.renderer?.info.render.frame>6&&Object.keys(room.poses).length===5);
   await p.evaluate(()=>{
    window.fingerprint=async arr=>{
     const hash=await crypto.subtle.digest('SHA-256',arr);
     return [...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('');
    };
    window.snapshotPixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   });
   data.poses=await p.evaluate(async()=>{
    // Compare actual Three.js sRGB texture uploads, not a second rasterization
    // through Canvas2D (which rounds semi-transparent colors differently by codec).
    const result={},gl=room.renderer.getContext();
    function texels(texture){
     room.renderer.initTexture(texture);
     const previous=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
     const fb=gl.createFramebuffer();
     try{
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,
        room.renderer.properties.get(texture).__webglTexture,0);
      if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Texture framebuffer incomplete');
      const {width,height}=texture.image,bytes=new Uint8Array(4*width*height);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      if(gl.getError()!==gl.NO_ERROR||!bytes.some(v=>v!==0))throw Error('Invalid texture readback');
      return bytes;
     }finally{
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,previous);
      gl.deleteFramebuffer(fb);
     }
    }
    for(const id of Object.keys(room.poses).sort()){
     const {geo,texture}=room.poses[id];
     const {position,normal,uv}=geo.attributes;
     result[id]={count:position.count,positions:await fingerprint(position.array),
      normals:await fingerprint(normal.array),uv:await fingerprint(uv.array),art:await fingerprint(texels(texture))};
    }
    return result;
   });
   // Sample the same camera path and pose times with the test clock held fixed.
   data.transforms=await p.evaluate(async()=>{
    const r=window.room; r.stopLoop();r.cameraZoomed=false;r.keyEnergy=0;
    r.currentCamPos.copy(r.baseCamPos);r.currentLookAt.copy(r.baseLookAt);
    r.pointerTarget.set(0,0);r.pointerCurrent.set(0,0);r.nextBlinkAt=10;r.blinkUntil=0;
    r.currentPoseKey='typing1';r.lastFrameSwitch=0;r.previousDraw=1000;r.windowOpenProgress=.68;
    const states=[];
    for(const [i,t] of [1,1.24,1.48,1.71].entries()){
     r.clock.getElapsedTime=()=>t;
     if(i===2)r.blinkUntil=1.62;
     r.animate(1020+i*20);r.stopLoop();
     const world=[];
     r.scene.traverse(o=>world.push(...o.matrixWorld.elements));
     states.push({pose:r.currentPoseKey,world:await fingerprint(new Float64Array(world)),keys:await fingerprint(r.keyBoard.instanceMatrix.array)});
    }
    return states;
   });
   const go=async n=>{
    const locator=p.locator('#portfolio-scroll-container > section').nth(n-1);
    await locator.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
    await p.waitForTimeout(1100);
   };
   await go(9);
   await p.waitForFunction(()=>window.moon?.mainEyes?.glyphs.length>0&&moon.compactEyes?.glyphs.length>0);
   data.eyes=await p.evaluate(async()=>{
    const checks=[];
    for(const r of [moon.mainEyes,moon.compactEyes]){
     r.setVisible(false);
     r.pointerUV={u:.45,v:.45};r.gaze={x:.21,y:-.17};
     r.mood={speaking:false,thinking:false,writing:false};
     const pixels=[];
     for(const [i,closure] of [0,.49,1,.23].entries()){
      r.step=()=>closure;
      r.draw(3+i*.13);
      pixels.push(snapshotPixels(r.canvas));
     }
     checks.push(await Promise.all(pixels.map(fingerprint)));
    }
    return checks;
   });
   await go(12);
   await p.waitForFunction(()=>window.exodo?.isVisible&&exodo.canvas.width>320);
   data.hud=await p.evaluate(async()=>{
    const r=exodo;
    cancelAnimationFrame(r.rafId);
    let seed=729;
    const rand=Math.random;
    try{Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      r.initAmbientVisuals();
    }finally{Math.random=rand}
    r.dpr=0;r.handleResize();
    r.pointerX=.45;r.pointerY=.51;r.targetPointerX=.58;r.targetPointerY=.61;r.pulseIntensity=.25;
    const images=[];
    for(const t of [1,1.25,2.7,5.73]){
     r.drawFrame(t);
     images.push(snapshotPixels(r.canvas));
    }
    return Promise.all(images.map(fingerprint));
   });
   data.glow=await p.evaluate(()=>{
    const img=document.querySelector('.exodo-bg-glow-cutout');
    const anim=img.getAnimations().find(a=>a.animationName==='exodoOpticalGlowPulse');
    const {duration,direction,easing}=anim.effect.getTiming();
    return {duration,direction,easing,frames:anim.effect.getKeyframes()};
   });
   console.log(key,'5 poses, 4 transforms, 8 eye frames, 4 HUD frames, glow pulse');save();
  } finally {await p.close();await srv.close()}
 }
 for(const k of ['poses','transforms','eyes','hud','glow']){
  try{assert.deepEqual(report.samples.after[k],report.samples.before[k]);console.log('PASS',k)}
  catch{report.errors.push(k+' mismatch');console.log('FAIL',k)}
 }
 report.ok=report.errors.length===0;
 if(!report.ok)process.exitCode=1;
}finally{await browser.close();save()}
