// Compare local production builds in fresh Chrome contexts, in alternating order.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { resolve,join } from 'node:path';
import { mkdirSync,writeFileSync,existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import assert from 'node:assert/strict';

const {values:v}=parseArgs({options:{
 before:{type:'string'},after:{type:'string',default:'dist'},rounds:{type:'string',default:'1'},
 ms:{type:'string',default:'2200'},profile:{type:'string',default:'all'},
 out:{type:'string',default:'output/playwright/perf-08-09-12'},single:{type:'boolean'}
}});
const builds=v.single?{current:v.after}:{before:v.before,after:v.after};
const out=resolve(v.out), rounds=Number(v.rounds), ms=Number(v.ms);
assert.ok(['desktop','mobile','all'].includes(v.profile)&&rounds>=1&&Number.isInteger(rounds)&&ms>=1000);
for(const dir of Object.values(builds))assert.ok(dir&&existsSync(join(dir,'index.html')),'Compare two built folders with --before PATH --after PATH, or use --single --after PATH');
mkdirSync(out,{recursive:true});
const report={start:new Date().toISOString(),rounds,ms,errors:[],runs:[]};
function save(){writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n')}

// Browser-only probes. No frame counter, log or test hook is shipped to the page.
function install(){
 const records=new WeakMap(),tasks=[],delays=[];
 performance.setResourceTimingBufferSize(3000);
 for(const type of ['longtask','long-animation-frame']){
  if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
  new PerformanceObserver(list=>{
   for(const e of list.getEntries()){
    if(type==='longtask')tasks.push([e.startTime,e.duration]);
    else delays.push({t:e.startTime,d:Math.round(e.duration),paint:Math.round(e.renderStart?e.startTime+e.duration-e.renderStart:0),
      js:e.scripts.map(s=>[s.invoker,s.sourceURL.split('/').pop(),s.sourceFunctionName,Math.round(s.duration),Math.round(s.forcedStyleAndLayoutDuration)])});
   }
  }).observe({type,buffered:true});
 }
 const get=HTMLCanvasElement.prototype.getContext;
 const reads=window.pixelReads=[];
 HTMLCanvasElement.prototype.getContext=function(...args){
  const ctx=get.apply(this,args);
  if(!ctx||records.has(this))return ctx;
  const rec={draws:0,type:args[0]};records.set(this,rec);
  if(ctx.getImageData){
   const orig=ctx.getImageData;
   ctx.getImageData=function(...params){
    if(!this.canvas.id)reads.push([this.canvas.width,this.canvas.height]);
    return orig.apply(this,params);
   };
  }
  // Mark the first draw per browser frame without querying GPU state or waiting for readback.
  if(this.id){
   const methods=rec.type.startsWith('webgl')?['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']:['putImageData','drawImage','clearRect','fillRect','fillText'];
   for(const method of methods)if(ctx[method]){
    const fn=ctx[method];ctx[method]=function(...a){rec.draws++;return fn.apply(this,a)};
   }
  }
  return ctx;
 };
 window.measureScene=async ms=>{
  const sections=[...document.querySelectorAll('#portfolio-scroll-container > section')];
  const watched=sections.flatMap((el,i)=>[...el.querySelectorAll('canvas[id]')].filter(c=>records.has(c)).map(c=>{
   const rec=records.get(c);return {n:i+1,id:c.id,rec,prev:rec.draws,frames:0,width:c.width,height:c.height};
  }));
  const times=[],begin=await new Promise(requestAnimationFrame);
  let prev=begin;
  do{
   const now=await new Promise(requestAnimationFrame);
   for(const c of watched)if(c.prev!==c.rec.draws){c.frames++;c.prev=c.rec.draws}
   times.push(now-prev);prev=now;
  }while(prev-begin<ms);
  times.sort((a,b)=>a-b);
  const dur=prev-begin;
  const ts=tasks.filter(t=>t[0]>=begin&&t[0]<prev);
  const stats=sections.map((el,i)=>{
   if(![8,9,12].includes(i+1))return null;
   const b=el.getBoundingClientRect();
   return {n:i+1,visiblePx:Math.max(0,Math.min(innerHeight,b.bottom)-Math.max(0,b.top)),
    running:el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length};
  }).filter(Boolean);
  return {duration:Math.round(dur),samples:times.length,hz:+(1000*times.length/dur).toFixed(1),
   p95:+times[Math.ceil(.95*times.length)-1].toFixed(1),max:+times.at(-1).toFixed(1),
   tasks:ts.length,blocked:ts.reduce((sum,t)=>sum+Math.max(0,t[1]-50),0),
   longFrames:delays.filter(e=>e.t>=begin&&e.t<prev).sort((a,b)=>b.d-a.d).slice(0,4),
   stats,canvases:watched.map(({rec,prev,...s})=>({...s,rate:+(s.frames*1000/dur).toFixed(1)}))};
 };
}

const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
report.browser=browser.version();
const servers={};
try{
 for(const [key,folder] of Object.entries(builds))servers[key]=await preview({configFile:false,build:{outDir:resolve(folder)},preview:{host:'127.0.0.1',port:0,open:false}});
 for(let round=0;round<rounds;round++)for(const [profile,width,height,dpr] of [['desktop',1440,900,1],['mobile',390,844,2]]){
  if(v.profile!=='all'&&profile!==v.profile)continue;
  const touch=profile==='mobile';
  const keys=Object.keys(builds);
  if((round+Number(touch))%2)keys.reverse();
  for(const version of keys){
   const url='http://127.0.0.1:'+servers[version].httpServer.address().port;
   const run={version,profile,round:round+1,steps:[]};
   report.runs.push(run);
   const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:dpr,locale:'es-CO',permissions:[],serviceWorkers:'block'});
   const issue=x=>report.errors.push([version,profile,round+1,x]);
   page.on('pageerror',e=>issue(e.message));
   page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url+'/'))issue(r.status()+' '+new URL(r.url()).pathname)});
   try{
    await page.addInitScript(install);
    await page.goto(url+'/?lang=es#stage-02-lofi-room',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>document.querySelectorAll('[data-jump-stage]').length===15&&performance.getEntriesByType('resource').filter(e=>e.name.includes('/camilo-chair-')).length===5);
    await page.evaluate(()=>document.fonts.ready);
    const stages=page.locator('#portfolio-scroll-container > section');
    const align=n=>stages.nth(n-1).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'start'}));
    await page.waitForTimeout(1600);
    run.anchor=await stages.nth(7).evaluate(e=>e.getBoundingClientRect().top);
    assert.ok(Math.abs(run.anchor)<6,'Room deep link');
    for(const [n,label] of [[8,'room'],[9,'moon'],[10,'pastMoon'],[12,'exodo'],[13,'pastExodo'],[8,'return']]){
     await align(n);await page.waitForTimeout(880);await align(n);
     await page.waitForTimeout(250);
     const active=[8,9,12].includes(n);
     const sample=await page.evaluate(ms=>window.measureScene(ms),active?ms:1100);
     const own=sample.canvases.filter(c=>c.n===n);
     const off=sample.canvases.filter(c=>c.frames>0&&sample.stats.some(s=>s.n===c.n&&s.visiblePx<1));
     run.steps.push({n,label,...sample,off:off.map(c=>[c.id,c.frames])});
     console.log(version,round+1,profile,label,'p95',sample.p95,'long',sample.tasks,'draw/s',own.map(c=>c.rate).join('/'),'off',off.map(c=>c.id+'='+c.frames).join(','));
     if(active&&(!sample.stats.some(s=>s.n===n&&s.visiblePx>1)||!own.some(c=>c.frames>0)))issue('No visible draws in '+label);
     const leaking=sample.stats.filter(s=>s.visiblePx<1&&s.running>0);
     if(version==='after'&&leaking.length)issue('CSS still running on '+label+' in '+leaking.map(t=>t.n));
     if(version==='after'&&off.length)issue('Offscreen draws on '+label+': '+off.map(c=>c.id).join(','));
     if(round===0&&active&&label!=='return')await page.screenshot({path:join(out,[profile,version,label].join('-')+'.png'),scale:'css'});
     save();
    }
    Object.assign(run,await page.evaluate(()=>({
     textures:performance.getEntriesByType('resource').filter(e=>e.name.includes('/camilo-chair-')).map(e=>[e.name.split('/').pop(),e.encodedBodySize]),
     readbacks:window.pixelReads,
    })));
   }catch(e){issue(e.message.slice(0,400));console.log(report.errors.at(-1))}
   finally{await page.close();save()}
  }
 }
}finally{
 await browser.close();for(const s of Object.values(servers))await s.close();
 report.ok=!report.errors.length;report.end=new Date().toISOString();save();
 if(!report.ok)process.exitCode=1;
}
