'use strict';
const SILUETA = 'M50 4C57 4 60 9 60 15C60 21 57 25 56 27L56 31C62 35 72 35 77 40C81 45 81 53 82 60C85 68 87 76 88 86L91 98L87 105L83 98L80 86C77 78 75 70 73 62C72 70 69 78 68 86C71 96 73 106 72 118C71 128 69 134 69 142C70 152 69 164 66 178L66 186L70 192L58 192L57 180C56 166 56 154 57 144C55 130 53 116 50 108Z'
const FRENTE = {
  trapecio: 'M56 30L68 35L52 35Z', hombro: 'M69 36C77 37 80 43 80 51L73 49C71 44 69 40 66 37Z', pecho: 'M51 37L65 38C69 42 71 47 71 51C67 57 58 58 51 55Z',
  biceps: 'M74 51L80 53C82 59 82 65 82 69L77 70C75 64 73 58 74 51Z', antebrazo: 'M78 72L83 71C86 78 87 86 87 94L84 96C81 88 79 80 78 72Z', abdomen: 'M51 58L59 59C61 70 60 82 57 96L51 102Z',
  oblicuos: 'M61 59L70 56C69 66 67 75 66 84L60 90C62 80 63 70 61 59Z', cuadriceps: 'M58 102L68 90C72 104 71 120 67 138L60 139C57 126 57 114 58 102Z', aductores: 'M51 105L56 103C56 114 56 122 57 132C54 124 52 114 51 105Z', abductores: 'M68 86L70 92L71 104L69 97L66 90Z', gemelos: 'M59 144L67 144C69 156 67 166 64 176L60 176C58 166 58 154 59 144Z'
}
const ESPALDA = {
  trapecio: 'M51 28L56 29L67 35C61 40 56 50 51 60Z', hombro: 'M69 36C77 37 80 43 80 51L73 49C71 44 69 40 67 37Z', espalda: 'M66 38C70 42 71 46 71 51L57 56C59 48 62 42 66 38Z', triceps: 'M74 51L80 53C82 59 82 65 82 69L77 70C75 64 73 58 74 51Z',
  antebrazo: 'M78 72L83 71C86 78 87 86 87 94L84 96C81 88 79 80 78 72Z', dorsal: 'M56 58L71 53C71 62 68 71 66 78L56 74L52 63Z', lumbar: 'M51 66L55 76L66 80L66 85L51 88Z', gluteo: 'M51 90L66 87C71 94 71 102 68 108C62 112 54 111 51 107Z',
  isquios: 'M54 113C60 114 66 113 70 110C70 122 69 130 67 140L59 140C56 130 54 122 54 113Z', gemelos: 'M58 143L68 143C70 153 68 162 65 168L60 168C57 160 57 151 58 143Z', abductores: 'M67 84L70 92L71 101L69 95L66 86Z'
}
const $=i=>document.getElementById(i),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const nf=n=>n.toLocaleString('es-ES',{maximumFractionDigits:2,useGrouping:'always'});
const grupo=(caja,lista,f)=>{lista.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{marca(caja,i);f(i)};caja.append(b)});marca(caja,0)};
const marca=(caja,i)=>[...caja.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));

const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1);
/* el tiburón: una postura por sección y, entre medias, nada de una a otra */
const estrecho=()=>innerWidth<=900,mez=(a,b,t)=>a+(b-a)*t,suave=t=>t*t*(3-2*t);
const POSES={// x, y en medias pantallas; z hacia ti; yaw 0 mira a la derecha y 90 a ti
 inicio:[{x:.03,y:-.36,z:.4,yaw:42,pitch:-3,roll:7,talla:1.06,jaw:.35},{x:-.03,y:-.08,z:.3,yaw:54,pitch:-7,roll:8,talla:.66,jaw:.4}],
 crece:[{x:.61,y:.04,z:0,yaw:128,pitch:-3,roll:-4,talla:1.04,jaw:.2,crece:1},{x:.08,y:.61,z:0,yaw:128,pitch:-3,roll:-4,talla:.47,jaw:.2,crece:1}],
 presa:[{x:-.46,y:-.02,z:0,yaw:20,pitch:-2,roll:4,talla:.86,jaw:.25,caza:1},{x:-.36,y:.09,z:0,yaw:22,pitch:-2,roll:4,talla:.37,jaw:.25,caza:1}],
 series:[{x:.6,y:-.02,z:0,yaw:118,pitch:-4,roll:-6,talla:1.2,jaw:.12},{x:.1,y:.47,z:0,yaw:118,pitch:-4,roll:-6,talla:.64,jaw:.12}],
 app:[{x:.62,y:.66,z:-1.6,yaw:172,pitch:4,roll:0,talla:1.35,jaw:0},{x:0,y:-.25,z:-3,yaw:170,pitch:4,roll:0,talla:.8,jaw:0,tenue:1}],
 sale:[{x:-2,y:-.35,z:0,yaw:172,pitch:0,roll:0,talla:1.02,jaw:.1},{x:-2.8,y:-.1,z:0,yaw:172,pitch:0,roll:0,talla:.62,jaw:.1}],
 kcal:[{x:-.5,y:-.62,z:.2,yaw:10,pitch:3,roll:4,talla:.92,jaw:.4},{x:-.02,y:.12,z:0,yaw:14,pitch:-8,roll:5,talla:.62,jaw:.45}],
 fuera:[{x:2.6,y:-.5,z:.2,yaw:6,pitch:0,roll:0,talla:.92,jaw:0},{x:3.4,y:.1,z:0,yaw:6,pitch:0,roll:0,talla:.62,jaw:0}],
 musculos:[{x:-.4,y:.5,z:-4.5,yaw:166,pitch:0,roll:0,talla:1.5,jaw:0},{x:.1,y:-.3,z:-8,yaw:166,pitch:0,roll:0,talla:1.2,jaw:0,tenue:1}],
 monton:[{x:-2.4,y:.5,z:-1.5,yaw:170,pitch:0,roll:0,talla:1.2,jaw:0},{x:-3.4,y:.2,z:-3,yaw:170,pitch:0,roll:0,talla:.9,jaw:0}],
 vuelve:[{x:-2.4,y:-.2,z:-1.5,yaw:10,pitch:0,roll:0,talla:1.2,jaw:0},{x:-3.4,y:-.2,z:-3,yaw:10,pitch:0,roll:0,talla:.9,jaw:0}],
 dudas:[{x:-.95,y:-.75,z:-3.5,yaw:14,pitch:0,roll:0,talla:1.4,jaw:0},{x:.4,y:-.2,z:-9,yaw:14,pitch:0,roll:0,talla:1.2,jaw:0,tenue:1}],
 final:[{x:0,y:.24,z:1.1,yaw:89,pitch:5,roll:0,talla:1.2,jaw:.95},{x:0,y:.24,z:.4,yaw:89,pitch:5,roll:0,talla:.8,jaw:.95}]};
