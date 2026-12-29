// Los animales de Tiburón: un tiburón que va de bebé a megalodón y un mosasaurio. Las mallas las esculpe modelo/esculpe.py; aquí se deforman, se iluminan y nadan.
// Ejes: morro en +x, lomo en +y. Cada vértice trae su sitio de adulto y de bebé; `forma` {gordo, cria, tono, raya, marcas, fiera, palido, mosa} elige entre medias.
const Tiburon=(()=>{
const VS=`attribute vec3 p,b;attribute vec2 da,db;attribute vec4 n,m;uniform mat4 mv;uniform vec2 pr;uniform vec3 o;uniform float t,cabeza,cola,jaw,fuerza,aleteo,ladeo,gordo;uniform highp float cria;uniform vec3 ojoC;uniform vec2 bis;
varying vec3 vn,vp,vo,ve;varying vec4 vd;
void main(){vec3 A0=p*1.5,B0=b*1.5;vo=A0;vd=vec4(da,db);vec3 q=mix(A0,B0,cria),u=normalize(mix(n.xyz,m.xyz,cria));ve=(A0-vec3(ojoC.xy,sign(A0.z)*ojoC.z))/mix(.024,.021,step(bis.x,.53));
 // músculo o huesos
 float to=smoothstep(.62,.2,A0.x)*smoothstep(-1.,-.35,A0.x)*smoothstep(.42,.24,abs(A0.z))*smoothstep(.42,.3,A0.y);q.yz*=1.+gordo*to;
 // mandíbula y, un poco, la cabeza
 vec2 h=mix(bis,vec2(bis.x,bis.y*.68),cria),r=q.xy-h;float a=db.y>.5?-jaw*.6:jaw*.2*smoothstep(bis.x-.16,bis.x+.12,A0.x),c=cos(a),s=sin(a);q.xy=h+vec2(c*r.x-s*r.y,s*r.x+c*r.y);u.xy=vec2(c*u.x-s*u.y,s*u.x+c*u.y);
 // las aletas ceden con el agua
 float sp=max(abs(A0.z)-.24,0.)*step(A0.x,.45)*step(-.55,A0.x);q.y+=sp*sp*(.5*aleteo+sign(A0.z)*ladeo*.9);q.x-=sp*sp*.18*aleteo;
 // la onda nace en la cabeza y crece hacia la cola, más la curva del giro
 float k=(1.-q.x)*.5,f=3.5*k-t,A=(.01+.02*k+.135*k*k*k)*fuerza,dA=(.02+.405*k*k)*fuerza*-.5;if(A0.x<-.98)f-=abs(A0.y-.05)*.8;
 float hx=max(q.x,0.),tx=min(q.x,0.),z=A*sin(f)+cabeza*hx*hx+cola*tx*tx,dz=dA*sin(f)-1.75*A*cos(f)+2.*cabeza*hx+2.*cola*tx,g=atan(dz),C=cos(g),S=sin(g),pz=q.z;
 q=vec3(q.x-S*pz,q.y,z+C*pz);u=vec3(C*u.x-S*u.z,u.y,S*u.x+C*u.z);vec4 e=mv*vec4(q,1.);vp=e.xyz;vn=mat3(mv)*u;float ez=-e.z;gl_Position=vec4(e.x*pr.x+o.x*ez,e.y*pr.y+o.y*ez,ez-.2,ez);}`;
const FS=`precision highp float;varying vec3 vn,vp,vo,ve;varying vec4 vd;uniform mat4 mv;uniform sampler2D esc;uniform float mosa,t,luz,bajo,marcas,fiera,palido,parpado;uniform highp float cria;uniform vec3 niebla,tono,raya;
float raja(vec2 p,vec2 a,vec2 b){vec2 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return smoothstep(.0085*(1.-abs(h-.5)*1.7),.001,length(p-a-q*h));}
vec4 tri(vec3 p,vec3 w,float e){return texture2D(esc,p.zy*e)*w.x+texture2D(esc,p.xz*e)*w.y+texture2D(esc,p.xy*e)*w.z;}
float ca(vec2 q){float v=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.7+t*.35+f),cos(q.x*1.5-t*.3+f*2.));v+=abs(sin(q.x+q.y));}return pow(1.-v/3.,2.4);}
void main(){
 float ao=mix(vd.x,.65+.35*vd.x,cria*step(vd.z,10.)),re=mix(vd.y,.5,cria*.8),zo=vd.z/50.;bool ojo=zo>2.5&&zo<3.5,di=zo>1.5&&zo<2.5,len=zo>3.5;

 vec3 n=normalize(vn),v=normalize(-vp);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
 vec3 w=pow(abs(normalize(cross(dFdx(vo),dFdy(vo)))),vec3(4.));w/=w.x+w.y+w.z;float cerca=smoothstep(.011,.0025,length(fwidth(vo)));
 vec4 g1=tri(vo,w,5.2),g2=tri(vo+.37,w,12.),g0=tri(vo+.1,w,.62);float boca=ojo||di||len?0.:clamp(zo,0.,1.);bool piel=!ojo&&!di&&!len;
 vec3 c;float bri=.5,du=.42,sss=0.;
 float lin=mix(vd.w>.5?-.075:-.035+.045*smoothstep(.3,.6,vo.x)-.07*smoothstep(.85,1.1,vo.x),vd.w>.5?-.21:-.15,mosa)+mix(.045,.1,mosa)*(g0.w-.5)+.05*(texture2D(esc,vo.xy*2.3).w-.5),vientre=smoothstep(lin+mix(.03,.09,mosa),lin-mix(.035,.09,mosa),vo.y)*(1.-smoothstep(.3,.36,abs(vo.z))*step(vo.x,.45));
 float pala=smoothstep(.3,.5,abs(vo.z))*step(vo.x,.45)+smoothstep(.32,.5,vo.y)*(1.-mosa)+smoothstep(-1.1,-1.3,vo.x),punta=(smoothstep(.55,.62,abs(vo.z)+.05*g0.w+.08*cria)*step(vo.x,.3)+smoothstep(.5,.56,vo.y+.04*g0.w+.07*cria)*step(-.8,vo.x)+smoothstep(-1.32,-1.4,vo.x-.05*g0.w-.05*cria))*(1.-mosa);pala=clamp(pala,0.,1.);vientre*=(1.-pala)*smoothstep(-1.2,-.95,vo.x);
 if(piel){
  float gr=mix(.35,1.,smoothstep(0.,.7,cria*-1.+1.));
  vec2 d1=(g1.xy-.5)*2.,d2=(g2.xy-.5)*2.;vec3 dn=vec3(d1.x+d2.y*.5,d1.y+d2.x*.5,d1.x-d2.x*.4)*mix(.16-.1*cria,.62,mosa)*cerca*(1.-.45*vientre)*(1.-boca);n=normalize(n+normalize(mat3(mv)*vec3(1.,0.,0.))*dn.x*.6+normalize(mat3(mv)*vec3(0.,1.,0.))*dn.y*.6+normalize(mat3(mv)*vec3(0.,0.,1.))*dn.z*.5);
  vec3 lomo=tono*(.45+1.1*g0.w)*(1.-.3*smoothstep(.1,.3,vo.y));
  float ba=sin(vo.x*17.+g0.w*5.+abs(vo.z)*3.5)*.5+.5,al=smoothstep(-.02,.2,vo.y)*(1.-pala*.7);lomo=mix(lomo,raya,smoothstep(.45,.95,ba)*al*.55*mosa*(.4+g0.w)*smoothstep(.62,.45,vo.x));       // rayas de tigre
  lomo=mix(lomo,raya,smoothstep(.55,.85,pala)*.4);lomo*=1.-mix(.06,.5,mosa)*(1.-g1.z)*cerca;
  vec3 pan=mix(mix(vec3(.27,.285,.27),vec3(.60,.60,.58),smoothstep(0.,.2,cria))*(.65+.6*g0.w),vec3(.10,.125,.13),mosa);c=mix(lomo,pan,vientre);float mo=tri(vo+.7,w,2.1).w,pe=tri(vo+.2,w,3.7).w;float ed=1.-.8*cria;c*=mix(1.,(.6+.8*mo)*mix(.7,1.14,smoothstep(.3,.62,pe)),ed);c=mix(c,c*.5,smoothstep(.66,.74,pe)*ed*mix(.18,.6,mosa));c=mix(c,vec3(.016,.017,.019),clamp(punta,0.,1.)*mix(.55,.95,cria)*step(.5,1.-mosa));
  c*=mix(.4,1.25,re);c=mix(c,c*1.5+.03,smoothstep(.66,.95,re)*.55);                                     // aristas gastadas, pliegues oscuros
  if(marcas>.01){float k=0.;vec2 m=vo.xy+(vec2(texture2D(esc,vo.xy*1.7).w,texture2D(esc,vo.yx*1.9+.4).w)-.5)*.05;
   if(vo.z>0.){k=max(raja(m,vec2(.2,.2),vec2(.02,-.02)),raja(m,vec2(.13,.215),vec2(-.05,0.)));k=max(k,step(.6,marcas)*max(raja(m,vec2(.06,.225),vec2(-.12,.015)),raja(m,vec2(.72,.09),vec2(.58,.0))));k=max(k,step(.9,marcas)*raja(m,vec2(-.4,.11),vec2(-.58,.03)));}
   else{k=max(raja(m,vec2(.1,.2),vec2(-.1,.02)),raja(m,vec2(.7,.1),vec2(.55,.02)));k=max(k,step(.6,marcas)*max(raja(m,vec2(.02,.2),vec2(-.2,.04)),raja(m,vec2(-.3,.13),vec2(-.5,.03))));}
   if(vo.y>.1&&vo.x>.6)k=max(k,step(.6,marcas)*max(raja(vo.zx,vec2(.16,.97),vec2(.3,.74)),raja(vo.zx,vec2(-.38,.9),vec2(-.3,.72))));
   c=mix(c,vec3(.17,.145,.145),k*.6*(1.-boca));re=mix(re,.75,k);}
  float gri=dot(c,vec3(.33));c=mix(c,vec3(gri*1.05+.02),palido*.72);sss=pala*.5;float na=(1.-mosa)*smoothstep(1.,.6,length((vec3(vo.xy,abs(vo.z))-vec3(1.045,.02,.1))/vec3(.027,.013,.03)));c*=1.-.9*na;re*=1.-na;
  vec3 en=mix(vec3(.018,.003,.004),vec3(.115,.022,.024),smoothstep(.55,1.,vo.x)*ao)*(.8+.4*g1.z);c=mix(c,en,smoothstep(.25,.75,boca));if(boca>.5){bri=.9;du=.25;}else{bri=mix(.25,.6,re)*(.35+.9*g1.z)*(.5+mo);du=.36;}
 }
 if(len){c=vec3(.095,.028,.032)*(.8+.3*g1.w);bri=.9;du=.28;}
 if(di){float q=smoothstep(.0,.055,re*.09);c=mix(vec3(.24,.15,.09),mix(vec3(.72,.70,.62),vec3(.60,.54,.40),mosa),q)*(.75+.4*g1.w);bri=.6;du=.22;}
 vec3 L=normalize(vec3(-.35,.9,.55)),H=normalize(L+v);
 float brillo=0.;
 if(ojo){vec3 o=normalize(ve);o.z*=sign(vo.z);vec3 mira=normalize(vec3(.3,.05,.95)),de=normalize(cross(vec3(0.,1.,0.),mira)),ar=cross(mira,de);vec2 e=vec2(dot(o,de),dot(o,ar));float r=length(e),fr=step(0.,dot(o,mira));
  float iris=.93,pu=mix(length(e*vec2(3.1,.82)),r*1.22,1.-mosa),fib=.75+.5*texture2D(esc,vec2(atan(e.y,e.x)*.95,r*.35)).w;
  vec3 ir=mix(vec3(.018,.02,.022),mix(vec3(.42,.09,.0),vec3(.80,.36,.03),smoothstep(.2,.62,r))*fib,mosa);ir=mix(ir,vec3(.05,.052,.05)*fib,smoothstep(.3,.9,cria));ir=mix(ir,vec3(.4,.38,.34),palido*.6);
  c=mix(vec3(.03,.028,.025),ir,smoothstep(iris+.03,iris-.03,r)*fr);c*=1.-.85*smoothstep(iris-.14,iris,r)*smoothstep(iris+.08,iris,r);c=mix(c,vec3(.004),smoothstep(.62,.54,pu)*fr);
  float lid=o.y-mix(.40-.16*fiera,.86,cria)+(o.x*.5-o.z*.3)*fiera*mosa-(1.-mosa)*.7+palido*.42+parpado*1.7,lib=-.62-o.y+parpado*.3;float pa=max(max(smoothstep(-.02,.03,lid),smoothstep(-.02,.03,lib)),smoothstep(.1,-.02,dot(o,mira)));
  c*=1.-.65*smoothstep(-.3,0.,lid);c=mix(c,tono*mix(.42,.8,cria),pa);ao=1.;bri=mix(mix(.55,3.2,mosa),.4,pa);du=mix(.06,.45,pa);
  brillo=(1.-pa)*smoothstep(.15,.08,length(e-vec2(-.2,.34)))*fr;c+=ir*(1.-pa)*.35*fr*smoothstep(iris,.3,r)*(1.-smoothstep(.62,.54,pu));}
 float nl=dot(n,L),dif=smoothstep(-.04,1.,nl)*mix(1.,ao,.55),arr=n.y*.5+.5,nv=max(dot(n,v),0.),fre=pow(1.-nv,4.);
 vec3 cielo=mix(vec3(.02,.04,.07),vec3(.20,.36,.50),arr)*ao;
 vec3 col=c*(vec3(2.1,2.25,2.25)*dif*luz+cielo*1.15+vec3(.03,.07,.11)*max(-n.y,0.)*ao);
 col+=c*sss*vec3(.3,.45,.8)*max(dot(-n,L),0.)*luz;                                                     // luz a través de las aletas
 if(piel&&boca<.5)col+=(c+.02)*vec3(.75,.9,1.1)*ca(vo.xz*4.6+vec2(vo.y*2.,0.))*max(n.y,0.)*.95*luz*ao;
 float nh=max(dot(n,H),0.),pw=2./(du*du*du*du+.0004);col+=vec3(.9,.96,1.)*pow(nh,min(pw,900.))*bri*(.35+.65*fre)*min(pw*.018+.35,2.6)*ao*luz*step(0.,nl+.1);
 vec3 R=reflect(-v,n);col+=mix(vec3(.01,.03,.05),vec3(.32,.52,.66),smoothstep(-.2,.9,R.y))*(.04+.35*fre)*bri*ao;
 float bo=pow(1.-nv,2.6);col+=vec3(.10,.34,.55)*bo*smoothstep(-.1,.8,dot(n,normalize(vec3(.85,.35,-.45))))*.85*ao+vec3(.06,.16,.25)*bo*.25*ao;      // contraluz azul
 col+=brillo*1.4;
 float f=clamp((-vp.z-3.4)*bajo,0.,.9);col=mix(col,niebla,f*.7);
 col*=.92;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.05)),1.);}`;
/* motas que flotan */
const VP=`attribute vec3 p;uniform float t,baja,dpr;uniform vec2 pr;varying float a;void main(){vec3 q=p;q.y=mod(q.y+t*.02*(.5+fract(p.x*7.))+baja*(.6+fract(p.z*5.))+2.,4.)-2.;q.x+=sin(t*.2+p.z*9.)*.06;float z=2.2+q.z*3.;a=.5-.4*q.z;gl_Position=vec4(q.x*2.4*pr.x,q.y*1.3*pr.y,0.,z);gl_PointSize=dpr*(1.+fract(p.y*9.)*2.4)*2.6/z;}`;
const FP=`precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.62,.75,1.,1.)*smoothstep(.5,.1,d)*a;}`;


const VR=`attribute vec3 p;varying vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}`;
const FR=`precision mediump float;varying vec2 u;uniform float t,as,luz;void main(){float x=(u.x-.62)*as,y=1.25-u.y,a=x/y+.28,r=0.;r+=pow(.5+.5*sin(a*9.+t*.13),3.)*.5;r+=pow(.5+.5*sin(a*23.-t*.21+1.7),4.)*.45;r+=pow(.5+.5*sin(a*41.+t*.17+4.),5.)*.3;r*=exp(-a*a*1.6)*smoothstep(-.1,1.,u.y)*luz;vec3 c=vec3(.16,.42,.55)*r*.62;gl_FragColor=vec4(c,0.);}`;
/* escamas: celdas de Voronoi que casan por los bordes. rg = pendiente, b = altura, a = manchas suaves */
let ESC=null;function escamas(){if(ESC)return ESC;const T=256,C=15,h=new Float32Array(T*T),m=new Float32Array(T*T);let z=9;const az=()=>(z=z*16807%2147483647)/2147483647,P=[...Array(C*C)].map(()=>[az()*.8+.1,az()*.8+.1,az()]);
 const G=[4,8,16].map(k=>[k,[...Array(k*k)].map(az)]),su=(x,y)=>{let s=0,a=.55;for(const[k,g]of G){const X=x*k,Y=y*k,i=X|0,j=Y|0,u=X-i,v=Y-j,U=u*u*(3-2*u),W=v*v*(3-2*v),q=(a,b)=>g[(b%k)*k+a%k];s+=a*((q(i,j)*(1-U)+q(i+1,j)*U)*(1-W)+(q(i,j+1)*(1-U)+q(i+1,j+1)*U)*W);a*=.5}return s/.96};
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){const X=x/T*C,Y=y/T*C,i=X|0,j=Y|0;let a=9,b=9,id=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const q=P[((j+v+C)%C)*C+(i+u+C)%C],d=Math.hypot(i+u+q[0]-X,j+v+q[1]-Y);if(d<a){b=a;a=d;id=q[2]}else if(d<b)b=d}const e=Math.min(1,(b-a)*2.6);h[y*T+x]=(1-Math.pow(1-e,2.5))*(.78+.22*id);m[y*T+x]=su(x/T,y/T)}
 const o=new Uint8Array(T*T*4);for(let y=0;y<T;y++)for(let x=0;x<T;x++){const k=y*T+x,dx=h[y*T+(x+1)%T]-h[y*T+(x+T-1)%T],dy=h[(y+1)%T*T+x]-h[(y+T-1)%T*T+x];o[k*4]=127.5-dx*150;o[k*4+1]=127.5-dy*150;o[k*4+2]=h[k]*255;o[k*4+3]=m[k]*255}return ESC=o}
