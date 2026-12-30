// Alternate local builds serially in Chrome. Timings are diagnostic, not a device guarantee.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {resolve,join} from 'node:path';
import {chromium} from 'playwright-core';
import {preview} from 'vite';

const {values}=parseArgs({options:{
  before:{type:'string'},after:{type:'string',default:'dist'},
  rounds:{type:'string',default:'2'},out:{type:'string',default:'output/playwright/glow-cost'}
}});
const rounds=Number(values.rounds);
assert.ok(Number.isInteger(rounds)&&rounds>=1&&rounds<=6);
const out=resolve(values.out);
mkdirSync(out,{recursive:true});
const builds={after:values.after};
if(values.before) builds.before=values.before;
const servers={},report={measurements:[],errors:[]};
let browser;

// Attribute synchronous JS to a particular canvas, not the rest of the site.
// No pixel readbacks, performance marks or hooks are added to production.
function probe(){
  const counters=window.drawStats={frames:0,cost:0,reads:0};
  const proto=CanvasRenderingContext2D.prototype;
  const clear=proto.clearRect,read=proto.getImageData,raf=window.requestAnimationFrame.bind(window);
  proto.clearRect=function(...args){
    if(this.canvas.id==='stage11-camilo-canvas') counters.frames++;
    return clear.apply(this,args);
  };
  proto.getImageData=function(...args){
    if(this.canvas.id==='stage11-camilo-canvas') counters.reads++;
    return read.apply(this,args);
  };
  window.requestAnimationFrame=cb=>raf(t=>{
    const prev=counters.frames,start=performance.now();
    cb(t);
    if(prev!==counters.frames)counters.cost+=performance.now()-start;
  });
}

async function run(variant,name,width,height,round) {
  const touch=name==='mobile', origin='http://127.0.0.1:'+servers[variant].httpServer.address().port;
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1,
    serviceWorkers:'block',permissions:[],locale:'es-CO'});
  page.on('pageerror',e=>report.errors.push(e.message));
  await page.addInitScript(probe);
  await page.route('**/*',async route=>{
    const url=route.request().url();
    if(!url.startsWith(origin+'/'))return route.abort();
    if(!/lofi-room-3d-[^/]+\.js$/.test(url))return route.continue();
    const response=await route.fetch();
    const body=(await response.text()).replace(/this\.initScene\(\)([,;])/,'window.room=this$1this.initScene()$1');
    return route.fulfill({response,body});
  });
  try {
    await page.goto(origin+'/?lang=es#stage-02-lofi-room',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.room?.renderer.info.render.frame>=5&&Object.keys(room.poses).length===5);
    for(const stage of [8,15]){
      if(stage===15){
        await page.locator('#stage11-camilo-canvas').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await page.waitForFunction(()=>document.querySelector('#stage11-camilo-fallback').classList.contains('is-canvas-ready'));
      }
      await page.waitForTimeout(1400);
      const data=await page.evaluate(async stage=>{
        const stats=window.drawStats, webgl=window.room.renderer.info.render;
        const start=performance.now(),warm={...stats},roomStart=webgl.frame;
        let last=start;
        const times=[];
        await new Promise(resolve=>{
          function tick(){
            const now=performance.now();
            if(times.length||last!==start)times.push(now-last);
            last=now;
            if(now-start<2600)requestAnimationFrame(tick);else resolve();
          }
          requestAnimationFrame(tick);
        });
        times.sort((a,b)=>a-b);
        const frames=stats.frames-warm.frames,roomDraws=webgl.frame-roomStart;
        const rate=1000/(last-start);
        const rounded=n=>Math.round(n*100)/100;
        return {p95ms:rounded(times[Math.floor(times.length*.95)]),
          sceneFPS:rounded(rate*(stage===8?roomDraws:frames)),offscreenDraws:stage===8?frames:roomDraws,
          ...(stage===8?{calls:webgl.calls,triangles:webgl.triangles}:
          {contactJSms:rounded((stats.cost-warm.cost)/Math.max(1,frames)),canvasReads:stats.reads-warm.reads})};
      },stage);
      const result={variant,name,round,stage,...data};
      report.measurements.push(result);
      console.log(JSON.stringify(result));
      assert.ok(data.sceneFPS>0&&data.offscreenDraws===0&&!data.canvasReads);
    }
  }finally{await page.close()}
}
try{
  for(const [variant,path] of Object.entries(builds)){
    servers[variant]=await preview({configFile:false,build:{outDir:resolve(path)},preview:{host:'127.0.0.1',port:0,open:false}});
  }
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--mute-audio']});
  for(const [name,w,h] of [['desktop',1440,900],['mobile',390,844]]){
    for(let i=0;i<rounds;i++){
      const order=Object.keys(builds);
      for(const variant of (i%2?order:order.reverse()))await run(variant,name,w,h,i+1);
    }
  }
  report.ok=report.errors.length===0;
  assert.ok(report.ok);
}finally{
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  await browser?.close();
  for(const server of Object.values(servers))await server.close();
}