for(const l of Object.values(POSES))for(const p of l){p.crece??=0;p.tenue??=0;p.caza??=0}// tenue: en el móvil pasa por detrás del texto y no puede estorbar
/* tu tiburón: las mismas fases, medidas y cuerpos que en la app */
const FASES=[// nombre, puntos, metros, tamaño en la web
 ['Bebé',0,.4,.5],['Cría',500,1.2,.54],['Joven',2500,2.4,.6],['Gran blanco',10000,3.8,.67],['Megalodón',26000,10,.79]];
const CUERPOS=[
 {ani:'whaler',boca:.4,fino:1,cria:1,claro:.85,lomo:.75,gris:.45,tinte:[1,1,1],fiera:0},{ani:'whaler',boca:.4,fino:1,cria:.45,claro:.75,lomo:.9,gris:.4,tinte:[.98,1,1.02],fiera:0},{ani:'whaler',boca:.4,fino:1.1,cria:0,claro:.65,lomo:1,gris:.4,tinte:[.92,1,1.08],fiera:.1},
 {ani:'blanco',fino:1,cria:0,claro:.78,lomo:.3,gris:.2,tinte:[.96,1,1.03],fiera:.35},{ani:'creto',fino:1.06,cria:0,claro:.95,gris:.6,tinte:[.93,1,1.05],fiera:.8}];
// las demás especies son el mismo animal de bebé a gigante, igual que en la app
const crece5=(ani,{claro=.85,fiera=1,...o})=>[[1,1,1.08,0],[.45,1,1.03,0],[0,1.03,1,.1],[0,1.07,.93,.35],[0,1.13,.82,.8]].map(([cria,fino,c,f])=>({ani,lomo:0,gris:0,tinte:[1,1,1],...o,cria,fino,claro:c*claro,fiera:f*fiera}));
const ESPECIES=[// foto, nombre, las dos últimas fases, tamaño y cuerpos
 ['blanco','Blanco',['Gran blanco','Megalodón'],1,CUERPOS],['martillo','Martillo',['Gran martillo','Martillo colosal'],1,crece5('martillo',{alto:26,boca:.6,claro:.8,lomo:.8,gris:.45,tinte:[.96,1,1.04]})],
 ['tigre','Tigre',['Tigre adulto','Tigre colosal'],1,crece5('tigre',{boca:.8,claro:.75,lomo:.45})],['zorro','Zorro',['Zorro adulto','Zorro colosal'],1.06,crece5('zorro',{boca:.5,claro:1.1,fiera:.5})],['ballena','Ballena',['Ballena adulta','Ballena colosal'],1,crece5('ballenat',{boca:.6,fiera:.5})]];
const DE={};for(const[,,,t,c]of ESPECIES)c.forEach((q,j)=>{const d=DE[q.ani]??={c,t,lo:j};d.hi=j});
let especie=0;const nomFase=i=>i>2?ESPECIES[especie][2][i-3]:FASES[i][0];
let edad=0,brio=80,animal='creto',cambio=0;
const cuerpo=(n,f,c)=>{const i=Math.min(3,Math.floor(n)),k=Math.min(1,n-i),d=1-f/100;
 // el cuerpo es el del animal que se ve; mientras no cambie de animal, crece poco a poco
 const D=DE[animal],h=Math.min(D.hi,Math.max(D.lo,n)),a=D.c[Math.floor(h)],b=D.c[Math.ceil(h)],x=z=>mez(a[z],b[z],h%1);
 return{t:mez(1,mez(FASES[i][3],FASES[i+1][3],k)*D.t/.66,c),forma:{...a,fino:x('fino'),claro:x('claro'),cria:x('cria'),fiera:x('fiera')*(1-d*.6*c),gordo:c*(.05*f/100-.3*Math.pow(d,1.3)),palido:c*Math.pow(d,1.4)}}};
/* sonidos hechos con código, sin archivos: solo suenan después de tocar algo, y el botón los calla */
const Son=(()=>{
 let c=null,sal=null,buf=null,si=true;const ult={};try{si=localStorage.getItem('sonido')!=='no'}catch{}
 const abre=()=>{
  if(!si||document.hidden)return null;
  if(!c){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;
   try{c=new(window.AudioContext||window.webkitAudioContext)()}catch{return null}
   const p=c.createDynamicsCompressor();sal=c.createGain();sal.gain.value=.55;sal.connect(p);p.connect(c.destination);
   buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(c.state==='suspended')c.resume();return c};
 const sobre=(t,dura,vol,ataque)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(ataque+.01,dura));g.connect(sal);return g};
 const S={
  // una nota; con «hasta» resbala de una frecuencia a otra
  tono(f,{hasta=f,dura=.15,vol=.2,tipo='sine',en=0,ataque=.005}={}){if(!abre())return;const t=c.currentTime+en,o=c.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f,t);if(hasta!==f)o.frequency.exponentialRampToValueAtTime(hasta,t+dura);o.connect(sobre(t,dura,vol,ataque));o.start(t);o.stop(t+dura+.05)},
  // soplo de aire o de agua, filtrado
  ruido({de=1000,a=de,dura=.1,vol=.2,q=1,tipo='bandpass',en=0,ataque=.004}={}){if(!abre())return;const t=c.currentTime+en,n=c.createBufferSource(),f=c.createBiquadFilter();n.buffer=buf;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(de,t);if(a!==de)f.frequency.exponentialRampToValueAtTime(a,t+dura);n.connect(f);f.connect(sobre(t,dura,vol,ataque));n.start(t,Math.random());n.stop(t+dura+.05)},
  notas(l,{paso=.08,...o}={}){l.forEach((f,i)=>S.tono(f,{...o,en:(o.en||0)+i*paso}))},
  // para lo que se repite al arrastrar: como mucho una vez cada tantos milisegundos
  cada(k,ms){const t=performance.now();if(t-(ult[k]||-1e9)<ms)return false;ult[k]=t;return true},
  get activo(){return si},alCambiar:null,prueba:null};
 const b=document.createElement('button');b.type='button';b.className='sonido';
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l6 5V4L7 9z"/><path class="on" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M16.500 9a4.200 4.200 0 0 1 0 6M19 6.200a8.200 8.200 0 0 1 0 11.600"/><path class="off" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="m16.500 9.500 5 5m0-5-5 5"/></svg>';
 const pon=()=>{b.setAttribute('aria-pressed',si);b.setAttribute('aria-label',si?'Quitar el sonido':'Poner el sonido');b.title=si?'Quitar el sonido':'Poner el sonido'};pon();
 b.onclick=e=>{e.stopPropagation();si=!si;try{localStorage.setItem('sonido',si?'si':'no')}catch{}pon();if(si){abre();S.prueba?.()}else if(c)c.suspend();S.alCambiar?.(si)};
 document.body.append(b);document.addEventListener('visibilitychange',()=>{if(c)document.hidden?c.suspend():si&&c.resume()});
 return S})();
