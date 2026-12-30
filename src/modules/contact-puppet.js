// The original 331 × 332 drawing is the registration sheet for all pivots.
// Bake the cut lines only on load. Never sample pixels in the frame loop.
const paths=new Map();
function path(d) {
  if(!paths.has(d)) paths.set(d,new Path2D(d));
  return paths.get(d);
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const TAU=Math.PI*2;
const skin='#ffc28d';
const ink='#24131a';

function curve(ctx,d,color,width=0) {
  const shape=typeof d==='string'?path(d):d;
  if(width){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(shape)}
  else {ctx.fillStyle=color;ctx.fill(shape)}
}

function oval(ctx,x,y,w,h,color,angle=0) {
  ctx.fillStyle=color;ctx.beginPath();
  ctx.ellipse(x,y,w,h,angle,0,TAU);ctx.fill();
}

function joint(ctx,x,y,angle,dx=0,dy=0) {
  ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(angle);ctx.translate(-x,-y);
}

function plate(image,bounds,mask,paint) {
  const [x,y,w,h]=bounds;
  const sheet=document.createElement('canvas');
  sheet.width=w*2;sheet.height=h*2;
  const g=sheet.getContext('2d');
  g.scale(2,2);g.translate(-x,-y);
  g.imageSmoothingQuality='high';
  g.save();
  if(mask){g.clip(path(mask))}
  g.drawImage(image,0,0);
  g.restore();
  paint?.(g);
  return c=>c.drawImage(sheet,x,y,w,h);
}

const lenses=[
  path('M88 106 Q88 102 94 100 L122 88 Q131 85 134 96 L138 113 Q140 124 131 127 L108 134 Q99 137 95 128 Z'),
  path('M150 84 Q150 81 155 80 L171 74 L177 94 L181 108 Q165 115 157 109 Z')
];
const eyes=[
  {x:116.5,y:111,rx:17.6,ry:17.9,angle:-.29,iris:9.5,pupilX:2.1},
  {x:162.7,y:95.1,rx:11.3,ry:15.5,angle:-.28,iris:7.25,pupilX:1.1}
];
const lidPath=path('M-1 .13 C-1 -.64 -.65 -1 .01 -1 C.69 -1 1 -.42 1 .18 Q1 1.03 .19 .99 C-.52 1.04 -.98 .91 -1 .13Z');
const browLeft=path('M89 97 C90 86 101 75 113 73 Q121 72 124 79 Q125 82 120 82 C107 81 99 87 89 97Z');
const browRight=path('M145 75 Q145 65 155 62 Q163 60 168 69 C160 66 154 72 145 75Z');
const handShape='M170 163 Q167 148 174 142 Q179 134 188 127 L186 117 Q192 109 198 113 Q213 122 207 141 L198 151 Q183 152 170 163Z';
const hairSeam='M6 106 Q44 81 72 79 C93 70 100 53 126 53 L151 43 Q172 49 195 66';
const bootFront='M131 292 Q141 282 152 275 Q164 262 177 257 C190 254 201 252 213 261 L229 276 Q242 278 249 285 Q262 288 263 305 L264 331 L128 331Z';
const bootBack='M234 277 Q242 257 257 254 Q267 250 278 256 L285 266 L330 276 L330 331 L263 331 L262 303 Q262 290 234 277Z';

// Contour and lens remain rigid. The eyelids go over the pupil, never over
// the glasses. The upper lid travels farther than the lower one.
function drawEye(c,e,m) {
  const {x,y,angle,rx,ry,iris,pupilX}=e;
  const closed=m.blink;
  joint(c,x,y,angle);
  c.translate(x,y);
  c.save();c.scale(rx,ry);c.clip(lidPath);c.scale(1/rx,1/ry);
  c.fillStyle='#fff4da';c.fillRect(-rx-1,-ry-1,2*rx+2,2*ry+2);
  // Match Stage 01's directional pie-cut pupils, including the smooth
  // closing of the wedge when switching sides. Clip inside the eyelids.
  const facing=clamp((m.gazeX+(e===eyes[0]?-.14:.14))*3.7,-1,1);
  const sign=facing<0?-1:1;
  const arc=.413*Math.abs(facing);
  const pitch=m.gazeY*.25;
  const axis=sign<0?Math.PI-pitch:pitch;
  const px=pupilX+m.gazeX*(rx-iris-1.2);
  const py=-.3+m.gazeY*3.3;
  const pupilH=ry*.815;
  c.beginPath();
  c.ellipse(px,py,iris,pupilH,0,axis+arc,axis+TAU-arc);
  c.lineTo(px+sign*iris*.055,py+Math.sin(axis)*.7);
  c.closePath();c.fillStyle='#100e17';c.fill();
  const high=-ry*1.15+(ry*1.27)*closed;
  const low=ry*1.14-ry*1.02*closed;
  const bend=closed*4.5;
  if(closed>0){
    c.fillStyle=skin;
    c.beginPath();c.moveTo(-rx,-ry-2);c.lineTo(-rx,high);
    c.quadraticCurveTo(0,high+bend,rx,high);c.lineTo(rx,-ry-2);c.fill();
    c.beginPath();c.moveTo(-rx,ry+2);c.lineTo(-rx,low);
    c.quadraticCurveTo(0,low+bend,rx,low);c.lineTo(rx,ry+2);c.fill();
    c.strokeStyle=ink;c.lineWidth=2.4;
    c.beginPath();c.moveTo(-rx,high);c.quadraticCurveTo(0,high+bend,rx,high);c.stroke();
  }
  c.restore();
  c.globalAlpha*=Math.max(0,1-closed*2.8);
  c.strokeStyle=ink;c.lineWidth=2.15;c.lineCap='round';
  c.beginPath();c.moveTo(-rx,ry*.24);
  c.bezierCurveTo(-rx-1,-ry*.78,-rx*.43,-ry-.7,0,-ry);
  c.quadraticCurveTo(rx*.69,-ry-.4,rx*.92,-ry*.18);
  c.stroke();c.restore();
}

// Bake the contact art into four shallow, bevelled cutouts. The wide glow
// is a single diffuse light behind the figure. Sharp edges follow each joint.
function canvas2d(w,h,read=false) {
  const sheet=document.createElement('canvas');
  sheet.width=w; sheet.height=h;
  return sheet.getContext('2d',{willReadFrequently:read});
}

function rimPlate(bounds,paint) {
  const [x,y,w,h]=bounds;
  const alpha=canvas2d(w,h,true);
  alpha.translate(-x,-y);
  paint(alpha);
  // Keep antialiasing on the drawing but exclude stray translucent pixels
  // from the thickness mask. Only read these small plates at construction.
  const mask=alpha.getImageData(0,0,w,h);
  for(let i=3;i<mask.data.length;i+=4)mask.data[i]=clamp((mask.data[i]-90)*3,0,255);
  alpha.putImageData(mask,0,0);
  const edge=canvas2d(w,h);
  const face=edge.createLinearGradient(-x,0,306-x,0);
  for(const [t,color] of [[0,'#49f8ff'],[.18,'#abfcff'],[.45,'#eee3ff'],[.65,'#ffa958'],[1,'#ff659f']])
    face.addColorStop(t,color);
  // Small stamped offsets preserve the tips of the hair and the shoe laces.
  function border(radius,fill,dx,dy) {
    const band=canvas2d(w,h);
    for(let i=0;i<12;i++) {
      const a=TAU*i/12;
      band.drawImage(alpha.canvas,dx+Math.cos(a)*radius,dy+Math.sin(a)*radius);
    }
    band.globalCompositeOperation='source-in';
    band.fillStyle=fill; band.fillRect(0,0,w,h);
    edge.drawImage(band.canvas,0,0);
  }
  const side=edge.createLinearGradient(0,-y,w*.38,322-y);
  for(const [t,color] of [[0,'#421a73'],[.2,'#9056cd'],[.37,'#351f63'],[.66,'#261340'],[.82,'#724398'],[1,'#251933']])
    side.addColorStop(t,color);
  border(5.6,'#100b22',5.5,6.2);
  border(4.5,side,4.8,5.1);
  border(3.6,'#160e2a',1,1);
  border(2.25,face,0,0);
  return c=>c.drawImage(edge.canvas,x,y);
}

function backlight(image){
  const light=canvas2d(398,393);
  light.shadowOffsetX=480;
  light.shadowColor='#9b47ff'; light.shadowBlur=24;
  light.drawImage(image,33-480,30);
  light.shadowColor='#bc79ff'; light.shadowBlur=13;
  light.drawImage(image,33-480,30);
  light.shadowColor='#bc98ff'; light.shadowBlur=6;
  light.drawImage(image,36-480,34);
  return c=>c.drawImage(light.canvas,-33,-30);
}

export function createContactPuppet(image) {
  const body=plate(image,[7,142,285,185],
    'M10 164 L50 164 L87 161 L112 165 L145 161 L168 169 L205 146 L242 153 L288 226 L277 256 Q253 246 234 278 L219 270 Q190 244 159 273 L133 293 L133 328 L9 328Z');
  const front=plate(image,[127,246,141,85],bootFront);
  const back=plate(image,[230,240,100,90],bootBack);
  const hand=plate(image,[164,106,53,61],handShape);
  const sleeve=plate(image,[160,144,78,81],
    'M166 169 Q181 151 200 149 L237 147 L237 195 Q226 195 213 205 L202 217 Q191 226 183 220 L171 209 L174 199 L166 189 L161 177Z');
  const hair=plate(image,[0,0,203,112],hairSeam+' L201 103 L202 0 L0 0 L0 110Z');
  const face=plate(image,[0,35,199,141],
    'M3 91 Q46 76 70 72 C91 65 102 47 126 46 L151 36 Q174 43 202 56 L201 108 L189 114 L186 119 L190 128 Q168 138 171 159 Q153 176 136 166 Q129 163 113 167 L89 158 Q78 168 55 166 L3 150Z',
    g=>{
      // The lens overhangs the temple. Keep its interior clear of the rim.
      g.globalCompositeOperation='destination-over';
      curve(g,'M173 70 Q189 67 193 83 L197 102 Q198 112 182 112Z','#4b4063');
      g.globalCompositeOperation='source-over';
      // Restore the skin behind the eyebrows and smile for independent motion.
      curve(g,'M89 98 Q89 84 103 77 Q114 70 121 74 Q130 81 122 84 Q103 87 89 98Z','#e6935e');
      curve(g,'M144 76 Q142 65 155 60 L166 64 L169 71 Q157 70 144 76Z','#de844f');
      const cheek=g.createLinearGradient(123,138,168,148);
      cheek.addColorStop(0,'#fcc08a');cheek.addColorStop(.7,skin);cheek.addColorStop(1,'#fbb17c');
      curve(g,'M121 141 L126 136 Q145 137 165 130 Q173 129 167 139 Q157 155 135 150 Q127 148 121 141Z',cheek);
      // Blank out the original pupils inside the glasses before laying in the new eyes.
      for(const [i,e] of eyes.entries()){
        g.save();g.clip(lenses[i]);g.translate(e.x,e.y);g.rotate(e.angle);
        g.scale(e.rx+1.65,e.ry+1.75);curve(g,lidPath,skin);g.restore();
      }
      // The cheek continues slightly under the resting fingers.
      curve(g,'M168 145 Q176 132 187 126 L191 136 L175 156 L168 158Z','#f4a16f');
    });
  const smile=plate(image,[121,129,49,23],
    'M123 141 L128 137 Q145 137 165 131 Q171 130 166 138 Q157 155 135 149 Q127 147 123 141Z');
  const browMotion=(c,shape,x,y,lift,angle)=>{
    joint(c,x,y,angle,0,-lift);
    curve(c,shape,'#200e10');c.restore();
  };
  const glint=path('M-1 -14 L4 -14 L-4 14 L-9 14 Z M7 -14 L8.4 -14 L.4 14 L-1 14Z');
  const light=backlight(image);
  const skull=rimPlate([-9,-7,232,201],g=>{face(g);hair(g);hand(g)});
  const torso=rimPlate([-3,127,302,213],g=>{body(g);sleeve(g)});
  const sole=rimPlate([113,236,174,109],front);
  const heel=rimPlate([216,227,133,117],back);
  return function draw(c,m){
    const {t,beat,breath,tilt,sway,bob,tap,accent}=m;
    c.save();c.translate(23,20);c.scale(.93,.93);
    const lift=Math.max(0,beat),echo=Math.max(0,-beat);
    const headY=bob-breath*1.45+tap*1.9;
    c.save();c.globalAlpha=.93+breath*.07;light(c);c.restore();
    joint(c,145,307,breath*.004,0,-breath*1.12);torso(c);c.restore();
    joint(c,251,308,-.063*echo,0,-echo*.65);heel(c);c.restore();
    joint(c,143,314,-.096*lift,0,-lift*.65);sole(c);c.restore();
    joint(c,173,140,tilt,sway,headY);skull(c);c.restore();
    // The lower silhouette is planted. Small hidden overlaps cover each hinge.
    joint(c,145,307,breath*.004,0,-breath*.45);
    c.translate(145,308);c.scale(1+breath*.003,1+breath*.009);c.translate(-145,-308);
    curve(c,'M51 168 L79 147 L161 148 L167 171 L113 169 L86 164Z','#241b25');
    curve(c,'M67 165 L87 146 L151 151 L147 164 L110 166 L83 162Z','#a35b4a');
    oval(c,149,164,37,13,'#211c30');
    oval(c,262,278,21,20,'#241e22');
    oval(c,179,285,47,23,'#261f24',-.38);
    body(c);
    c.restore();
    joint(c,251,308,-.063*echo,0,-echo*.65);
    // Rebuild the covered heel behind the near shoe, so the sole stays continuous.
    curve(c,'M235 277 L255 270 L278 284 L280 307 L278 318 L238 318 L229 302Z','#18141b');
    curve(c,'M235 277 L255 272 L278 285 L278 300 L235 302Z','#17295b');
    curve(c,'M231 302 L264 302 L270 316 L238 316Z','#f6dfbe');
    back(c);c.restore();
    joint(c,143,314,-.096*lift,0,-lift*.65);front(c);c.restore();
    joint(c,173,140,tilt,sway,headY);
    face(c);
    joint(c,103,65,m.drag*.016,0,-.7*m.drag);hair(c);c.restore();
    const brow=m.brow+.65*breath-1.1*m.blink;
    browMotion(c,browLeft,109,82,brow*1.55,-brow*.043);
    browMotion(c,browRight,156,68,brow*1.1,brow*.047);
    for(const e of eyes)drawEye(c,e,m);
    // A softly tinted reflection tracks across each of the existing lenses.
    for(let i=0;i<eyes.length;i++){
      const eye=eyes[i];
      c.save();c.clip(lenses[i]);
      c.translate(eye.x+11*m.gazeX+m.sweep*30,eye.y);
      c.globalAlpha=(.055+.19*m.shine);
      c.scale(.77,1.55);curve(c,glint,accent);c.restore();
    }
    if(m.whistle>.05){
      const pulse=.85+.15*Math.cos(t*18);
      oval(c,152,141,7.4,5.3,'#f19868',-.21);
      oval(c,153,140,5.3*pulse,4.3,'#42151c',-.21);
      oval(c,154,142,2.1,1.1,'#fa9f87',-.21);
      oval(c,146,145,1.6,.75,'#fff0c7',-.21);
    }else{
      joint(c,145,142,-.017*m.brow,0,-.6*m.brow);
      smile(c);c.restore();
    }
    c.restore();
    joint(c,187,202,-.003*breath-.004*beat,0,-breath*.96);
    joint(c,183,155,.35*tilt,sway*.55,headY*.48);hand(c);c.restore();
    sleeve(c);c.restore();
    c.restore();
  };
}
