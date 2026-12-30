// Verify the four contact stickers without opening external links.
import assert from "node:assert/strict";
import {mkdirSync,writeFileSync} from "node:fs";
import {resolve,join} from "node:path";
import {parseArgs} from "node:util";
import {chromium} from "playwright-core";
import {preview} from "vite";

const {values}=parseArgs({options:{out:{type:"string",default:"output/playwright/foil15"}}});
const out=resolve(values.out);
mkdirSync(out,{recursive:true});
const expected=[
  ["wa","WHATSAPP","https://wa.me/573138020261"],
  ["li","LINKEDIN","https://www.linkedin.com/in/camilo-andr%C3%A9s-%C3%A1lvarez-morera-ba32403b1/"],
  ["gh","GITHUB","https://github.com/camilo1120"],
  ["ig","INSTAGRAM","https://www.instagram.com/camilo1120_/"]
];
const profiles=[
  ["desktop",1440,900,1,false,"no-preference","es"],
  ["mobile",390,844,2,true,"no-preference","es"],
  ["landscape",844,390,2,true,"no-preference","es"],
  ["reduced",1440,900,1,false,"reduce","en"]
];
const report={profiles:{},errors:[]};
const server=await preview({configFile:false,build:{outDir:resolve("dist")},preview:{host:"127.0.0.1",port:0,open:false}});
const origin="http://127.0.0.1:"+server.httpServer.address().port;
let browser;

try{
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--mute-audio"]});
  for(const [name,width,height,dpr,touch,motion,lang] of profiles){
    const result=report.profiles[name]={ok:false,stickers:{}};
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:touch,hasTouch:touch,reducedMotion:motion,permissions:[],serviceWorkers:"block"});
    page.setDefaultTimeout(20000);
    page.on("pageerror",e=>report.errors.push(name+" "+e.message));
    page.on("response",r=>{
      if(r.url().startsWith(origin+"/")&&r.status()>=400)report.errors.push(name+" "+r.status()+" "+r.url());
    });
    // Allow font stylesheets and files. Other external services and links are never followed.
    await page.route("**/*",route=>{
      const url=new URL(route.request().url());
      return url.origin===origin||["fonts.googleapis.com","fonts.gstatic.com"].includes(url.hostname)
        ?route.continue():route.abort();
    });
    try{
      await page.goto(origin+"/?lang="+lang+"#stage-11-contact",{waitUntil:"domcontentloaded"});
      const stage=page.locator("#stage-11-contact");
      const board=stage.locator(".stage11-stickers-board");
      const stickers=stage.locator(".holo-contact-sticker");
      assert.equal(await stickers.count(),4,"Deben existir cuatro tarjetas");
      await page.waitForFunction(()=>document.querySelector("#stage11-camilo-fallback")?.classList.contains("is-canvas-ready") || document.querySelector("#stage11-camilo-bubble")?.dataset.gazeTarget);
      await page.waitForTimeout(2200);
      await page.screenshot({path:join(out,name+"-open.png"),scale:"css"});
      await board.evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
      await page.waitForTimeout(1200);
      await board.screenshot({path:join(out,name+"-board.png"),animations:"disabled"});
      await page.screenshot({path:join(out,name+"-section.png"),scale:"css"});
      for(const [id,label,href] of expected){
        const card=stage.locator('.holo-contact-sticker[data-sticker-id="'+id+'"]');
        const item=result.stickers[id]={};
        assert.equal(await card.getAttribute("href"),href,"Destino de "+id);
        assert.equal((await card.locator(".holo-label").textContent()).trim(),label,"Nombre de "+id);
        const handle=card.locator(".holo-handle");
        await handle.scrollIntoViewIfNeeded();
        item.bounds=await handle.evaluate(el=>{
          const h=el.getBoundingClientRect(),c=el.closest(".holo-contact-sticker").getBoundingClientRect();
          return {left:h.left,right:h.right,cardLeft:c.left,cardRight:c.right,visibleWidth:el.clientWidth,contentWidth:el.scrollWidth};
        });
        assert.ok(item.bounds.contentWidth<=item.bounds.visibleWidth+1,"Texto truncado en "+id);
        assert.ok(item.bounds.left>=item.bounds.cardLeft-1&&item.bounds.right<=item.bounds.cardRight+1,"Texto fuera de tarjeta "+id);
        const state=()=>card.evaluate(el=>{
          const style=getComputedStyle(el);
          return {gazing:el.classList.contains("is-camilo-gazing"),x:el.style.getPropertyValue("--tilt-x"),y:el.style.getPropertyValue("--tilt-y"),transform:style.transform};
        });
        if(!touch&&motion!=="reduce"){
          const rect=await card.boundingBox();
          assert.ok(rect,"Tarjeta visible "+id);
          await card.hover({position:{x:rect.width*.24,y:rect.height*.35}});
          await page.waitForTimeout(340);
          item.first=await state();
          assert.ok(item.first.gazing,"La mirada no se activa "+id);
          assert.ok(item.first.x&&item.first.y,"Faltan variables de giro "+id);
          await card.hover({position:{x:rect.width*.76,y:rect.height*.65}});
          await page.waitForTimeout(340);
          item.second=await state();
          assert.ok(item.second.x&&item.second.y,"Faltan variables al mover "+id);
          assert.notDeepEqual([item.first.x,item.first.y],[item.second.x,item.second.y],"Giro inmóvil "+id);
          assert.notEqual(item.first.transform,item.second.transform,"Transformación inmóvil "+id);
          assert.match(item.second.transform,/matrix3d\(/,"Se esperaba giro 3D "+id);
          await card.screenshot({path:join(out,name+"-"+id+"-hover.png")});
          await page.mouse.move(1,1);
          await page.waitForTimeout(320);
          item.rest=await state();
          assert.equal(item.rest.x,"","No se limpia X "+id);
          assert.equal(item.rest.y,"","No se limpia Y "+id);
        }
        if(!touch&&motion==="reduce"){
          const rect=await card.boundingBox();
          await card.hover({position:{x:rect.width*.25,y:rect.height*.35}});
          await page.waitForTimeout(250);
          item.reduced=await state();
          assert.ok(!item.reduced.x&&!item.reduced.y&&!item.reduced.transform.includes("matrix3d"),"Giro con movimiento reducido "+id);
          await page.mouse.move(1,1);
        }
        if(!touch){
          // Tab from the preceding card checks keyboard focus in DOM order.
          const idx=expected.findIndex(e=>e[0]===id);
          if(idx===0) await card.focus();
          else await page.keyboard.press("Tab");
          assert.ok(await card.evaluate(el=>document.activeElement===el),"Foco por teclado "+id);
          await page.waitForTimeout(180);
          item.focus=await state();
          assert.ok(item.focus.gazing,"La mirada no sigue el foco "+id);
          if(motion!=="reduce")await card.screenshot({path:join(out,name+"-"+id+"-focus.png")});
        }
      }
      result.ok=true;
      console.log("PASS",name);
    }catch(e){
      result.error=e.message;
      report.errors.push(name+" "+e.message);
      console.error("FAIL",name,e.message);
      await page.screenshot({path:join(out,name+"-error.png"),scale:"css"}).catch(()=>{});
    }finally{await page.close()}
  }
}finally{
  await browser?.close();
  await server.close();
  report.ok=!report.errors.length&&Object.values(report.profiles).every(p=>p.ok);
  writeFileSync(join(out,"report.json"),JSON.stringify(report,null,2)+"\n");
  if(!report.ok)process.exitCode=1;
}
