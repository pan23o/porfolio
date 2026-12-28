// El tiburón martillo de la app, con aspecto de dibujo animado. Sale del modelo 3D de la web (chat del portfolio): malla y mando. Aquí se le añade `forma`: gordo, cria, tono, marcas, fiera y palido, para que crezca.
/* El tiburón: malla hecha por código y dibujada con WebGL, sin librerías.
   Ejes del modelo: morro en +x, lomo en +y. Mide 2 de largo. */
const Tiburon=(()=>{
const V=[],N=[],D=[],I=[];// D: [tipo, mandíbula]  tipo 0 piel, 1 aleta, 2 boca, 3 diente, 4 ojo, 5 encía, 6 mejilla, 7 martillo
const mezcla=(a,b,t)=>a+(b-a)*t;
function curva(p,x){// interpola una tabla [x, ...valores] con x decreciente, suave
 let i=0;while(i<p.length-2&&x<p[i+1][0])i++;
 const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],h=c[0]-b[0],t=Math.min(1,Math.max(0,(x-b[0])/h));
 return b.slice(1).map((v,k)=>{k++;const m1=i?(c[k]-a[k])/(c[0]-a[0])*h:c[k]-b[k],m2=i<p.length-2?(d[k]-b[k])/(d[0]-b[0])*h:c[k]-b[k],t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[k]+(t3-t2)*m2});
}
function malla(filas,cols,f,cierra,polo){// f(i,j) -> [x,y,z,tipo,mandibula]
 const b=V.length/3;for(let i=0;i<=filas;i++)for(let j=0;j<=cols;j++){const p=f(i/filas,j/cols);V.push(p[0],p[1],p[2]);D.push(p[3],p[4]||0)}
 const n=new Float32Array((filas+1)*(cols+1)*3),w=cols+1,P=k=>[V[(b+k)*3],V[(b+k)*3+1],V[(b+k)*3+2]];
 for(let i=0;i<filas;i++)for(let j=0;j<cols;j++){const a=i*w+j;for(const t of[[a,a+w,a+1],[a+1,a+w,a+w+1]]){I.push(...t.map(k=>k+b));const[A,B,C]=t.map(P),u=B.map((v,k)=>v-A[k]),v=C.map((q,k)=>q-A[k]),c=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];t.forEach(k=>c.forEach((q,m)=>n[k*3+m]+=q))}}
 if(cierra)for(let i=0;i<=filas;i++)for(let m=0;m<3;m++){const a=(i*w)*3+m,c=(i*w+cols)*3+m,s=n[a]+n[c];n[a]=n[c]=s}
 if(polo)for(let m=0;m<3;m++){let q=0;for(let j=0;j<cols;j++)q+=n[w*3+j*3+m];for(let j=0;j<=cols;j++)n[j*3+m]=m?0:Math.abs(q)||1}// punta redonda
 for(let k=0;k<n.length;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;N.push(n[k]/l,n[k+1]/l,n[k+2]/l)}
}
/* cuerpo: [x, alto arriba, alto abajo, medio ancho, centro y] */
const CUERPO=[[1,0,0,0,.006],[.996,.012,.009,.013,.006],[.985,.024,.017,.028,.006],[.96,.042,.027,.05,.005],[.92,.063,.035,.075,.004],[.86,.089,.042,.102,.003],[.78,.119,.046,.13,.002],[.68,.149,.052,.155,0],[.6,.169,.078,.17,0],[.5,.19,.172,.183,0],[.34,.213,.2,.195,0],[.15,.214,.205,.192,0],[-.05,.193,.186,.169,.002],[-.25,.153,.146,.134,.006],[-.45,.107,.099,.094,.012],[-.62,.069,.061,.064,.018],[-.76,.044,.038,.052,.024],[-.86,.034,.03,.042,.028],[-.93,.02,.02,.008,.03]];
const lado=a=>Math.exp(-a*a*30);
malla(150,64,(u,v)=>{const x=1-1.93*Math.pow(u,1.55),[s,b,w,c]=curva(CUERPO,x),a=v*6.28319+1.5708,sy=Math.sin(a),cz=Math.cos(a),boca=x<.885&&x>.5&&sy<-.25;
 // surco a lo largo del costado y lomo marcado: se nota el músculo
 const m=1-.05*lado(sy-.12)*Math.min(1,Math.max(0,(.45-x)*3))*Math.min(1,(x+.8)*2)+.02*lado(Math.abs(sy)-.62);
 return[x,c+(sy>0?s:b)*sy*m,w*Math.pow(Math.abs(cz),.9)*Math.sign(cz)*m,boca&&x>.57&&Math.abs(cz)<.86?2:0]},1,1);
