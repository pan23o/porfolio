// Los animales de Tiburón. Las mallas y la piel son de artistas y de escaneos reales (ver modelo/CREDITOS.md) y van en animales/*.js:
// se cargan solo cuando hacen falta. Aquí se deforman para nadar y morder, se iluminan bajo el agua y se pintan.
// Ejes: morro en +x, lomo en +y. `forma`: {ani, gordo, palido, tinte, luz, brillo}
const Tiburon=(()=>{
const VS=`attribute vec3 p;attribute vec2 da,uv;attribute vec4 n,c;uniform mat4 mv;uniform vec2 pr;uniform highp vec2 bis;uniform vec3 o;uniform float t,cabeza,cola,jaw,fuerza,aleteo,ladeo,gordo,fino,cria;
varying vec3 vn,vp,vo;varying vec2 vu;varying vec3 vc;varying float vl;
void main(){vl=n.y;vec3 q=p*1.5,A=q,u=normalize(n.xyz);vo=q;vu=uv*4.-1.;vc=c.rgb;
 // músculo o huesos
 float to=smoothstep(.62,.2,A.x)*smoothstep(-1.,-.35,A.x)*smoothstep(.36,.2,abs(A.z));q.yz*=1.+gordo*to;q.yz*=fino;
 // de cría: cabeza grande y cuerpo corto
 float cb=1.+cria*.26*smoothstep(-.1,.75,bis.x),cs=1.-.13*cria;q.yz*=1.+cria*.26*smoothstep(-.1,.75,A.x);q.x*=cs;
 // la mandíbula gira, y la cabeza se levanta un poco al morder
 vec2 h=bis*vec2(cs,fino*cb),r=q.xy-h;float a=-jaw*.6*da.x+max(jaw,0.)*.17*smoothstep(bis.x-.2,bis.x+.12,A.x)*(1.-da.x),k=cos(a),s=sin(a);q.xy=h+vec2(k*r.x-s*r.y,s*r.x+k*r.y);u.xy=vec2(k*u.x-s*u.y,s*u.x+k*u.y);
 // las aletas ceden con el agua
 float sp=max(abs(A.z)-.22,0.)*step(A.x,.6);q.y+=sp*sp*(.55*aleteo+sign(A.z)*ladeo*.9);q.x-=sp*sp*.18*aleteo;
 // la onda nace en la cabeza y crece hacia la cola, más la curva del giro
 float w=(1.-q.x)*.5,f=3.5*w-t,M=(.01+.02*w+.12*w*w*w)*fuerza,dM=(.02+.36*w*w)*fuerza*-.5;f-=abs(A.y-.05)*.7*smoothstep(-.85,-1.2,A.x);
 float hx=max(q.x,0.),tx=min(q.x,0.),z=M*sin(f)+cabeza*hx*hx+cola*tx*tx,dz=dM*sin(f)-1.75*M*cos(f)+2.*cabeza*hx+2.*cola*tx,g=atan(dz),C=cos(g),S=sin(g),pz=q.z;
 q=vec3(q.x-S*pz,q.y,z+C*pz);u=vec3(C*u.x-S*u.z,u.y,S*u.x+C*u.z);vec4 e=mv*vec4(q,1.);vp=e.xyz;vn=mat3(mv)*u;float ez=-e.z;gl_Position=vec4(e.x*pr.x+o.x*ez,e.y*pr.y+o.y*ez,ez-.2,ez);}`;
const FS=`precision highp float;varying vec3 vn,vp,vo,vc;varying vec2 vu;varying float vl;uniform float lomo;uniform sampler2D piel,rel;uniform float carne,tipo,con,hayRel,t,luz,bajo,palido,claro,gris,bri0;uniform vec2 bis;uniform float liso;uniform vec3 niebla,tinte;
float ca(vec2 q){float v=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.7+t*.35+f),cos(q.x*1.5-t*.3+f*2.));v+=abs(sin(q.x+q.y));}return pow(1.-v/3.,2.4);}
float lu(vec3 c){return dot(c,vec3(.3,.55,.15));}
void main(){
 vec3 n=normalize(vn),v=normalize(-vp),tx=vc;if(con>.5)tx*=texture2D(piel,vu).rgb;
 vec3 dx=dFdx(vp),dy=dFdy(vp);if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;
 if(tipo<.5){
  if(hayRel>.5){vec3 m=texture2D(rel,vu).xyz*2.-1.;vec2 a=dFdx(vu),b=dFdy(vu);vec3 y=cross(dy,n),x=cross(n,dx),T=y*a.x+x*b.x,Bi=y*a.y+x*b.y;float i=inversesqrt(max(max(dot(T,T),dot(Bi,Bi)),1e-20));n=normalize(T*i*m.x*1.25-Bi*i*m.y*1.25+n*max(m.z,.2));}
  else{ // relieve sacado del propio dibujo de la piel
   vec2 dh=vec2(0.);if(con>.5){vec2 a=dFdx(vu),b=dFdy(vu);float h=lu(texture2D(piel,vu).rgb);dh=clamp(vec2(lu(texture2D(piel,vu+a).rgb)-h,lu(texture2D(piel,vu+b).rgb)-h),-.1,.1)*.009;}vec3 r1=cross(dy,n),r2=cross(n,dx);float de=dot(dx,r1);n=normalize(abs(de)*n-sign(de)*(dh.x*r1+dh.y*r2));}
 }
 if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
 vec3 c=pow(tx,vec3(2.2));float rojo=carne*smoothstep(.05,.2,tx.r-max(tx.g,tx.b)),bri=bri0,du=.42;
 if(tipo<.5){float g=lu(c);c=mix(c,vec3(g),gris*(1.-rojo));c*=mix(tinte,vec3(1.),rojo)*mix(claro,.05+.45*smoothstep(bis.x-.02,bis.x+.3,vo.x),rojo);c=mix(c,vec3(.05)*tinte*(.5+2.*sqrt(g)),liso*(1.-rojo));c*=1.-lomo*.7*smoothstep(-.35,.55,vl);c=mix(c,vec3(lu(c)*1.15+.02),palido*.75);bri=mix(bri,1.1,rojo);du=mix(.4,.26,rojo);}
 else if(tipo<1.5){c=mix(vec3(lu(c)),c,.3)*vec3(1.12,1.04,.9)*1.25;bri=.9;du=.24;}
 else{bri=2.6;du=.09;c*=.8;}
 vec3 L=normalize(vec3(-.3,.92,.5)),H=normalize(L+v);float nl=dot(n,L),dif=smoothstep(-.12,1.,nl),arr=n.y*.5+.5,nv=max(dot(n,v),0.),fre=pow(1.-nv,4.);
 float fino=smoothstep(.24,.4,abs(vo.z))+smoothstep(.36,.5,vo.y);
 vec3 col=c*(vec3(1.75,1.9,1.92)*dif*luz+mix(vec3(.03,.065,.10),vec3(.27,.45,.60),arr));
 col+=c*clamp(fino,0.,1.)*vec3(.2,.4,.5)*max(dot(-n,L),0.)*luz;
 if(tipo<.5)col+=(c+.012)*vec3(.8,1.05,1.15)*ca(vo.xz*4.6+vec2(vo.y*2.,0.))*max(n.y,0.)*1.25*luz;
 float nh=max(dot(n,H),0.),pw=2./(du*du*du*du+.0004);col+=vec3(.86,.95,1.)*pow(nh,min(pw,900.))*bri*(.35+.65*fre)*min(pw*.018+.3,2.6)*luz*step(0.,nl+.1);
 vec3 R=reflect(-v,n);col+=mix(vec3(.01,.03,.05),vec3(.30,.50,.64),smoothstep(-.2,.9,R.y))*(.035+.4*fre)*bri;
 float bo=pow(1.-nv,2.8);col+=vec3(.10,.34,.52)*bo*smoothstep(-.1,.8,dot(n,normalize(vec3(.85,.35,-.45))))*.8+vec3(.05,.14,.22)*bo*.25;
 float f=clamp((-vp.z-3.4)*bajo,0.,.9);col=mix(col,niebla,f*.7);
 col*=.85;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.15)),1.);}`;
/* motas que flotan */
const VP=`attribute vec3 p;uniform float t,baja,dpr;uniform vec2 pr;varying float a;void main(){vec3 q=p;q.y=mod(q.y+t*.02*(.5+fract(p.x*7.))+baja*(.6+fract(p.z*5.))+2.,4.)-2.;q.x+=sin(t*.2+p.z*9.)*.06;float z=2.2+q.z*3.;a=.5-.4*q.z;gl_Position=vec4(q.x*2.4*pr.x,q.y*1.3*pr.y,0.,z);gl_PointSize=dpr*(1.+fract(p.y*9.)*2.4)*2.6/z;}`;
const FP=`precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.62,.75,1.,1.)*smoothstep(.5,.1,d)*a;}`;


const VR=`attribute vec3 p;varying vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}`;
const FR=`precision mediump float;varying vec2 u;uniform float t,as,luz;void main(){float x=(u.x-.62)*as,y=1.25-u.y,a=x/y+.28,r=0.;r+=pow(.5+.5*sin(a*9.+t*.13),3.)*.5;r+=pow(.5+.5*sin(a*23.-t*.21+1.7),4.)*.45;r+=pow(.5+.5*sin(a*41.+t*.17+4.),5.)*.3;r*=exp(-a*a*1.6)*smoothstep(-.1,1.,u.y)*luz;vec3 c=vec3(.16,.42,.55)*r*.62;gl_FragColor=vec4(c,0.);}`;
/* los animales llegan en su archivo, uno a uno: Tiburon.pide(nombre) lo busca y él mismo llama a Tiburon.llega */
const ANI={},pedidos={},bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
const pide=n=>{if(!n||pedidos[n])return;pedidos[n]=1;const s=document.createElement('script');s.src='animales/'+n+'.js';s.onerror=()=>{pedidos[n]=0;s.remove()};document.head.append(s)};
const llega=async(n,a)=>{const im=await Promise.all(a.t.map(u=>new Promise((s,f)=>{const i=new Image;i.onload=()=>s(i);i.onerror=f;i.src=u})));ANI[n]={v:bytes(a.v),i:new Uint16Array(bytes(a.i).buffer),g:a.g,bis:a.bis,j:a.j,im};dispatchEvent(new Event('animal'))};

function crea(lienzo){
 const g=lienzo.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g||!g.getExtension('OES_standard_derivatives'))return null;
 const prog=(a,b)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,(b===FS?'#extension GL_OES_standard_derivatives:enable\n':'')+b]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={},at={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u,a:k=>at[k]??=g.getAttribLocation(p,k)}};
 const S=prog(VS,FS),M=prog(VP,FP),Y=prog(VR,FR),buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
 const qu=buf(new Float32Array([-1,-1,0,3,-1,0,-1,3,0])),bm=buf(new Float32Array(3*130).map((_,i)=>i%3===2?Math.random():Math.random()*4-2)),an=g.getExtension('EXT_texture_filter_anisotropic');
 const tex=i=>{const x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);return x};
 const mallas={},malla=n=>{const a=ANI[n];if(!a)return pide(n);return mallas[n]||={bv:buf(a.v),bi:buf(a.i,g.ELEMENT_ARRAY_BUFFER),tx:a.im.map(tex)}};
 const E=1.5,pon=(k,n,t,nor,o)=>{const l=S.a(k);if(l<0)return;g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,t,nor,20,o)};
 let dpr=1,ult=null;
 const talla=(k=1)=>{dpr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.6)*k;lienzo.width=Math.round(lienzo.clientWidth*dpr);lienzo.height=Math.round(lienzo.clientHeight*dpr)};talla();
 /* pose: x,y en medias pantallas; z hacia la cámara; giros en grados; talla en medias pantallas de alto; alto = cámara por encima, en grados */
 function dibuja(q){
  const W=lienzo.width,H=lienzo.height,as=W/H,F=3.1715,cam=4;g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  const plano=(P,b)=>{g.useProgram(P.p);g.bindBuffer(g.ARRAY_BUFFER,b);const l=P.a('p');for(let i=0;i<8;i++)if(i!==l)g.disableVertexAttribArray(i);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,0,0);g.uniform1f(P.u.t,q.t)};
  g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  if(q.rayos!==0){plano(Y,qu);g.uniform1f(Y.u.as,as);g.uniform1f(Y.u.luz,q.luz);g.drawArrays(g.TRIANGLES,0,3)}
  if(q.motas!==0){plano(M,bm);g.uniform1f(M.u.baja,q.baja||0);g.uniform1f(M.u.dpr,dpr);g.uniform2f(M.u.pr,F/as*Math.max(1,as)*.5,F*.5);g.drawArrays(g.POINTS,0,130)}
  const o=q.forma||{ani:'blanco'};let n=o.ani,ma=malla(n);if(!ma){if(!ult)return false;n=ult;ma=malla(n)}ult=n;const A=ANI[n];
  g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.useProgram(S.p);
  const animal=(q,o,A,ma)=>{
  const r=Math.PI/180,ya=-q.yaw*r,pi=q.pitch*r,ro=q.roll*r,e=q.talla*E*.87,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),al=(q.alto??o.alto??10)*r,ca=Math.cos(al),sa=Math.sin(al),cr=Math.cos(ro),sr=Math.sin(ro);
  // cámara un poco por encima * Ry * Rz(pitch) * Rx(roll)
  const G=[cy*cp,-cy*sp*cr+sy*sr,cy*sp*sr+sy*cr, sp,cp*cr,-cp*sr, -sy*cp,sy*sp*cr+cy*sr,-sy*sp*sr+cy*cr],R=[0,1,2].map(k=>G[k]).concat([0,1,2].map(k=>ca*G[3+k]-sa*G[6+k]),[0,1,2].map(k=>sa*G[3+k]+ca*G[6+k])).map(v=>v*e/E);
  g.uniformMatrix4fv(S.u.mv,false,[R[0],R[3],R[6],0,R[1],R[4],R[7],0,R[2],R[5],R[8],0,0,0,-cam+q.z,1]);g.uniform2f(S.u.pr,F/as,F);g.uniform3f(S.u.o,q.x,q.y,0);
  const U=(k,v)=>S.u[k]!==undefined&&g.uniform1f(S.u[k],v);
  U('t',q.fase);for(const k of['cabeza','cola','aleteo','ladeo'])U(k,q[k]||0);U('jaw',q.jaw*(o.boca||1)-A.j);U('fuerza',q.fuerza??1);U('carne',o.carne??1);U('luz',q.luz);U('bajo',q.bruma||.12);U('gordo',o.gordo||0);U('fino',o.fino||1);U('cria',o.cria||0);U('palido',o.palido||0);U('claro',o.claro??1);U('gris',o.gris||0);U('liso',o.liso||0);U('lomo',o.lomo||0);U('bri0',o.brillo??.45);
  g.uniform2fv(S.u.bis,A.bis);g.uniform3fv(S.u.niebla,q.niebla||[.02,.07,.12]);g.uniform3fv(S.u.tinte,o.tinte||[1,1,1]);
  g.bindBuffer(g.ARRAY_BUFFER,ma.bv);pon('p',3,g.SHORT,true,0);pon('da',2,g.UNSIGNED_BYTE,true,6);pon('n',4,g.BYTE,true,8);pon('uv',2,g.UNSIGNED_SHORT,true,12);pon('c',4,g.UNSIGNED_BYTE,true,16);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ma.bi);g.uniform1i(S.u.piel,0);g.uniform1i(S.u.rel,1);
  for(const x of A.g){U('tipo',x.t);U('con',x.c<0?0:1);U('hayRel',x.m<0?0:1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ma.tx[x.m]||null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,ma.tx[x.c]||null);g.drawElements(g.TRIANGLES,x.n,g.UNSIGNED_SHORT,x.a*2)}};
  animal(q,o,A,ma);
  // la presa o el rival, en la misma agua
  if(q.otro){const m=malla(q.otro.forma.ani);if(m)animal(q.otro,q.otro.forma,ANI[q.otro.forma.ani],m)}
  return true;
 }
 return{dibuja,talla};
}
return Object.assign(crea,{pide,llega,hay:n=>!!ANI[n]});
})();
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
 let meta=null,hon=0,tam=.62,mord=0,avisa=null,ult=0,fase=0,cara=35,lado=1,id=0,q={x:0,y:0,yaw:35,talla:.62},nivel=1,lentos=0,forma=null,brio=1,otro=null,fas2=0,ido=0,toc=0,caz=0;
 function paso(ms){
  const dt=Math.min(.1,Math.max(.001,(ms-ult)/1000));ult=ms;const s=ms/1000,cal=quieto?0:1;
  // con el dedo puesto apunta con la boca, no con el centro del cuerpo; se da la vuelta si el dedo queda detrás
  if(meta&&(meta[0]-(E.x||0))*lado<-.12)lado=-lado;
  const largo=tam*.82/1.26*lienzo.clientHeight/lienzo.clientWidth*.9;
  const ancho=tam/1.26*lienzo.clientHeight/lienzo.clientWidth,sitio=Math.min(.35,Math.max(.03,.86-ancho)),hueco=.12*Math.min(1,ancho); // cuanto más grande, menos se pasea: no se sale
  if(otro){lado=1}
  const mx=otro?-.4:meta?meta[0]-lado*largo:Math.sin(s*.33)*sitio-hueco*lado,my=otro?-.1+Math.sin(s*.6)*.05:meta?meta[1]:Math.sin(s*.47)*.16*Math.min(1,Math.max(.2,1.75-tam))+.03;
  const x=muelle('x',mx,dt),y=muelle('y',my,dt);
  // mira hacia donde nada; de cara cuando casi ha llegado
  const falta=mx-x;if(otro)cara=otro.modo==='rival'?24:20;else if(meta)cara=lado>0?34:146;else if(falta>.14)cara=30;else if(falta<-.14)cara=150;else if(Math.abs(V.x)<.12)cara=E.yaw>90?122:58;if(!meta)lado=E.yaw>90?-1:1;
  let emb=0,yaw=muelle('yaw',cara,dt),z=0,jaw=.12,sac=0,ex=0;
  if(mord){const g=(ms-mord)/900;if(g>=1){mord=0}else{const k=g<.4?Math.pow(g/.4,2):1-Math.pow((g-.4)/.6,.7);z=k*(otro?.35:.75);ex=k*1.5;emb=k;jaw=g<.34?1.15*Math.min(1,g/.22):g<.41?1.15*(1-(g-.34)/.07):0;sac=g>.41?Math.sin((g-.41)*48)*(1-g)*1.4:0}
   if(avisa&&(ms-mord)/900>=.4){const f=avisa;avisa=null;f()}}
  const gira=lim(V.yaw,150),pr=Math.hypot(V.x,V.y*.8);muelle('nado',Math.min(1.4,pr*.8)+ex,dt);const h=muelle('hondo',hon,dt);
  fase=(fase+dt*(1.9+E.nado*4.6)*brio)%(Math.PI*200);
  q={x,y,z:muelle('z',z,dt),yaw:yaw+cal*Math.sin(s*.4)*4+sac*7,pitch:muelle('pitch',lim(V.y*26-V.hondo*60,34),dt),roll:muelle('roll',lim(gira*.17,24),dt)+sac*9,talla:tam,jaw:mord?jaw*(1-(forma?.cria||0)*.35):muelle('jaw',jaw*(1-(forma?.cria||0)*.95)+(forma?.fiera||0)*.42,dt),
   t:s,fase:quieto?2:fase,fuerza:.72+Math.min(.65,E.nado*.4),cabeza:muelle('cabeza',gira*.0013,dt),cola:muelle('cola',gira*.0015,dt),aleteo:cal*Math.sin(fase*.5-.8)*.5,ladeo:lim(gira/110,.8),
   luz:1.12-h*.4,baja:h*4,forma,niebla:[.02,.07-.04*h,.12-.07*h],bruma:.22};
  if(otro){
   // la presa huye delante; el rival, de frente. Al morder, el tiburón entra y el otro acusa el golpe
   q.x+=emb*.42;const riv=otro.modo==='rival';if(mord&&(ms-mord)/900>=.38&&toc!==mord){toc=mord;V.gol=(V.gol||0)+7;if(caz)ido=ms}
   if(!('gol' in E)){E.gol=0;V.gol=V.gol||0}W.gol=7;const go=muelle('gol',0,dt),fin=caz&&quieto?1:ido?Math.min(1,(ms-ido)/900):0;
   fas2=(fas2+dt*(riv?3:2.6+Math.abs(go)*6)*(otro.v||1))%(Math.PI*200);
   if(fin<1)q.otro={x:(riv?.44:.47)+Math.sin(s*.41+1)*.03+go*.12+fin*fin*1.6,y:.14+Math.sin(s*.53+2)*.05+go*.06+fin*.3,z:-.15,yaw:(riv?156:18)+cal*Math.sin(s*.37)*6-go*14,pitch:cal*Math.sin(s*.5)*4+go*10,roll:go*22,talla:otro.t*(1-fin*.55),jaw:riv?.25+.2*Math.max(0,Math.sin(s*.7)):0,
    t:s,fase:quieto?2:fas2,fuerza:otro.f??.8,aleteo:cal*Math.sin(fas2*.55)*(otro.al??.5),ladeo:0,luz:q.luz,forma:otro.forma,niebla:q.niebla,bruma:q.bruma};
  }
  T.dibuja(q);
 }
 const bucle=ms=>{const d=ms-ult;if(d>21&&d<300){if(++lentos>40&&nivel>.5){nivel*=.8;lentos=0;T.talla(nivel)}}else lentos=Math.max(0,lentos-.25);paso(ms);id=requestAnimationFrame(bucle)};
 const N={sigue(x,y){meta=x===undefined?null:[x,y]},muerde(f){avisa?.();avisa=f||null;mord=ult||performance.now()},hondo(v){hon=v},talla(v){tam=v},forma(o,b=1){forma=o;brio=b},otro(o){if(o!==otro){otro=o;ido=0;caz=0}},caza(si){caz=si},foto(){paso(performance.now())},
  boca(){const r=q.yaw*Math.PI/180,k=q.talla*.82/1.26;return{x:q.x+Math.cos(r)*k*lienzo.clientHeight/lienzo.clientWidth,y:q.y+Math.sin(q.pitch*Math.PI/180)*k}},
  anda(){if(!id){ult=performance.now();id=requestAnimationFrame(bucle)}},para(){cancelAnimationFrame(id);id=0},mide(){T.talla(nivel)}};
 N.anda();return N;
}
