// Test the contact character on a local production build. No production hooks.
import assert from "node:assert/strict";
import {mkdirSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {parseArgs} from "node:util";
import {chromium} from "playwright-core";
import {preview} from "vite";

const {values}=parseArgs({options:{
  out:{type:"string",default:"output/playwright/contact15"},
  profile:{type:"string",default:"all"}
}});
const profiles=[
  ["desktop",1440,900,1,false,"no-preference"],
  ["mobile",390,844,2,true,"no-preference"],
  ["landscape",844,390,2,true,"reduce"]
].filter(([name])=>values.profile==="all"||values.profile===name);
assert.ok(profiles.length,"Perfil desconocido");
const out=resolve(values.out);
mkdirSync(out,{recursive:true});
const report={profiles:{},errors:[]};
const server=await preview({configFile:false,build:{outDir:resolve("dist")},preview:{host:"127.0.0.1",port:0,open:false}});
const origin="http://127.0.0.1:"+server.httpServer.address().port;
let browser;
function instrument(){
  const counts={clears:0,images:0};
  window.contactDraws=counts;
  for(const [method,key] of [["clearRect","clears"],["drawImage","images"]]){
    const original=CanvasRenderingContext2D.prototype[method];
    CanvasRenderingContext2D.prototype[method]=function(...args){
      if(this.canvas.id==="stage11-camilo-canvas")counts[key]++;
      return original.apply(this,args);
    };
  }
}
try{
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--mute-audio"]});
  for(const [name,width,height,dpr,touch,motion] of profiles){
    const result=report.profiles[name]={ok:false};
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:touch,hasTouch:touch,reducedMotion:motion,permissions:[],serviceWorkers:"block"});
    p.setDefaultTimeout(45000);
    p.on("pageerror",e=>report.errors.push(name+" "+e.message));
    p.on("response",r=>{if(r.url().startsWith(origin+"/")&&r.status()>=400)report.errors.push(name+" "+r.status()+" "+r.url())});
    // Prevent external navigation and service calls during the test.
    await p.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    try{
      await p.addInitScript(instrument);
      await p.goto(origin+"/?lang=es#stage-11-contact",{waitUntil:"domcontentloaded"});
      const stage=p.locator("#stage-11-contact");
      await stage.waitFor({state:"visible"});
      const canvas=p.locator("#stage11-camilo-canvas");
      await canvas.evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
      await p.waitForFunction(()=>document.querySelector("#stage11-camilo-fallback")?.classList.contains("is-canvas-ready"));
      await p.waitForTimeout(1200);
      await p.waitForFunction(()=>{ const b=document.querySelector("#stage11-camilo-canvas").getBoundingClientRect(); return b.top>=-1&&b.bottom<innerHeight+1; });
      const counts=()=>p.evaluate(()=>({...window.contactDraws}));
      const before=await counts();
      await p.waitForTimeout(1100);
      const after=await counts();
      result.active={clears:after.clears-before.clears,images:after.images-before.images};
      result.canvas=await canvas.evaluate(c=>({width:c.width,height:c.height,rect:{width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height}}));
      if(motion==="reduce")assert.ok(result.active.clears<=1,"El movimiento reducido debe mantener una imagen estática");
      else assert.ok(result.active.clears>4&&result.active.images>4,"El personaje no está dibujando");
      await p.screenshot({path:join(out,name+"-contact.png"),scale:"css"});
      const press=async selector=>{
        const el=p.locator(selector);
        if(touch)await el.tap();else await el.click();
      };
      const pill=p.locator("#stage11-gaze-pill");
      const current=await pill.textContent();
      await press("#btn-stage11-next-link");
      await p.waitForTimeout(300);
      assert.notEqual(await pill.textContent(),current,"El botón debe cambiar la mirada");
      result.next=await pill.textContent();
      await press("#btn-stage11-whistle");
      await p.waitForTimeout(385);
      await canvas.screenshot({path:join(out,name+"-whistle.png")});
      if(!touch){
        const sticker=p.locator('.holo-contact-sticker[data-sticker-id="gh"]');
        await sticker.hover();
        assert.match(await pill.textContent(),/GITHUB/i);
        await p.waitForTimeout(1150);
        await canvas.screenshot({path:join(out,"desktop-gaze.png")});
        await p.locator("#stage11-camilo-rig").focus();
        await p.keyboard.press("Enter");
        result.keyboard=true;
      }else{
        await press("#stage11-camilo-rig");
      }
      // Return to the cover and check that the contact canvas stops.
      await p.locator("#stage-01-portada").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
      await p.waitForTimeout(1200);
      const offStart=await counts();
      await p.waitForTimeout(1600);
      const offEnd=await counts();
      result.offscreen={clears:offEnd.clears-offStart.clears,images:offEnd.images-offStart.images};
      assert.equal(result.offscreen.clears,0,"El canvas sigue dibujando fuera de pantalla");
      await canvas.evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
      await p.waitForTimeout(900);
      const resumeStart=await counts();
      await p.waitForTimeout(1000);
      const resumeEnd=await counts();
      result.resume=resumeEnd.clears-resumeStart.clears;
      if(motion!=="reduce")assert.ok(result.resume>4,"El personaje no reanudó la animación");
      result.ok=true;
      console.log("PASS",name,result.active,result.offscreen);
    }catch(e){
      result.error=e.message;
      report.errors.push(name+" "+e.message);
      console.error("FAIL",name,e.message);
      await p.screenshot({path:join(out,name+"-error.png"),scale:"css"}).catch(()=>{});
    }finally{await p.close()}
  }
}finally{
  await browser?.close();
  await server.close();
  report.ok=!report.errors.length&&Object.values(report.profiles).every(p=>p.ok);
  writeFileSync(join(out,"report.json"),JSON.stringify(report,null,2)+"\n");
  if(!report.ok)process.exitCode=1;
}