const burbuja=(f=520)=>{Son.tono(f,{hasta:f*2.3,dura:.09,vol:.2});Son.tono(f*1.35,{hasta:f*3,dura:.07,vol:.12,en:.06})};
const muerdeSon=()=>{Son.tono(150,{hasta:34,dura:.45,vol:.9});for(const en of[0,.03,.075])Son.ruido({de:3400,a:700,dura:.05,vol:.8,q:1.6,en});Son.ruido({de:900,a:140,dura:.4,vol:.35,q:.7,en:.05})};
Son.prueba=burbuja;let sonado=true;
let entra=null,T=null,sitios=[],raton=[0,0],fase=0,ultimo=0,golpe=0,trasMorder=null,visible=true,tope=1,alto=innerHeight,ancho=0;
try{T=Tiburon($('tiburon'))}catch(e){console.warn('Sin WebGL: la web sigue sin el tiburón',e)}
// cada animal pesa entre 1 y 2 MB: el de la portada se pide nada más abrir y sube nadando en cuanto llega; los demás, solo si te acercas a su sección
let sinAnimal=!T,llego=false;if(T){
 addEventListener('sinanimal',()=>sinAnimal=true);
 addEventListener('animal',()=>{if(!llego&&Tiburon.hay('creto')){llego=true;if(!entra&&!quieto){E.y=-2.1;vE.y=0}}if(quieto)pinta(0)});Tiburon.pide('creto');
 const cerca=(m,...l)=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();l.forEach(Tiburon.pide)}},{rootMargin:m}).observe($('crece'));cerca('1200px','whaler','blanco')}
// qué animal toca: en «crece», el de tu especie y tu fase; en el resto de la página, siempre el megalodón
const toca=c=>c>.5?ESPECIES[especie][4][Math.min(4,Math.floor(edad+.001))].ani:'creto';
// y cómo cambia: dando una vuelta sobre sí mismo
function muda(ms,c){const a=toca(c);
 if(cambio){const g=(ms-cambio)/620;if(g>=.5&&Tiburon.hay(a))animal=a;if(g>=1)cambio=0;else return 360*suave(g)}
 else if(a!==animal&&!golpe&&T&&Tiburon.hay(a)){if(quieto)animal=a;else cambio=ms}
 return 0}
/* las medidas se toman al cambiar la página, nunca al deslizar */
const mide=()=>{alto=innerHeight;tope=Math.max(1,document.documentElement.scrollHeight-alto);const e=+estrecho(),am=document.querySelector('.alli').getBoundingClientRect(),al=am.top+scrollY,kc=$('kcal').getBoundingClientRect().top+scrollY;
 sitios=Object.keys(POSES).map(k=>{const P=POSES[k][e];
  if(k==='fuera')return[e?al+alto*.42:al+am.height+alto*.22,P,0,k];if(k==='sale')return[kc-alto*(e?.1:.14),P,0,k];if(k==='kcal'&&e)return[al-alto*.02,P,0,k];if(k==='vuelve'){const m=$('monton').getBoundingClientRect();return[m.bottom+scrollY-alto*.35,P,0,k]}
  const r=$(k).getBoundingClientRect(),c=r.top+scrollY+Math.min(r.height,alto)/2;return[c+(r.height>alto*1.02&&(k==='kcal'||k==='final')?r.height-alto:0),P,r.height,k]})};
/* adónde quiere ir: depende de por dónde vas en la página */
function destino(){
 const c=scrollY+alto/2;let i=0;while(i<sitios.length-2&&c>sitios[i+1][0])i++;
 const[a,p]=sitios[i],[b,q]=sitios[i+1],t=suave(Math.min(1,Math.max(0,((c-a)/(b-a)-.1)/.8))),r={};for(const k in p)r[k]=mez(p[k],q[k],t);// al final de todo, sube con el texto: así nunca lo tapa
 if(i===sitios.length-2&&c>b)r.y+=(c-b)/alto*2;return r;
}
/* y cómo llega: cada valor es un muelle sin rebote, así arranca, frena y gira con peso.
   La cuenta es exacta para cualquier intervalo: va igual a 60, a 90 o a 120 imágenes por segundo */