const DAT=[],datos=i=>DAT[i]||=Uint8Array.from(atob(MALLAS[i]),c=>c.charCodeAt(0)).buffer,ANI=[{ojo:[.905,.083,.181],bis:[.56,-.085]},{ojo:[.79,.148,.152],bis:[.5,-.1]}];

return function(lienzo){
 const g=lienzo.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g||!g.getExtension('OES_standard_derivatives'))return null;
 const prog=(a,b)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,(b===FS?'#extension GL_OES_standard_derivatives:enable\n':'')+b]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={},at={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u,a:k=>at[k]??=g.getAttribLocation(p,k)}};
 const S=prog(VS,FS),Y=prog(VR,FR),qu=(b=>(g.bindBuffer(g.ARRAY_BUFFER,b),g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),g.STATIC_DRAW),b))(g.createBuffer()),M=prog(VP,FP),buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
 const mallas=[],malla=i=>{if(mallas[i])return mallas[i];const B=datos(i),[NV,NI]=new Uint32Array(B,0,2);return mallas[i]={bv:buf(new Uint8Array(B,8,NV*24)),bi:buf(new Uint16Array(B.slice(8+NV*24)),g.ELEMENT_ARRAY_BUFFER),NI}},mot=new Float32Array(3*130).map((_,i)=>i%3===2?Math.random():Math.random()*4-2),bm=buf(mot);
 const tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,escamas());g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
 const E=1.5,pon=(k,n,t,nor,o)=>{const l=S.a(k);if(l<0)return;g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,t,nor,24,o)};
 let dpr=1;
 const talla=(k=1)=>{dpr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.6)*k;lienzo.width=Math.round(lienzo.clientWidth*dpr);lienzo.height=Math.round(lienzo.clientHeight*dpr)};talla();
 /* pose: x,y en medias pantallas; z hacia la cámara; giros en grados; talla en medias pantallas de alto; alto = cámara por encima, en grados */
 function dibuja(q){
  const W=lienzo.width,H=lienzo.height,as=W/H,F=3.1715,cam=4;g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  if(q.rayos!==0){g.useProgram(Y.p);g.bindBuffer(g.ARRAY_BUFFER,qu);const l=Y.a('p');for(let i=0;i<8;i++)if(i!==l)g.disableVertexAttribArray(i);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0);g.uniform1f(Y.u.t,q.t);g.uniform1f(Y.u.as,as);g.uniform1f(Y.u.luz,q.luz);g.drawArrays(g.TRIANGLES,0,3)}
  if(q.motas!==0){g.useProgram(M.p);g.bindBuffer(g.ARRAY_BUFFER,bm);const l=M.a('p');for(let i=0;i<8;i++)if(i!==l)g.disableVertexAttribArray(i);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0);g.uniform1f(M.u.t,q.t);g.uniform1f(M.u.baja,q.baja||0);g.uniform1f(M.u.dpr,dpr);g.uniform2f(M.u.pr,F/as*Math.max(1,as)*.5,F*.5);g.drawArrays(g.POINTS,0,130)}
  g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.useProgram(S.p);
  const r=Math.PI/180,ya=-q.yaw*r,pi=q.pitch*r,ro=q.roll*r,e=q.talla*E*.87,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),al=(q.alto??10)*r,ca=Math.cos(al),sa=Math.sin(al),cr=Math.cos(ro),sr=Math.sin(ro);
  // cámara un poco por encima * Ry * Rz(pitch) * Rx(roll)
  const G=[cy*cp,-cy*sp*cr+sy*sr,cy*sp*sr+sy*cr, sp,cp*cr,-cp*sr, -sy*cp,sy*sp*cr+cy*sr,-sy*sp*sr+cy*cr],R=[0,1,2].map(k=>G[k]).concat([0,1,2].map(k=>ca*G[3+k]-sa*G[6+k]),[0,1,2].map(k=>sa*G[3+k]+ca*G[6+k])).map(v=>v*e/E);
  g.uniformMatrix4fv(S.u.mv,false,[R[0],R[3],R[6],0,R[1],R[4],R[7],0,R[2],R[5],R[8],0,0,0,-cam+q.z,1]);g.uniform2f(S.u.pr,F/as,F);g.uniform3f(S.u.o,q.x,q.y,0);
  const o=q.forma||{marcas:1,fiera:1,mosa:1,tono:[.03,.052,.07],raya:[.006,.012,.018]},U=(k,v)=>S.u[k]!==undefined&&g.uniform1f(S.u[k],v);
  U('t',q.fase);for(const k of['cabeza','cola','aleteo','ladeo'])U(k,q[k]||0);U('jaw',q.jaw*(1-(o.cria||0)*.35)-(o.cria||0)*.055);U('mosa',o.mosa?1:0);const mz=ANI[o.mosa?1:0];g.uniform3fv(S.u.ojoC,mz.ojo);g.uniform2fv(S.u.bis,mz.bis);U('fuerza',q.fuerza??1);U('luz',q.luz);U('bajo',q.bruma||.12);for(const k of['gordo','cria','marcas','fiera','palido'])U(k,o[k]||0);
  const bl=q.t%4.3;U('parpado',q.parpado??(bl<.16?Math.sin(bl/.16*Math.PI):0));g.uniform3fv(S.u.niebla,q.niebla||[.03,.06,.2]);g.uniform3fv(S.u.tono,o.tono||[.05,.12,.36]);g.uniform3fv(S.u.raya,o.raya||[.012,.025,.09]);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tx);g.uniform1i(S.u.esc,0);
  const ma=malla(o.mosa?1:0);g.bindBuffer(g.ARRAY_BUFFER,ma.bv);pon('p',3,g.SHORT,true,0);pon('da',2,g.UNSIGNED_BYTE,true,6);pon('b',3,g.SHORT,true,8);pon('db',2,g.UNSIGNED_BYTE,false,14);pon('n',4,g.BYTE,true,16);pon('m',4,g.BYTE,true,20);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ma.bi);g.drawElements(g.TRIANGLES,ma.NI,g.UNSIGNED_SHORT,0);
 }
 return{dibuja,talla};
}})();
/* Mando del tiburón. Uso:
   const N=Nado(lienzo);            // null si no hay WebGL
   N.sigue(x,y)                     // adónde lleva la boca, en medias pantallas: -1..1, y hacia arriba. N.sigue() lo deja a su aire
   N.muerde(()=>{...})              // embiste donde esté y llama a la función justo al cerrar la boca
   N.hondo(0..1)                    // profundidad: más oscuro y con bruma; al cambiarla se inclina y baja
   N.para() / N.anda()              // ahorra batería cuando no se ve
   N.boca() -> {x,y}                // dónde está la boca, en las mismas medidas, para saber si alcanza un pez
   N.talla(v)                       // tamaño; 0.6 va bien en vertical */