/* mandíbula, gira sobre la bisagra */
const MAND=[[.888,0,0,0,-.036],[.884,.003,.008,.014,-.036],[.868,.006,.024,.038,-.037],[.83,.008,.046,.07,-.039],[.76,.008,.073,.1,-.041],[.67,.008,.108,.14,-.045],[.58,.012,.134,.168,-.041],[.48,.03,.14,.178,-.03]];
malla(44,40,(u,v)=>{const x=.888-.408*Math.pow(u,1.6),[s,b,w,c]=curva(MAND,x),a=v*6.28319+1.5708,sy=Math.sin(a),cz=Math.cos(a);return[x,c+(sy>0?s:b)*sy,w*cz,sy>.12?2:0,1]},1,1);
/* mejillas: piel que se estira entre las dos mandíbulas */
for(const l of[1,-1])malla(10,10,(u,v)=>{const x=.5+u*(.19-.1*Math.sin(Math.PI*v)),B=curva(CUERPO,x),M=curva(MAND,Math.min(.88,x)),h=Math.sin(Math.PI*v);return[x,mezcla(-.035,-.05,v),l*(mezcla(B[2]*.94,M[2]*.985,v)-.018*h),6,v]});
/* encías y dientes en dos arcos; detrás, otra fila más pequeña */
const arco=(g,f,r=0)=>[.612+(.247-(f?.022:0)-r)*Math.cos(g),(.118-(f?.012:0)-r*.6)*Math.sin(g)];
for(let f=0;f<2;f++)malla(40,8,(u,v)=>{const g=(u*2-1)*1.5,a=v*6.28319,[x,z]=arco(g,f,.004),r=.0125;return[x+Math.cos(g)*Math.cos(a)*r,(f?-.044:-.034)+Math.sin(a)*r*.9,z+Math.sin(g)*Math.cos(a)*r,5,f]},1);
function diente(g,f,r,al,an,cae){const[x,z]=arco(g,f,r),n=[Math.cos(g),Math.sin(g)],t=[-n[1],n[0]],y=f?-.036:-.042,dir=f?1:-1;
 malla(5,8,(u,v)=>{const a=v*6.28319,k=1-Math.pow(u,f?1.25:.95),T=Math.cos(a)*an*k,G=Math.sin(a)*an*.42*k,q=-u*u*al*.22+cae*u*al;return[x+t[0]*(T+cae*u*al)+n[0]*(G-u*u*al*.22),y+dir*al*u,z+t[1]*(T+cae*u*al)+n[1]*(G-u*u*al*.22),3,f]},1)}
for(let f=0;f<2;f++)for(let fila=0;fila<2;fila++){const n=f?12:11;for(let k=-n;k<=n;k++){const q=Math.abs(k)/n,g=(k+(fila?.5:0))/n*1.4,al=(f?.04:.05)*(1-.5*q*q)*(fila?.62:1)*(1+.13*Math.sin(k*7.3+f*2));if(Math.abs(g)<1.43)diente(g,f,fila*.017,al,(f?.0088:.0128)*(1-.25*q),.1*Math.sin(k*3.1))}}
/* aletas: borde de ataque y de salida, curvas de Bézier entre raíz y punta */
const bez=(a,b,c,t)=>a.map((v,k)=>(1-t)*(1-t)*v+2*t*(1-t)*b[k]+t*t*c[k]);
function aleta(A,Ac,P,Sc,S,g,n=[0,0,1],muesca=0){for(const l of[1,-1])malla(26,18,(u,v)=>{const s=1-Math.pow(1-u,1.5),p=bez(A,Ac,P,s),q=bez(S,Sc,P,s),h=g*(1-s*.9)*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(v,.55))),.75)*(1+1.5*Math.pow(1-u,6));
 const w=v*(1-muesca*(.5+.5*Math.sin(s*46))*Math.pow(v,8)*(1-s)),e=[0,1,2].map(k=>mezcla(p[k],q[k],w));return[e[0]+n[0]*h*l,e[1]+n[1]*h*l,e[2]+n[2]*h*l,1]})}
