// All hand-drawn scenery is prepared once per side, at pixel-art resolution.
// The existing stereo art is sampled at its native aspect ratio.
const W=864,H=432, BW=592, BH=340, X=(W-BW)/2, Y=52;
function layer(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  return ctx;
}
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));
}
function gradient(c,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  stops.forEach(([k,color])=>g.addColorStop(k,color));
  return g;
}
function seeded(seed){
  let n=seed;
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
}

function landscape(night){
  const c=layer(288,144),rnd=seeded(107);
  const sky=night?[[0,"#090b2d"],[.25,"#362071"],[.56,"#c4308d"],[.82,"#fd704f"],[1,"#f7a461"]]
    :[[0,"#243870"],[.32,"#578bc0"],[.52,"#f49092"],[.79,"#ffc066"],[1,"#fff6ad"]];
  box(c,0,0,288,144,gradient(c,105,sky));
  for(let i=0;i<126;i++){
    const x=rnd()*287|0,y=rnd()*56|0;
    c.globalAlpha=.2+rnd()*.75;
    box(c,x,y,1,1,"#fff6ef");
    if(i%14===0){box(c,x-1,y,3,1,"#c2ecff");box(c,x,y-1,1,3,"#fff6ec")}
  }
  c.globalAlpha=1;
  const sx=night?40:241,sy=night?41:39,r=night?23:20;
  const haze=c.createRadialGradient(sx,sy,0,sx,sy,48);
  haze.addColorStop(0,night?"#ff5f97cc":"#fff895");haze.addColorStop(1,"#ee636400");
  box(c,0,0,288,110,haze);
  const sun=gradient(c,sy+r,night?[[0,"#ffffc2"],[.36,"#ffed80"],[.70,"#ff9a51"],[1,"#ff3165"]]:[[0,"#fff8c7"],[.85,"#fff6bb"],[1,"#ffce78"]]);
  for(let y=-r;y<=r;y++){
    if(night&&y>0&&y%4<(y>11?2:1))continue;
    const w=Math.round(Math.sqrt(r*r-y*y));box(c,sx-w,sy+y,w*2,1,sun);
  }
  if(!night){
    for(let i=0;i<18;i++){
      const x=rnd()*289,y=16+rnd()*47;
      box(c,x,y,8+rnd()*28,1,"#ffd5ad");
      box(c,x+5,y-1,4+rnd()*10,1,"#ffcaba");
    }
    for(let j=0;j<3;j++){
      let n=0;
      for(let x=0;x<288;x++){
        n=n*.82+(rnd()-.5)*2;
        const y=52+j*13+Math.abs(((x+16*j)%55)-26)*.63+5*Math.sin(x*.075+j)+n;
        box(c,x,y,1,114-y,["#ac6289","#5d537b","#343f65"][j]);
        if(j===0&&y<55)box(c,x,y,1,2,"#ffe5be");
      }
    }
    for(let j=0;j<2;j++)for(let i=0;i<34;i++){
      const x=rnd()*288|0,h=9+rnd()*(j?33:20),y=109-h;
      const col=j?"#101c36":"#243253";
      box(c,x,y,1,h,col);
      for(let t=0;t<4;t++)for(let b=0;b<h*.33;b++){
        const w=b*.49|0;box(c,x-w,y+h*t*.19+b,w*2+1,1,col);
      }
    }
  }else{
    for(let j=0;j<3;j++){
      for(let x=-3;x<288;){
        const w=5+Math.floor(rnd()*12), y=Math.round(50+16*j+rnd()*24);
        const shell=["#693476","#341d60","#151736"][j];
        box(c,x,y,w,108-y,shell);
        box(c,x,y,w,1,j===1?"#f355aa":"#824588");
        if(rnd()>.54){
          box(c,x+2,y-3,w-5,3,shell);
          box(c,x+3,y-10,1,10,shell);
          box(c,x+3,y-10,1,1,"#ffaeb6");
        }
        if(j)for(let b=y+3;b<105;b+=4)for(let a=x+2;a<x+w-1;a+=3)if(rnd()>.54)
          box(c,a,b,1+(w>11?1:0),1,rnd()>.48?"#ffab8e":"#55bbed");
        if(j===1&&w>=11)box(c,x+1,y+1,1,13,"#ff4b9b");
        x+=w+1;
      }
    }
  }
  const horizon=night?"#e655d4":"#ffc78c";
  c.save();c.translate(0,106);
  box(c,0,0,288,38,gradient(c,38,[[0,night?"#6f226e":"#75365c"],[.35,"#26193d"],[1,"#0d1128"]]));
  box(c,0,0,288,1,horizon);
  for(const y of [2,5,10,17,27,37])box(c,0,y,288,1,night?"#ab358f":"#884063");
  for(let i=-18;i<=18;i++)for(let y=0;y<38;y++)box(c,144+i*(9+y*.92),y,Math.max(1,Math.abs(i)*.93),1,night?"#773b9a":"#724765");
  c.restore();
  for(let i=0;i<8;i++)box(c,34+i*2,127+i,220-i*4,1,"#0a0924bb");
  for(let i=0;i<16;i++){
    const x=rnd()*275,y=128+rnd()*16;
    box(c,x,y,4+rnd()*12,1,i%3?"#8f57c256":"#4ee7ff56");
  }
  return c.canvas;
}

