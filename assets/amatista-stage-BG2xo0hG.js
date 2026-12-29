const vt=(M,e,t)=>Math.max(0,Math.min(1,(M-e)/(t-e))),kt=M=>M*M*(3-2*M);function xt(M){return Math.min(vt(M,.03,1.78),1-vt(M,10.32,11.94))}function Et(M,e,t,o,l){return kt(vt(M,e,t))*(1-kt(vt(M,o,l)))}function wt(M){return Et(M,3.27,3.42,3.49,3.72)+Et(M,7.69,7.9,8.13,8.43)}const Mt=[[135,41,45,42],[155,54,70,63],[175,62,87,81],[195,68,110,104],[215,71,129,122],[235,74,144,137],[255,76,155,146],[275,79,162,151],[295,83,165,154],[315,88,166,155],[335,94,165,154],[355,100,163,152],[375,110,161,150],[395,122,159,149],[410,138,156,150],[427,155,155,155]],Lt=[[611,172,172,172],[625,159,170,166],[640,146,172,165],[655,137,176,166],[670,129,179,169],[685,122,182,172],[700,116,184,174],[715,111,183,174],[730,107,181,172],[745,104,177,168],[760,100,170,161],[775,96,158,151],[790,90,140,135],[804,84,114,112],[817,76,85,84],[826,69,70,70]];function It(M){const e=new Uint8Array(M.length/3*4);for(let t=0,o=0;t<M.length;t+=3,o+=4){const l=1660/(45360-M[t+2]),v=225.5-M[t+1]*l;if(v<10||v>215)continue;const r=371+M[t]*l,p=r<512?Mt:Lt,n=p[0][0],h=p.at(-1)[0];if(r<n||r>h)continue;let g=1;for(;r>p[g][0];)g++;const C=p[g-1],c=p[g],w=(r-C[0])/(c[0]-C[0]);for(let R=1;R<=3;R++)e[o+R-1]=Math.round(C[R]+w*(c[R]-C[R]));const T=(r-n)/(h-n);e[o+3]=Math.round(255*(p===Mt?1-T:T))}return e}function Pt(M,e){const t=M.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!t)throw Error("WebGL 2");const o=Math.PI*2;function l(){let b=67155;const m=()=>(b=Math.imul(b,1664525)+1013904223>>>0)/4294967296,x=()=>Math.sqrt(-2*Math.log(1e-5+.99998*m()))*Math.sin(m()*6.2831853),k=new Float32Array(186e3*8);let i=0;function s(f,u,y,d,A,U,E){let D=(1.68-y)/1660;k[i++]=(f-836)*D,k[i++]=(470.5-u)*D,k[i++]=y,k[i++]=m(),k[i++]=A,k[i++]=d,k[i++]=U,k[i++]=E}const a=[[691,10,367,216,176,140,-92,334,.21,-.09,.49],[620,66,223,179,150,-37,-81,154,.19,-.23,.48],[509,70,261,142,327,433,-107,505,-.045,.16,.47],[302,509,236,641,127,520,-49,658,-.09,.22,.88],[296,644,181,750,209,936,-115,1102,-.08,-.25,.58],[370,493,182,832,-20,773,-202,710,-.063,.12,.49],[511,494,465,888,456,954,370,1119,.15,.23,.32],[609,520,746,743,815,897,525,1099,.186,.08,.43],[792,28,954,-14,1116,-53,1373,-282,.2,.16,.28],[1292,44,1360,164,1393,201,1698,64,.126,-.33,.26],[1487,157,1586,281,1444,528,1755,500,-.13,.17,.6],[1492,288,1485,456,1266,408,1659,782,-.13,.08,.84],[1365,477,1329,786,1619,1036,1747,844,-.21,.19,.58],[1259,446,1183,726,1504,751,1680,1076,-.087,.1,.37],[974,877,1186,624,1188,870,1557,982,.02,-.32,.29],[874,908,755,878,612,846,555,1105,.017,-.15,.32],[312,344,238,316,175,441,49,332,-.11,-.28,.42],[581,285,428,267,260,351,210,57,.14,.09,.28],[1407,40,1463,98,1566,33,1744,-125,.03,.21,.5]];for(const[f,u]of a.entries()){const[y,d,A,U,E,D,L,z,_,N,O]=u,X=m();for(let B=0;B<10;B++){const $=x()*38,it=m()*6,tt=m()*6.283,lt=x()*.053,V=B>4,ct=B===0||B===1,I=ct?1460:V?560:454;for(let yt=0;yt<I;yt++){const P=ct?(yt+m()*.72)/I:m(),W=1-P,ut=Math.sin(P*3.14159),At=ut*($+6*Math.sin(it*P+tt)+2.4*Math.cos(28*P+tt)),bt=(ct?.125:V?8+m()*36:m()*1.3)*(.15+.85*ut),Rt=y*W*W*W+3*A*P*W*W+3*E*P*P*W+L*P*P*P+.52*At+x()*bt,St=d*W*W*W+3*U*P*W*W+3*D*P*P*W+z*P*P*P+At+x()*bt,Ct=_+(N-_)*P+lt*ut+bt*.002*x();s(Rt,St,Ct,X+.006*B,P,V?1:0,O*(ct?.76:V?.5:.66)*(.23+.77*ut))}}}for(let f=0;f<16400;f++){const u=m()*2350-320,y=m()*1445-270,d=-1.06+m()*1.97,A=1-.88*Math.exp(-(((u-954)/448)**2+((y-412)/302)**2));s(u,y,d,m()*11,-1,1,(.23+m()*.45)*A)}return k.subarray(0,i)}const v=`#version 300 es
out vec2 st;void main(){st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(st*2.-1.,0.,1.);}`,r=`#version 300 es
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
`,p=r+`
void main(){
 vec2 w=.53/res;
 vec3 c=texture(frame,st).rgb*4.;
 c+=texture(frame,st+w).rgb+texture(frame,st-w).rgb+texture(frame,st+vec2(w.x,-w.y)).rgb+texture(frame,st-vec2(w.x,-w.y)).rgb;
 outColor=vec4(c*.125,1.);
}`,n=r+`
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
}`,h=(b,m)=>{const x=t.createProgram();for(const[i,s]of[[t.VERTEX_SHADER,b],[t.FRAGMENT_SHADER,m]]){const a=t.createShader(i);if(t.shaderSource(a,s),t.compileShader(a),!t.getShaderParameter(a,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(a));t.attachShader(x,a),t.deleteShader(a)}if(t.linkProgram(x),!t.getProgramParameter(x,t.LINK_STATUS))throw Error(t.getProgramInfoLog(x));const k={};for(let i=0;i<t.getProgramParameter(x,t.ACTIVE_UNIFORMS);i++){const s=t.getActiveUniform(x,i).name;k[s]=t.getUniformLocation(x,s)}return{p:x,u:k}};function g(b,m,x,k,i,s=0,a=0){let f=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,f),t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW),t.enableVertexAttribArray(b),t.vertexAttribPointer(b,m,x,k,s,a)}function C(b,m){const x=t.createFramebuffer(),k=t.createTexture();t.bindTexture(t.TEXTURE_2D,k),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,b,m,0,t.RGBA,t.UNSIGNED_BYTE,null);for(const i of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,i,t.LINEAR);for(const i of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,i,t.CLAMP_TO_EDGE);if(t.bindFramebuffer(t.FRAMEBUFFER,x),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,k,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw Error("Framebuffer");return{f:x,t:k,w:b,h:m}}let c,w,T,R,G=[],q,F,dt,st,at,S,K,j,rt,et,Q,H,ot=[10,0];function J(){const b=M.clientWidth,m=M.clientHeight;if(!b||!m)return;const x=Math.min(devicePixelRatio||1,2,1920/b,Math.sqrt(2073600/(b*m))),k=Math.round(b*x),i=Math.round(m*x);(k!==q||i!==F)&&Z(k,i)}function Z(b,m){q=M.width=b,F=M.height=m;for(const x of G)t.deleteFramebuffer(x.f),t.deleteTexture(x.t);G=Array.from({length:6},(x,k)=>C(Math.ceil(b/2**k),Math.ceil(m/2**k))),dt={f:null,w:b,h:m}}function pt(b){t.bindFramebuffer(t.FRAMEBUFFER,b.f),t.viewport(0,0,b.w,b.h)}function nt(b,m,x,k){t.bindVertexArray(null),t.useProgram(b.p),pt(m);const i=b.u;i.res&&t.uniform2f(i.res,m.w,m.h),i.angle&&t.uniform1f(i.angle,k),x.forEach((s,a)=>{t.activeTexture(t.TEXTURE0+a),t.bindTexture(t.TEXTURE_2D,s.t),t.uniform1i(i[a?"blur"+a:"frame"],a)}),t.drawArrays(t.TRIANGLES,0,3)}function mt(b){const m=b[2],x=b[5],k=b[8];if(Math.abs(m-ot[0])+Math.abs(x-ot[1])<.004)return;ot=[m,x],H.fill(0);for(let s=0,a=0;s<S;s++,a+=3){const f=j[a]*m+j[a+1]*x+j[a+2]*k+43e3>>3;Q[s]=f,H[f]++}let i=0;for(let s=0;s<H.length;s++){const a=H[s];H[s]=i,i+=a}for(let s=0;s<S;s++)rt[H[Q[s]]++]=s;t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,et),t.bufferSubData(t.ELEMENT_ARRAY_BUFFER,0,rt)}function ft({time:b,trackX:m,trackY:x,zoom:k,FX:i,FY:s,force:a,blink:f=wt(b),presence:u=xt(b)}){if(J(),!q||!F||t.isContextLost())return!1;const y=o*(b%12)/12,d=-.162+m,A=-.029+x,U=Math.sin,E=Math.cos,D=E(d),L=U(d),z=E(A),_=U(A),N=[D,-L*_,L*z,0,z,_,-L,-D*_,z*D],O=.5-.5*E(y);let X=[.018+.009*O,-.007+.009*O,.112];const B=1+.074*O,$=Math.max(0,Math.min(1,(1.52-q/F)/.88)),it=Math.min(Math.max(q,F*16/9),q*1.88);X[0]+=.079*$,X[1]-=.048*$;const tt=1660*it/1672*B*k;function lt(V,ct){t.bindVertexArray(ct),t.useProgram(V.p);let I=V.u;t.uniformMatrix3fv(I.view,!1,N),t.uniform3fv(I.target,X),t.uniform2f(I.screenSize,q,F),t.uniform1f(I.lens,tt),t.uniform1f(I.clockAngle,y),t.uniform1f(I.presence,u),I.blink&&t.uniform1f(I.blink,f),I.departing&&t.uniform1f(I.departing,b>12*.5?1:0),t.uniform1f(I.focus,1.633),t.uniform1f(I.scatter,.78+.34*E(y+.85)+.12*U(y*2)),t.uniform3f(I.wave,i,s,a),I.pointScale&&t.uniform1f(I.pointScale,.97)}pt(G[0]),t.disable(t.DEPTH_TEST),t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),lt(c,st),mt(N),t.drawElements(t.POINTS,S,t.UNSIGNED_INT,0),t.blendFunc(t.ONE,t.ONE),lt(w,at),t.drawArrays(t.POINTS,0,K),t.disable(t.BLEND);for(let V=1;V<G.length;V++)nt(T,G[V],[G[V-1]],y);return nt(R,dt,G,y),!0}function gt(){if(S=new Uint32Array(e.buffer,0,1)[0],e.length!==4+21*S)throw Error("Datos incompletos");j=new Int16Array(e.buffer,4,S*3),rt=new Uint32Array(S),Q=new Uint16Array(S),H=new Uint32Array(14e3),c=h(`#version 300 es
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
`),w=h(`#version 300 es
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
`),T=h(v,p),R=h(v,n),st=t.createVertexArray(),t.bindVertexArray(st),g(0,3,t.SHORT,!1,j),g(1,3,t.UNSIGNED_BYTE,!1,e.subarray(4+6*S,4+9*S)),g(2,4,t.BYTE,!0,new Int8Array(e.buffer,4+9*S,4*S)),g(3,4,t.UNSIGNED_BYTE,!0,e.subarray(4+13*S,4+17*S)),g(4,4,t.UNSIGNED_BYTE,!0,e.subarray(4+17*S)),g(5,4,t.UNSIGNED_BYTE,!1,It(j)),et=t.createBuffer(),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,et),t.bufferData(t.ELEMENT_ARRAY_BUFFER,rt.byteLength,t.DYNAMIC_DRAW),at=t.createVertexArray(),t.bindVertexArray(at);const b=l();K=b.length/8,g(0,4,t.FLOAT,!1,b,32,0),g(1,4,t.FLOAT,!1,b,32,16)}return gt(),{draw:ft,count:S,dust:K}}const Y=(M,e,t)=>Math.max(e,Math.min(t,M));class zt{constructor({stageEl:e,canvasEl:t,soundEngine:o,portraitFrame:l,onActiveChange:v}={}){var p,n,h,g,C;if(this.stage=e,this.canvas=t,this.ctx=t==null?void 0:t.getContext("2d"),this.sound=o,this.onActiveChange=v,this.active=!1,this.requestId=0,this.rafId=0,this.mirrorActive=!1,this.portraitFrame=l,this.paired=!1,this.mirrorDemoFallback=!0,this.mirrorLcdGridW=104,this.mirrorLcdGridH=62,this.cursor={nx:0,ny:0},!e||!t||!this.ctx)return;const r=c=>e.querySelector(c);this.toggle=r("#btn-knight-ascii-mirror"),this.hud=r("#knight-mirror-hud"),this.video=r("#knight-mirror-pip"),this.pip=r("#knight-mirror-pip-wrap"),this.select=r("#knight-mirror-cam-select"),this.status=r("#knight-mirror-status"),this.retry=r("#btn-knight-mirror-retry"),this.layout=r("#btn-knight-mirror-layout"),this.layout.addEventListener("click",()=>{this.paired=!this.paired,this.updateUI(),this.onActiveChange(!0,this.paired),this.resize(),this.stage.scrollIntoView({behavior:"instant",block:"start"})}),this.snap=r("#btn-knight-mirror-snap"),this.stopBtn=r("#btn-knight-mirror-stop"),this.mirrorVideo=this.video,this.mirrorSampleCanvas=document.createElement("canvas"),this.mirrorSampleCtx=this.mirrorSampleCanvas.getContext("2d",{willReadFrequently:!0}),this.mirrorSampleW=this.mirrorSampleH=this.mirrorLastSampleAt=0,this.reduced=matchMedia("(prefers-reduced-motion: reduce)"),(p=this.toggle)==null||p.addEventListener("click",()=>{var c,w;(w=(c=this.sound)==null?void 0:c.playKeyDown)==null||w.call(c,"Enter"),this.active?this.stop():this.start()}),(n=this.stopBtn)==null||n.addEventListener("click",()=>this.stop()),(h=this.snap)==null||h.addEventListener("click",()=>this.capture()),(g=this.retry)==null||g.addEventListener("click",()=>this.start(this.deviceId)),(C=this.select)==null||C.addEventListener("change",()=>this.start(this.select.value)),window.addEventListener("keydown",c=>{c.key==="Escape"&&this.active&&this.stop()}),window.addEventListener("portfolio-lang-change",()=>this.updateUI()),e.addEventListener("pointermove",c=>{if(!this.active||this.reduced.matches)return;const w=t.getBoundingClientRect();this.cursor.nx=Y((c.clientX-w.left)/Math.max(1,w.width)*2-1,-1,1),this.cursor.ny=Y((c.clientY-w.top)/Math.max(1,w.height)*2-1,-1,1)}),e.addEventListener("pointerleave",()=>{this.cursor.nx=this.cursor.ny=0}),this.resizeObserver=new ResizeObserver(()=>{this.active&&this.resize()}),this.resizeObserver.observe(t),this.observer=new IntersectionObserver(([c])=>{!c.isIntersecting&&this.active&&this.stop()},{root:document.getElementById("portfolio-scroll-container"),threshold:0}),this.observer.observe(e),document.addEventListener("visibilitychange",()=>{document.hidden&&this.active&&this.stop()}),this.updateUI()}get en(){return document.documentElement.lang==="en"}say(e,t){return this.en?t:e}updateUI(){var t,o,l,v;(t=this.toggle)==null||t.setAttribute("aria-pressed",String(this.active)),(o=this.toggle)==null||o.classList.toggle("is-active",this.active),this.hud&&(this.hud.hidden=!this.active),this.pip&&(this.pip.hidden=!this.active||!this.stream),this.retry&&(this.retry.hidden=!this.active||!!this.stream),this.select&&(this.select.hidden=!this.active||!this.stream||(((l=this.devices)==null?void 0:l.length)||0)<2);const e={demo:["Demo local · Activa la cámara para verte","Local demo · Enable the camera to see yourself"],loading:["Esperando permiso de cámara…","Waiting for camera permission…"],denied:["Permiso denegado · Revisa los permisos del navegador. Demo activa.","Permission denied · Check browser permissions. Demo active."],error:["Cámara no disponible · Demo activa. Puedes reintentar.","Camera unavailable · Demo active. You can retry."],live:["Cámara activa · Procesamiento privado en tu navegador","Camera active · Processed privately in your browser"],saved:["Postal PNG guardada","PNG postcard saved"]};this.status&&(this.status.textContent=this.active?this.say(...e[this.state]||e.demo):this.say("Privado en tu navegador · Ningún dato sale de tu equipo","Private in your browser · No data leaves your device")),this.layout.setAttribute("aria-pressed",String(this.paired)),this.layout.textContent=this.paired?this.say("SOLO ESPEJO","MIRROR ONLY"):this.say("VER CON AMATISTA","WITH AMATISTA"),this.snap&&(this.snap.textContent=this.say("📸 CAPTURAR POSTAL PNG","📸 SAVE PNG POSTCARD")),this.stopBtn&&(this.stopBtn.textContent=this.say("✕ APAGAR CÁMARA","✕ TURN CAMERA OFF")),this.retry&&(this.retry.textContent=this.say("🔄 REINTENTAR CÁMARA","🔄 RETRY CAMERA")),(v=this.select)==null||v.setAttribute("aria-label",this.say("Cambiar cámara","Change camera"))}release(){var e;(e=this.stream)==null||e.getTracks().forEach(t=>t.stop()),this.stream=null,this.video&&(this.video.pause(),this.video.srcObject=null),this.mirrorPixels=null,this.mirrorLcdPrevLum=null}async start(e=""){var l,v,r;const t=++this.requestId;if(this.release(),this.deviceId=e,this.active=this.mirrorActive=!0,this.mirrorDemoFallback=!0,this.state="loading",(l=this.onActiveChange)==null||l.call(this,!0,this.paired),this.updateUI(),this.resize(),this.loop(),!((v=navigator.mediaDevices)!=null&&v.getUserMedia)){this.state="error",this.updateUI();return}let o;try{const p=e?[{video:{deviceId:{exact:e},width:{ideal:640},height:{ideal:480}},audio:!1}]:[{video:{width:{ideal:640},height:{ideal:480}},audio:!1},{video:!0,audio:!1}];let n;for(const h of p)try{o=await navigator.mediaDevices.getUserMedia(h);break}catch(g){if(n=g,g.name==="NotAllowedError"||g.name==="SecurityError")break}if(!o)throw n||new Error("Camera unavailable");if(t!==this.requestId||!this.active){o.getTracks().forEach(h=>h.stop());return}if(this.stream=o,this.video&&(this.video.muted=!0,this.video.srcObject=o,await this.video.play().catch(()=>{})),t!==this.requestId||!this.active)return;this.mirrorDemoFallback=!1,this.state="live",o.getVideoTracks().forEach(h=>h.addEventListener("ended",()=>{t===this.requestId&&(this.release(),this.mirrorDemoFallback=!0,this.state="error",this.updateUI())},{once:!0})),this.updateUI();try{const h=(await navigator.mediaDevices.enumerateDevices()).filter(g=>g.kind==="videoinput");if(t!==this.requestId||!this.active)return;this.devices=h,this.select&&(this.select.replaceChildren(...h.map((g,C)=>{const c=document.createElement("option");return c.value=g.deviceId,c.textContent=g.label||this.say("Cámara ","Camera ")+(C+1),c})),this.select.value=((r=o.getVideoTracks()[0])==null?void 0:r.getSettings().deviceId)||e,this.select.selectedIndex<0&&h.length&&(this.select.selectedIndex=0)),this.updateUI()}catch{}}catch(p){if(t!==this.requestId||!this.active){o==null||o.getTracks().forEach(n=>n.stop());return}this.release(),this.mirrorDemoFallback=!0,this.state=["NotAllowedError","SecurityError","PermissionDeniedError"].includes(p==null?void 0:p.name)?"denied":"error",this.updateUI()}}stop(){var e,t;++this.requestId,this.release(),this.active=this.mirrorActive=!1,this.mirrorDemoFallback=!0,this.rafId&&cancelAnimationFrame(this.rafId),this.rafId=0,(e=this.ctx)==null||e.clearRect(0,0,this.canvas.width,this.canvas.height),this.paired=!1,(t=this.onActiveChange)==null||t.call(this,!1,!1),this.updateUI()}resize(){const e=this.canvas.getBoundingClientRect(),t=Math.max(1,e.width||this.stage.clientWidth),o=Math.max(1,e.height||this.stage.clientHeight);this.W=t,this.H=o,this.dpr=Math.min(devicePixelRatio||1,2),this.canvas.width=Math.round(t*this.dpr),this.canvas.height=Math.round(o*this.dpr),this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0),this.lastDraw=0}loop(){if(this.rafId||!this.active)return;const e=t=>{if(this.rafId=0,!this.active)return;const o=this.reduced.matches?this.stream?100:1e3:33;(!this.lastDraw||t-this.lastDraw>=o)&&(this.lastDraw=t,this.ctx.clearRect(0,0,this.W,this.H),this.renderNokiaLcdMirror(this.ctx,this.W,this.H,this.reduced.matches?0:t/1e3,t)),this.rafId=requestAnimationFrame(e)};this.rafId=requestAnimationFrame(e)}capture(){if(this.active)try{const e=document.createElement("canvas"),t=this.paired?this.portraitFrame():null,o=this.stage.clientHeight>this.stage.clientWidth*1.25,l=this.canvas.width,v=this.canvas.height,r=t&&!o?l:0,p=t&&o?Math.round(v*1.1):0,n=Math.round(32*this.dpr);e.width=l+r,e.height=v+p+n;const h=e.getContext("2d");if(h.fillStyle="#050a08",h.fillRect(0,0,e.width,e.height),t){const C=t.naturalWidth||t.width,c=t.naturalHeight||t.height,w=p||v,T=Math.max(l/C,w/c);h.drawImage(t,(C-l/T)/2,(c-w/T)/2,l/T,w/T,0,0,l,w)}this.renderNokiaLcdMirror(this.ctx,this.W,this.H,this.reduced.matches?0:performance.now()/1e3,performance.now()),h.drawImage(this.canvas,r,p),h.fillStyle="#cbff8d",h.font="bold "+Math.round(11*this.dpr)+"px monospace",h.fillText((t?"AMATISTA × ":"")+"NOKIA LCD · CAMILO ÁLVAREZ",12*this.dpr,e.height-11*this.dpr,e.width-24*this.dpr);const g=document.createElement("a");g.download="camilo-nokia-lcd-"+Date.now()+".png",g.href=e.toDataURL("image/png"),g.click(),this.state="saved",this.updateUI()}catch{this.state="error",this.updateUI()}}renderNokiaLcdMirror(e,t,o,l,v){if(!this.mirrorActive)return;const r=this.mirrorLcdGridW,p=this.mirrorLcdGridH;e.save(),e.fillStyle="rgba(2, 6, 3, 0.88)",e.fillRect(0,0,t,o);const n=Math.min(24,o*.04),h=Math.min(24,o*.04),g=Math.max(1,o-n-h),C=Math.max(1,t-(t<640?20:80));let c=Math.min(C,g*1.66,820),w=c/1.66;w>g&&(w=g,c=w*1.66);const T=(t-c)*.5,R=n+(g-w)*.46,G=(i,s,a,f,u=f*.022,y=a*.012,d=Math.min(a,f)*.03)=>{e.beginPath(),e.moveTo(i+d,s+u),e.quadraticCurveTo(i+a*.5,s-u*.55,i+a-d,s+u),e.quadraticCurveTo(i+a,s+u,i+a-y*.25,s+d+u),e.quadraticCurveTo(i+a+y,s+f*.5,i+a-y*.25,s+f-d-u),e.quadraticCurveTo(i+a,s+f-u,i+a-d,s+f-u),e.quadraticCurveTo(i+a*.5,s+f+u*.65,i+d,s+f-u),e.quadraticCurveTo(i,s+f-u,i+y*.25,s+f-d-u),e.quadraticCurveTo(i-y,s+f*.5,i+y*.25,s+d+u),e.quadraticCurveTo(i,s+u,i+d,s+u),e.closePath()};e.save(),G(T,R,c,w),e.shadowColor="rgba(57, 255, 20, 0.78)",e.shadowBlur=t<640?28:48;const q=e.createRadialGradient(T+c*.5,R+w*.46,c*.06,T+c*.5,R+w*.5,c*.72);q.addColorStop(0,"#49ff1c"),q.addColorStop(.68,"#39eb14"),q.addColorStop(1,"#2ac90d"),e.fillStyle=q,e.fill(),e.restore(),e.save(),G(T,R,c,w),e.clip();const F=r*p;(!this.mirrorLcdPrevLum||this.mirrorLcdPrevLum.length!==F)&&(this.mirrorLcdPrevLum=new Float32Array(F),this.mirrorLcdPrevLum.fill(1));const dt=this.mirrorLcdPrevLum,st=!this.mirrorDemoFallback&&this.mirrorVideo&&this.mirrorVideo.readyState>=2&&this.mirrorVideo.videoWidth>0;if(st&&(!this.mirrorPixels||this.mirrorSampleW!==r||this.mirrorSampleH!==p||v-this.mirrorLastSampleAt>=33)){this.mirrorSampleW=r,this.mirrorSampleH=p,this.mirrorSampleCanvas.width=r,this.mirrorSampleCanvas.height=p;const i=this.mirrorSampleCtx,s=this.mirrorVideo.videoWidth,a=this.mirrorVideo.videoHeight,f=r/p,u=s/Math.max(1,a);let y=0,d=0,A=s,U=a;u>f?(A=a*f,y=(s-A)*.5):(U=s/f,d=(a-U)*.42),i.save(),i.translate(r,0),i.scale(-1,1),i.drawImage(this.mirrorVideo,y,d,A,U,0,0,r,p),i.restore(),this.mirrorPixels=i.getImageData(0,0,r,p).data,this.mirrorLastSampleAt=v}const at=[0/16,8/16,2/16,10/16,12/16,4/16,14/16,6/16,3/16,11/16,1/16,9/16,15/16,7/16,13/16,5/16],S=c*.055,K=w*.068,j=c-S*2,rt=w-K*2,et=j/r,Q=rt/p,H=Math.max(1.2,et*.88),ot=Math.max(1.2,Q*.88),J=new Uint8Array(F),Z=p-13;if(st&&this.mirrorPixels){const i=this.mirrorPixels,s=new Uint32Array(64),a=new Float32Array(F);for(let E=0;E<F;E++){const D=E*4,L=(i[D]*.299+i[D+1]*.587+i[D+2]*.114)/255;a[E]=L,s[Math.min(63,L*63|0)]++}const f=F*.1,u=F*.88;let y=0,d=.08,A=.92;for(let E=0;E<64;E++)if(y+=s[E],y>=f){d=E/63;break}y=0;for(let E=0;E<64;E++)if(y+=s[E],y>=u){A=E/63;break}const U=Math.max(.2,A-d);for(let E=0;E<Z;E++){const D=E/Z*2-1;for(let L=0;L<r;L++){const z=E*r+L,_=L/r*2-1;let N=Y((a[z]-d)/U,0,1);if(N=Math.pow(N,.94),L>0&&L<r-1&&E>0&&E<Z-1){const $=Math.abs(a[z+1]-a[z-1]),it=Math.abs(a[z+r]-a[z-r]),tt=Math.min(1,($+it)*2.2);N=Y(N-tt*.28,0,1)}const O=Math.hypot(_*.86,(D-.14)*.88);O>.78&&(N=Y(N+(O-.78)*.95,0,1));const X=dt[z]*.18+N*.82;dt[z]=X;const B=at[(E&3)<<2|L&3];X<B+.04&&(J[z]=1)}}}else{const i=r*(.5+this.cursor.nx*.06),s=Z*(.44+Math.sin(l*2.1)*.015+this.cursor.ny*.04),a=Z*.27;for(let f=0;f<Z;f++)for(let u=0;u<r;u++){const y=f*r+u,d=(u-i)/a,A=(f-s)/a,U=Math.hypot(d*1.04,A*.88),E=Math.hypot(d*.66,(A+.76)*2.45)<1&&A<-.35,D=Math.hypot(d*.94,(A+.56)*1.25)<1.05&&A<-.22,L=Math.abs(d)<.42&&A>=.75&&A<1.38,z=Math.hypot(d*.44,(A-1.98)*.72)<1.05&&A>1.08;let _=1;if(D||E)_=Y(.14+(d+.8)*.18+(E?-.08:.06),.02,.52);else if(U<1){const O=.58+d*.34-Math.abs(A)*.14;_=Y(O,.18,.92);const X=Math.abs(d+.36)<.28&&Math.abs(A+.06)<.22,B=Math.abs(d-.36)<.28&&Math.abs(A+.06)<.22,$=(Math.abs(Math.abs(d+.36)-.25)<.06||Math.abs(Math.abs(A+.06)-.19)<.06)&&X||(Math.abs(Math.abs(d-.36)-.25)<.06||Math.abs(Math.abs(A+.06)-.19)<.06)&&B||Math.abs(d)<.12&&Math.abs(A+.09)<.05,it=Math.hypot(d+.34-this.cursor.nx*.08,A+.06-this.cursor.ny*.05)<.11||Math.hypot(d-.34-this.cursor.nx*.08,A+.06-this.cursor.ny*.05)<.11,tt=Math.abs(A-(.36+d*d*.35))<.075&&Math.abs(d)<.34,lt=A<-.28&&Math.sin(d*11+l*.8)>-.2;($||it||tt||lt)&&(_=.05)}else if(z||L){const O=.06*Math.sin(u*.35+f*.2);_=z?Y(.32+d*.22+O,.08,.68):Y(.42+d*.25,.18,.72)}const N=at[(f&3)<<2|u&3];_<N+.03&&(J[y]=1)}}const pt=(i,s)=>{i>=0&&i<r&&s>=0&&s<p&&(J[s*r+i]=1)},nt=(i,s,a)=>{for(let f=0;f<a.length;f++){const u=a[f];for(let y=0;y<u.length;y++)u[y]==="#"&&pt(i+y,s+f)}},mt=(i,s,a,f)=>{for(let u=Math.max(0,s);u<Math.min(p,s+f);u++)for(let y=Math.max(0,i);y<Math.min(r,i+a);y++)J[u*r+y]=0};mt(2,p-20,9,11),mt(r-11,p-20,9,11),nt(4,p-18,["#.#.#","#####",".###.","..#..","..#..","..#..","..#.."]);const ft=Math.floor(l*1.4%4);nt(r-9,p-18,[".###.","#####",ft>=3?"#####":"#...#",ft>=2?"#####":"#...#",ft>=1?"#####":"#...#","#####","#####"]);const gt=[["##...##","###.###","#######","##.#.##","##...##","##...##","##...##","##...##"],["......","......",".####.","##..##","######","##....","##..##",".####."],["......","......","#####.","##..##","##..##","##..##","##..##","##..##"],["......","......","##..##","##..##","##..##","##..##","##..##",".#####"]];let m=Math.floor((r-31)*.5);const x=p-9;for(const i of gt)nt(m,x,i),m+=i[0].length+2;e.fillStyle="rgba(10, 42, 6, 0.22)";for(let i=0;i<p;i++){const s=K+R+i*Q+1.2;for(let a=0;a<r;a++)J[i*r+a]&&e.fillRect(S+T+a*et+1,s,H,ot)}e.fillStyle="#0b2406";for(let i=0;i<p;i++){const s=K+R+i*Q;for(let a=0;a<r;a++)J[i*r+a]&&e.fillRect(S+T+a*et,s,H,ot)}e.fillStyle="rgba(18, 72, 10, 0.055)";for(let i=0;i<p;i+=2)e.fillRect(T,K+R+i*Q,c,1);const k=e.createRadialGradient(T+c*.5,R+w*.5,c*.34,T+c*.5,R+w*.5,c*.72);k.addColorStop(0,"rgba(0, 0, 0, 0)"),k.addColorStop(1,"rgba(6, 28, 4, 0.26)"),e.fillStyle=k,e.fillRect(T,R,c,w),e.restore(),G(T,R,c,w),e.strokeStyle="rgba(12, 48, 8, 0.55)",e.lineWidth=2,e.stroke(),e.restore()}}const ht=(M,e,t)=>Math.min(t,Math.max(e,M)),Tt=()=>({time:0,trackX:0,trackY:0,zoom:1,FX:0,FY:0,force:0});class Dt{constructor(e,t){this.stage=e;const o=l=>e.querySelector("#"+l);this.canvas=o("amatista-canvas"),this.pause=o("amatista-pause"),this.hint=o("amatista-hint"),this.status=o("amatista-state"),this.reset=o("amatista-reset"),this.plus=o("amatista-more"),this.minus=o("amatista-less"),this.mirrorKey=o("btn-knight-ascii-mirror"),this.motion=matchMedia("(prefers-reduced-motion: reduce)"),this.paused=this.motion.matches,this.view=Tt(),this.aim={...this.view},this.released=0,this.frame=0,this.mirror=new zt({stageEl:e,canvasEl:o("nokia-canvas"),soundEngine:t,portraitFrame:()=>this.renderer&&this.renderer.draw({...this.view,blink:0,presence:1})?this.canvas:this.stage.querySelector(".am-preview"),onActiveChange:(l,v)=>{e.classList.toggle("am-paired",!!v),e.classList.toggle("is-nokia",l),this.sync(),this.translate()}}),this.tick=this.tick.bind(this),this.interactions(t),this.motion.addEventListener("change",()=>this.setPause(this.motion.matches)),window.addEventListener("portfolio-lang-change",()=>{this.translate(),this.centered&&requestAnimationFrame(()=>{e.scrollIntoView({behavior:"instant",block:"start"})})}),this.translate(),this.observer=new IntersectionObserver(l=>{const v=l.at(-1);this.centered=v.intersectionRatio>=.65;const r=this.inView;this.inView=v.isIntersecting&&v.intersectionRatio>=.08,!this.inView&&this.mirror.active&&this.mirror.stop(),r!==this.inView&&this.sync()},{threshold:[0,.08,.65]}),this.observer.observe(e),document.addEventListener("visibilitychange",()=>this.sync()),window.addEventListener("pagehide",()=>{this.mirror.active&&this.mirror.stop(),this.suspend()}),window.addEventListener("pageshow",()=>this.sync()),this.resize=new ResizeObserver(()=>this.invalidate()),this.resize.observe(this.canvas),this.canvas.addEventListener("webglcontextlost",l=>{l.preventDefault(),this.suspend(),this.renderer=null,this.phase("fallback")}),this.canvas.addEventListener("webglcontextrestored",()=>{this.phase("waiting"),this.sync()})}get enabled(){return this.inView&&!document.hidden&&(!this.mirror.active||this.mirror.paired)}phase(e){this.stage.dataset.portrait=e,this.translate()}translate(){const e=document.documentElement.lang==="en",t=(l,v)=>e?v:l,o=this.stage.dataset.portrait;this.pause.setAttribute("aria-pressed",String(this.paused)),this.pause.querySelector("span").textContent=this.paused?t("REANUDAR","RESUME"):t("PAUSA","PAUSE"),this.mirrorKey.querySelector("span").textContent=this.mirror.active?t("VOLVER A AMATISTA","BACK TO AMATISTA"):t("ESPEJO NOKIA","NOKIA MIRROR"),this.mirrorKey.title=this.mirror.active?t("Cerrar el espejo","Close the mirror"):t("Cámara opcional · Procesamiento local","Optional camera · Local processing"),this.hint.textContent=t("Arrastra para girar · Pulsa para dispersar la luz","Drag to orbit · Press to scatter the light"),this.status.textContent=o==="fallback"?t("Vista fija · El retrato interactivo requiere WebGL 2","Still view · The interactive portrait needs WebGL 2"):o==="loading"?t("Cargando retrato 3D…","Loading 3D portrait…"):"";for(const[l,v]of[[this.plus,t("Acercar","Zoom in")],[this.minus,t("Alejar","Zoom out")],[this.reset,t("Restablecer vista","Reset view")+" (R)"]])l.title=v,l.setAttribute("aria-label",v)}async prepare(){this.phase("loading");try{if(!this.canvas.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}))throw Error("WebGL 2");if(!this.bytes){const e=await fetch("/assets/amatista/compilo-amatista.bin");if(!e.ok)throw Error("Portrait data "+e.status);this.bytes=new Uint8Array(await e.arrayBuffer())}if(!this.enabled){this.phase("waiting");return}this.renderer=Pt(this.canvas,this.bytes),this.sync()}catch(e){this.phase("fallback"),console.warn("Amatista ·",e)}}suspend(){this.frame&&cancelAnimationFrame(this.frame),this.frame=0,this.last=0,this.pointer=null,this.aim.force=0}sync(){this.suspend(),this.enabled&&(this.renderer?this.invalidate():this.stage.dataset.portrait==="waiting"&&this.prepare())}invalidate(){this.enabled&&this.renderer&&!this.frame&&(this.frame=requestAnimationFrame(this.tick))}tick(e){if(this.frame=0,!this.enabled||!this.renderer)return;const t=this.last?ht((e-this.last)/1e3,0,.075):0;this.last=e;const o=this.view,l=this.aim;if(!this.paused){o.time=(o.time+t)%12;const v=1-Math.exp(-t*6.5);this.pointer==null&&e-this.released>2500&&(l.trackX*=1-v*.35,l.trackY*=1-v*.35);for(const r of["trackX","trackY","force","zoom"])o[r]+=(l[r]-o[r])*v;this.pointer==null&&(l.force*=Math.exp(-t*2))}o.blink=this.paused?0:wt(o.time),o.presence=this.paused?1:xt(o.time);try{this.renderer.draw(o)&&this.stage.dataset.portrait!=="ready"&&this.phase("ready")}catch(v){this.renderer=null,this.phase("fallback"),console.warn("Amatista ·",v);return}this.paused||this.invalidate()}setPause(e){if(!e&&this.paused){const t=this.view.time;xt(t)<1?this.view.time=1.8:wt(t)>0&&(this.view.time=t<5?3.72:8.43)}this.paused=e,this.translate(),this.sync()}interactions(e){const t=this.canvas,o=()=>{this.view=Tt(),this.aim={...this.view},this.last=0,this.invalidate()},l=n=>{this.aim.zoom=ht(this.aim.zoom*n,.87,1.65),this.paused&&(this.view.zoom=this.aim.zoom),this.invalidate()},v=(n,h)=>{this.aim.trackX=ht(n,-.19,.19),this.aim.trackY=ht(h,-.12,.12),this.paused&&(this.view.trackX=this.aim.trackX,this.view.trackY=this.aim.trackY),this.released=performance.now(),this.invalidate()},r=n=>{const h=t.getBoundingClientRect(),g=h.width/h.height,C=ht(16/9/g,1,1.88),c=ht((1.52-g)/.88,0,1),w=1.58/(this.view.zoom*C);this.view.FX=((n.clientX-h.left)/h.width-.5)*w+.08+.079*c,this.view.FY=(.5-(n.clientY-h.top)/h.height)*w/g+.09-.048*c};for(const[n,h]of[[this.pause,()=>this.setPause(!this.paused)],[this.reset,o],[this.plus,()=>l(1.12)],[this.minus,()=>l(1/1.12)]])n.addEventListener("click",()=>{var g;(g=e==null?void 0:e.playKeyDown)==null||g.call(e,"Enter"),h()});t.addEventListener("pointerdown",n=>{!n.isPrimary||n.button!==0||(this.pointer=n.pointerId,t.setPointerCapture(n.pointerId),this.origin={x:n.clientX,y:n.clientY,yaw:this.aim.trackX,pitch:this.aim.trackY},r(n),this.aim.force=1,this.paused&&(this.view.force=1),this.invalidate())}),t.addEventListener("pointermove",n=>{if(n.pointerId!==this.pointer)return;const h=this.origin;r(n),v(h.yaw+(n.clientX-h.x)*.56/t.clientWidth,h.pitch+(h.y-n.clientY)*.32/t.clientHeight)});const p=n=>{n.pointerId===this.pointer&&(this.pointer=null,this.released=performance.now(),this.paused&&(this.view.force=this.aim.force=0,this.invalidate()))};for(const n of["pointercancel","lostpointercapture","pointerup"])t.addEventListener(n,p);t.addEventListener("wheel",n=>{!n.shiftKey||n.ctrlKey||(n.preventDefault(),l(Math.exp(-(n.deltaY||n.deltaX)*.001)))},{passive:!1}),t.addEventListener("keydown",n=>{if(!(n.altKey||n.ctrlKey||n.metaKey)){switch(n.code){case"Space":n.repeat||this.setPause(!this.paused);break;case"KeyR":o();break;case"Equal":case"NumpadAdd":l(1.12);break;case"Minus":case"NumpadSubtract":l(1/1.12);break;case"ArrowLeft":case"ArrowRight":v(this.aim.trackX+(n.code==="ArrowRight"?.055:-.055),this.aim.trackY);break;default:return}n.preventDefault(),n.stopPropagation()}})}}export{Dt as AmatistaStage};