aleta([.27,.17,0],[.12,.41,0],[-.1,.49,0],[-.02,.31,0],[-.1,.15,0],.024,[0,0,1],.05);
aleta([-.5,.09,0],[-.55,.14,0],[-.63,.155,0],[-.6,.11,0],[-.62,.07,0],.008);
aleta([-.54,-.07,0],[-.59,-.125,0],[-.67,-.14,0],[-.64,-.09,0],[-.66,-.045,0],.008);
aleta([-.79,.035,0],[-.9,.2,0],[-1.11,.45,0],[-.985,.2,0],[-.945,.02,0],.022,[0,0,1],.05);
aleta([-.79,.015,0],[-.88,-.15,0],[-1.04,-.36,0],[-.965,-.12,0],[-.945,.04,0],.02,[0,0,1],.05);
for(const l of[1,-1]){
 aleta([.42,-.1,l*.13],[.3,-.19,l*.42],[-.06,-.34,l*.66],[.08,-.2,l*.37],[.12,-.12,l*.12],.021,[0,.93,l*.36],.04);
 aleta([-.24,-.1,l*.06],[-.31,-.16,l*.14],[-.41,-.18,l*.18],[-.37,-.13,l*.1],[-.39,-.08,l*.04],.009,[0,.93,l*.36]);
 malla(16,20,(u,v)=>{const a=u*Math.PI,b=v*6.28319;return[.885+.062*Math.sin(a)*Math.cos(b),.032+.066*Math.sin(a)*Math.sin(b),l*(.425+.058*Math.cos(a)),4]},1)}
/* el martillo: un ala gruesa de lado a lado, con el borde de delante ondulado */
malla(56,28,(u,v)=>{const s=u*2-1,a=v*6.28319,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(s),5)),.5),del=.985-.1*s*s+.013*Math.cos(s*10.5),tras=.7+.1*Math.min(1,Math.abs(s)*2.2)-.035*s*s,m=(del+tras)/2,c=(del-tras)/2;
 return[m+Math.cos(a)*c*(.35+.65*e),.01-.02*s*s+Math.sin(a)*(.062-.014*Math.sin(Math.abs(s)*3.1416))*(.12+.88*e),s*.475,7]},1);

