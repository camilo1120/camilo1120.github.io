import * as T from "three";

// The workstation runs a miniature workspace, a racer and a motion canvas.
export function createDisplay(kind){
  const main=kind==="main",portrait=kind==="vertical";
  const canvas=document.createElement("canvas");
  const w=canvas.width=main?432:portrait?192:244,h=canvas.height=portrait?320:main?240:156;
  const ctx=canvas.getContext("2d");
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const rect=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height)};
  function circle(x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  }
  const colors=["#49e5fa","#c891fd","#ff97af","#ffd480","#aafddb"];
  const grad=ctx.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,"#19183a");grad.addColorStop(1,"#412868");
  let last=-1,previous,cursor;
  function update(t,mode="coding"){
    if(previous===mode&&t-last<.12)return;
    last=t;previous=mode;
    // Only the caret blinks on the vertical screen. Reuse its pixels and
    // skip the texture upload unless the sampled frame actually changes.
    if(portrait){
      const on=t%1<.6;
      if(on===cursor)return;
      cursor=on;
    }
    rect(0,0,w,h,grad);
    rect(0,0,w,23,"#4b428c");
    for(let i=0;i<3;i++)circle(12+14*i,12,4,colors[i+2]);
    if(mode==="coding"||portrait){
      rect(0,24,22,h-25,"#191735");
      for(let i=0;i<(h-45)/14;i++){
        rect(6,36+i*14,9,3,"#746599");
        const y=34+i*14;
        let x=34+(i%5)*9;
        for(let j=0;j<3;j++){
          const b=16+((i+3)*(j+5)*13)%32;
          if(x+b> (main?w*.58:w-5))break;
          rect(x,y,b,6,colors[(i+j)%5]);x+=b+10;
        }
        if(i===9&&t%1<.6)rect(x,y-2,4,11,"#ffffff");
      }
    }
    if(portrait)return texture.needsUpdate=true;
    if(mode==="gaming"){
      // A little night drive matching the orange die-cast car on the opposite wall.
      const sky=ctx.createLinearGradient(0,0,0,123);
      sky.addColorStop(0,"#131751");sky.addColorStop(.55,"#862aa9");sky.addColorStop(1,"#ff7d46");
      rect(0,0,w,h,sky);circle(221,77,55,"#ffe98c");
      for(let j=0;j<6;j++)rect(164,68+j*9,113,2+j*.68,"#ff8656");
      for(let j=0;j<33;j++){
        const top=82+Math.floor(16*Math.sin(j*4.4)+32*Math.cos((j-16)/6));
        rect(j*14,top,17,94,"#281747");
        for(let r=0;r<3;r++)rect(j*14+3,top+7+7*r,6,2,r===1?"#f95989":"#7f62fa");
      }
      rect(0,120,w,h-120,"#121033");
      const vx=216+Math.sin(t*.93)*22;
      function line(x,y,x2,y2,c,width) {
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);
        ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();
      }
      for(const sign of [-1,1]){
        line(vx,119,vx+sign*233,h,"#6b288e",16);
        line(vx,119,vx+sign*233,h,"#58f5ff",5);
        for(let j=0;j<7;j++){
          const v=((j+t*4)%7/7)**2;
          const dx=sign*v*91;
          line(vx+dx,120+v*119,vx+dx*1.25,120+v*149,"#e5ffff",2+4*v);
        }
      }
      ctx.save();ctx.translate(vx+Math.sin(t*1.86)*36,199);
      for(const sign of [-1,1]){
        rect(sign*44-8,-7,16,24,"#06071b");
        rect(sign*39-3,-38,6,26,"#10102a");
      }
      rect(-59,-39,118,5,"#ff7639");
      rect(-38,-34,76,24,"#f7782e");rect(-32,-31,64,14,"#1f1a3e");
      rect(-55,-18,110,27,"#ff6929");rect(-51,-12,102,14,"#6d1e46");
      for(const sign of [-1,1]){
        rect(sign*37-14,-11,28,9,"#ff294e");rect(sign*37-11,-9,22,4,"#ffefd1");
      }
      rect(-11,-8,22,11,"#ffe99b");rect(-47,7,94,5,"#130c2d");ctx.restore();
      for(let i=0;i<19;i++)rect(17+6*i,16,4,12,i<15+3*Math.sin(t*3)?"#81faff":"#574c8c");
      ctx.fillStyle="#fff";ctx.font="italic 900 21px monospace";ctx.fillText("08",w-46,31);
    }else{
      const x=w*(mode==="coding"?.78:.5),y=h*.53;
      if(mode==="coding")rect(.57*w,24,.43*w,h-24,"#271454");
      ctx.save();ctx.translate(x,y);ctx.rotate(t*.19);
      for(let i=0;i<7;i++){
        ctx.rotate(Math.PI/7);ctx.strokeStyle=colors[i%5];ctx.lineWidth=3;
        ctx.beginPath();ctx.ellipse(0,0,h*.26,h*(.14+.04*Math.sin(t+i)),0,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
      for(let i=0;i<5;i++)rect(w*.08+i*w*.164,h-23,w*.14,9,colors[i]);
    }
    texture.needsUpdate=true;
  }
  update(0);
  return {texture,update};
}
