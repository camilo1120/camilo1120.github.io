// Run separately from other browser tests. Never injected into the portfolio bundle.
// Example: npm run harness:perf -- --url http://127.0.0.1:5290
import assert from "node:assert/strict";
import { mkdirSync,writeFileSync } from "node:fs";
import { join,resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";

const {values}=parseArgs({options:{
  url:{type:"string",default:"https://camilo1120.github.io"},
  out:{type:"string",default:"output/playwright/performance"},
  profile:{type:"string",default:"all"}
}});
const url=new URL(values.url).origin;
assert.match(url,/^(?:https:\/\/camilo1120\.github\.io|http:\/\/(?:localhost|127\.0\.0\.1):\d+)$/);
assert.ok(["desktop","mobile","all"].includes(values.profile));
const out=resolve(values.out);
mkdirSync(out,{recursive:true});
const profiles=[["desktop",1440,900,1],["mobile",390,844,2]]
  .filter(([name])=>values.profile==="all"||values.profile===name);
const titles=["Portada","Perfil","Servicios","IA","Reels","Packaging","Galería","Habitación",
  "MOON","Casete","Estudio","Éxodo","Amatista","Marcas","Contacto"];
const report={startedAt:new Date().toISOString(),url,runs:[],errors:[],warnings:[]};
const save=()=>writeFileSync(join(out,"report.json"),JSON.stringify(report,null,2)+"\n");

// Weak keys keep the probe from holding discarded drawing buffers in memory.
// Count frames containing a draw, not individual particles or Three.js calls.
function instrument(){
  const counters=new WeakMap(),longTasks=[];
  performance.setResourceTimingBufferSize(4000);
  if(PerformanceObserver.supportedEntryTypes.includes("longtask")){
    new PerformanceObserver(list=>{
      for(const e of list.getEntries())longTasks.push({start:e.startTime,ms:e.duration});
    }).observe({type:"longtask",buffered:true});
  }
  const native=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(...args){
    const ctx=native.apply(this,args);
    if(!ctx||counters.has(this))return ctx;
    const rec={type:args[0],draws:0};
    counters.set(this,rec);
    const methods=/webgl/i.test(rec.type)
      ?["drawArrays","drawElements","drawArraysInstanced","drawElementsInstanced"]
      :["putImageData","drawImage","fillRect","fillText","clearRect","stroke","fill"];
    for(const name of methods)if(typeof ctx[name]==="function"){
      const fn=ctx[name];
      ctx[name]=function(...params){rec.draws++;return fn.apply(this,params);};
    }
    return ctx;
  };
  window.sampleStage=async(el,ms)=>{
    const watched=[...el.querySelectorAll("canvas")].filter(c=>counters.has(c)).map(c=>{
      const rec=counters.get(c);
      return {id:c.id,type:rec.type,rec,last:rec.draws,frames:0};
    });
    const frameTimes=[],start=await new Promise(requestAnimationFrame);
    let last=start,drawFrames=0;
    do{
      const now=await new Promise(requestAnimationFrame);
      let changed=false;
      for(const probe of watched)if(probe.last!==probe.rec.draws){
        changed=true;probe.frames++;probe.last=probe.rec.draws;
      }
      if(changed)drawFrames++;
      frameTimes.push(now-last);
      last=now;
    }while(last-start<ms);
    frameTimes.sort((a,b)=>a-b);
    const tasks=longTasks.filter(t=>t.start>=start&&t.start<last);
    const rect=el.getBoundingClientRect();
    return {durationMs:Math.round(last-start),frames:frameTimes.length,
      rafHz:+(frameTimes.length*1000/(last-start)).toFixed(1),
      p95Ms:+frameTimes[Math.ceil(frameTimes.length*.95)-1].toFixed(1),
      maxMs:+frameTimes.at(-1).toFixed(1),longTasks:tasks.length,
      longTaskMs:tasks.reduce((n,t)=>n+t.ms,0),drawFrames,
      drawHz:watched.length?+(drawFrames*1000/(last-start)).toFixed(1):null,
      onScreen:rect.bottom>1&&rect.top<innerHeight-1,
      canvases:watched.map(({id,type,frames})=>({id,type,frames}))};
  };
}
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"});
report.browser=browser.version();
try{
  for(const [name,width,height,dpr] of profiles){
    const run={name,width,height,dpr,stages:[]};
    report.runs.push(run);
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,
      isMobile:name==="mobile",hasTouch:name==="mobile",permissions:[],serviceWorkers:"block",locale:"es-CO"});
    page.on("pageerror",e=>report.errors.push(name+" · "+e.message));
    page.on("response",r=>{
      if(r.url().startsWith(url+"/")&&r.status()>=400)report.errors.push(r.status()+" "+new URL(r.url()).pathname);
    });
    try{
      await page.addInitScript(instrument);
      await page.goto(url+"/?lang=es",{waitUntil:"domcontentloaded",timeout:60000});
      await page.waitForFunction(()=>document.querySelectorAll("[data-jump-stage]").length===15);
      await page.evaluate(()=>document.fonts.ready);
      const ids=await page.locator("#portfolio-scroll-container > section").evaluateAll(els=>els.map(e=>e.id));
      assert.equal(new Set(ids).size,15);
      assert.deepEqual(ids,await page.locator("[data-jump-stage]").evaluateAll(els=>els.map(e=>e.dataset.jumpStage)));
      const sample=async(stage,ms)=>stage.evaluate((el,ms)=>window.sampleStage(el,ms),ms);
      const align=async id=>page.locator("#"+id).evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
      const captured=new Set();
      for(const [i,id] of ids.entries()){
        const n=i+1,stage=page.locator("#"+id);
        await align(id);
        await page.waitForTimeout(n===1?1300:600);
        await align(id);
        if(n===13)await stage.locator("#amatista-canvas").waitFor({state:"visible",timeout:60000});
        if(n===14)await stage.locator('.lev-logo-card canvas[data-source="logo"]').nth(27).waitFor({state:"attached"});
        const active=await sample(stage,2000);
        if(!active.onScreen)report.errors.push(name+" · stage "+n+" fuera de vista");
        // A resource is attributed to the first observation after completion.
        // Prefetches and delayed requests can belong to adjacent stages.
        const resources=await page.evaluate(()=>performance.getEntriesByType("resource")
          .filter(r=>r.name.startsWith(location.origin+"/")).map(r=>({
            path:new URL(r.name).pathname,encoded:r.encodedBodySize,transfer:r.transferSize,start:r.startTime
          })));
        const fresh=resources.filter(r=>{
          const key=r.start+":"+r.path;
          if(captured.has(key))return false;
          captured.add(key);return true;
        });
        await align(ids[i+1]||ids[0]);
        await page.waitForTimeout(480);
        const away=await sample(stage,650);
        if(away.onScreen || away.drawFrames>2)report.warnings.push({name,n,visible:away.onScreen,drawFrames:away.drawFrames});
        const bytes=fresh.reduce((a,r)=>a+r.encoded,0);
        run.stages.push({n,id,title:titles[i],active,away,bytes,resources:fresh});
        console.log(name,n,id,"rAF",active.rafHz,"p95",active.p95Ms,"drawHz",active.drawHz,"away",away.drawFrames);
        save();
      }
    }catch(error){report.errors.push(name+" · "+error.message.slice(0,500));}
    finally{await page.close();save();}
  }
}finally{
  await browser.close();
  report.ok=!report.errors.length&&report.runs.length===profiles.length&&report.runs.every(r=>r.stages.length===15);
  report.finishedAt=new Date().toISOString();
  save();
  if(!report.ok)process.exitCode=1;
}
