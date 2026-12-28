'use strict';
/* El tiburón: malla hecha por código y dibujada con WebGL, sin librerías.
   Ejes del modelo: morro en +x, lomo en +y. Mide 2 de largo. */
const Tiburon=(()=>{
const V=[],N=[],D=[],I=[];// D: [tipo, mandíbula]  tipo 0 piel, 1 aleta, 2 boca, 3 diente, 4 ojo, 5 encía, 6 mejilla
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
 malla(12,16,(u,v)=>{const a=u*Math.PI,b=v*6.28319;return[.8+.0205*Math.sin(a)*Math.cos(b),.034+.0195*Math.sin(a)*Math.sin(b),l*(.1105+.0165*Math.cos(a))*1,4]},1)}

const VS=`attribute vec3 p,n;attribute vec2 d;uniform mat4 mv;uniform vec2 pr;uniform vec3 o;uniform highp float cria;uniform float t,cabeza,cola,jaw,fuerza,aleteo,ladeo,gordo;varying vec3 vn,vp,vo;varying float vd;
void main(){vec3 q=p,m=n;vo=p;if(d.x>2.5&&d.x<3.5)q.y=mix(-.039,q.y,mix(.3,1.,smoothstep(0.,.22,jaw)));
 // de bebé: ojos enormes, casi sin dientes y aletas cortas
 if(d.x>3.5&&d.x<4.5){vec3 o=vec3(.8,.034,sign(p.z)*.1105);q=o+(q-o)*vec3(1.+1.9*cria,1.+1.9*cria,1.+1.1*cria)+vec3(-.03,.004,sign(p.z)*.012)*cria;}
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
 vec4 e=mv*vec4(q,1.);vp=e.xyz;vn=mat3(mv)*m;vd=d.x;gl_Position=vec4(e.x*pr.x+o.x*-e.z,e.y*pr.y+o.y*-e.z,-e.z-.2,-e.z);}`;
const FS=`#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 vn,vp,vo;varying float vd;uniform float t,luz,bajo,escala,marcas,fiera,palido,cria;uniform vec3 niebla,tono;
float raja(vec2 p,vec2 a,vec2 b){vec2 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return smoothstep(.0075*(1.-abs(h-.5)*1.5),.0015,length(p-a-q*h));}
float az(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(az(i),az(i+vec3(1,0,0)),f.x),mix(az(i+vec3(0,1,0)),az(i+vec3(1,1,0)),f.x),f.y),mix(mix(az(i+vec3(0,0,1)),az(i+vec3(1,0,1)),f.x),mix(az(i+vec3(0,1,1)),az(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ca(vec2 q){float v=0.;for(int i=0;i<3;i++){float f=float(i);q+=vec2(sin(q.y*1.7+t*.35+f),cos(q.x*1.5-t*.3+f*2.));v+=abs(sin(q.x+q.y));}return pow(1.-v/3.,2.4);}
void main(){vec3 n=normalize(vn),v=normalize(-vp);if(vd<.5){n=-n;float w=dot(n,v);if(w<0.)n=normalize(n-v*w*1.02);}else if(dot(n,v)<0.)n=-n;   // en el borde de la piel, sin destellos

 // la aleta del lomo, mordida
 if(fiera>.4&&vd>.5&&vd<1.5&&vo.y>.2&&vo.x>-.2){float m=min(length((vo.xy-vec2(-.035,.355))*vec2(1.,1.5))-.03,length((vo.xy-vec2(-.028,.27))*vec2(1.,1.4))-.017);if(m<0.)discard;}
 bool piel=vd<.5,al=vd>.5&&vd<1.5,boca=vd>1.5&&vd<2.5,di=vd>2.5&&vd<3.5,ojo=vd>3.5&&vd<4.5,enc=vd>4.5&&vd<5.5,mej=vd>5.5;
 float px=length(fwidth(vo)),r1=ru(vo*9.),r2=ru(vo*vec3(26.,34.,34.)),r3=ru(vo*vec3(120.,190.,190.)),fino=smoothstep(.012,.003,px);
 float lejos=smoothstep(.0045,.0016,px);float alt=(r2-.5)*.0017+(r3-.5)*.0005*fino,branq=0.,naris=0.;
 if(piel){float y=vo.y+.012,lim=smoothstep(.118,.085,abs(y));
  for(int i=0;i<5;i++){float fi=float(i),x0=.452-fi*.034+y*.1+y*y*1.6,dx=vo.x-x0;branq=max(branq,(1.-.65*cria)*smoothstep(.0065,.001,abs(dx))*lim*smoothstep(.10-.004*fi,.08,abs(y)));alt+=.0055*lejos*lim*smoothstep(-.03,0.,dx-.002)*smoothstep(.006,0.,dx-.002)*step(.05,abs(vo.z));}
  alt-=.006*branq*lejos;alt*=smoothstep(.997,.975,vo.x);
  naris=smoothstep(.011,.004,length((vo.xy-vec2(.94,-.004))*vec2(1.,1.9)+vec2(0.,(vo.x-.94)*.6)))*step(.02,abs(vo.z));alt-=.004*naris;
  alt-=.0014*smoothstep(.006,.0,abs(vo.y-.045-.02*sin(vo.x*2.)))*smoothstep(.4,.2,vo.x);}
 if(di)alt*=.15;if(ojo)alt=0.;if(boca)alt=(ru(vo*vec3(60.,20.,18.))-.5)*.008;alt*=escala;
 vec3 X=dFdx(vp),Y=dFdy(vp),R1=cross(Y,n),R2=cross(n,X);float de=dot(X,R1);n=normalize(abs(de)*n-sign(de)*(dFdx(alt)*R1+dFdy(alt)*R2)+n*1e-9);
 float arr=n.y*.5+.5,nv=max(dot(n,v),0.),fr=pow(1.-nv,3.);
 float lin=-.05+(.05*(r1-.5)+.045*(r2-.5)+.022*(r3-.5))*(1.-.85*smoothstep(.55,.85,vo.x))+.028*smoothstep(.5,.8,vo.x)-.02*smoothstep(.88,1.,vo.x);float vientre=smoothstep(lin+.007,lin-.007,vo.y);
 vec3 lomo=mix(vec3(.05,.072,.125),vec3(.115,.15,.235),r1*.75+r2*.35)*(.9+.2*r3);lomo*=1.-.3*smoothstep(.08,.2,vo.y);
 vec3 pan=vec3(.80,.835,.90)*(.86+.2*r2);vec3 c=mix(lomo,pan,vientre);
 float esp=38.,bri=.34;
 if(al){c=lomo*(1.05-.25*smoothstep(.1,.5,abs(vo.z)+max(vo.y,0.)*.8));if(vo.y<-.05&&vo.z*vo.z>.01){c=mix(c,pan*.8,smoothstep(.12,-.12,dot(n,vec3(0.,1.,0.))));c=mix(c,vec3(.03,.035,.05),smoothstep(.5,.62,abs(vo.z)));}}
 c*=1.-.9*branq;c*=1.-.85*naris;
 if(piel){float oj=length((vo.xy-vec2(.8,.034))*vec2(1.,1.05));c*=mix(1.,.35,smoothstep(.036,.021,oj)*(1.-cria)*step(.06,abs(vo.z)));}
 if(piel||al)c*=mix(vec3(1.),tono,1.-vientre*.75*float(piel));
 if(piel&&marcas>.01){vec2 m=vo.xy+vec2(0.,(r2-.5)*.012);float k=0.;if(vo.z>0.){k=max(raja(m,vec2(.3,.12),vec2(.12,.02)),raja(m,vec2(.24,.13),vec2(.07,.035)));k=max(k,step(.6,marcas)*raja(m,vec2(.18,.135),vec2(.02,.05)));k=max(k,step(.6,marcas)*raja(m,vec2(.74,.1),vec2(.6,.045)));k=max(k,step(.9,marcas)*max(raja(m,vec2(.9,.045),vec2(.84,.008)),raja(m,vec2(-.2,.09),vec2(-.42,.03))));}else{k=raja(m,vec2(.05,.11),vec2(-.16,.03));k=max(k,raja(m,vec2(.66,.1),vec2(.56,.05)));k=max(k,step(.6,marcas)*max(raja(m,vec2(-.02,.12),vec2(-.24,.05)),raja(m,vec2(.3,.13),vec2(.16,.03))));k=max(k,step(.9,marcas)*raja(m,vec2(.88,.05),vec2(.78,.09)));}c=mix(c,vec3(.55,.48,.52),k*min(1.,marcas+.25)*.8);}
 if(piel)c*=1.+.45*vientre*smoothstep(0.,.6,fiera);
 if(piel){float mo=smoothstep(.075,.02,length((vo.xy-vec2(.63,.015))*vec2(1.,1.25)))*step(.08,abs(vo.z));c=mix(c,vec3(.95,.42,.5),mo*.55*smoothstep(.5,1.,cria));}
 if(piel||al){float gr=dot(c,vec3(.33));c=mix(c,vec3(gr*1.25+.05),palido*.75);}
 float hondo=smoothstep(.52,.84,vo.x);
 if(boca){c=mix(vec3(.018,.003,.006),vec3(.36,.085,.105),hondo)*(.75+.5*r2);esp=24.;bri=.3*hondo;}
 if(enc){c=vec3(.40,.105,.125)*(.75+.5*r2);esp=30.;bri=.5;}
 if(mej){c=mix(vec3(.11,.035,.045),vec3(.20,.10,.12),r2);bri=.2;}
 if(di){float q=smoothstep(.0,.04,abs(vo.y+.039));c=mix(vec3(.80,.72,.62),vec3(1.12,1.10,1.05),q);esp=90.;bri=.8;}
 if(ojo){c=vec3(.004,.005,.008);esp=260.;bri=2.2;}
 vec3 L=normalize(vec3(-.25,1.,.42)),H=normalize(L+v);float dif=max(dot(n,L),0.),env=max(dot(n,L)*.5+.5,0.);
 float som=boca||enc||mej?.55:1.;
 vec3 col=c*((di?vec3(.33,.36,.43):vec3(.075,.10,.20))*(.35+arr*1.1)+vec3(1.,1.04,1.2)*(dif*.92+env*env*.12)*luz*som);
 col+=c*pow(max(dot(n,normalize(vec3(.75,.0,.66))),0.),1.5)*vec3(.24,.31,.50);
 col+=c*max(-n.y,0.)*vec3(.05,.09,.22);
 if(!boca&&!enc&&!mej)col+=(c*1.6+.05)*vec3(.62,.76,1.)*ca(vo.xz*5.5+vec2(vo.y*2.,0.))*max(n.y,0.)*1.05*luz*(di||ojo?0.:1.);
 col+=vec3(.75,.86,1.)*(pow(max(dot(n,H),0.),esp)*bri+pow(max(dot(n,H),0.),7.)*.05)*luz*(.55+.9*r2)*(.6+.4*fr);
 col+=vec3(.20,.34,.85)*fr*(.12+arr*.95)*(boca||mej?.12:1.);
 // brillo grande en el ojo de bebé
 if(ojo)col+=vec3(1.5)*cria*(smoothstep(.0075,.0055,length(vo.xy-vec2(.8065,.0415)))+.5*smoothstep(.004,.0025,length(vo.xy-vec2(.793,.0265))));
 float f=clamp((-vp.z-3.4)*bajo,0.,.93);col=mix(col,niebla,f);
 col=pow(col/(1.+col*.16),vec3(.84));gl_FragColor=vec4(col,1.);}`;
/* motas que flotan */
const VP=`attribute vec3 p;uniform float t,baja,dpr;uniform vec2 pr;varying float a;void main(){vec3 q=p;q.y=mod(q.y+t*.02*(.5+fract(p.x*7.))+baja*(.6+fract(p.z*5.))+2.,4.)-2.;q.x+=sin(t*.2+p.z*9.)*.06;float z=2.2+q.z*3.;a=.5-.4*q.z;gl_Position=vec4(q.x*2.4*pr.x,q.y*1.3*pr.y,0.,z);gl_PointSize=dpr*(1.+fract(p.y*9.)*2.4)*2.6/z;}`;
const FP=`precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.62,.75,1.,1.)*smoothstep(.5,.1,d)*a;}`;

return function(lienzo){
 const g=lienzo.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g||!g.getExtension('OES_standard_derivatives'))return null;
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
  const r=Math.PI/180,ya=-q.yaw*r,pi=q.pitch*r,ro=q.roll*r,e=q.talla,cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),cr=Math.cos(ro),sr=Math.sin(ro);
  // R = Ry * Rz(pitch) * Rx(roll)
  const R=[cy*cp,-cy*sp*cr+sy*sr,cy*sp*sr+sy*cr, sp,cp*cr,-cp*sr, -sy*cp,sy*sp*cr+cy*sr,-sy*sp*sr+cy*cr].map(v=>v*e);
  g.uniformMatrix4fv(S.u.mv,false,[R[0],R[3],R[6],0,R[1],R[4],R[7],0,R[2],R[5],R[8],0,0,0,-cam+q.z,1]);
  g.uniform2f(S.u.pr,F/as,F);g.uniform3f(S.u.o,q.x,q.y,0);
  g.uniform1f(S.u.t,q.fase);g.uniform1f(S.u.cabeza,q.cabeza||0);g.uniform1f(S.u.cola,q.cola||0);g.uniform1f(S.u.aleteo,q.aleteo||0);g.uniform1f(S.u.ladeo,q.ladeo||0);g.uniform1f(S.u.escala,e);g.uniform1f(S.u.jaw,q.jaw);g.uniform1f(S.u.fuerza,q.fuerza??1);g.uniform1f(S.u.luz,q.luz);g.uniform1f(S.u.bajo,q.bruma||.12);const o=q.forma||{};for(const k of['gordo','cria','marcas','fiera','palido'])g.uniform1f(S.u[k],o[k]||0);g.uniform3fv(S.u.tono,o.tono||[1,1,1]);g.uniform3fv(S.u.niebla,q.niebla||[.03,.06,.2]);
  pon(bv,S.a('p'),3);pon(bn,S.a('n'),3);pon(bd,S.a('d'),2);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);g.drawElements(g.TRIANGLES,I.length,g.UNSIGNED_SHORT,0);
 }
 return{dibuja,talla,vertices:V.length/3};
}})();