const VS=`attribute vec3 p,n;attribute vec2 d;uniform mat4 mv;uniform vec2 pr;uniform vec3 o;uniform highp float cria;uniform vec2 borde;uniform float t,cabeza,cola,jaw,fuerza,aleteo,ladeo,gordo;uniform highp float fiera;varying vec3 vn,vp,vo;varying float vd;
void main(){vec3 q=p,m=n;vo=p;
 if(d.x<.5&&d.y<.5&&p.x>.76)q.x=.76+(p.x-.76)*.72; // el morro queda dentro del martillo
if(d.x>2.5&&d.x<3.5)q.y=mix(-.039,q.y,mix(.3,1.,smoothstep(0.,.22,jaw)));
 // de bebé: ojos enormes, casi sin dientes y aletas cortas
 if(d.x>3.5&&d.x<4.5){vec3 o=vec3(.885,.032,sign(p.z)*.425);q=o+(q-o)*(1.+.55*cria-.2*fiera);}
 if(d.x>6.5||d.x>3.5&&d.x<4.5)q.z*=1.-.36*cria;
 if(d.x>2.5&&d.x<3.5)q.y=mix(q.y,-.039,cria*.85);
 if(d.x>.5&&d.x<1.5){if(p.y>.17&&p.x>-.4){q.y=.17+(q.y-.17)*(1.-.5*cria);q.x+=.06*cria*(p.y-.17);}if(p.x<-.75)q.y=.03+(q.y-.03)*(1.-.35*cria);float l=max(abs(p.z)-.12,0.);q.z-=sign(p.z)*l*.55*cria;q.y+=l*.3*cria*step(.12,abs(p.z));}
 float a=mix(jaw*.13*smoothstep(.45,.95,p.x)*step(p.x,2.),-jaw*.64,d.y);if(p.x<.45&&d.y<.01)a=0.;
 vec2 h=vec2(.53,-.012),r=q.xy-h;float c=cos(a),s=sin(a);q.xy=h+vec2(c*r.x-s*r.y,s*r.x+c*r.y);m.xy=vec2(c*m.x-s*m.y,s*m.x+c*m.y);
 q.yz*=1.+gordo*smoothstep(.56,.2,p.x)*smoothstep(-.9,-.2,p.x);q=mix(q,vec3(.25,0.,0.)+(q-vec3(.25,0.,0.))*vec3(1.22,1.62,1.62),cria*smoothstep(-.25,.5,p.x));
 {float w=cria*smoothstep(-.25,.5,p.x);m=normalize(m/vec3((1.+.22*w)*(1.-.5*cria*smoothstep(.62,.7,q.x))*(1.-.44*cria*step(p.x,0.)),vec2((1.+.62*w)*(1.+.1*cria*smoothstep(-.75,.1,p.x)*smoothstep(.7,.2,p.x)))));}
 q.x-=max(q.x-.66,0.)*.5*cria;q.x*=1.-.44*cria*step(p.x,0.);q.yz*=1.+.1*cria*smoothstep(-.75,.1,p.x)*smoothstep(.7,.2,p.x);
 // las aletas de los lados ceden con el agua y se cruzan al girar
 float sp=max(abs(p.z)-.15,0.);if(d.x>.5&&d.x<1.5)q.y+=sp*sp*(.55*aleteo+sign(p.z)*ladeo*1.1);
 // onda que nace en la cabeza y crece hacia la cola, más la curva del giro
 float k=(1.-q.x)*.5,f=3.7*k-t,A=(.012+.02*k+.145*k*k*k)*fuerza,dA=(.02+.435*k*k)*fuerza*-.5;
 if(d.x>.5&&d.x<1.5&&p.x<-.7)f-=abs(p.y-.03)*.9; // la punta de la cola llega tarde
 float hx=max(q.x,0.),tx=min(q.x,0.);
 float z=A*sin(f)+cabeza*hx*hx+cola*tx*tx,dz=dA*sin(f)-1.85*A*cos(f)+2.*cabeza*hx+2.*cola*tx;
 float g=atan(dz),C=cos(g),S=sin(g),pz=q.z;q=vec3(q.x-S*pz,q.y,z+C*pz);m=vec3(C*m.x-S*m.z,m.y,S*m.x+C*m.z);
 vec4 e=mv*vec4(q,1.);vp=e.xyz;vn=mat3(mv)*m;vd=d.x;float ez=-e.z,bz=dot(borde,borde)>0.?ez+.11:ez;gl_Position=vec4(e.x*pr.x+o.x*ez+borde.x*ez,e.y*pr.y+o.y*ez+borde.y*ez,(1.-.2/bz)*ez,ez);}`;