// Miniature A/B cassettes carry a matching landscape on their paper label.
function cassette(canvas,night,sky){
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const rim=night?'#ff5488':'#63e4ff',ink=night?'#200f3a':'#10203b';
  box(c,0,4,140,78,ink);box(c,4,0,132,86,ink);
  box(c,3,5,134,74,rim);box(c,6,3,128,79,rim);
  box(c,6,6,128,73,night?'#432258':'#195581');
  box(c,11,9,118,50,ink);
  c.drawImage(sky,night?0:188,6,100,100,14,12,112,44);
  box(c,14,12,112,5,night?"#ff5b96":"#ffea99");
  box(c,35,25,70,23,ink);
  box(c,38,28,64,17,"#0b0a20");
  box(c,60,31,20,11,rim);box(c,63,33,14,7,"#241e3c");
  for(const x of [47,93]){
    box(c,x-8,30,16,13,"#e3edff");box(c,x-6,28,12,17,"#e3edff");
    box(c,x-5,32,10,9,ink);box(c,x-1,30,2,5,rim);box(c,x-1,38,2,5,rim);
  }
  for(let i=0;i<6;i++)box(c,35-i,62+i*3,70+i*2,3,ink);
  for(const x of [41,53,87,99])box(c,x-3,70,5,5,night?'#a84c86':'#8acce1');
  for(const x of [9,128])for(const y of [9,73])box(c,x,y,3,3,'#fffed8');
}

function scene(image,night,card){
  const c=layer(W,H), sky=landscape(night);
  cassette(card,night,sky);
  c.drawImage(sky,0,0,W,H);
  const base=layer(BW,BH);
  base.drawImage(image,0,0,BW,BH);
  // Soft light and floor reflection, composited once per tape.
  c.save();c.translate(X,Y+BH+2);c.scale(1,-.54);c.globalAlpha=.24;
  c.drawImage(base.canvas,0,0);c.restore();
  c.save();c.shadowColor=night?"#ff3f9999":"#7edeff88";c.shadowBlur=14;
  c.drawImage(base.canvas,X,Y);c.restore();
  // Different label colours on the physical tape behind the glass.
  box(c,X+229,Y+183,134,14,night?"#f572ad":"#f9d883");
  box(c,X+233,Y+187,7,6,"#fffdd4");
  box(c,X+244,Y+187,110,2,night?"#a32d63":"#1f5081");
  box(c,X+244,Y+191,110,2,"#fffdd4");
  return {still:c.canvas,speaker:base.canvas};
}

const bins=[1,2,3,4,6,8,11,15,21,30,44,67,100];
export function setupDeck(player){
  const a=scene(player.boomboxImg,false,player.btnSideA.querySelector('canvas'));
  const b=scene(player.boomboxImg,true,player.btnSideB.querySelector('canvas'));
  const ctx=player.ctx;
  const levels=new Float32Array(12);
  let last=0;
  return now=>{
    const night=player.currentTrack.theme==='synthwave';
    const frame=night?b:a;
    const active=player.isPlaying&&!player.reduceMotion.matches;
    const t=active?player.audio.currentTime:0;
    const dt=last?Math.min(55,now-last):0;last=now;
    const signal=active?player.readLevels():null;
    const level=player.targetVolume>0?1:0;
    const bass=signal?Math.max(signal[1],signal[2],signal[3])/255:Math.max(0,Math.sin(t*12.4));
    const energy=active?Math.pow(bass,3)*level:0;
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(frame.still,0,0);
    const accent=night?'#ff4483':'#69deff';
    // LCD occupies a 196 × 39 window. Twelve bands, with quick attack / slow decay.
    box(ctx,X+198,Y+99,196,39,'#0b1022');
    box(ctx,X+198,Y+100,196,11,'#191e34');
    for(let i=0;i<12;i++){
      let wave=0;
      if(active&&signal){
        for(let j=bins[i];j<bins[i+1];j++)wave=Math.max(wave,signal[j]/255);
      }else if(active)wave=.19+.72*Math.abs(Math.sin(t*6.6+i*.52)*Math.cos(t*5.3-i*.33));
      levels[i]=active?Math.max(wave*level,levels[i]-dt*.0023):0;
      const lit=Math.max(1,Math.round(levels[i]*7));
      const col=i>=9?accent:i>=5?'#ffd454':night?'#33eaff':'#62ffc9';
      for(let j=0;j<lit;j++)box(ctx,X+207+i*15,Y+131-j*4,12,3,col);
    }
    const r=67;
    if(energy>.04)for(const sx of [94,498]){
      const sy=230;
      ctx.save();ctx.translate(X+sx,Y+sy);
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
      const q=r*(1+energy*.086);
      ctx.drawImage(frame.speaker,sx-r,sy-r,2*r,2*r,-q,-q,2*q,2*q);
      ctx.restore();
      ctx.save();ctx.globalAlpha=energy*.79;ctx.strokeStyle=accent;ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(X+sx,Y+sy,74,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    // The reel diameters change as tape passes from the left reel to the right.
    const progress=player.audio.currentTime/(player.audio.duration||1);
    for(const [i,x] of [263,329].entries()){
      ctx.save();ctx.translate(X+x,Y+217);
      ctx.rotate(player.reelAngle*(i ? .9 : 1.06)+i*.7);
      const r=5+3*(i?progress:1-progress);
      ctx.fillStyle=night?'#4cf7ff':'#fff2cb';
      for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.fillRect(-1.7,-r,3.4,4)}
      ctx.restore();
    }
    if(active){
      for(let i=0;i<4;i++){
        const p=(t*.46+i*.25)%1;
        const x=(i%2?775:95)+10*Math.sin(7*p+i*3);
        ctx.globalAlpha=Math.sin(p*Math.PI)*.95;
        const y=235-122*p;
        const col=i%3?'#ffde79':'#8bf6fc';
        box(ctx,x,y,3,15,col);box(ctx,x,y,8,4,col);box(ctx,x-6,y+12,8,6,col);
      }
      ctx.globalAlpha=1;
    }
  };
}
