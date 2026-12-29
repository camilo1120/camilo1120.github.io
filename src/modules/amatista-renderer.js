// Compilo Amatista · adaptado del HTML original de Camilo.
// WebGL 2. Cada punto conserva posición, escala, rotación, pigmento y atributos de luz.
import { period, eyelidAttributes, blinkAt, presenceAt } from "./amatista-motion.js";

export function createPortrait(canvas, bytes) {
 const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});
 if (!gl) throw Error("WebGL 2");
const TAU=Math.PI*2;
function streamLines(){
 let seed=67155;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) /4294967296);
 const randn=()=>Math.sqrt(-2*Math.log(.00001+.99998*rand()))*Math.sin(rand()*6.2831853);
 const data=new Float32Array(186000*8);
 let offset=0;
 function push(x,y,z,id,dist,r,alpha){
  let k=(1.68-z)/1660;
  data[offset++]=(x-836)*k;
  data[offset++]=(470.5-y)*k;
  data[offset++]=z;
  data[offset++]=rand();
  data[offset++]=dist;
  data[offset++]=id;
  data[offset++]=r;
  data[offset++]=alpha;
 }
 // Camera-space strokes follow the long strands, the cheek and the silhouetted fringe.
 const arcs=[
 [691,10,367,216,176,140,-92,334,.21,-.09,.49],
 [620,66,223,179,150,-37,-81,154,.19,-.23,.48],
 [509,70,261,142,327,433,-107,505,-.045,.16,.47],
 [302,509,236,641,127,520,-49,658,-.09,.22,.88],
 [296,644,181,750,209,936,-115,1102,-.08,-.25,.58],
 [370,493,182,832,-20,773,-202,710,-.063,.12,.49],
 [511,494,465,888,456,954,370,1119,.15,.23,.32],
 [609,520,746,743,815,897,525,1099,.186,.08,.43],
 [792,28,954,-14,1116,-53,1373,-282,.2,.16,.28],
 [1292,44,1360,164,1393,201,1698,64,.126,-.33,.26],
 [1487,157,1586,281,1444,528,1755,500,-.13,.17,.6],
 [1492,288,1485,456,1266,408,1659,782,-.13,.08,.84],
 [1365,477,1329,786,1619,1036,1747,844,-.21,.19,.58],
 [1259,446,1183,726,1504,751,1680,1076,-.087,.10,.37],
 [974,877,1186,624,1188,870,1557,982,.02,-.32,.29],
 [874,908,755,878,612,846,555,1105,.017,-.15,.32],
 [312,344,238,316,175,441,49,332,-.11,-.28,.42],
 [581,285,428,267,260,351,210,57,.14,.09,.28],
 [1407,40,1463,98,1566,33,1744,-125,.03,.21,.50]
 ];
 for(const [i,arc] of arcs.entries()){
   const [x0,y0,x1,y1,x2,y2,x3,y3,z0,z1,light]=arc;
   const id=rand();
   for(let j=0;j<10;j++){
    const width=randn()*38;
    const freq=rand()*6, angle=rand()*6.283;
    const h=randn()*.053;
    const mist=j>4;
    const core=j===0||j===1;
    const total=core?1460:(mist?560:454);
    for(let k=0;k<total;k++){
     const f=core?(k+rand()*.72)/total:rand(),r=1-f,rt=Math.sin(f*3.14159);
     const curl=rt*(width+6*Math.sin(freq*f+angle)+2.4*Math.cos(28*f+angle));
     const sigma=(core?.125:mist?8.0+rand()*36:rand()*1.3)*(.15+.85*rt);
     const x=x0*r*r*r+3*x1*f*r*r+3*x2*f*f*r+x3*f*f*f+.52*curl+randn()*sigma;
     const y=y0*r*r*r+3*y1*f*r*r+3*y2*f*f*r+y3*f*f*f+curl+randn()*sigma;
     const z=z0+(z1-z0)*f+h*rt+sigma*.002*randn();
     push(x,y,z,id+.006*j,f,mist?1:0,light*(core?.76:mist?.50:.66)*(.23+.77*rt));
    }
   }
 }
 for(let i=0;i<16400;i++){
   const x=rand()*2350-320,y=rand()*1445-270;
   const z=-1.06+rand()*1.97;
   const fade=1.-.88*Math.exp(-(((x-954)/448)**2+((y-412)/302)**2));
   push(x,y,z,rand()*11,-1,1,(.23+rand()*.45)*fade);
 }
 return data.subarray(0,offset);
}