const FS=`precision highp float;varying vec3 vn,vp,vo;varying float vd;uniform highp float fiera,cria;uniform float luz,bajo,marcas,palido;uniform vec2 borde;uniform vec3 niebla,tono;
float raja(vec2 p,vec2 a,vec2 b){vec2 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return smoothstep(.0105*(1.-abs(h-.5)*1.3),.006*(1.-abs(h-.5)*1.3),length(p-a-q*h));}
void main(){
 // la aleta del lomo, mordida
 if(fiera>.4&&vd>.5&&vd<1.5&&vo.y>.2&&vo.x>-.2){float m=min(length((vo.xy-vec2(-.075,.365))*vec2(1.,1.35))-.036,length((vo.xy-vec2(-.074,.27))*vec2(1.,1.3))-.026);if(m<0.)discard;}
 if(dot(borde,borde)>0.){gl_FragColor=vec4(mix(vec3(.012,.025,.10),niebla,clamp((-vp.z-3.4)*bajo,0.,.8)),1.);return;}
 vec3 n=normalize(vn),v=normalize(-vp);bool piel=vd<.5,al=vd>.5&&vd<1.5,boca=vd>1.5&&vd<2.5,di=vd>2.5&&vd<3.5,ojo=vd>3.5&&vd<4.5,enc=vd>4.5&&vd<5.5,mej=vd>5.5&&vd<6.5,mar=vd>6.5;
 if(piel){n=-n;float w=dot(n,v);if(w<0.)n=normalize(n-v*w*1.02);}else if(dot(n,v)<0.)n=-n;
 vec3 lomo=tono,pan=vec3(.93,.965,1.),c=lomo;
 float lin=-.045+.012*sin(vo.x*9.)+.03*smoothstep(.45,.75,vo.x),vientre=smoothstep(lin+.006,lin-.006,vo.y);
 if(piel)c=mix(lomo,pan,vientre);
 if(mar)c=mix(lomo,pan,smoothstep(-.012,-.022,vo.y));
 if(al){c=lomo*.9;if(vo.y<-.05&&vo.z*vo.z>.01)c=mix(c,lomo*.62,smoothstep(.5,.52,abs(vo.z)));else if(vo.y>.2&&vo.x>-.2)c=mix(c,lomo*.62,smoothstep(.42,.43,vo.y));}
 if(piel){float y=vo.y+.012,k=0.;for(int i=0;i<4;i++){float x0=.44-float(i)*.042+y*.1+y*y*1.6;k=max(k,smoothstep(.0085,.005,abs(vo.x-x0))*smoothstep(.095,.085,abs(y)));}c=mix(c,lomo*.42,k*(1.-.45*cria));}
 if((piel||mar)&&cria>.3){float mo=smoothstep(.05,.044,length((vo.xz-vec2(.8,sign(vo.z)*.235))*vec2(1.25,1.)))*step(0.,vo.y)*float(mar);c=mix(c,vec3(1.,.52,.62),mo*.75*smoothstep(.3,.8,cria));}
 if(piel&&marcas>.01){vec2 m=vo.xy;float k=0.;if(vo.z>0.){k=max(raja(m,vec2(.25,.13),vec2(.06,.0)),raja(m,vec2(.18,.14),vec2(.0,.015)));k=max(k,step(.6,marcas)*max(raja(m,vec2(.11,.145),vec2(-.06,.03)),raja(m,vec2(.68,.1),vec2(.55,.03))));k=max(k,step(.9,marcas)*max(raja(m,vec2(-.2,.1),vec2(-.42,.03)),raja(m,vec2(-.26,.03),vec2(-.36,.1))));}
  else{k=raja(m,vec2(.05,.12),vec2(-.16,.02));k=max(k,raja(m,vec2(.66,.1),vec2(.54,.04)));k=max(k,step(.6,marcas)*max(raja(m,vec2(-.03,.13),vec2(-.24,.04)),raja(m,vec2(.25,.14),vec2(.1,.02))));k=max(k,step(.9,marcas)*raja(m,vec2(-.3,.09),vec2(-.46,.03)));}c=mix(c,mix(lomo,vec3(1.,.86,.88),.72),k);}
 if(mar&&marcas>.6&&vo.y>0.){float k=max(raja(vo.zx,vec2(.12,.95),vec2(.24,.78)),raja(vo.zx,vec2(-.3,.93),vec2(-.2,.8)));c=mix(c,mix(lomo,vec3(1.,.86,.88),.72),k);}
 if(piel||al||mar){float gr=dot(c,vec3(.33));c=mix(c,vec3(gr*.95+.03),palido*.7);}
 if(boca)c=mix(vec3(.16,.02,.06),vec3(.78,.22,.32),smoothstep(.55,.72,vo.x));if(enc)c=vec3(.86,.3,.4);if(mej)c=vec3(.4,.08,.14);if(di)c=vec3(1.);
 float brillo=0.;
 if(ojo){vec3 o=(vo-vec3(.885,.032,sign(vo.z)*.425))/vec3(.062,.066,.058);o.z*=sign(vo.z);
  vec3 mira=normalize(vec3(.78,.05,.62));float r=acos(clamp(dot(normalize(o),mira),-1.,1.)),pu=mix(.5,.95,cria);
  c=mix(vec3(1.),vec3(.02,.03,.08),smoothstep(pu+.04,pu-.04,r));if(cria<.3)c=mix(c,vec3(.98,.78,.2),smoothstep(pu+.04,pu+.02,r)*smoothstep(pu-.22,pu-.18,r)*(1.-cria*3.)*step(.05,fiera));
  float b=max(smoothstep(.27,.22,length(normalize(o)-normalize(mira+vec3(.05,.42,-.05)))*(1.5-.65*cria)),.9*cria*smoothstep(.16,.12,length(normalize(o)-normalize(mira+vec3(-.02,-.4,.12)))));c=mix(c,vec3(1.),b);
  // párpado: de bebé, abierto; de mayor, ceño fruncido
  float pa=o.y-(.86-.52*fiera)+(o.x*.42-o.z*.3+.02)*fiera;c=mix(c,lomo*.78,smoothstep(-.03,.03,pa+palido*.75));}
 vec3 L=normalize(vec3(-.3,1.,.55));float dif=dot(n,L),t1=smoothstep(-.02,.03,dif+.04),t2=smoothstep(.72,.76,dif);
 vec3 som=c*vec3(.60,.66,.86),col=mix(som,c,ojo||di?1.:t1);if(piel||al||mar)col+=c*.13*t2*(1.-vientre*.7);
 if(piel||mar)col=mix(col,vec3(1.),.55*smoothstep(.975,.985,dot(n,normalize(L+v)))*(1.-palido));
 col*=.86+.14*luz;float f=clamp((-vp.z-3.4)*bajo,0.,.93);gl_FragColor=vec4(mix(col,niebla,f*.8),1.);}`;