const RAPIDEZ={x:3.4,y:4.6,z:4,yaw:7.5,pitch:5,roll:3.6,pag:6,cabeceo:5,talla:5.2,jaw:5,mx:3,my:3,hondo:5,bx:7,cabeza:6.5,cola:3.2,nado:3.2,crece:5,tenue:6,caza:5,gol:7,edad:5,brio:4};
const E={},vE={};
function muelle(k,meta,dt){if(!(k in E)){E[k]=meta;vE[k]=0;return meta}const w=RAPIDEZ[k],d=E[k]-meta,u=(vE[k]+w*d)*dt,e=Math.exp(-w*dt);vE[k]=(vE[k]-w*u)*e;return E[k]=meta+(d+u)*e}
const lim=(v,m)=>m*Math.tanh(v/m);
let yawAntes=null,giraV=0;
function pinta(ms){
 const dt=quieto?9:Math.min(.1,Math.max(.001,(ms-ultimo)/1000));ultimo=ms;
 const D=destino(),p={},s=ms/1000,cal=quieto?0:1;
 // nada contigo: si bajas se queda un poco atrás y mete el morro para alcanzarte; si subes, al revés
 const pag=scrollY/alto,baja=cal*lim(pag-muelle('pag',pag,dt),.9);
 // y mira siempre hacia donde va. Se gira pasando de cara a ti: nunca nada marcha atrás ni da la vuelta entera
 const va=cal*(D.x-(E.x??D.x)),gana=suave(Math.min(1,Math.max(0,(Math.abs(va)-.03)/.16)));D.yaw=mez(D.yaw,va>0?10:170,gana);
 for(const k in D)p[k]=muelle(k,D[k],dt);
 p.y+=lim(baja*.34,.26);
 muelle('mx',raton[0],dt);muelle('my',raton[1],dt);
 // paseo tranquilo cuando no pasa nada
 p.x+=cal*(Math.sin(s*.41)*.022+Math.sin(s*.23+1)*.014+E.mx*.03);p.y+=cal*(Math.sin(s*.53)*.018+Math.sin(s*.31+2)*.013-E.my*.03);
 p.yaw+=cal*(Math.sin(s*.33)*4+Math.sin(s*.19+1)*3+E.mx*9);
 const vuelta=muda(ms,p.crece),cu=cuerpo(muelle('edad',edad,dt),muelle('brio',brio,dt),Math.min(1,Math.max(0,p.crece)));p.roll+=vuelta;p.talla*=cu.t;p.jaw=p.jaw*(1-cu.forma.cria*.95)+Math.min(1,p.crece)*cu.forma.fiera*.42;
 let g=0,extra=0;
 if(golpe){// toma impulso, embiste, cierra, sacude la presa y se va
  g=(ms-golpe)/1500;
  if(g>=1){golpe=0;g=0}else{const e=estrecho(),fr=Math.round((p.yaw-88)/360)*360+88,atras=g<.2?suave(g/.2):g<.46?1-suave((g-.2)/.26):0,k=g<.14?0:g<.46?Math.pow((g-.14)/.32,2.1):g<.6?1:1-suave((g-.6)/.4),sac=g>.46&&g<.8?Math.sin((g-.46)*62)*Math.pow(1-(g-.46)/.34,1.4):0;
   p.x=mez(p.x,e?0:.22,k);p.y=mez(p.y,e?.05:-.02,k);p.z=mez(p.z,e?1.5:2.05,k)-atras*.55;p.yaw=mez(p.yaw,fr,Math.min(1,k*1.25+atras*.3))+sac*7;p.pitch=mez(p.pitch,3,k)+atras*5;p.roll=mez(p.roll,0,k)+sac*9;
   const ab=g<.2?0:g<.42?suave((g-.2)/.22):g<.475?1-Math.pow((g-.42)/.055,2):0;p.jaw=g<.475?mez(p.jaw,1.15,ab):mez(0,p.jaw,suave((g-.475)/.525));extra=g<.5?atras*.4+k*1.6:k*.6;
   if(g>=.44&&!sonado){sonado=true;muerdeSon()}
   if(g>=.47&&trasMorder){const f=trasMorder;trasMorder=null;f();$('todo').classList.remove('golpe');void $('todo').offsetWidth;$('todo').classList.add('golpe')}}
 }
 const otro=presa(ms,dt,s,p,cal);if(otro.ex)extra=otro.ex;
 const intro=entra&&entra(ms,p);if(intro?.suelta)yawAntes=null;
 // el cuerpo responde al movimiento: se inclina y se dobla hacia donde gira, y colea según corre
 if(yawAntes===null)yawAntes=p.yaw;giraV+=((p.yaw-yawAntes)/dt-giraV)*(1-Math.exp(-dt*12));yawAntes=p.yaw;const gira=quieto?0:lim(giraV,150);
 const cor=quieto?0:Math.hypot(vE.x*1.1,vE.y*.9,vE.z*.5,giraV/160,baja*3.2);muelle('nado',Math.min(1.5,cor*.75)+extra,dt);
 p.pitch+=muelle('cabeceo',cal*lim(vE.y*13-baja*62,30)*(.45+.55*Math.cos(p.yaw*Math.PI/180)**2),dt)+cal*(Math.sin(s*.53+1.2)*1.6-E.my*4);p.roll+=lim(gira*.17,24)+cal*Math.sin(s*.37)*2.2;
 fase=(fase+dt*(1.9+E.nado*4.6))%(Math.PI*200);const fondo=muelle('hondo',Math.min(1,scrollY/tope),dt);
 const os=(Math.pow(Math.max(0,fondo),.8)*.74).toFixed(3);if(os!==pinta.os)$('hondo').style.opacity=pinta.os=os;
 const te=(1-.68*Math.min(1,Math.max(0,golpe?0:p.tenue))).toFixed(2);if(te!==pinta.te)$('tiburon').style.opacity=pinta.te=te;
 const q={...p,forma:cu.forma,t:s,fase:quieto?2:fase,fuerza:.72+.12*Math.sin(s*.29)*cal+Math.min(.65,E.nado*.4),cabeza:muelle('cabeza',gira*.0013,dt),cola:muelle('cola',gira*.0015,dt),aleteo:cal*(Math.sin(fase*.5-.8)*.5+Math.sin(s*.7)*.3),ladeo:lim(gira/110,.8),luz:1.12-fondo*.35,baja:fondo*tope/alto*.5,niebla:[.02+.03*(1-fondo),.05+.12*(1-fondo),.09+.18*(1-fondo)],bruma:.1,rayos:0};
 if(otro.q)q.otro={...otro.q,t:s,ladeo:0,luz:q.luz,niebla:q.niebla,bruma:q.bruma};
 if(intro?.q)Object.assign(q,intro.q);
 pinta.q=q;T&&T.dibuja(q);
}
/* la presa: huye delante, acusa cada mordisco y, cuando la cazas, sale otra */
const PRESAS=[// animal, nombre, con artículo, tamaño, cuánto se dobla, aletas, ritmo, claro, brillo, vida, jefe
 ['caballa','Caballa','la caballa',.5,.8,.5,1,1,.9,100],['barracuda','Barracuda','la barracuda',.62,.8,.5,1,.95,.8,100],['atun','Atún rojo','el atún rojo',.66,.8,.5,1,1.15,.9,100],['pulpo','Pulpo','el pulpo',.66,.5,.5,.7,.8,.5,100],['raya','Raya águila','la raya águila',.8,.15,1.5,.6,1.1,.5,100],['tortuga','Tortuga marina','la tortuga',.62,.08,.7,.55,.95,.35,100],['rape','Rape abisal','el rape abisal',.52,.6,.5,.8,1.3,.6,100],
 ['orca','Orca','la orca',.92,.45,.5,.7,.95,.8,125,1],['calamar','Calamar gigante','el calamar gigante',.95,.5,.5,.6,1,.8,125,1],['ictio','Ictiosaurio','el ictiosaurio',.92,.75,.5,.9,.95,.6,125,1],['ballena','Ballena jorobada','la ballena jorobada',1,.25,.5,.45,1.2,.6,125,1]]
 .map(([ani,n,el,t,f,al,v,claro,brillo,vida,jefe])=>({ani,n,el,t,f,al,v,vida,jefe,forma:{ani,claro,brillo,carne:0}}));
let pr=4,pega=0,dado=true,huye=0,llega=0,fas2=0,alPegar=null;
function presa(ms,dt,s,p,cal){
 const r={},c=p.caza,P=PRESAS[pr],e=estrecho();if(!('gol' in E)){E.gol=0;vE.gol=0}
 if(pega){const g=(ms-pega)/900;if(g>=.4&&!dado){dado=true;vE.gol+=7;muerdeSon();const f=alPegar;alPegar=null;f?.()}
  if(g>=1)pega=0;else if(c>.3){const k=g<.4?Math.pow(g/.4,2):1-Math.pow((g-.4)/.6,.7),sac=g>.41?Math.sin((g-.41)*48)*(1-g)*1.4:0;p.x+=k*(e?.3:.36);p.y+=k*.08;p.z+=k*.35;p.jaw=g<.34?1.15*Math.min(1,g/.22):g<.41?1.15*(1-(g-.34)/.07):0;p.yaw+=sac*7;p.roll+=sac*9;r.ex=k*1.5}}
 if(c<.02)return r;const go=muelle('gol',0,dt),fin=huye?Math.min(1,(ms-huye)/900):0,ent=quieto?0:Math.pow(1-Math.min(1,llega?(ms-llega)/900:1),3);
 fas2=(fas2+dt*(2.6+Math.abs(go)*6)*P.v)%(Math.PI*200);
 if(fin<1&&Tiburon.hay(P.ani)){llega||=ms;r.q={x:(e?.42:.4)+(1-c)*2+ent*1.6+cal*Math.sin(s*.41+1)*.03+go*.12+fin*fin*1.8,y:(e?.19:.14)+cal*Math.sin(s*.53+2)*.03+go*.05+fin*.3,z:-.15,yaw:18+cal*Math.sin(s*.37)*6-go*14,pitch:cal*Math.sin(s*.5)*4+go*10,roll:go*22,talla:P.t*(e?P.jefe?.35:.42:.8)*(1-fin*.55),jaw:0,fase:quieto?2:fas2,fuerza:P.f,aleteo:cal*Math.sin(fas2*.55)*P.al,forma:P.forma}}
 return r}