const quad=`#version 300 es
out vec2 st;void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}`;
const head=`#version 300 es
precision highp float;
in vec2 st;out vec4 outColor;
uniform float angle;
uniform vec2 res;
uniform sampler2D frame,blur1,blur2,blur3,blur4,blur5;
float ga(float x){return exp(-x*x);}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
`;
const reduce=head+`
void main(){
 vec2 w=.53/res;
 vec3 c=texture(frame,st).rgb*4.;
 c+=texture(frame,st+w).rgb+texture(frame,st-w).rgb+texture(frame,st+vec2(w.x,-w.y)).rgb+texture(frame,st-vec2(w.x,-w.y)).rgb;
 outColor=vec4(c*.125,1.);
}`;
const finish=head+`
vec3 bell(sampler2D t){
 vec2 r=.79/vec2(textureSize(t,0));
 return .25*(texture(t,st+r).rgb+texture(t,st-r).rgb+texture(t,st+vec2(-r.x,r.y)).rgb+texture(t,st+vec2(r.x,-r.y)).rgb);
}
void main(){
 vec3 lean=texture(frame,st).rgb;
 vec3 bloom=.16*texture(blur1,st).rgb+.21*bell(blur2)+.24*bell(blur3)+.29*bell(blur4)+.43*bell(blur5);
 vec2 p=st-.5;
 vec3 sky=vec3(.007,.004,.020)+vec3(.055,.016,.111)*ga((st.x-.983-.03*cos(angle))/.195)*ga((st.y-.7)/.63);
 sky+=vec3(.018,.009,.052)*ga((st.y-.28+.07*sin(angle))/.27)*ga((st.x+.06)/.45);
 vec3 light=lean*1.41+bloom*vec3(.71,.53,.89);
 vec3 color=(1.-exp(-1.37*max(light-.009,vec3(0))))+sky;
 color+=smoothstep(vec3(.56),vec3(.97),lean)*.18;
 color*=1.-.28*smoothstep(.215,.51,dot(p,p));
 color+=(hash(gl_FragCoord.xy)-.5)*.009;
 outColor=vec4(color,1.);
}`;
const compile=(vert,frag)=>{
 const p=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);gl.deleteShader(s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const name=gl.getActiveUniform(p,i).name;u[name]=gl.getUniformLocation(p,name);
 }
 return {p,u};
};
function buf(i,size,type,normalized,data,stride=0,offset=0){
 let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
 gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,normalized,stride,offset);
}
function fb(w,h){
 const f=gl.createFramebuffer(),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const i of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,i,gl.LINEAR);
 for(const i of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,i,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Framebuffer");
 return {f,t,w,h};
}
let scene,motes,reduceP,finalP,layers=[],W,H,dest,points,ambient,count,dust,xyz,ix,index,keys,bins;
let lastSlope=[10,0];
function fit(){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 // Keep the aspect ratio. Cap the total framebuffer size on high-DPI displays.
 const dpr=Math.min(devicePixelRatio||1,2,1920/width,Math.sqrt(2073600/(width*height)));
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(w!==W||h!==H) resize(w,h);
}
function resize(w,h){
  W=canvas.width=w;H=canvas.height=h;
  for(const b of layers){gl.deleteFramebuffer(b.f);gl.deleteTexture(b.t)}
  layers=Array.from({length:6},(_,k)=>fb(Math.ceil(w/2**k),Math.ceil(h/2**k)));
  dest={f:null,w,h};
}
function setFB(b){gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h)}
function filter(o,b,inputs,t){
 gl.bindVertexArray(null);gl.useProgram(o.p);setFB(b);const u=o.u;
 if(u.res)gl.uniform2f(u.res,b.w,b.h);if(u.angle)gl.uniform1f(u.angle,t);
 inputs.forEach((input,i)=>{
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,input.t);
   gl.uniform1i(u[i?'blur'+i:'frame'],i)
 });
 gl.drawArrays(gl.TRIANGLES,0,3);
}
// Linear-time depth binning of ellipsoid centers, back to front.
function sort(view){
 const a=view[2],b=view[5],c=view[8];
 if(Math.abs(a-lastSlope[0])+Math.abs(b-lastSlope[1])<.004)return;
 lastSlope=[a,b];bins.fill(0);
 for(let i=0,j=0;i<count;i++,j+=3){
   const code=(xyz[j]*a+xyz[j+1]*b+xyz[j+2]*c+43000)>>3;
   keys[i]=code;bins[code]++;
 }
 let off=0;
 for(let j=0;j<bins.length;j++){const n=bins[j];bins[j]=off;off+=n}
 for(let i=0;i<count;i++)ix[bins[keys[i]]++]=i;
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,ix);
}
function draw({time:secondsNow,trackX,trackY,zoom,FX,FY,force,
               blink=blinkAt(secondsNow),presence=presenceAt(secondsNow)}){
 fit();
 if(!W||!H||gl.isContextLost())return false;
 const angle=TAU*(secondsNow%period)/period;
 // The only source of rotation is the viewer. Breathe along the optical axis.
 const yaw=-.162+trackX, pitch=-.029+trackY;
 const S=Math.sin,C=Math.cos,cy=C(yaw),sy=S(yaw),cp=C(pitch),sp=S(pitch);
 const view=[cy,-sy*sp,sy*cp,0,cp,sp,-sy,-cy*sp,cp*cy];
 const push=.5-.5*C(angle);
 let aim=[.018+.009*push,-.007+.009*push,.112];
 const scale=1+.074*push;
 // For portrait screens frame the eyes, retaining the lens and the orbit in 3D.
 const narrow=Math.max(0,Math.min(1,(1.52-W/H)/.88));
 const virtualWidth=Math.min(Math.max(W,H*16/9),W*1.88);
 aim[0]+=.079*narrow;
 aim[1]-=.048*narrow;
 const lens=1660*virtualWidth/1672*scale*zoom;
 function common(o,v){
   gl.bindVertexArray(v);gl.useProgram(o.p);let u=o.u;
   gl.uniformMatrix3fv(u.view,false,view);gl.uniform3fv(u.target,aim);gl.uniform2f(u.screenSize,W,H);
   gl.uniform1f(u.lens,lens);gl.uniform1f(u.clockAngle,angle);
   gl.uniform1f(u.presence,presence);
   if(u.blink) gl.uniform1f(u.blink,blink);
   if(u.departing) gl.uniform1f(u.departing,secondsNow>period*.5?1:0);
   gl.uniform1f(u.focus,1.633);gl.uniform1f(u.scatter,.78+.34*C(angle+.85)+.12*S(angle*2.));
   gl.uniform3f(u.wave,FX,FY,force);
   if(u.pointScale)gl.uniform1f(u.pointScale,.97);
 }
 setFB(layers[0]);gl.disable(gl.DEPTH_TEST);gl.clearColor(.0,.0,.0,1.);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 common(scene,points);sort(view);gl.drawElements(gl.POINTS,count,gl.UNSIGNED_INT,0);
 gl.blendFunc(gl.ONE,gl.ONE);common(motes,ambient);gl.drawArrays(gl.POINTS,0,dust);
 gl.disable(gl.BLEND);
 for(let i=1;i<layers.length;i++)filter(reduceP,layers[i],[layers[i-1]],angle);
 filter(finalP,dest,layers,angle);
 return true;
}

