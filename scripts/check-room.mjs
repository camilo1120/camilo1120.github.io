// Exercise the actual bundled room. Test hooks exist only on Playwright's local route.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { preview } from "vite";

const { values } = parseArgs({ options: {
  out: { type: "string", default: "output/playwright/room" },
  url: { type: "string" },
  profile: { type: "string", default: "all" },
} });
const out=resolve(values.out);
mkdirSync(out,{recursive:true});
const server=values.url?null:await preview({configFile:false,build:{outDir:resolve("dist")},
  preview:{host:"127.0.0.1",port:0,open:false}});
const origin=values.url||"http://127.0.0.1:"+server.httpServer.address().port;
assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"});
const report={origin,profiles:{},errors:[]};
const save=()=>writeFileSync(join(out,"report.json"),JSON.stringify(report,null,2)+"\n");
const profiles=[["desktop",1440,900,false],["mobile",390,844,true],["landscape",844,390,true]]
  .filter(([id])=>values.profile==="all"||id===values.profile);
assert.ok(profiles.length);
try {
  for(const [name,width,height,touch] of profiles){
    const result=report.profiles[name]={ok:false};
    const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
      deviceScaleFactor:touch?2:1,reducedMotion:name==="landscape"?"reduce":"no-preference",locale:"es-CO"});
    p.setDefaultTimeout(45000);
    p.on("pageerror",e=>report.errors.push(name+" · "+e.message));
    p.on("console",m=>{if(m.type()==="error"&&/SHADER|WebGL|THREE\./i.test(m.text()))report.errors.push(m.text().slice(0,460));});
    await p.route("**/lofi-room-3d-*.js",async route=>{
      const response=await route.fetch();
      const body=(await response.text()).replace(/this\.initScene\(\)([,;])/,"window.room=this$1this.initScene()$1");
      await route.fulfill({response,body});
    });
    const snap=async suffix=>p.screenshot({path:join(out,name+suffix+".png"),scale:"css"});
    const state=async()=>p.evaluate(()=>({
      mode:room.mode,rgb:room.themeIdx,lights:room.mats.neonCyan.emissive.getHex(),
      window:room.windowOpen,fridge:room.fridgeOpen,stream:room.onAirActive,
      turbo:room.arcadeTurboUntil,wave:room.nanoWaveAt,bio:room.bioOpen,zoom:room.cameraZoomed
    }));
    const press=async selector=>{
      result.lastControl=selector;
      if(!touch)return p.locator(selector).click();
      await p.locator(selector).tap();
      // Let the mobile click and 180 ms button feedback settle before the next tap.
      await p.waitForTimeout(360);
    };
    try{
      await p.goto(origin+"/?lang=es#stage-02-lofi-room",{waitUntil:"domcontentloaded",timeout:60000});
      await p.waitForFunction(()=>window.room?.renderer.info.render.frame>=6 && Object.keys(room.poses).length===5);
      await p.waitForTimeout(2400);
      await snap("");
      await p.waitForFunction(()=>room.camiloHalo?.material.uniforms.rim.value.image?.width===1120);
      result.halo=await p.evaluate(()=>{
        const r=window.room, mesh=r.camiloMesh, halo=r.camiloHalo, mat=halo.material;
        const atlas=mat.uniforms.rim.value.image;
        return {atlas:[atlas.width,atlas.height],triangles:halo.geometry.index.count/3,
          attached:halo.parent===mesh,visible:halo.visible,depthTest:mat.depthTest,depthWrite:mat.depthWrite};
      });
      assert.deepEqual(result.halo,{atlas:[1120,320],triangles:2,attached:true,visible:true,depthTest:true,depthWrite:false});
      result.geometry=await p.evaluate(()=>{
        const r=window.room, gl=r.renderer.getContext(), ext=gl.getExtension("WEBGL_debug_renderer_info");
        const info=r.renderer.info.render;
        return {
          layout:["platform-bed","gamer-desk"].map(name=>{
            const group=r.roomGroup.getObjectByName(name);
            const dir=group.getWorldDirection(group.position.clone());
            return {name,x:group.position.x,facing:dir.x};
          }),
          top:r.canvas.closest("section").getBoundingClientRect().top,
          gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
          poses:Object.entries(r.poses).map(([name,{geo,texture}])=>{
            geo.computeBoundingBox();
            const box=geo.boundingBox;
            const {position,normal,uv}=geo.attributes;
            const planes=new Set(),front=new Set(),rear=new Set();
            let sloped=0,wall=0,uvError=0;
            for(let i=0;i<position.count;i++){
              const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
              planes.add(z);
              const n=Math.abs(normal.getZ(i));
              if(n>1e-5 && n<.99999)sloped++;
              if(n<1e-5)wall++;
              (z===box.max.z?front:rear).add(x+","+y);
              const w=3.6*texture.image.width/texture.image.height;
              uvError=Math.max(uvError,Math.abs(uv.getX(i)-.5-x/w),Math.abs(uv.getY(i)-.5-y/3.6));
            }
            return {name,depth:box.max.z-box.min.z,planes:[...planes].sort((a,b)=>a-b),
              parallel:front.size===rear.size && [...front].every(p=>rear.has(p)),
              wall,sloped,uvError,triangles:position.count/3};
          }),
          ids:[...new Set(r.interactiveTargets.map(x=>x.userData.interactId))].sort(),
          calls:info.calls,triangles:info.triangles,buffer:[r.canvas.width,r.canvas.height],
          bytes:performance.getEntriesByType("resource").filter(x=>/lofi|room-textures|\.glb|room08/.test(x.name))
            .reduce((n,x)=>n+x.encodedBodySize,0)
        };
      });
      assert.ok(Math.abs(result.geometry.top)<6,"Enlace directo fuera de la habitación");
      const button=await p.locator("#btn-mode-gaming").boundingBox();
      assert.ok(button.y+button.height<=height+1,"Boton fuera de pantalla");
      const [bed,desk]=result.geometry.layout;
      assert.ok(bed.x<0 && bed.facing>.99,"La cabecera debe quedar a la izquierda");
      assert.ok(desk.x>0 && desk.facing<-.99,"El escritorio debe mirar hacia el centro");
      assert.equal(result.geometry.ids.length,10);
      assert.ok(result.geometry.ids.includes("collection"));
      for(const pose of result.geometry.poses){
        assert.equal(pose.planes.length,2,pose.name+" · dos caras planas");
        assert.ok(Math.abs(pose.depth-.28)<1e-5 && pose.parallel,pose.name+" · espesor uniforme");
        assert.ok(pose.wall>0 && !pose.sloped,pose.name+" · cantos perpendiculares");
        assert.ok(pose.uvError<1e-6,pose.name+" · conservar proporciones de la ilustración");
      }
      result.animation=await p.evaluate(()=>{
        const r=window.room;
        const saved={mode:r.mode,currentPoseKey:r.currentPoseKey,lastFrameSwitch:r.lastFrameSwitch,
          nextBlinkAt:r.nextBlinkAt,blinkUntil:r.blinkUntil};
        const frames=[];
        try{
          r.mode="coding";r.nextBlinkAt=10;r.blinkUntil=0;r.lastFrameSwitch=0;
          for(const t of [1,1.25,1.51,1.7,2,3.95]){
            if(t===2)r.mode="gaming";
            if(t===3.95)r.mode="design";
            if(t===1.51)r.blinkUntil=1.645;
            r.updateCamiloAnimation(t);
            const m=r.camiloMesh,pose=r.poses[r.currentPoseKey];
            frames.push({key:r.currentPoseKey,tile:r.camiloHalo.material.uniforms.tile.value,rigid:m.scale.toArray().every(v=>v===1),
              match:m.geometry===pose.geo && m.material.uniforms.art.value===pose.texture});
          }
        }finally{
          Object.assign(r,saved);
          r.updateCamiloAnimation(r.clock.elapsedTime);
        }
        return {frames,shared:r.poses.typing1.portrait===r.poses.typingAlt.portrait};
      });
      assert.ok(result.animation.shared && result.animation.frames.every(x=>x.rigid && x.match));
      const rimOrder=["typing1","typingAlt","typingBlink","gaming","thinking"];
      for (const f of result.animation.frames) assert.equal(f.tile,rimOrder.indexOf(f.key),"Halo desalineado con la pose");
      assert.equal(new Set(result.animation.frames.map(f=>f.tile)).size,5);
      assert.equal(result.animation.frames[2].key,"typingBlink");
      assert.notEqual(result.animation.frames[3].key,"typingBlink");
      result.rendersPerSecond=await p.evaluate(async()=>{
        const r=room.renderer.info.render,frame=r.frame,t=performance.now();
        await new Promise(ok=>setTimeout(ok,3000));
        return +((r.frame-frame)*1000/(performance.now()-t)).toFixed(1);
      });
      if(name==="desktop"){
        await press("#btn-zoom-room");
        await p.waitForTimeout(1500);
        await snap("-zoom");
        await p.keyboard.press("2");
        await p.waitForFunction(()=>room.mode==="gaming" && room.screenMode==="gaming");
        await p.waitForTimeout(650);
        await snap("-gaming");
        await p.keyboard.press("1");
        await press("#btn-zoom-room");
        await p.waitForTimeout(1250);
        const focus=async value=>p.waitForFunction(v=>room.collectionFocus===v,value,{timeout:6000});
        await p.mouse.click(311,240);
        await focus(true);
        await p.mouse.move(717,22);
        await p.waitForTimeout(1800);
        await snap("-collection");
        await p.mouse.click(709,458);
        await focus(false);
        await p.waitForTimeout(1600);
        await p.keyboard.press("v");
        await focus(true);
        await p.keyboard.press("Escape");
        await focus(false);
        result.collection=true;
        result.clicks=[];
        const points=[["window",482,213,"window"],["on-air",812,181,"stream"],
          ["fridge",852,463,"fridge"],["nanoleaf",727,176,"wave"],["pc-tower",880,316,"rgb"],
          ["arcade",322,332,"turbo"],["ps5",389,339,"mode"],["monitors",783,294,"mode"],
          ["camilo",661,313,"bio"]];
        for(const [id,x,y,key] of points){
          await p.mouse.move(720,450);
          await p.waitForTimeout(440);
          const before=await state();
          await p.mouse.click(Math.round(x*1.44),Math.round(y*1.44));
          await p.waitForTimeout(175);
          const after=await state();
          result.clicks.push({id,key,from:before[key],to:after[key]});
          if(before[key]===after[key]){
            await snap("-"+id+"-error");
            report.errors.push(name+" · "+id+" no cambió "+key);
          }
          save();
        }
        if((await state()).bio)await press("#btn-close-bio");
        await p.waitForTimeout(250);
        await press("#btn-zoom-room");
        assert.equal((await state()).zoom,true);
        await p.waitForTimeout(1300);
        await snap("-interactions");
        await press("#btn-zoom-room");
      }
      if(name==="mobile"){
        const cdp=await p.context().newCDPSession(p);
        const swipe=async()=>{
          for(let i=0;i<=10;i++){
            await cdp.send("Input.dispatchTouchEvent",{type:i?"touchMove":"touchStart",touchPoints:[{x:52+i*29,y:475}]});
          }
          await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        };
        await swipe();await p.waitForTimeout(360);await swipe();await p.waitForTimeout(1550);
        result.pan=await p.evaluate(()=>({pan:room.pan,look:room.currentLookAt.x,top:room.canvas.closest("section").getBoundingClientRect().top}));
        await snap("-pan");
        assert.ok(result.pan.pan < -5 && result.pan.look < -2 && Math.abs(result.pan.top)<5);
        result.lastControl="collection";
        await p.touchscreen.tap(175,249);
        await p.waitForFunction(()=>room.collectionFocus,null,{timeout:6000});
        await p.waitForTimeout(1400);
        await snap("-collection");
        await p.touchscreen.tap(195,417);
        await p.waitForFunction(()=>!room.collectionFocus,null,{timeout:6000});
        result.collection=true;
      }
      if(name!=="landscape"){
        for(const mode of ["gaming","design","coding"]){
          await press("#btn-mode-"+mode);
          await p.waitForFunction(v=>room.mode===v,mode,{timeout:10000});
          assert.equal((await state()).mode,mode);
        }
        const old=await state();
        await press("#btn-lofi-rgb-cycle");
        await p.waitForFunction(v=>room.themeIdx!==v,old.rgb,{timeout:10000});
        const changed=await state();
        assert.notEqual(changed.lights,old.lights);
        result.rgb=[old.lights,changed.lights];
        await press("#btn-toggle-bio");
        await p.waitForFunction(()=>room.bioOpen,null,{timeout:10000});
        await press("#btn-close-bio");
        await p.waitForFunction(()=>!room.bioOpen,null,{timeout:10000});
      }
      for(const id of ["stage-09-gallery","stage-02-lofi-room","stage-06-moon"]){
        await p.evaluate(id=>{
          const el=document.getElementById("stage-02-lofi-room");
          const dest=id==="stage-06-moon"?el.nextElementSibling:document.getElementById(id);
          dest.scrollIntoView({behavior:"instant",block:"start"});
        },id);
        await p.waitForFunction(inRoom=>room.isVisible===inRoom,id==="stage-02-lofi-room");
      }
      await p.waitForTimeout(300);
      const frame=()=>p.evaluate(()=>window.room.renderer.info.render.frame);
      const last=await frame();
      await p.waitForTimeout(800);
      result.offscreenDraws=(await frame())-last;
      assert.equal(result.offscreenDraws,0);
      result.ok=!report.errors.some(x=>x.startsWith(name+" · "));
    }catch(e){
      report.errors.push(name+" · "+e.message.slice(0,500));
      await snap("-error").catch(()=>{});
    }finally{
      save();
      console.log(name,result.ok,result.geometry?.calls,result.rendersPerSecond,report.errors.slice(-2));
      await p.close();
    }
  }
}finally{
  report.ok=report.errors.length===0&&profiles.every(([key])=>report.profiles[key]?.ok);
  save();
  await browser.close();
  await server?.close();
  if(!report.ok)process.exitCode=1;
}
