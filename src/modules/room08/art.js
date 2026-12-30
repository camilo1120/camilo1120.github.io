import * as THREE from "three";

// Deterministic illustrations are drawn once when the room comes into view.
export function paint(w,h,draw) {
  const canvas=document.createElement("canvas");
  canvas.width=w; canvas.height=h;
  const ctx=canvas.getContext("2d");
  let state=972431;
  draw(ctx,()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296),w,h);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

function gradient(c,from,to,colors) {
  const g=c.createLinearGradient(...from,...to);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

function halo(c,x,y,r,col) {
  const glow=c.createRadialGradient(x,y,1,x,y,r);
  glow.addColorStop(0,col);glow.addColorStop(1,col.slice(0,7)+"00");
  c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}

export function skyline() {
  return paint(1440,960,(c,rnd,w,h)=>{
    c.fillStyle=gradient(c,[0,0],[0,790],["#110e42","#29216d","#6751a8","#df7eb5","#ffbc92","#684379"]);
    c.fillRect(0,0,w,h);
    halo(c,525,410,430,"#ff9fa68f");
    for(let i=0;i<340;i++){
      let x=rnd()*w,y=90+rnd()*360,s=rnd();
      c.fillStyle="rgba(250,233,255,"+(.25+s*.7)+")"; c.fillRect(x,y,1.2+s*2,1.2+s*2);
      if(s>.965){c.fillRect(x-5,y+1,13,1);c.fillRect(x+1,y-6,1,15)}
    }
    // Layered banks of high clouds with rim light.
    function clouds(count,low,range,shade) {
      for(let i=0;i<count;i++){
        const x=rnd()*1750-120,y=low+rnd()*range,k=.28+rnd()*1.12;
        c.save();c.translate(x,y);c.scale(k,k*.52);c.rotate(-.08);
        c.fillStyle=shade;c.beginPath();
        c.moveTo(-208,8);c.quadraticCurveTo(-160,-4,-115,2);
        c.bezierCurveTo(-92,-10,-80,-15,-51,-12);
        c.bezierCurveTo(-23,-52,35,-45,61,-13);
        c.bezierCurveTo(92,-20,115,-2,125,-2);
        c.lineTo(245,2);c.lineTo(40,12);c.lineTo(-140,10);c.fill();
        c.fillStyle="#ffd1b54d";c.fillRect(-121,10,163,3);c.fillRect(76,5,115,2);c.restore();
      }
    }
    clouds(23,170,275,"#342b7840");
    halo(c,526,333,264,"#ffb7b4c9");
    c.fillStyle=gradient(c,[0,226],[0,433],["#fff9da","#ffd5bc","#ff9d9d"]);
    c.beginPath();c.arc(526,333,102,0,Math.PI*2);c.fill();
    clouds(21,356,182,"#db779f9e");
    clouds(12,463,92,"#9d568bae");
    // Distant mountain ridges and a hazy valley.
    for(let j=0;j<3;j++){
      c.fillStyle=["#946195","#724d95","#56397f"][j];c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+19;x+=18){
        c.lineTo(x,455+61*j+Math.sin(x*.007-j)*42+42*Math.sin(x*.013+j)+rnd()*11);
      }c.lineTo(w,h);c.fill();
    }
    function tower(x,y,width,layer) {
      const side=width*.22;
      const color=["#74538b","#473a80","#2e2860","#191839","#10142e"][layer];
      c.fillStyle=color;c.fillRect(x,y,width,h-y);
      c.fillStyle=x<530?"#fea39640":"#12163177";c.fillRect(x,y,side,h-y);
      c.fillStyle="#ffd7bd78";c.fillRect(x,y,width,2);
      if(rnd()>.50){
        c.fillStyle=color;c.fillRect(x+.19*width,y-14,width*.53,14);
        c.fillRect(x+.28*width,y-36,2,28);
        c.fillStyle="#ff625c";c.fillRect(x+.28*width-1,y-38,5,4);
      }
      const step=6+layer*3;
      const pan=rnd();
      for(let yy=y+9;yy<h;yy+=step){
        const on=rnd()>.3;
        for(let xx=x+side+3;xx<x+width-step*.25;xx+=step*.75){
          if(rnd()<.26)continue;
          const k=rnd();
          c.fillStyle=on&&k>.43 ? (pan>.47 ? (k>.88?"#fff3bf":"#ffba91") : (k>.88?"#8df8ff":"#91afff")) : "#ad8ae940";
          c.globalAlpha=.27+layer*.12+rnd()*.21;
          c.fillRect(xx,yy,step*.44,step*.44);
        }
      }
      c.globalAlpha=1;
      if(layer>=2&&rnd()<.5){
        const col=rnd()>.5?"#ff6eae":"#60eeff";
        c.fillStyle=col;c.fillRect(x+4,y+18,4,29+rnd()*84);
        halo(c,x,y+50,45,col+"54");
      }
    }
    for(let j=0;j<4;j++){
      let x=-52;
      while(x<w){
        const ww=(.5+rnd())*(34+j*23);
        tower(x,570+j*86-rnd()*(88+j*25)-Math.abs(x-600)*.14,ww,j);x+=ww+2;
      }
    }
    // A slender illuminated communications mast.
    c.save();c.translate(1012,263);
    for(const k of [-1,1]){
      c.strokeStyle="#4e3476";c.lineWidth=8;c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(k*12,305,k*81,451);c.stroke();
      c.strokeStyle="#ff897b";c.lineWidth=3;c.stroke();
    }
    for(let i=0;i<15;i++){
      const y=i*29+35,l=y*y*.00034+3;c.strokeStyle=i%3?"#9d5a95":"#ffc6a1";c.lineWidth=4;
      c.beginPath();c.moveTo(-l,y);c.lineTo(l,y);c.lineTo(-l-4,y+29);c.stroke();
    }
    c.fillStyle="#312456";c.fillRect(-23,167,46,22);c.fillRect(-45,280,90,27);
    c.fillStyle="#ffcd93";c.fillRect(-24,170,48,6);c.fillRect(-43,284,86,11);
    c.fillRect(-1,-42,3,108);halo(c,0,-44,42,"#ff8078ce");
    c.fillStyle="#fff1cc";c.fillRect(-3,-46,6,6);c.restore();
    tower(50,317,160,4);tower(208,526,122,4);tower(1200,400,140,4);tower(1024,662,182,4);
    for(const [x,y,txt,col] of [[156,380,"ネオン","#ff71ac"],[1231,500,"夜空","#6ef8ff"]]){
      c.fillStyle="#131537";c.fillRect(x-8,y-7,61,txt.length*44+30);
      c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,y,45,txt.length*44+12);
      c.fillStyle=col;c.font='bold 34px "Yu Gothic",sans-serif';
      for(let j=0;j<txt.length;j++)c.fillText(txt[j],x+5,y+39+j*44);
      halo(c,x+22,y+48,94,col+"50");
    }
    for(let i=0;i<3;i++){
      c.strokeStyle="#110e31";c.lineWidth=4-i;c.beginPath();c.moveTo(-10,36+i*23);
      c.quadraticCurveTo(654,388-i*24,w+10,64+i*37);c.stroke();
    }
    c.fillStyle="#9ed0ff24";
    for(let n=0;n<410;n++){
      const x=rnd()*w,y=rnd()*h;
      c.fillRect(x,y,1,4+rnd()*15);
    }
    const glass=gradient(c,[0,0],[w,0],["#19143083","#ffbcbb03","#7197f30a","#170e307e"]);
    c.fillStyle=glass;c.fillRect(0,0,w,h);
  });
}