function populate(){
 count=new Uint32Array(bytes.buffer,0,1)[0];if(bytes.length!==4+21*count)throw Error('Datos incompletos');
 xyz=new Int16Array(bytes.buffer,4,count*3);
 ix=new Uint32Array(count);keys=new Uint16Array(count);bins=new Uint32Array(14000);
 scene=compile(`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 size;
layout(location=2) in vec4 orient;
layout(location=3) in vec4 pigment;
layout(location=4) in vec4 extras;
layout(location=5) in vec4 lids;
uniform mat3 view;
uniform vec3 target;
uniform vec2 screenSize;
uniform float lens, clockAngle, focus, drift, scatter, pointScale;
uniform float blink, presence, departing;
uniform vec3 wave;
out vec4 tint;
flat out vec3 conic;
flat out float radius;
const float TAU=6.2831853;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ga(float x){return exp(-x*x);}
float hash(vec3 p) {
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
vec3 rotateQ(vec4 q,vec3 v) {return v+2.*cross(q.yzw,cross(q.yzw,v)+q.x*v);}
// Sweep a shaded upper lid over the iris. Only splats reached by the lid
// lose their emissive pigment. The lash follows a separate closed-eye curve.
vec3 eyelid(vec3 old,float y,float seed,float farEye) {
 float u=lids.w/255.;
 float upper=lids.x,lower=lids.y,seam=lids.z;
 float shape=smoothstep(0.,.09,u)*(1.-smoothstep(.88,1.,u));
 float line=mix(upper,seam,blink);
 float d=y-line;
 float width=(2.2+4.6*shape)*mix(1.,.79,blink)*mix(1.,.86,farEye);
 float feather=smoothstep(-33.,-10.,y-upper)*(1.-smoothstep(5.,18.,y-lower));
 float coverage=(1.-smoothstep(width-1.,width+3.,d))*smoothstep(0.,.16,blink);
 float rim=smoothstep(.65,1.,blink)*smoothstep(-16.,-2.,y-lower);
 float influence=feather*smoothstep(0.,.045,u)*(1.-smoothstep(.88,1.,u));
 float lift=sat((y-upper+18.)/max(22.,seam-upper+18.));
 float shade=.52+.44*smoothstep(.0,.79,lift)-.13*ga((y-upper+11.)/5.);
 shade+=.075*ga((lift-.65)/.23)+.09*(seed-.5);
 vec3 lid=vec3(.203,.091,.286)*shade;
 lid+=vec3(.077,.026,.081)*farEye*smoothstep(.3,.85,u)*lift;
 float ink=1.-smoothstep(width*.54,width+1.4,abs(d));
 float lash=fract(15.*u-max(d,0.)*.027+.17*sin(19.*u));
 float taper=1.-smoothstep(3.,11.+10.*u,d);
 float tip=(1.-smoothstep(.02,.19*taper+.03,abs(lash-.5)))*taper*step(0.,d);
 tip*=smoothstep(.07,.58,u)*smoothstep(.35,.9,blink);
 ink=max(ink,tip);
 float amount=influence*max(max(coverage,rim*.86),tip);
 lid=mix(lid,vec3(.013,.003,.024),ink);
 lid*=1.-.23*ga((d+7.)/8.);
 return mix(old,lid,amount);
}
void main(){
 vec3 p=position*(1./27000.);
 float T=clockAngle;
 float k=hash(position),s=extras.w,b=hash(position.zyx+.6418);
 vec3 base=pigment.rgb;
 float z=p.z;
 vec2 uv=p.xy/(1.68-z)*vec2(1660./1672.,-1660./941.)+.5;
 float edge=extras.x,eyes=extras.y, line=extras.z;
 float l=dot(base,vec3(.238,.558,.204));
 float bg=1.-smoothstep(-.39,-.250,z);
 float x=uv.x,y=uv.y;
 // Advection happens in 3D before projection. A curved wave gathers the
 // gaze first, then the rest of the face. Outgoing dust keeps travelling.
 float travel=0.,alpha=1.,ember=0.;
 if(presence<1.){
   float band=y-.414+.056*sin(x*8.4+z*2.)-.036*sin(x*15.9+y*3.);
   float delay=.38*abs(band)+.28*abs(x-.55)+.10*(.5-x)+.055*sin(y*14.+x*7.+z*3.);
   delay=mix(.055+delay,.06+.35*abs(band)+.43*(.72-x)+.04*sin(y*17.+x*8.),departing);
   delay=clamp(delay-.14*smoothstep(.16,.81,eyes),-.025,.54);
   float phase=(presence-delay-.13*(b-.5)-.15*k)/.355;
   float born=smoothstep(0.,1.,phase);
   travel=1.-born;
   alpha=smoothstep(-.36,.64,phase)*smoothstep(0.,.18,presence);
   if(alpha<.001){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
   float along=travel*(.15+.73*k+.25*s);
   float bend=sin(14.*y+4.*z+5.2*along+2.8*x);
   float radius=.07+.21*travel;
   p+=vec3(-along,.074*bend*travel+.064*along,.16*travel*(b-.5));
   p+=vec3(s-.5,b-.5,k-.5)*radius*travel;
   ember=4.*born*travel;
 }
 bool onLid=blink>0. && lids.y>0.;
 if(onLid){
   float height=y*941.-245.;
   float cover=ga((height-.5*(lids.x+lids.y))/39.)*smoothstep(0.,36.,lids.y-lids.x);
   p.z+=.007*blink*cover;
 }
 float side=smoothstep(.05,.41,abs(x-.547));
 float hair=(1.-smoothstep(.048,.21,l))*.84+.16*side;
 float perimeter=max(side,.79*max(1.-smoothstep(.00,.33,y),smoothstep(.78,1.,y)));
 float lock=max(smoothstep(.035,.48,eyes),ga((x-.56)/.111)*ga((y-.776)/.087));
 float skin=smoothstep(.14,.34,l)*ga((x-.561)/.244)*ga((y-.564)/.474);
 skin=smoothstep(.04,.67,skin);
 float brow=smoothstep(.08,.56,eyes);
 float reflect=ga((x-.636)/.064)*ga((y-.58)/.185);
 float shimmer=pow(.50+.50*sin(6.45*x+5.1*y+sin(11.*p.z)-T),4.);
 float silk=sat(skin*(.8-.44*shimmer)+reflect*.5)*(1.-lock);
 float weight=mix(.028,.54,max(perimeter,hair))*(1.-.94*lock);
 float sil=smoothstep(.145,.795,edge*.45+.65*line);
 float wind=sin(T*2.+p.z*3.5+12.*p.y+3.2*p.x)+.63*sin(T+p.y*20.-p.z*5.);
 float phi=TAU*(x*.97+y*.19)+.59*wind;
 float flow=.5+.5*sin(phi+T);
 float curl=sin(p.y*16.+p.x*3.8+p.z*11.+T+.55*cos(phi*2.));
 float fracture=.5+.5*sin(5.25*p.x+3.3*p.y-1.5*p.z-T);
 float entropy=(.29+.71*fracture)*scatter;
 float loose=smoothstep(.615,1.,k)*(.16+.84*pow(s,.91));
 float driftAmount=(weight*(.66+.7*line)+.016)*loose*entropy*(1.-.97*lock);
 // Protect the gaze, let ribbons peel away from the temples into the atmosphere.
 float whisk=driftAmount*(.5+.94*flow);
 vec3 impulse=vec3(-.57-.34*curl,.19+.46*wind,.53*cos(phi+T+1.1*curl));
 p+=impulse*whisk;
 p+=vec3(s-.5,b-.5,k-.5)*(.15+.35*perimeter)*driftAmount;
 float flex=hair*(1.-lock)*(.19+.81*perimeter);
 p+=vec3(.009*curl,.013*wind,.012*flow)*flex;
 p.z+=.0029*ga((x-.57)/.19)*sin(T);
 // A compact cursor-driven eddy in world space.
 vec2 away=p.xy-wave.xy;
 float touch=wave.z*ga(length(away)/.126);
 p+=touch*vec3(away.xy*.57+vec2(-away.y,away.x)*.38,.068*(.25+k));
 vec3 q=view*(p-target);
 float D=1.68-q.z;
 float f=lens/D;
 vec2 ndc=q.xy*vec2(2./screenSize.x,2./screenSize.y)*f;
 gl_Position=vec4(ndc,0.,1.);
 if(max(abs(ndc.x),abs(ndc.y))>1.04||D<.33){gl_PointSize=1.;return;}
 // Project the 3D covariance on the image plane with the perspective Jacobian.
 vec4 R=normalize(orient);
 vec3 v=size*(1./80000.);
 float stretch=1.+.46*sil*hair+.41*loose;
 vec3 u=view*rotateQ(R,vec3(v.x*stretch,0.,0.));
 vec3 w=view*rotateQ(R,vec3(0.,v.y,0.));
 vec3 a=view*rotateQ(R,vec3(0.,0.,v.z));
 vec2 h=q.xy/D;
 vec2 U=f*(u.xy+h*u.z),V=f*(w.xy+h*w.z),A=f*(a.xy+h*a.z);
 float grit=(.58+.46*pow(b,1.48))*(1.-.57*flow*entropy*loose);
 float open=mix(.83,1.24,lock)*(.74+.26*smoothstep(0.,.14,l));
 float amount=mix(grit,1.,.91*lock)*open*pointScale*(1.+.615*silk);
 if(onLid)amount*=1.+.34*blink*ga((y*941.-245.-lids.x)/18.);
 amount*=1.-travel*.63;
 float defocus=clamp(abs(D-focus)*1.6,0.,1.);
 float small=.106+.14*defocus*defocus;
 U*=amount;V*=amount;A*=amount;
 vec3 C=vec3(U.x*U.x+V.x*V.x+A.x*A.x+small, U.x*U.y+V.x*V.y+A.x*A.y, U.y*U.y+V.y*V.y+A.y*A.y+small);
 float det=max(.00001,C.x*C.z-C.y*C.y);
 conic=vec3(C.z,-2.*C.y,C.x)/det;
 float span=ceil(min(20.,4.98*sqrt(max(C.x,C.z))));
 gl_PointSize=max(2.,span);
 radius=gl_PointSize;
 // Ink, scattered light and time-dependent brightness on the very same splats.
 vec3 color=pow(base,vec3(1.16,1.23,1.12))*(.805-.33*lock)*(1.-.37*silk);
 vec3 ice=mix(vec3(.285,.165,.88),vec3(1.,.45,.875),sat(.5+.5*sin(uv.x*7.+uv.y*1.8+T)));
 float depthShine=smoothstep(.04,.27,line);
 float spark=pow(max(0.,sin(T*3.+TAU*k+sin(p.x*12.))),10.);
 float light=pow(max(0.,cos(T+uv.x*4.-uv.y*1.8)),9.);
 float glint=step(.925,b)*(.34+1.6*spark);
 float dust=.052+.134*glint+.22*light;
 color+=ice*(.075*edge+.074*sil+.028*depthShine)*(.31+1.32*k)*(1.-.89*lock);
 color+=mix(vec3(.37,.25,.96),vec3(1.,.67,.96),s)*(.021+.11*glint)*(.35+.9*perimeter);
 color+=ice*(whisk*(1.5+1.79*glint)+touch*.45);
 color+=vec3(.21,.035,.205)*ga((y-.395)/.099)*eyes*(.27+.68*flow)*smoothstep(.27,.47,l);
 color*=mix(.53+.74*s+.27*spark+.32*light+.47*glint,.875+.12*s+.13*light,sat(lock+.89*silk));
 color+=vec3(.71,.58,.94)*(.14+.81*spark)*step(.968,b)*skin*(1.-lock)*(.29+shimmer);
 color+=vec3(1.,.89,.96)*sil*step(.972,s)*(.27+spark)*(1.-.81*lock);
 color+=vec3(1.,.51,.13)*smoothstep(.47,.81,base.g)*lock*1.24;
 color*=1.-.82*bg;
 if(onLid)color=eyelid(color,y*941.-245.,b,step(.58,x));
 color+=ember*mix(vec3(.018,.004,.045),ice*.88,step(.955,s))*(.4+.6*k);
 float opacity=pigment.a*(.86+.13*k)*(1.-.77*bg);
 tint=vec4(color,opacity*alpha);
}
`,`#version 300 es
precision highp float;
in vec4 tint;
flat in vec3 conic;
flat in float radius;
out vec4 result;
void main(){
 vec2 p=(gl_PointCoord-vec2(.5))*radius;
 p.y=-p.y;
 float r=dot(conic,vec3(p.x*p.x,p.x*p.y,p.y*p.y));
 if(r>6.22)discard;
 float a=exp(-.5*r)*tint.a;
 result=vec4(tint.rgb*a,a);
}
`);motes=compile(`#version 300 es
precision highp float;
layout(location=0) in vec4 p0;
layout(location=1) in vec4 meta;
uniform mat3 view;
uniform vec3 target;
uniform vec2 screenSize;
uniform float lens,clockAngle,focus,drift,scatter,pointScale;
uniform float presence;
uniform vec3 wave;
out vec3 tint;
flat out float finesse;
float ga(float x){return exp(-x*x);}
void main(){
 vec3 p=p0.xyz;float s=p0.w;
 float T=clockAngle;
 float v=meta.x;
 float id=meta.y;
 float dust=meta.z;
 float power=meta.w;
 float fly=step(.0,v);
 // During the handoff the orbiting strands trace two sparse currents.
 float fog=1.-smoothstep(.02,.78,presence);
 if(fog>0. && fly>.5){
   float drift=.12*sin(p.x*5.+T+id*2.)+.048*cos(p.x*8.+3.*id+T);
   p.y=mix(p.y,drift+.095*(s-.5)+.058*cos(id*11.+T),fog*.91);
 }
 if(fly>.5){
   float ty=T+id*6.283185;
   float distanceAlong=5.6*v+1.9*sin(ty+3.11*v)+ty;
   float w1=sin(distanceAlong*2.-ty);
   float w2=cos(distanceAlong*3.-ty*2.+.7*w1);
   float w3=sin(12.*v+ty*2.+.92*w2);
   float envelope=smoothstep(.02,.87,v);
   float reach=(.05+.95*envelope)*(.54+.48*scatter);
   p+=vec3(-.122-.086*w2,.09*w1+.042*w2+.021*w3,.15*w3+.15*w1)*reach;
   float dist=dot(p.xy,vec2(7.,5.))+.5*w1;
   float zz=sin(ty+dist*2.);
   p+=reach*vec3(.011*zz,.012*sin(zz*3.+ty),.018*cos(zz*2.));
   p+=vec3(0.,.039*reach*dust*sin(ty+4.3*p.z+v*2.),0.);
 }else{
   p+=vec3(.061*sin(id+T+p.y*3.),.089*cos(s*5.+T+.8*p.x),.10*sin(id+T+p.z));
 }
 vec2 dist=p.xy-wave.xy;
 p+=wave.z*ga(length(dist)/.137)*vec3(dist+vec2(-dist.y,dist.x)*.5,.07);
 vec3 q=view*(p-target);
 float d=1.68-q.z;
 float f=lens/d;
 gl_Position=vec4(q.xy*f*2./screenSize,0.,1.);
 float twink=pow(max(0.,cos(T*3.+s*6.283185+id)),9.);
 float hot=step(.955,s)*twink;
 float stop=pow(.5+.5*cos(1.4*id+v*8.-2.*T),3.);
 float off=1.-smoothstep(.075,.22,abs(d-focus));
 float depth=smoothstep(.13,1.,abs(d-focus));
 float sz=(2.45+1.75*s+2.3*hot)*screenSize.x/1920.;
 float blur=1.+depth*depth*2.9;
 if(fly<.5 && s>.985)sz*=2.4;
 gl_PointSize=clamp(sz*blur,1.89,23.);
 finesse=4.7+1.8*(1.-dust);
 vec3 pal=mix(vec3(.24,.22,1.),vec3(1.,.32,.86),.5+.5*cos(id*9.+v*1.6+.4*cos(T)));
 pal=mix(pal,vec3(1.,.83,.86),.12+.76*hot+.16*s);
 float boost=.24+.29*twink+.65*stop+1.09*hot;
 float fade=fly>.5?(1.-smoothstep(.55,1.,v))*(.85+.15*off):.77;
 float light=power*fade*boost*(.45+.65*s)/pow(blur,1.45);
 tint=pal*light*(.68+.46*scatter)*mix(1.13,3.28,fly)*mix(1.,.48,fog);
}
`,`#version 300 es
precision highp float;
in vec3 tint;
flat in float finesse;
out vec4 result;
void main(){
 vec2 v=(gl_PointCoord-.5)*2.;
 float rr=dot(v,v);
 if(rr>1.)discard;
 result=vec4(tint*exp(-rr*finesse),0.);
}
`);
 reduceP=compile(quad,reduce);finalP=compile(quad,finish);
 points=gl.createVertexArray();gl.bindVertexArray(points);
 buf(0,3,gl.SHORT,false,xyz);
 buf(1,3,gl.UNSIGNED_BYTE,false,bytes.subarray(4+6*count,4+9*count));
 buf(2,4,gl.BYTE,true,new Int8Array(bytes.buffer,4+9*count,4*count));
 buf(3,4,gl.UNSIGNED_BYTE,true,bytes.subarray(4+13*count,4+17*count));
 buf(4,4,gl.UNSIGNED_BYTE,true,bytes.subarray(4+17*count));
 buf(5,4,gl.UNSIGNED_BYTE,false,eyelidAttributes(xyz));
 index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix.byteLength,gl.DYNAMIC_DRAW);
 ambient=gl.createVertexArray();gl.bindVertexArray(ambient);
 const cloud=streamLines();dust=cloud.length/8;
 buf(0,4,gl.FLOAT,false,cloud,32,0);buf(1,4,gl.FLOAT,false,cloud,32,16);
}
populate();
return {draw, count, dust};
}