function Nado(lienzo){
 const T=Tiburon(lienzo);if(!T)return null;
 const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,E={},V={},W={x:3.4,y:3.4,z:4,yaw:4.4,pitch:5,roll:4,jaw:9,hondo:1.6,nado:3.2,cabeza:6.5,cola:3.2};
 const muelle=(k,m,dt)=>{if(!(k in E)){E[k]=m;V[k]=0;return m}const w=W[k],d=E[k]-m,u=(V[k]+w*d)*dt,e=Math.exp(-w*dt);V[k]=(V[k]-w*u)*e;return E[k]=m+(d+u)*e};
 const lim=(v,m)=>m*Math.tanh(v/m);
 let meta=null,hon=0,tam=.62,mord=0,avisa=null,ult=0,fase=0,cara=35,lado=1,id=0,q={x:0,y:0,yaw:35,talla:.62},nivel=1,lentos=0,forma=null,brio=1;
 function paso(ms){
  const dt=Math.min(.1,Math.max(.001,(ms-ult)/1000));ult=ms;const s=ms/1000,cal=quieto?0:1;
  // con el dedo puesto apunta con la boca, no con el centro del cuerpo; se da la vuelta si el dedo queda detrás
  if(meta&&(meta[0]-(E.x||0))*lado<-.12)lado=-lado;
  const largo=tam*.82/1.26*lienzo.clientHeight/lienzo.clientWidth*.9;
  const ancho=tam/1.26*lienzo.clientHeight/lienzo.clientWidth,sitio=Math.min(.35,Math.max(.03,.86-ancho)),hueco=.12*Math.min(1,ancho); // cuanto más grande, menos se pasea: no se sale
  const mx=meta?meta[0]-lado*largo:Math.sin(s*.33)*sitio-hueco*lado,my=meta?meta[1]:Math.sin(s*.47)*.16*Math.min(1,Math.max(.2,1.75-tam))+.03;
  const x=muelle('x',mx,dt),y=muelle('y',my,dt);
  // mira hacia donde nada; de cara cuando casi ha llegado
  const falta=mx-x;if(meta)cara=lado>0?34:146;else if(falta>.14)cara=30;else if(falta<-.14)cara=150;else if(Math.abs(V.x)<.12)cara=E.yaw>90?122:58;if(!meta)lado=E.yaw>90?-1:1;
  let yaw=muelle('yaw',cara,dt),z=0,jaw=.12,sac=0,ex=0;
  if(mord){const g=(ms-mord)/900;if(g>=1){mord=0}else{const k=g<.4?Math.pow(g/.4,2):1-Math.pow((g-.4)/.6,.7);z=k*.75;ex=k*1.5;jaw=g<.34?1.15*Math.min(1,g/.22):g<.41?1.15*(1-(g-.34)/.07):0;sac=g>.41?Math.sin((g-.41)*48)*(1-g)*1.4:0}
   if(avisa&&(ms-mord)/900>=.4){const f=avisa;avisa=null;f()}}
  const gira=lim(V.yaw,150),pr=Math.hypot(V.x,V.y*.8);muelle('nado',Math.min(1.4,pr*.8)+ex,dt);const h=muelle('hondo',hon,dt);
  fase=(fase+dt*(1.9+E.nado*4.6)*brio)%(Math.PI*200);
  q={x,y,z:muelle('z',z,dt),yaw:yaw+cal*Math.sin(s*.4)*4+sac*7,pitch:muelle('pitch',lim(V.y*26-V.hondo*60,34),dt),roll:muelle('roll',lim(gira*.17,24),dt)+sac*9,talla:tam,jaw:mord?jaw*(1-(forma?.cria||0)*.35):muelle('jaw',jaw*(1-(forma?.cria||0)*.95)+(forma?.fiera||0)*.42,dt),
   t:s,fase:quieto?2:fase,fuerza:.72+Math.min(.65,E.nado*.4),cabeza:muelle('cabeza',gira*.0013,dt),cola:muelle('cola',gira*.0015,dt),aleteo:cal*Math.sin(fase*.5-.8)*.5,ladeo:lim(gira/110,.8),
   luz:1.12-h*.4,baja:h*4,forma,niebla:[.02,.07-.04*h,.12-.07*h],bruma:.22};
  T.dibuja(q);
 }
 const bucle=ms=>{const d=ms-ult;if(d>21&&d<300){if(++lentos>40&&nivel>.5){nivel*=.8;lentos=0;T.talla(nivel)}}else lentos=Math.max(0,lentos-.25);paso(ms);id=requestAnimationFrame(bucle)};
 const N={sigue(x,y){meta=x===undefined?null:[x,y]},muerde(f){avisa?.();avisa=f||null;mord=ult||performance.now()},hondo(v){hon=v},talla(v){tam=v},forma(o,b=1){forma=o;brio=b},foto(){paso(performance.now())},
  boca(){const r=q.yaw*Math.PI/180,k=q.talla*.82/1.26;return{x:q.x+Math.cos(r)*k*lienzo.clientHeight/lienzo.clientWidth,y:q.y+Math.sin(q.pitch*Math.PI/180)*k}},
  anda(){if(!id){ult=performance.now();id=requestAnimationFrame(bucle)}},para(){cancelAnimationFrame(id);id=0},mide(){T.talla(nivel)}};
 N.anda();return N;
}
