// Local browser checks for the Stage 10 cassette player. Audio is served from the
// project's existing files and Chrome output is muted. No external links are opened.
import assert from "node:assert/strict";
import {mkdirSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {parseArgs} from "node:util";
import {chromium} from "playwright-core";
import {preview} from "vite";

const {values}=parseArgs({options:{
  out:{type:"string",default:"output/playwright/retro10"},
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
const server=await preview({configFile:false,build:{outDir:resolve("dist")},
  preview:{host:"127.0.0.1",port:0,open:false}});
const origin="http://127.0.0.1:"+server.httpServer.address().port;
let browser;

function instrument(){
  const counts={clears:0,images:0};
  window.retroDraws=counts;
  const proto=CanvasRenderingContext2D.prototype;
  for(const [method,key] of [["clearRect","clears"],["drawImage","images"]]){
    const original=proto[method];
    proto[method]=function(...args){
      if(this.canvas.id==="boombox-deck-canvas")counts[key]++;
      return original.apply(this,args);
    };
  }
}
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function sample(page){
  const start=await page.evaluate(()=>({...window.retroDraws}));
  await page.waitForTimeout(1250);
  const end=await page.evaluate(()=>({...window.retroDraws}));
  return {clears:end.clears-start.clears,images:end.images-start.images};
}
async function settled(page){
  await page.waitForFunction(()=>!!window.__camiloCassette && document.querySelector("#boombox-deck-canvas")?.width>0);
  await page.waitForTimeout(450);
}
async function waitState(page,playing){
  await page.waitForFunction(v=>window.__camiloCassette?.isPlaying===v,playing,{timeout:7000});
}
try{
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--mute-audio"]});
  for(const [name,width,height,dpr,touch,motion] of profiles){
    const result=report.profiles[name]={ok:false};
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,
      isMobile:touch,hasTouch:touch,reducedMotion:motion,permissions:[],serviceWorkers:"block"});
    page.setDefaultTimeout(20000);
    page.on("pageerror",error=>report.errors.push(name+" "+error.message));
    page.on("response",response=>{
      if(response.url().startsWith(origin+"/")&&response.status()>=400)
        report.errors.push(name+" "+response.status()+" "+response.url());
    });
    // Keep all requests on the local build. Bundled audio files remain available.
    await page.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
    try{
      await page.addInitScript(instrument);
      await page.goto(origin+"/?lang=es#stage-boombox-deck",{waitUntil:"domcontentloaded",timeout:60000});
      const stage=page.locator("#stage-boombox-deck");
      const canvas=page.locator("#boombox-deck-canvas");
      const player=page.locator("#btn-boombox-play");
      await stage.waitFor({state:"visible"});
      await settled(page);
      await canvas.evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
      await page.waitForFunction(()=>window.__camiloCassette?.isStageVisible);
      await page.waitForTimeout(450);

      const instance=await page.evaluate(()=>({
        singleton:window.__camiloCassette===window.__camiloCassetteSingleton,
        playing:window.__camiloCassette.isPlaying,
        theme:document.querySelector("#stage-boombox-deck").dataset.boomboxTheme,
        audio:window.__camiloCassette.currentTrack.src,
        canvas:[document.querySelector("#boombox-deck-canvas").width,document.querySelector("#boombox-deck-canvas").height]
      }));
      result.instance=instance;
      assert.ok(instance.singleton,"El controlador no está expuesto como singleton");
      assert.ok(instance.audio.startsWith("/assets/audio/"),"La pista debe ser un recurso local");
      const cards=page.locator(".boombox-tape-card");
      assert.equal(await cards.count(),2,"Deben estar disponibles los dos lados");
      const box=await stage.boundingBox();
      result.stage={top:box?.y,bottom:box?box.y+box.height:null,viewport:height};
      await page.screenshot({path:join(out,name+"-initial.png"),scale:"css"});

      // Stop before measuring the still frame, then measure actual pixel drawing.
      if(await page.evaluate(()=>window.__camiloCassette.isPlaying)){
        await page.locator("#btn-boombox-stop").click();
        await waitState(page,false);
      }
      result.pausedVisible=await sample(page);
      if(motion==="reduce")
        assert.ok(result.pausedVisible.clears<=1,"Movimiento reducido debe detener el ciclo del canvas");

      // Confirm playback, an actual pause, and a fresh playback from the physical deck key.
      await player.click();
      await waitState(page,true);
      result.playing=await sample(page);
      if(motion==="reduce")assert.ok(result.playing.clears<=1);
      else assert.ok(result.playing.clears>4&&result.playing.images>4,"La grabadora no anima durante la reproducción");
      await page.screenshot({path:join(out,name+"-playing.png"),scale:"css"});
      await player.click();
      await waitState(page,false);
      result.paused=await sample(page);
      if(motion==="reduce")assert.ok(result.paused.clears<=1,"El lienzo debe quedar estático");
      else assert.ok(result.paused.clears<=1,"El lienzo sigue animando después de pausar");
      await player.click();
      await waitState(page,true);
      result.resume=await sample(page);
      if(motion==="reduce")assert.ok(result.resume.clears<=1);
      else assert.ok(result.resume.clears>4,"La grabadora no reanudó");
      await player.click();
      await waitState(page,false);

      // Switch both official sides and flip without relying on an external audio host.
      await page.locator("#btn-boombox-side-a").click();
      await page.waitForFunction(()=>window.__camiloCassette?.currentTrack?.id==="everything-new");
      result.sideA=await page.evaluate(()=>({
        title:window.__camiloCassette.currentTrack.title,
        side:document.querySelector("#boombox-side-pill").textContent,
        src:window.__camiloCassette.currentTrack.src,
        theme:document.querySelector("#stage-boombox-deck").dataset.boomboxTheme
      }));
      assert.equal(result.sideA.side,"LADO A");
      assert.ok(result.sideA.src.startsWith("/assets/audio/"));
      await page.waitForTimeout(350);
      await page.screenshot({path:join(out,name+"-side-a.png"),scale:"css"});
      await page.locator("#btn-boombox-flip").click();
      await page.waitForFunction(()=>window.__camiloCassette?.currentTrack?.id==="neon-overdrive");
      result.sideB=await page.evaluate(()=>({
        title:window.__camiloCassette.currentTrack.title,
        side:document.querySelector("#boombox-side-pill").textContent,
        src:window.__camiloCassette.currentTrack.src,
        theme:document.querySelector("#stage-boombox-deck").dataset.boomboxTheme
      }));
      assert.equal(result.sideB.side,"LADO B");
      assert.ok(result.sideB.src.startsWith("/assets/audio/"));
      await page.waitForTimeout(350);
      await page.screenshot({path:join(out,name+"-side-b.png"),scale:"css"});
      await page.locator("#btn-boombox-side-a").click();
      await page.waitForFunction(()=>window.__camiloCassette?.currentTrack?.id==="everything-new");

      // Validate both the displayed value and the player's effective volume target.
      const volume=page.locator("#boombox-volume-range");
      await volume.evaluate(el=>{
        el.value="38";
        el.dispatchEvent(new Event("input",{bubbles:true}));
      });
      result.volume=await page.evaluate(()=>({
        target:window.__camiloCassette.targetVolume,
        value:document.querySelector("#boombox-volume-range").value,
        label:document.querySelector("#boombox-volume-val").textContent
      }));
      assert.equal(result.volume.target,.38,"El control no actualiza el reproductor");
      assert.equal(result.volume.value,"38");
      assert.match(result.volume.label,/38/);

      await page.locator("#btn-boombox-side-b").click();
      await waitState(page,true);
      await page.waitForFunction(()=>window.__camiloCassette.audio.currentTime>47);
      await player.click();
      await waitState(page,false);
      assert.ok(await page.evaluate(()=>window.__camiloCassette.audio.paused));
      // The new time-range control must remain keyboard accessible at pause.
      const seek=page.locator("#boombox-seek");
      assert.equal(await seek.count(),1,"Falta el control de búsqueda de la cinta");
      const seekInfo=await seek.evaluate(el=>({
        type:el.type,min:Number(el.min),max:Number(el.max),value:Number(el.value),
        disabled:el.disabled,
        label:el.getAttribute("aria-label")||el.labels?.[0]?.textContent?.trim()||""
      }));
      assert.equal(seekInfo.type,"range","La búsqueda debe ser un control deslizante");
      assert.equal(seekInfo.min,0);
      assert.ok(seekInfo.max>10,"El control debe tener la duración de la pista");
      assert.ok(!seekInfo.disabled,"La búsqueda está desactivada");
      assert.ok(seekInfo.label.length>0,"Falta un nombre accesible para la búsqueda");
      await seek.focus();
      await page.keyboard.press("Home");
      await page.waitForFunction(()=>window.__camiloCassette.audio.currentTime<.35);
      result.seek=await seek.evaluate(el=>({
        value:Number(el.value),currentTime:window.__camiloCassette.audio.currentTime,
        pending:window.__camiloCassette.pendingSeekTime
      }));
      assert.ok(result.seek.value<=.35,"La tecla Home no mueve el control al inicio");
      assert.ok(result.seek.currentTime<.35&&result.seek.pending===0,"La tecla Home no lleva la cinta al inicio");

      // Stop explicitly returns to pause and suppresses further requests to draw.
      await page.locator("#btn-boombox-stop").click();
      await waitState(page,false);
      await page.waitForFunction(()=>window.__camiloCassette.audio.paused);
      result.stopped=await sample(page);
      if(motion==="reduce")assert.ok(result.stopped.clears<=1);
      else assert.ok(result.stopped.clears<=1,"El canvas sigue dibujando tras quitar la música");

      // Leaving the section cancels the RAF loop even if audio is still available.
      if(!touch && motion!=="reduce"){
        await player.click();
        await waitState(page,true);
        await page.locator("#stage-01-portada").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"start"}));
        await page.waitForFunction(()=>!window.__camiloCassette.isStageVisible);
        result.offscreen=await sample(page);
        assert.equal(result.offscreen.clears,0,"El canvas dibuja continuamente fuera de escena");
        await page.locator("#stage-boombox-deck").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
        await page.waitForFunction(()=>window.__camiloCassette.isStageVisible);
        result.returned=await sample(page);
        assert.ok(result.returned.clears>4,"La cinta no reanudó al regresar al stage");
        await page.locator("#btn-boombox-stop").click();
        await waitState(page,false);
      }
      const dimensions=await page.evaluate(()=>({
        viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
        board:document.querySelector("#stage-boombox-deck .boombox-main-grid").getBoundingClientRect().toJSON(),
        canvas:document.querySelector("#boombox-deck-canvas").getBoundingClientRect().toJSON()
      }));
      result.layout=dimensions;
      assert.ok(dimensions.scrollWidth<=dimensions.viewport+1,"Desbordamiento horizontal");
      result.ok=true;
      console.log("PASS",name,result.playing,result.offscreen||result.pausedVisible);
    }catch(error){
      result.error=error.message;
      report.errors.push(name+" "+error.message);
      console.error("FAIL",name,error.message);
      await page.screenshot({path:join(out,name+"-error.png"),scale:"css"}).catch(()=>{});
    }finally{
      await page.close();
    }
  }
}finally{
  await browser?.close();
  await server.close();
  report.ok=!report.errors.length&&Object.values(report.profiles).every(profile=>profile.ok);
  writeFileSync(join(out,"report.json"),JSON.stringify(report,null,2)+"\n");
  if(!report.ok)process.exitCode=1;
}
