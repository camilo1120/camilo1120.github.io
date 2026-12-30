import {chromium} from "playwright-core";
import {preview} from "vite";
import {resolve} from "node:path";
import {mkdirSync,writeFileSync} from "node:fs";
// Pass a previous local build as the only argument for the reference run.
mkdirSync('output/playwright',{recursive:true});
const before=Boolean(process.argv[2]);
const name=before?"before":"after";
const root=process.argv[2]||"dist";
const server=await preview({configFile:false,build:{outDir:resolve(root)},preview:{host:"127.0.0.1",port:0,open:false}});
const origin="http://127.0.0.1:"+server.httpServer.address().port;
let browser;
try{
browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const p=await browser.newPage({viewport:{width:1440,height:900}});
await p.goto(origin+"/?lang=es",{waitUntil:'domcontentloaded'});
await p.evaluate(()=>document.fonts.ready);
await p.locator('#stage-boombox-deck').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
await p.waitForFunction(()=>window.__camiloCassette?.boomboxImgLoaded);
await p.waitForTimeout(1500);
const button=p.locator('#btn-boombox-play');
if(!await p.evaluate(()=>__camiloCassette.isPlaying))await button.click();
await p.waitForFunction(()=>__camiloCassette.isPlaying);
const stats=await p.evaluate(async()=>{
  const q=window.__camiloCassette;let count=0,ms=0,blur=0,gradient=0;
  const ctx=q.ctx;
  // Synchronous cost of submitting the canvas commands. GPU time is not included.
  const draw=q.drawBoombox,paint=ctx.drawImage,radial=ctx.createRadialGradient;
  ctx.drawImage=function(...a){if(this.shadowBlur)blur++;return paint.apply(this,a)};
  ctx.createRadialGradient=function(...a){gradient++;return radial.apply(this,a)};
  q.drawBoombox=function(...a){const t=performance.now();draw.apply(this,a);ms+=performance.now()-t;count++};
  const t=performance.now();await new Promise(ok=>setTimeout(ok,3000));
  const elapsed=performance.now()-t;
  return {count,ms:+ms.toFixed(2),fps:+(1000*count/elapsed).toFixed(2),msPerSec:+(ms*1000/elapsed).toFixed(2),blur,gradient};
});
await p.screenshot({path:"output/playwright/"+name+"-10.png"});
await button.click();await p.waitForTimeout(430);
stats.paused=await p.evaluate(()=>__camiloCassette.audio.paused);
await button.click();await p.waitForTimeout(700);
stats.resumed=await p.evaluate(()=>!__camiloCassette.audio.paused&&__camiloCassette.isPlaying);
console.log(stats);writeFileSync("output/playwright/"+name+"-10.json",JSON.stringify(stats,null,2));
}finally{await browser?.close();await server.close()}