export function oak() {
  return paint(512,128,(c,rnd,w,h)=>{
    c.fillStyle="#f4d6b9";c.fillRect(0,0,w,h);
    for(let i=0;i<105;i++){
      const x=rnd()*w,y=rnd()*h;
      c.strokeStyle="rgba(104,43,42,"+(.02+rnd()*.12)+")";c.lineWidth=.3+rnd()*2.2;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+45,y+3,x+99,y-2,x+148,y);c.stroke();
    }
  });
}

export function carpet() {
  return paint(768,512,(c,rnd,w,h)=>{
    c.fillStyle="#26234d";c.fillRect(0,0,w,h);
    for(const [pad,col,line] of [[13,"#edafa0",4],[26,"#775a99",11],[45,"#bb91b3",3]]){
      c.beginPath();c.roundRect(pad,pad,w-2*pad,h-2*pad,50);c.strokeStyle=col;c.lineWidth=line;c.stroke();
    }
    c.save();c.beginPath();c.roundRect(56,56,656,400,36);c.clip();
    c.fillStyle="#534689";c.fillRect(0,0,w,h);
    c.fillStyle="#ffb67d";c.beginPath();c.arc(384,232,116,0,Math.PI*2);c.fill();
    for(let i=0;i<6;i++){
      c.fillStyle=["#da749b","#a067aa","#71599a","#4c4087","#30285c","#1d204a"][i];c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=4)c.lineTo(x,231+i*41+53*Math.sin(x/123+i*.43)+29*Math.cos(x/57+i*.51));
      c.lineTo(w,h);c.fill();
    }
    c.restore();
    for(let i=0;i<28000;i++){c.fillStyle=i%2?"#e8ccba26":"#100d302b";c.fillRect(w*rnd(),h*rnd(),1.5,2)}
  });
}