/* motas que flotan */
const VP=`attribute vec3 p;uniform float t,baja,dpr;uniform vec2 pr;varying float a;void main(){vec3 q=p;q.y=mod(q.y+t*.02*(.5+fract(p.x*7.))+baja*(.6+fract(p.z*5.))+2.,4.)-2.;q.x+=sin(t*.2+p.z*9.)*.06;float z=2.2+q.z*3.;a=.5-.4*q.z;gl_Position=vec4(q.x*2.4*pr.x,q.y*1.3*pr.y,0.,z);gl_PointSize=dpr*(1.+fract(p.y*9.)*2.4)*2.6/z;}`;
const FP=`precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.62,.75,1.,1.)*smoothstep(.5,.1,d)*a;}`;

return function(lienzo){
 const g=lienzo.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g)return null;
 const prog=(a,b)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,b]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u,a:k=>g.getAttribLocation(p,k)}};
 const S=prog(VS,FS),M=prog(VP,FP),buf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
 const bv=buf(new Float32Array(V)),bn=buf(new Float32Array(N)),bd=buf(new Float32Array(D)),bi=buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER),mot=new Float32Array(3*130).map((_,i)=>i%3===2?Math.random():Math.random()*4-2),bm=buf(mot);
 const pon=(b,l,n)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,0,0)};
 let dpr=1;
 const talla=(k=1)=>{dpr=Math.min(devicePixelRatio||1,innerWidth<700?2:1.6)*k;lienzo.width=Math.round(lienzo.clientWidth*dpr);lienzo.height=Math.round(lienzo.clientHeight*dpr)};talla();
 /* pose: x,y en medias pantallas; z hacia la cámara; giros en grados; talla en medias pantallas de alto */
 function dibuja(q){
  const W=lienzo.width,H=lienzo.height,as=W/H,F=3.1715,cam=4;g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.useProgram(M.p);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);pon(bm,M.a('p'),3);g.uniform1f(M.u.t,q.t);g.uniform1f(M.u.baja,q.baja||0);g.uniform1f(M.u.dpr,dpr);g.uniform2f(M.u.pr,F/as*Math.max(1,as)*.5,F*.5);if(q.motas!==0)g.drawArrays(g.POINTS,0,130);
  g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.useProgram(S.p);
  const r=Math.PI/180,ya=-q.yaw*r,pi=q.pitch*r,ro=q.roll*r,e=q.talla,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),al=(q.alto??9)*r,ca=Math.cos(al),sa=Math.sin(al),cr=Math.cos(ro),sr=Math.sin(ro);
  // R = Ry * Rz(pitch) * Rx(roll)
  const G=[cy*cp,-cy*sp*cr+sy*sr,cy*sp*sr+sy*cr, sp,cp*cr,-cp*sr, -sy*cp,sy*sp*cr+cy*sr,-sy*sp*sr+cy*cr]; // y la cámara, un poco por encima, para que se vea el martillo
  const R=[0,1,2].map(k=>G[k]).concat([0,1,2].map(k=>ca*G[3+k]-sa*G[6+k]),[0,1,2].map(k=>sa*G[3+k]+ca*G[6+k])).map(v=>v*e);
  g.uniformMatrix4fv(S.u.mv,false,[R[0],R[3],R[6],0,R[1],R[4],R[7],0,R[2],R[5],R[8],0,0,0,-cam+q.z,1]);
  g.uniform2f(S.u.pr,F/as,F);g.uniform3f(S.u.o,q.x,q.y,0);
  g.uniform1f(S.u.t,q.fase);g.uniform1f(S.u.cabeza,q.cabeza||0);g.uniform1f(S.u.cola,q.cola||0);g.uniform1f(S.u.aleteo,q.aleteo||0);g.uniform1f(S.u.ladeo,q.ladeo||0);g.uniform1f(S.u.jaw,q.jaw);g.uniform1f(S.u.fuerza,q.fuerza??1);g.uniform1f(S.u.luz,q.luz);g.uniform1f(S.u.bajo,q.bruma||.12);const o=q.forma||{marcas:.8,fiera:.6};for(const k of['gordo','cria','marcas','fiera','palido'])g.uniform1f(S.u[k],o[k]||0);g.uniform3fv(S.u.tono,o.tono||[.27,.42,.86]);g.uniform3fv(S.u.niebla,q.niebla||[.03,.06,.2]);
  pon(bv,S.a('p'),3);pon(bn,S.a('n'),3);pon(bd,S.a('d'),2);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);
  const gr=(q.trazo??2.1)*dpr;for(let k=0;k<6;k++){const a=k*Math.PI/3;g.uniform2f(S.u.borde,Math.cos(a)*gr*2/W,Math.sin(a)*gr*2/H);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0)}
  g.uniform2f(S.u.borde,0,0);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0);
 }
 return{dibuja,talla,vertices:V.length/3};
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
  const mx=meta?meta[0]-lado*largo:Math.sin(s*.33)*sitio-hueco*lado,my=meta?meta[1]:Math.sin(s*.47)*.16;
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
   luz:1.12-h*.4,baja:h*4,forma,niebla:[.08-.05*h,.16-.09*h,.4-.2*h],bruma:.1};
  T.dibuja(q);
 }
 const bucle=ms=>{const d=ms-ult;if(d>21&&d<300){if(++lentos>40&&nivel>.7){nivel*=.8;lentos=0;T.talla(nivel)}}else lentos=Math.max(0,lentos-.25);paso(ms);id=requestAnimationFrame(bucle)};
 const N={sigue(x,y){meta=x===undefined?null:[x,y]},muerde(f){avisa?.();avisa=f||null;mord=ult||performance.now()},hondo(v){hon=v},talla(v){tam=v},forma(o,b=1){forma=o;brio=b},foto(){paso(performance.now())},
  boca(){const r=q.yaw*Math.PI/180,k=q.talla*.82/1.26;return{x:q.x+Math.cos(r)*k*lienzo.clientHeight/lienzo.clientWidth,y:q.y+Math.sin(q.pitch*Math.PI/180)*k}},
  anda(){if(!id){ult=performance.now();id=requestAnimationFrame(bucle)}},para(){cancelAnimationFrame(id);id=0},mide(){T.talla(nivel)}};
 N.anda();return N;
}