/* si el equipo no llega, baja la resolución por pasos en vez de ir a tirones */
let lentos=0,cuenta=0,nivel=1;
const bucle=ms=>{const d=ms-ultimo;if(visible){if(++cuenta>20&&d<300){lentos=Math.max(0,lentos+(d>21?1:-.25));if(lentos>24&&nivel>.45){nivel*=.8;lentos=0;cuenta=0;T&&T.talla(nivel)}}pinta(ms)}if(!quieto)requestAnimationFrame(bucle)};
function muerde(f){if(golpe){trasMorder?.();trasMorder=null}if(quieto||!T){muerdeSon();f?.();return}sonado=false;Son.ruido({de:160,a:1300,dura:.62,vol:.3,q:.8,ataque:.4});trasMorder=f||(()=>{});golpe=ultimo||performance.now()}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')raton=[e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1]});
document.addEventListener('visibilitychange',()=>visible=!document.hidden);
// al esconderse la barra del navegador cambia el alto: eso no debe tocar el lienzo
const recoloca=()=>{const l=$('tiburon'),n=l.clientWidth+'x'+l.clientHeight;if(n!==ancho){ancho=n;T&&T.talla(nivel)}mide();if(quieto)pinta(0)};
addEventListener('resize',recoloca);new ResizeObserver(()=>{mide();if(quieto)pinta(0)}).observe($('todo'));

/* la entrada: viene de lejos con la boca abierta, muerde la pantalla y por el agujero sale el logo. Dos segundos, y se salta tocando */
if(document.documentElement.classList.contains('entrando')){const raiz=document.documentElement,caja=$('entra'),hoja=$('hoja-m'),atras=$('fondo-m'),trozos=$('trozos'),sello=$('sello');
 const fin=()=>{entra=null;raiz.classList.remove('entrando');caja.remove();removeEventListener('wheel',salta);removeEventListener('keydown',salta);removeEventListener('touchmove',salta)};
 let espera=0,t0=0,t=0,cuadros=0,suelto=false,mordido=false,piezas=[];const salta=()=>{if(t<1.4)t0-=(1.4-t)*1000};
 if(!T||scrollY>4)fin();else{
  const MORDIDA=.78,FUERA=1.42,FINAL=1.95,az=i=>{const v=Math.sin(i*91.7)*43758.5;return v-Math.floor(v)};
  // la hoja se convierte en una boca: dientes gordos hacia dentro, más cortos en las comisuras, y la encía por encima
  const cv=x=>Math.pow(Math.max(0,1-x*x),.6);
  const boca=(W,A,H,w,h,l)=>{const X=x=>(W/2+x*w).toFixed(1),Y=y=>(H/2+y).toFixed(1);let d=`M0 0H${W}V${A}H0ZM${X(-1)} ${Y(0)}`;
   const fila=(n,s)=>{for(let i=0;i<n;i++){const x=u=>s*(-1+2*(i+u)/n),k=cv(x(.5)),g=u=>-s*h*cv(x(u)),pu=-s*(h*k-h*l*(.3+.7*k)*(.9+.2*az(i+n)));d+=`Q${X(x(.1))} ${Y(mez(g(.1),pu,.62))} ${X(x(.5))} ${Y(pu)}Q${X(x(.9))} ${Y(mez(g(.9),pu,.62))} ${X(x(1))} ${Y(g(1))}`}};fila(9,1);fila(8,-1);return d+'Z'};
  const encia=(W,H,w,h)=>{const a=[];for(let i=0;i<=96;i++){const g=i/48*Math.PI,x=-Math.cos(g);a.push((W/2+x*w).toFixed(1)+' '+(H/2-(i<=48?1:-1)*h*cv(x)).toFixed(1))}return`M${a.join('L')}Z`};
  addEventListener('wheel',salta,{passive:true});addEventListener('touchmove',salta,{passive:true});addEventListener('keydown',salta);caja.onclick=salta;
  entra=(ms,p)=>{if(!Tiburon.hay('creto')){espera||=ms;if(sinAnimal||ms-espera>2200)fin();return}
   if(++cuadros<3){t0=ms;hoja.setAttribute('d',`M0 0H${innerWidth}V${innerHeight*1.3|0}H0Z`);caja.classList.add('lista')}t=(ms-t0)/1000;if(t>=FINAL){fin();return}
   const W=caja.clientWidth,H=innerHeight,M=Math.min(W,H),alt=caja.clientHeight,c=estrecho();
   if(t>=MORDIDA){const a=Math.min(1,(t-MORDIDA)/.09),b=Math.max(0,(t-FUERA+.08)/(FINAL-FUERA+.02)),am=.5+.5*a+.02*Math.sin(t*9),k=Math.pow(b,2.1),w=mez(c?W*.485:Math.min(W*.4,H*.84),W*3,k)*am,h=mez(c?W*.4:H*.36,H*3.2,k)*am;
    hoja.setAttribute('d',boca(W,alt,H,w,h,.42*(1-.45*k)));hoja.setAttribute('fill-rule','evenodd');atras.setAttribute('d',encia(W,H,w,h));atras.setAttribute('stroke-width',(Math.min(h,H*.6)*.13*am).toFixed(1));if(t>FUERA)raiz.classList.add('fuera');
    if(!mordido){mordido=true;$('todo').classList.add('golpe');
     piezas=Array.from({length:14},(_,i)=>{const g=i/14*6.283+az(i),v=M*(.5+az(i+9)*.9),s=M*(.018+az(i+4)*.035),e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',`M${-s} ${-s*.6}L${s*1.1} ${-s*.3}L${s*.1} ${s}Z`);trozos.append(e);return{e,x:W/2+Math.cos(g)*M*.34,y:H/2+Math.sin(g)*M*.3,vx:Math.cos(g)*v,vy:Math.sin(g)*v-M*.5,w:(az(i+2)-.5)*900}})}
    const u=t-MORDIDA;for(const q of piezas)q.e.setAttribute('transform',`translate(${q.x+q.vx*u} ${q.y+q.vy*u+M*2.4*u*u}) rotate(${q.w*u})`);
    // el logo crece en el agujero y se va a su sitio de la cabecera
    const m=$('marca').getBoundingClientRect(),e0=(c?W*.56:Math.min(W*.4,H*.84)*1.12)/m.width,v=Math.min(1,Math.max(0,(t-FUERA)/(FINAL-FUERA-.04))),ir=v*v*(3-2*v),l=Math.min(1,Math.max(0,(t-MORDIDA-.2)/.24)),bote=1+Math.sin(l*Math.PI)*.12,e=mez(e0*bote*(.6+.4*l),1,ir);
    sello.style.opacity=l;sello.style.transform=`translate(${mez(W/2-m.width*e/2,m.left,ir)}px,${mez(H/2-m.height*e/2,m.top,ir)}px) scale(${e})`}
   if(t<FUERA-.1){const k=Math.min(1,Math.max(0,t/(MORDIDA-.06))),z=k*k*(1.6-.6*k),u=Math.max(0,t-MORDIDA),s=u>0&&u<.24?Math.sin(u*58)*(1-u/.24):0,baja=Math.pow(Math.max(0,(u-.1)/.42),2)*3.4;
    Object.assign(p,{x:(1-k)*.25*Math.sin(k*5),y:mez(.3,c?-.02:-.04,k)-baja,z:mez(-15,c?1.35:1.95,z)-u*.9,yaw:88+(1-k)*22*Math.sin(k*7)+s*9,pitch:3-baja*16,roll:(1-k)*14+s*10,talla:c?1.05:1.36,jaw:t<MORDIDA-.1?1.2*suave(Math.min(1,Math.max(0,(t-.22)/.36))):Math.max(0,1.2*(1-Math.pow((t-MORDIDA+.1)/.1,2)))});
    return{suelta:cuadros<4,q:{niebla:[.9,.925,1],bruma:.13*(1-k*.6),motas:0,luz:1.25,fuerza:1.1}}}
   // desde abajo entra nadando a su postura de portada
   if(!suelto){suelto=true;const D=destino();for(const k in D){E[k]=D[k];vE[k]=0}E.y=-2.1;E.x=D.x-.35;E.yaw=D.yaw+34;for(const k of['y','x','yaw'])p[k]=E[k];return{suelta:true}}
  }}}
mide();if(quieto)addEventListener('scroll',()=>pinta(0),{passive:true});requestAnimationFrame(bucle);
$('muerde').onclick=()=>muerde();$('inicio').addEventListener('click',e=>{if(!e.target.closest('a,button'))muerde()});

/* crece con lo que levantas y pierde fuerza si faltas */
{const XP=170,r=$('m-crece'),bt=[],nombre=m=>m<1?nf(Math.round(m*100))+' cm':nf(Math.round(m*10)/10)+' m',como=m=>m<1?'Cabe en una bañera':m<2?'Como una persona tumbada':m<4?'Como una barca pequeña':m<6?'Más largo que un coche':m<10?'Como una furgoneta larga':'Como un autobús';
 let auto=0,antes=-1;
 const ve=()=>{edad=r.value/100;const i=Math.min(4,Math.floor(edad)),A=FASES[i],B=FASES[Math.min(4,i+1)],k=edad-i,m=mez(A[2],B[2],k),n=Math.round(mez(A[1],B[1],k)/XP);
  $('fase').textContent=nomFase(i);$('metros').textContent=nombre(m);$('como').textContent=como(m);$('o-crece').textContent=nf(n);r.style.setProperty('--p',edad*25+'%');r.setAttribute('aria-valuetext',`${n} entrenos: ${nomFase(i)}, ${nombre(m)}`);
  bt.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(antes>=0&&i!==antes)Son.notas(i>antes?[330,440+i*60]:[440+i*60,330],{paso:.08,dura:.25,vol:.2,tipo:'triangle'});antes=i;if(quieto)pinta(0)};
 const fuerza=()=>{$('fuerza').textContent=brio;$('barra').style.width=brio+'%';$('animo').textContent=brio>=85?'A tope.':brio>=60?'Fuerte.':brio>=35?'Aguanta.':brio>10?'Flojo. Le hace falta un entreno.':'Dormido. El tamaño no lo pierde.';if(quieto)pinta(0)};
 const para=()=>{cancelAnimationFrame(auto)},va=(meta,ms)=>{para();const de=+r.value,t0=performance.now();if(quieto){r.value=meta;return ve()}const f=t=>{const u=Math.min(1,(t-t0)/ms);r.value=mez(de,meta,suave(u));ve();if(u<1)auto=requestAnimationFrame(f)};auto=requestAnimationFrame(f)};
 FASES.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.textContent=f[0];b.onclick=()=>va(i*100,700);$('fases').append(b);bt.push(b)});
 ESPECIES.forEach(([k,n],j)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<img src="app/animales/foto/t-${k}.webp" width="260" height="140" alt="" loading="lazy"><span>${n}</span>`;b.onclick=()=>{especie=j;marca($('especies'),j);bt.forEach((x,i)=>x.textContent=nomFase(i));if(T)Tiburon.pide(toca(1));if(+r.value<200)va(300,1200);else ve();burbuja(300+j*60)};$('especies').append(b)});marca($('especies'),0);
 r.oninput=()=>{para();ve();if(Son.cada('crece',70))Son.tono(300-edad*36,{hasta:200-edad*24,dura:.1,vol:.16})};
 $('entrena').onclick=()=>{brio=Math.min(100,brio+8);fuerza();muerde()};
 $('falta').onclick=()=>{brio=Math.max(10,brio-6);fuerza();Son.tono(260,{hasta:120,dura:.3,vol:.2,tipo:'triangle'})};
 ve();fuerza();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(+r.value===0)va(400,quieto?0:3800)}},{threshold:.5}).observe(r)}

/* cazar: tres entrenos por presa, cuatro si es un jefe */
{const DANO=[[34,'Un entreno normal.'],[38,'Has subido peso.'],[42,'Con récord: muerde más fuerte.']],cazadas=new Set(),bt=[];let vida=0,n=0;
 const ve=()=>{const P=PRESAS[pr];$('p-nombre').textContent=P.n;$('p-tipo').textContent=P.jefe?'Jefe del mes':'Presa de la semana';$('p-queda').textContent=vida;$('p-barra').style.width=100*vida/P.vida+'%';
  $('p-entrena').textContent=vida?'Entrenar':cazadas.size===PRESAS.length?'Empezar otra vez':'Siguiente presa';$('p-van').textContent=`${cazadas.size} de ${PRESAS.length}`;
  bt.forEach((b,i)=>{const c=cazadas.has(i);b.classList.toggle('cazada',c);b.setAttribute('aria-pressed',i===pr);b.setAttribute('aria-label',PRESAS[i].n+(c?', cazada':', sin cazar'))});if(quieto)pinta(0)};
 const pon=i=>{alPegar=null;dado=true;pega=0;pr=i;vida=PRESAS[i].vida;n=0;huye=0;llega=0;if(T)Tiburon.pide(PRESAS[i].ani);else{$('retrato').hidden=false;$('retrato').src=`app/animales/foto/${PRESAS[i].ani}.webp`}$('p-dice').textContent=PRESAS[i].jefe?'Sale uno el primer lunes de cada mes y aguanta más.':'Tienes hasta el domingo.';ve()};
 const da=()=>{const[d,t]=DANO[n++%3];vida=Math.max(0,vida-d);const P=PRESAS[pr];if(vida){$('p-dice').textContent=`${t} Le quitas ${d}.`}else{cazadas.add(pr);huye=ultimo||1;$('p-dice').textContent=cazadas.size===PRESAS.length?'Las has cazado todas. El mar es tuyo.':`¡Cazada! Tu tiburón se ha comido ${P.el}.`;Son.notas([523,659,784,1047],{paso:.09,dura:.35,vol:.22,tipo:'triangle',en:.16})}ve()};
 const entrena=()=>{if(!vida){if(cazadas.size===PRESAS.length)cazadas.clear();let i=pr;do i=(i+1)%PRESAS.length;while(cazadas.has(i));return pon(i)}
  if(pega&&!dado){const f=alPegar;alPegar=null;dado=true;f?.();if(!vida)return}
  if(quieto||!T){muerdeSon();return da()}alPegar=da;dado=false;pega=ultimo||performance.now()};
 PRESAS.forEach((P,i)=>{const b=document.createElement('button');b.type='button';b.title=P.n;b.innerHTML=`<img src="app/animales/foto/${P.ani}.webp" width="260" height="156" alt="" loading="lazy">`;b.onclick=()=>pon(i);$('presas').append(b);bt.push(b)});
 $('p-entrena').onclick=entrena;$('presa').addEventListener('click',e=>{if(!e.target.closest('.caza'))entrena()});
 vida=PRESAS[pr].vida;$('p-dice').textContent='Tienes hasta el domingo.';ve();if(!T)pon(pr);else new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();Tiburon.pide(PRESAS[pr].ani)}},{rootMargin:'900px'}).observe($('presa'))}

/* tres series: cada una la marca de un mordisco */
const SERIES=[['80 kg × 8','80 kg × 9','Una más que la última vez.'],['80 kg × 8','80 kg × 9','Otra más. Descansa.'],['80 kg × 7','82,5 kg × 8','Récord: nunca habías movido 82,5 kg.']];let van=0;
function filas(){$('filas').innerHTML=SERIES.map((s,i)=>`<li class="${i<van?i===van-1?'ya nueva':'ya':i===van?'toca':''}"><span>${i+1}</span><span>Antes, ${s[0]}</span><b>${s[1]}</b></li>`).join('');$('hecha').textContent=van<3?'Serie hecha':'Otra vez'}
$('hecha').onclick=()=>{if(van===3){van=0;$('dice').textContent='Te toca la primera.';return filas()}muerde(()=>{if(van<3)van++;$('dice').textContent=SERIES[van-1][2];filas();Son.notas(van===3?[523,659,784,1047]:[523,784],{paso:.09,dura:.35,vol:.22,tipo:'triangle',en:.16})})};
$('dice').textContent='Te toca la primera.';filas();

/* la app de verdad, cuando te acercas */
const PANTALLAS=[['bicho','Tu tiburón','Tócalo y muerde. Más abajo puedes cambiar de especie.'],['presa','Modo presa','La presa de esta semana y tu colección. Toca una que ya esté cazada para verla nadar.'],['amigos','Amigos','Dos amigos inventados. Entra en Álex para ver el duelo y pícale.'],['entreno','Entreno en marcha','Marca una serie con el botón de la derecha: apunta lo de la última vez y empieza el descanso.'],['rutinas','Tu semana','Toca la tira de los días y elige qué rutina va en cada uno.'],['ejercicios','Ejercicios','Entra en uno: el dibujo se mueve y te marca en rojo el músculo que trabaja.'],['comida','Comida y entreno','Una semana inventada. En la app sale con lo que apuntas en KCALculator.'],['progreso','Perfil','Cambia entre volumen, tiempo, kcal y series. También están las medidas y los récords.'],['resumen','Tu año','Toca para bajar y arrastra el dedo: el tiburón te sigue y caza peces.']];
let marco,pant=0;
// la app está hecha para 340 px o más: en móviles más estrechos se encoge entera
const cabe=()=>{const t=$('telefono');t.style.setProperty('--z',Math.min(1,t.clientWidth/340))};cabe();addEventListener('resize',cabe);
// el resumen del año no tiene dirección propia: se abre desde dentro de la app
const va=k=>{const w=marco.contentWindow;if(k==='resumen'){w.irDemo('historial');w.eval('A.resumen()')}else if(k==='bicho'){w.irDemo('historial');w.eval("va('bicho')")}else if(k==='presa'||k==='amigos'){w.irDemo('historial');w.eval(`va('${k}')`)}else if(k==='comida'){w.irDemo('historial');w.eval("va('comida',1)")}else w.irDemo(k)};
const TEMAS=[['tiburon','Tiburón','#000','#2b4bd6'],['negro','Negro','#000','#fff'],['grafito','Grafito','#17181a','#c9ced6'],['blanco','Blanco','#fff','#000'],['kcal','KCAL','#000','#ffda3a'],['orilla','Orilla','#fff','#0b1a4a'],['sangre','Sangre','#000','#d92736'],['selva','Selva','#000','#3ddc84']];let tema=0;
const viste=()=>marco.contentWindow.eval(`A.tema('${TEMAS[tema][0]}')`);
grupo($('temas'),TEMAS.map(()=>''),i=>{tema=i;$('tema').textContent=TEMAS[i][1];if(marco)try{viste()}catch{}});
[...$('temas').children].forEach((b,i)=>{b.setAttribute('aria-label',TEMAS[i][1]);b.title=TEMAS[i][1];b.style.setProperty('--f',TEMAS[i][2]);b.style.setProperty('--c',TEMAS[i][3])});
const DENTRO=['resumen','bicho','comida','presa','amigos'];
function abre(){marco=document.createElement('iframe');const k=PANTALLAS[pant][0];marco.src='app/#'+(DENTRO.includes(k)?'historial':k);marco.onload=()=>{if(tema)viste();if(DENTRO.includes(k))va(k)};marco.title='Tiburón con entrenos inventados';$('telefono').replaceChildren(marco)}
const observa=new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();abre()}},{rootMargin:'400px'});observa.observe($('telefono'));
grupo($('saltos'),PANTALLAS.map(p=>p[1]),i=>{pant=i;$('pista').textContent=PANTALLAS[i][2];
 if(!marco){observa.disconnect();abre()}else try{va(PANTALLAS[i][0])}catch{abre()}
 const t=$('telefono').getBoundingClientRect();if(t.top>innerHeight*.6)$('telefono').scrollIntoView({block:'center'})});
$('pista').textContent=PANTALLAS[0][2];
// «Ver una semana», aquí o desde la web de KCALculator (#comida)
const veComida=()=>{$('saltos').children[PANTALLAS.findIndex(p=>p[0]==='comida')].click();$('telefono').scrollIntoView({block:'center'})};
$('ve-comida').onclick=veComida;if(location.hash==='#comida')addEventListener('load',veComida);

/* tarjetas: cada una se posa encima y la de debajo se encoge un poco */
{const cs=[...$('cartas').children];cs.forEach((c,i)=>c.style.setProperty('--i',i));let pide=false;
 const apila=()=>{pide=false;const H=innerHeight,r=$('cartas').getBoundingClientRect();if(r.bottom<0||r.top>H)return;const tops=cs.map(c=>c.getBoundingClientRect().top);
  cs.forEach((c,i)=>{const sig=i+1<cs.length?Math.min(1,Math.max(0,1-(tops[i+1]-H*.09-(i+1)*20)/(H*.7))):0;c.style.setProperty('--s',(1-sig*.05).toFixed(4));c.style.setProperty('--v',Math.min(1,Math.max(0,1-(tops[i]-H*.09)/(H*.7))).toFixed(3))})};
 if(!quieto){addEventListener('scroll',()=>{if(!pide){pide=true;requestAnimationFrame(apila)}},{passive:true});addEventListener('resize',apila);apila()}}

/* tarjetas con varias capturas: botón, imagen y qué se ve */
const album=(caja,id,D)=>{const im=$(id);im.alt=D[0][2];grupo($(caja),D.map(d=>d[0]),i=>{im.src=`img/${D[i][1]}.webp`;im.alt=D[i][2]})};
album('disenos','historia',[['Entreno','historia-3','Tarjeta de un entreno con el tiburón a por la presa de la semana'],['Tu año','historia-0','Tarjeta del año con un gran blanco y 786.912 kilos movidos'],['Días','historia-1','Tarjeta del año con 39 días de entreno en el calendario'],['Músculos','historia-2','Tarjeta del año con los músculos más trabajados']]);
album('v-semana','f-semana',[['Hoy','semana-0','Entrenamiento: hoy martes toca Tirón y queda pendiente el Empuje del lunes'],['Tus días','semana-1','Mi semana: una rutina o descanso para cada día'],['Pendiente','semana-2','Día de descanso con el entreno del lunes sin hacer']]);
album('v-tiburon','f-tiburon',[['Tu tiburón','tiburon','Un gran blanco de 5,74 metros con fuerza 88 de 100'],['Especies','elige','Elige tu tiburón: blanco, martillo, tigre, zorro o ballena'],['Presa','presa','Modo presa: el tiburón detrás de una raya águila'],['Duelo','duelo','Duelo de la semana con Álex: su tiburón delante del tuyo y la vida de cada uno']]);

/* kcal: la fórmula de la app (MET menos 1, por peso y horas) */
const MET=[3.5,5,6];let duro=1;
function kcal(){const m=+$('min').value,k=+$('kg').value,g=Math.round((MET[duro]-1)*k*m/60),n=Math.round(g/105);
 $('o-min').textContent=m+' min';$('o-kg').textContent=k+' kg';for(const i of['min','kg']){const e=$(i);e.style.setProperty('--p',(e.value-e.min)/(e.max-e.min)*100+'%')}
 $('gasto').textContent=nf(g);$('gasto').classList.toggle('mil',g>999);$('platanos').textContent=n<1?'Ni un plátano, pero suma.':`Más o menos, lo que llevan ${n===1?'un plátano':n+' plátanos'}.`}
$('min').oninput=$('kg').oninput=kcal;grupo($('esfuerzo'),['Normal','Duro','Muy duro'],i=>{duro=i;kcal()});marca($('esfuerzo'),1);kcal();

/* músculos: ejercicios y dibujo de la app */
const MUSCULO={pecho:'Pecho',hombro:'Hombro',triceps:'Tríceps',biceps:'Bíceps',antebrazo:'Antebrazo',dorsal:'Dorsal',espalda:'Espalda alta',trapecio:'Trapecio',lumbar:'Lumbar',abdomen:'Abdomen',oblicuos:'Oblicuos',cuadriceps:'Cuádriceps',isquios:'Isquios',gluteo:'Glúteo'};
const EJ=[['Press de banca','pecho',['triceps','hombro'],'Escápulas juntas y pies firmes. Baja la barra a la parte baja del pecho y empuja hacia arriba y un poco atrás.'],['Sentadilla','cuadriceps',['gluteo','isquios','lumbar'],'Pies al ancho de los hombros. Baja con el pecho alto y las rodillas hacia las puntas.'],['Peso muerto','isquios',['gluteo','lumbar','espalda','trapecio'],'Barra pegada a las espinillas y espalda neutra. Empuja el suelo con las piernas.'],['Dominadas','dorsal',['biceps','espalda'],'Empieza bajando los hombros y tira de los codos hacia las costillas.'],['Press de hombros','hombro',['triceps'],'Codos algo por delante del cuerpo. Baja hasta la altura de las orejas.'],['Hip thrust','gluteo',['isquios'],'Barbilla al pecho. Sube hasta que la cadera quede en línea y aprieta.'],['Curl con barra Z','biceps',['antebrazo'],'Igual que con barra recta, con menos tensión en la muñeca.'],['Plancha','abdomen',['oblicuos'],'Codos bajo los hombros, glúteo y abdomen apretados.']];

const cara=(P,n)=>{const h=`<path class="piel" d="${SILUETA}"/>`+Object.entries(P).map(([k,d])=>`<path data-m="${k}" d="${d}"/>`).join('');return `<svg viewBox="4 0 92 196" role="img" aria-label="${n}">${h}<g transform="matrix(-1 0 0 1 100 0)">${h}</g></svg>`};
$('cuerpos').innerHTML=cara(FRENTE,'Músculos por delante')+cara(ESPALDA,'Músculos por detrás');
function trabaja(i){const[,m,s,t]=EJ[i];document.querySelectorAll('[data-m]').forEach(p=>p.setAttribute('class',p.dataset.m===m?'uno':s.includes(p.dataset.m)?'dos':''));
 $('trabaja').innerHTML=`<b>${MUSCULO[m]}</b>, con ayuda de <span>${lista(s.map(k=>MUSCULO[k].toLowerCase()))}</span>.`;$('tecnica').textContent=t}
grupo($('ejercicios'),EJ.map(e=>e[0]),trabaja);trabaja(0);

/* la descarga: siempre la última versión que haya publicada */
fetch('https://raw.githubusercontent.com/pan23o/porfolio/tiburon-avisos/avisos.json').then(r=>r.json()).then(({latest:v})=>{
 if(!/^https:\/\/raw\.githubusercontent\.com\/pan23o\/porfolio\/[\w./-]+\.apk$/.test(v.url))return;
 const b=$('bajar');b.href=v.url;b.hidden=false;$('titular').textContent='Llévatela al móvil.';if(/Android/.test(navigator.userAgent)){$('arriba').href=v.url;$('arriba').textContent='Descargar'}
 $('version').textContent=`Versión ${v.label}, ${nf(Math.round(v.size/1e5)/10)} MB. Para Android 9 o posterior.`}).catch(()=>{});

/* lo demás que se toca suena a burbujas */
document.addEventListener('click',e=>{if(e.target.closest('.saltos:not(#fases) button,#temas button,#presas button,summary,a.boton'))burbuja()});
document.addEventListener('input',e=>{const r=e.target;if(r.type==='range'&&Son.cada('mando',60))burbuja(300+600*(r.value-r.min)/(r.max-r.min))});
