'use strict';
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
const tic=(f=900,vol=.1)=>Son.tono(f,{hasta:f*.6,dura:.04,vol,tipo:'triangle'}),pop=(f=420,en=0)=>Son.tono(f,{hasta:f*1.7,dura:.08,vol:.22,en});
const obturador=()=>{Son.ruido({de:5200,a:2400,dura:.035,vol:.6,q:.8});Son.tono(170,{hasta:80,dura:.05,vol:.35});Son.ruido({de:3800,a:1700,dura:.05,vol:.5,q:.8,en:.085})};Son.prueba=()=>pop();
const $=i=>document.getElementById(i),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,miles=n=>Math.round(n).toLocaleString('es-ES',{useGrouping:'always'});
let avisoT;function isla(t,ms=4200){$('isla-texto').textContent=t;const i=$('isla');i.classList.remove('salto');void i.offsetWidth;i.classList.add('salto');clearTimeout(avisoT);avisoT=setTimeout(()=>$('isla-texto').textContent='KCALculator',ms)}
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pinta=r=>r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');

/* comida: kcal, proteína, carbos y grasa por 100 g, los mismos valores que usa la app. g: gramos de cada trozo dibujado, t: tamaño */
const elipse=(c,x,y,a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
const tira=(c,x,y,l,w,r,f,l2)=>{c.save();c.translate(x,y);c.rotate(r);c.lineCap='round';c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(-l/2,0);c.quadraticCurveTo(0,l*.22,l/2,0);c.stroke();if(l2){c.strokeStyle=l2;c.lineWidth=w*.3;c.beginPath();c.moveTo(-l*.4,-w*.12);c.quadraticCurveTo(0,l*.22-w*.12,l*.4,-w*.12);c.stroke()}c.restore()};
const C={
 arroz:{n:'Arroz',cama:'#e6dcc3',v:[130,2.7,28.2,.3],g:.34,t:.0118,d(c,x,y,r,u,s){elipse(c,x+u*.004,y+u*.006,u*s*1.25,u*s*.62,r,'#d9ceb4');elipse(c,x,y,u*s*1.2,u*s*.56,r,'#fffaf0')}},
 arrozcrudo:{n:'Arroz',cama:'#d8caa6',v:[365,7.1,80,.7],g:.34,t:.0085,d(c,x,y,r,u,s){elipse(c,x+u*.004,y+u*.005,u*s*1.25,u*s*.5,r,'#c9bb97');elipse(c,x,y,u*s*1.2,u*s*.44,r,'#f3ead2')}},
 pasta:{n:'Pasta',v:[158,5.8,30.9,.9],g:3.6,t:.034,d(c,x,y,r,u,s){tira(c,x+u*.004,y+u*.007,u*s*2.5,u*s,r,'#b97f22');tira(c,x,y,u*s*2.5,u*s*.95,r,'#f2c256','#fbe096')}},
 pastacruda:{n:'Pasta',v:[371,13,74.7,1.5],g:3.6,t:.026,d(c,x,y,r,u,s){tira(c,x+u*.004,y+u*.006,u*s*2.5,u*s,r,'#a86f1b');tira(c,x,y,u*s*2.5,u*s*.95,r,'#e0a53a','#f0c66d')}},
 garbanzos:{n:'Garbanzos',v:[164,8.9,27.4,2.6],g:1.9,t:.022,d(c,x,y,r,u,s){elipse(c,x+u*.003,y+u*.006,u*s*1.06,u*s,r,'#a8742f');elipse(c,x,y,u*s,u*s*.93,r,'#e6b768');elipse(c,x+Math.cos(r)*u*s*.6,y+Math.sin(r)*u*s*.6,u*s*.3,u*s*.22,r,'#c98f43');elipse(c,x-u*s*.3,y-u*s*.35,u*s*.24,u*s*.14,-.6,'#f8dca4')}},
 garbanzoscrudos:{n:'Garbanzos',v:[378,20.5,63,6],g:1.9,t:.0165,d(c,x,y,r,u,s){elipse(c,x+u*.003,y+u*.005,u*s*1.06,u*s,r,'#a98b57');elipse(c,x,y,u*s,u*s*.93,r,'#e3cfa0');elipse(c,x+Math.cos(r)*u*s*.6,y+Math.sin(r)*u*s*.6,u*s*.34,u*s*.24,r,'#bfa16a')}},
 pollo:{n:'Pollo',v:[165,31,0,3.6],g:15,t:.05,d(c,x,y,r,u,s){c.save();c.translate(x,y);c.rotate(-.55+(r%1)*.3);const w=u*s*2.7,h=u*s*1.15,q=()=>{c.beginPath();c.moveTo(-w*.5,h*.1);c.bezierCurveTo(-w*.46,-h*.62,w*.18,-h*.66,w*.5,-h*.2);c.bezierCurveTo(w*.56,h*.3,w*.1,h*.62,-w*.2,h*.5);c.quadraticCurveTo(-w*.46,h*.46,-w*.5,h*.1)};c.translate(u*.004,u*.012);c.fillStyle='#8a4e17';q();c.fill();c.translate(-u*.004,-u*.012);c.fillStyle='#dd9540';q();c.fill();c.save();c.clip();c.strokeStyle='#7a3f12';c.lineWidth=h*.15;for(const k of[-.32,-.06,.2,.44]){c.beginPath();c.moveTo(w*k+h*.3,-h);c.lineTo(w*k-h*.3,h);c.stroke()}c.strokeStyle='#f2be78';c.lineWidth=h*.1;c.beginPath();c.moveTo(-w*.4,-h*.22);c.quadraticCurveTo(0,-h*.56,w*.36,-h*.3);c.stroke();c.restore();c.restore()}},
 pimiento:{n:'Pimiento',v:[31,1,6,.3],g:5,t:.018,d(c,x,y,r,u,s){tira(c,x+u*.003,y+u*.006,u*s*4.6,u*s,r,'#8f1a10');tira(c,x,y,u*s*4.6,u*s*.95,r,'#e23a22','#ff8466')}},
 espinacas:{n:'Espinacas',v:[23,2.9,3.6,.4],g:4,t:.05,d(c,x,y,r,u,s){c.save();c.translate(x,y);c.rotate(r);const l=u*s;for(const[f,k]of[['#123f22',1.1],['#2f7a3b',1]]){c.fillStyle=f;c.beginPath();c.moveTo(-l*k,0);c.bezierCurveTo(-l*.4,-l*.95*k,l*.8,-l*.6*k,l*1.1*k,0);c.bezierCurveTo(l*.8,l*.6*k,-l*.4,l*.95*k,-l*k,0);c.fill()}c.strokeStyle='#7fbd6b';c.lineWidth=l*.08;c.beginPath();c.moveTo(-l*1.2,0);c.lineTo(l*.8,0);c.moveTo(-l*.3,0);c.lineTo(l*.1,-l*.4);c.moveTo(0,0);c.lineTo(l*.4,l*.34);c.stroke();c.restore()}},
 huevo:{n:'Huevo',v:[155,12.6,1.1,10.6],g:30,t:.073,d(c,x,y,r,u,s){elipse(c,x+u*.004,y+u*.01,u*s*1.16,u*s*.9,r,'#c9bfa5');elipse(c,x,y,u*s*1.14,u*s*.87,r,'#fffdf7');elipse(c,x,y,u*s*.56,u*s*.54,r,'#e58a12');elipse(c,x-u*s*.05,y-u*s*.06,u*s*.48,u*s*.45,r,'#ffb52b')}},
 tomate:{n:'Tomate frito',v:[72.9,1.1,9.1,3.5],g:3,t:.045,d(c,x,y,r,u,s){elipse(c,x,y,u*s*1.2,u*s,r,'#c92c14');elipse(c,x-u*s*.3,y-u*s*.3,u*s*.4,u*s*.16,-.5,'#ee5a37')}},
 champis:{n:'Champiñones',v:[22,3.1,3.3,.3],g:7,t:.036,d(c,x,y,r,u,s){c.save();c.translate(x,y);c.rotate(r);for(const[f,k,o]of[['#8b6f52',1.08,u*.004],['#f3e7d3',1,0]]){c.fillStyle=f;c.beginPath();c.arc(0,o,u*s*k,Math.PI,0);c.quadraticCurveTo(u*s*k,u*s*.42,u*s*.34,u*s*.34);c.lineTo(u*s*.3,u*s*k);c.lineTo(-u*s*.3,u*s*k);c.lineTo(-u*s*.34,u*s*.34);c.quadraticCurveTo(-u*s*k,u*s*.42,-u*s*k,o);c.fill()}c.strokeStyle='#a98866';c.lineWidth=u*s*.12;c.beginPath();c.arc(0,u*s*.2,u*s*.55,Math.PI*1.08,-.25);c.stroke();c.restore()}},
 patata:{n:'Patata',v:[87,1.9,20.1,.1],g:17,t:.056,d(c,x,y,r,u,s){elipse(c,x+u*.004,y+u*.01,u*s*1.1,u*s*.92,r,'#a97a26');elipse(c,x,y,u*s*1.08,u*s*.88,r,'#e8bb55');elipse(c,x,y,u*s*.95,u*s*.75,r,'#fbe39a')}}
};
/* montón que crece desde su centro: más gramos, más trozos */
function monton(c,k,gr,cx,cy,R,u,semilla,lim){const f=C[k],z=azar(semilla),n=Math.round(gr/f.g),paso=f.t*(k==='tomate'?.55:k==='espinacas'?.72:.86)*u;let L=[];
 for(let i=0;i<n;i++){const a=i*2.39996+z()*.9,d=paso*Math.sqrt(i+.3)*(.92+z()*.18);let x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;const dx=x-lim[0],dy=y-lim[1],q=Math.hypot(dx,dy),m=lim[2]-f.t*u*1.5;if(q>m){const w=m*(.55+.45*z());x=lim[0]+dx/q*w;y=lim[1]+dy/q*w}L.push([x,y,z()*6.28,d])}
 L.sort((a,b)=>b[3]-a[3]);if(f.cama&&n>6){const e=u*f.t*1.9;c.fillStyle=f.cama;c.beginPath();for(const p of L){c.moveTo(p[0]+e,p[1]);c.arc(p[0],p[1],e,0,7)}c.fill()}for(const p of L)f.d(c,p[0],p[1],p[2],u,f.t)}
function lienzo(id){const el=$(id),w=el.clientWidth,h=el.clientHeight||w,d=Math.min(2,devicePixelRatio||1);if(el.width!==Math.round(w*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return[c,w,h]}

/* portada */
const PLATOS=[
 {n:'Arroz con pollo',i:[['arroz',200,-.13,.1,350],['pollo',120,.16,-.09,240],['pimiento',50,-.09,-.19,150]]},
 {n:'Garbanzos',i:[['espinacas',70,-.15,-.1,150],['garbanzos',200,.06,.1,350],['huevo',60,.13,-.19,120]]},
 {n:'Pasta con tomate',i:[['pasta',220,0,.02,350],['tomate',70,.02,.02,150],['champis',60,-.04,-.03,150]]},
 {n:'Patatas y huevo',i:[['patata',200,-.12,.09,350],['huevo',120,.15,-.05,180],['pimiento',50,-.07,-.2,150]]}];
const META=770;let plato=0,cant=[],arco=0,visto=false,cuadro=0,anterior=0;
const totales=()=>PLATOS[plato].i.reduce((t,[k],j)=>t.map((v,q)=>v+C[k].v[q]*cant[j]/100),[0,0,0,0]);
function dibuja(){const[c,w]=lienzo('plato'),m=w/2,u=w;
 elipse(c,m+w*.012,m+w*.028,w*.462,w*.462,0,'#0000001f');elipse(c,m,m,w*.46,w*.46,0,'#fffdf6');
 c.lineWidth=w*.042;c.strokeStyle='#eadfc4';c.beginPath();c.arc(m,m,w*.427,0,7);c.stroke();
 if(arco>.002){c.lineCap='round';c.strokeStyle=arco>1?'#17141c':'#d9341f';c.beginPath();c.arc(m,m,w*.427,-Math.PI/2,-Math.PI/2+Math.min(1,arco)*Math.PI*2);c.stroke()}
 elipse(c,m,m,w*.365,w*.365,0,'#e9e0ca');elipse(c,m,m+w*.006,w*.357,w*.357,0,'#fffdf6');
 PLATOS[plato].i.forEach(([k,,x,y],j)=>monton(c,k,cant[j],m+x*w,m+y*w,0,u,plato*31+j*7+3,[m,m,w*.35]))}
function anima(){cancelAnimationFrame(cuadro);const fin=visto?totales()[0]/META:0,k0=anterior,k1=visto?totales()[0]:0,a0=arco,t0=performance.now(),dur=quieto?1:520;anterior=k1;
 const p=t=>{const e=Math.min(1,(t-t0)/dur),s=1-(1-e)**3;arco=a0+(fin-a0)*s;$('kcal').textContent=miles(k0+(k1-k0)*s);dibuja();if(e<1)cuadro=requestAnimationFrame(p)};cuadro=requestAnimationFrame(p)}
function cifras(){const t=totales();$('macros').textContent=visto?`Prot. ${miles(t[1])} g, carb. ${miles(t[2])} g, grasa ${miles(t[3])} g`:'Haz la foto para saberlo'}
function mandos(){$('gramos').innerHTML='';$('etiquetas').innerHTML='';PLATOS[plato].i.forEach(([k,,x,y,max],j)=>{
 const l=document.createElement('label');l.innerHTML=`<span>${C[k].n}</span><input type="range" min="0" max="${max}" step="5" value="${cant[j]}"><b>${cant[j]} g</b>`;const r=l.children[1];pinta(r);
 const e=document.createElement('b');e.style.left=50+x*122+'%';e.style.top=50+y*122+'%';e.textContent=`${C[k].n}, ${cant[j]} g`;$('etiquetas').append(e);
 r.oninput=()=>{cant[j]=+r.value;if(Son.cada('g',45))tic(500+900*r.value/r.max);l.children[2].textContent=r.value+' g';e.textContent=`${C[k].n}, ${r.value} g`;pinta(r);cancelAnimationFrame(cuadro);if(visto){arco=totales()[0]/META;anterior=totales()[0];$('kcal').textContent=miles(anterior)}cifras();dibuja()};
 $('gramos').append(l)})}
let tFoto=[];
function foto(habla=true){tFoto.forEach(clearTimeout);visto=false;const m=$('mesa');[...$('etiquetas').children].forEach(e=>e.classList.remove('ya'));m.classList.remove('foto');void m.offsetWidth;m.classList.add('foto');if(habla)obturador();
 tFoto=[setTimeout(()=>{visto=true;cifras();anima();[...$('etiquetas').children].forEach((e,j)=>tFoto.push(setTimeout(()=>{e.classList.add('ya');if(habla)pop(380+j*130)},quieto?0:j*140)));const n=PLATOS[plato].i.map(x=>C[x[0]].n.toLowerCase());if(habla)isla(`Veo ${n[0]}, ${n[1]} y ${n[2]}`)},quieto?0:380),setTimeout(()=>m.classList.remove('foto'),700)]}
function sirve(i,habla){plato=i;cant=PLATOS[i].i.map(x=>x[1]);[...$('menu').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));mandos();visto=false;arco=0;anterior=0;cifras();dibuja();foto(habla)}
PLATOS.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.n;b.onclick=()=>sirve(i,true);$('menu').append(b)});
$('disparo').onclick=()=>foto(true);

/* la app real, solo cuando se acerca */
const COLORES=[['KCAL','#1b1b20','#ffda3a','#fff'],['Tiburón','#0a1230','#2b4bd6','#fff'],['Negro','#000','#fff','#fff'],['Grafito','#222427','#c9ced6','#fff'],['Blanco','#fff','#000','#17141c'],['Orilla','#eef1fb','#0b1a4a','#0b1230'],['Sangre','#1d0b0d','#d92736','#fff'],['Selva','#0a1a12','#3ddc84','#fff']];let color=0;
// en la app, el 0 es el amarillo de siempre y del 6 al 12 van los otros siete
const viste=()=>$('telefono').querySelector('iframe')?.contentWindow.theme30?.(color?color+5:0);
COLORES.forEach(([n,f,c,t],i)=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',!i);b.style.cssText=`--f:${f};--c:${c};--t:${t}`;b.onclick=()=>{color=i;[...$('colores').children].forEach((q,j)=>q.setAttribute('aria-pressed',j===i));viste();pop(330+i*40);isla(`Tema ${n}`,2000)};$('colores').append(b)});
function abre(){const f=document.createElement('iframe');f.src='app/';f.onload=viste;f.title='KCALculator con un día de ejemplo';$('telefono').replaceChildren(f)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();abre()}},{rootMargin:'500px'}).observe($('telefono'));
$('reinicia').onclick=()=>{pop();abre();isla('Día de ejemplo recién puesto')};

/* caja: códigos EAN-13 de verdad */
function barras(n){const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'][n[0]],inv=s=>s.replace(/./g,x=>1-x);let b='101';for(let i=1;i<7;i++)b+=P[i-1]==='L'?L[n[i]]:[...inv(L[n[i]])].reverse().join('');b+='01010';for(let i=7;i<13;i++)b+=inv(L[n[i]]);b+='101';return[...b].map((x,i)=>x==='1'?`M${i} 0h1v26h-1z`:'').join('')}
const cod=(n,x,y,s=.62)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#fff" d="M-6-4h107v34H-6z"/><path fill="#17141c" d="${barras(n)}"/></g>`;
const rot=(x,y,t,f='#fff',z=15)=>`<text x="${x}" y="${y}" fill="${f}" text-anchor="middle" font-family="Titulo" font-size="${z}">${t}</text>`;
const COMPRA=[
 ['Yogur griego','8480000205599',103.2,'125 g',125,`<path fill="#fffdf6" d="M14 40h92l-9 88H23z"/><path fill="#2f63c9" d="M17 62h86l-4 34H21z"/><rect x="10" y="32" width="100" height="11" rx="4" fill="#d8dbe2"/>${rot(60,85,'Yogur')}`,34,102],
 ['Tomate frito','8480000171511',77,'50 g',50,`<path fill="#d9341f" d="M20 12h80v116H20z"/><path fill="#a8210f" d="M20 12h80l-8-12H28z"/><circle cx="60" cy="56" r="22" fill="#ff7154"/><path fill="#17573a" d="m60 38 6 8 10-2-6 8-10-4-10 4-6-8 10 2z"/>${rot(60,94,'Tomate')}`,34,101],
 ['Lomo embuchado','8402001030253',199,'40 g',40,`<rect x="4" y="22" width="112" height="106" rx="8" fill="#17141c"/><rect x="12" y="30" width="96" height="52" rx="5" fill="#f3e7d8"/><g fill="#a32a23"><ellipse cx="34" cy="56" rx="17" ry="20"/><ellipse cx="60" cy="56" rx="17" ry="20" fill="#b7362c"/><ellipse cx="86" cy="56" rx="17" ry="20"/></g>${rot(60,99,'Lomo','#ffd93b')}`,30,105],
 ['Galletas María','8480000141323',443,'4 galletas, 24 g',24,`<rect x="26" y="4" width="68" height="124" rx="10" fill="#ffd93b"/><g fill="#d99a3d" stroke="#a86c1c" stroke-width="3"><circle cx="60" cy="38" r="22"/></g><circle cx="60" cy="38" r="13" fill="none" stroke="#a86c1c" stroke-width="2" stroke-dasharray="2 4"/>${rot(60,84,'María','#17141c')}`,36,96],
 ['Gazpacho','8402001019395',40,'1 vaso, 250 g',250,`<path fill="#e4572e" d="M34 34q0-12 12-18V6h28v10q12 6 12 18v94H34z"/><rect x="44" y="0" width="32" height="10" rx="3" fill="#17573a"/><path fill="#fffdf6" d="M34 52h52v32H34z"/>${rot(60,73,'Gazpacho','#17573a',9.5)}`,36,98]];
let lista=[];
function ticket(){$('compra').innerHTML=lista.length?lista.slice(-5).map(p=>`<li><span>${p[0]}</span><b>${miles(p[2]*p[4]/100)}</b><small>${p[3]}</small></li>`).join(''):'';$('suma').textContent=miles(lista.reduce((t,p)=>t+Math.round(p[2]*p[4]/100),0))+' kcal'}
COMPRA.forEach(p=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Escanear '+p[0]);b.innerHTML=`<svg viewBox="0 0 120 128" aria-hidden="true">${p[5]}${cod(p[1],p[6]-4,p[7],.58)}</svg>`;
 b.onclick=()=>{if(b.classList.contains('pasa'))return;b.classList.add('pasa');const l=$('laser');l.classList.remove('lee');void l.offsetWidth;l.classList.add('lee');setTimeout(()=>{if(lista.length>=5)lista=[];lista.push(p);ticket();Son.tono(2093,{dura:.11,vol:.12,tipo:'square'});for(let i=0;i<5;i++)Son.ruido({de:2600,dura:.03,vol:.16,q:2,en:.2+i*.055});isla(`${p[0]}: ${miles(p[2])} kcal por 100 g`)},quieto?0:330);setTimeout(()=>b.classList.remove('pasa'),700)};$('cinta').append(b)});

/* en seco o cocido */
const SECOS=[['Arroz','arrozcrudo','arroz','el arroz'],['Pasta','pastacruda','pasta','la pasta'],['Garbanzos','garbanzoscrudos','garbanzos','los garbanzos']];let sec=0;
function cuenco(id,k,g,s){const[c,w]=lienzo(id),m=w/2;c.fillStyle='#8f1d0d55';c.beginPath();c.roundRect(w*.05,w*.07,w*.92,w*.92,w*.1);c.fill();c.fillStyle='#fffdf6';c.beginPath();c.roundRect(w*.03,w*.02,w*.94,w*.94,w*.1);c.fill();
 elipse(c,m,m*.88,w*.37,w*.37,0,'#d8d0bd');elipse(c,m,m*.88,w*.345,w*.345,0,'#2b2633');monton(c,k,g,m,m*.88,0,w*1.15,s,[m,m*.88,w*.335]);
 c.fillStyle='#17141c';c.beginPath();c.roundRect(w*.34,w*.835,w*.32,w*.095,w*.02);c.fill();c.fillStyle='#ffd93b';c.font=`${w*.062}px Titulo`;c.textAlign='center';c.textBaseline='middle';c.fillText(g+' g',m,w*.885)}
function pesa(){const g=+$('m-peso').value,[n,a,b,art]=SECOS[sec],x=C[a].v[0],y=C[b].v[0];$('v-peso').textContent=g+' g';pinta($('m-peso'));cuenco('crudo',a,g,5);cuenco('cocido',b,g,9);$('k-crudo').textContent=miles(x*g/100)+' kcal';$('k-cocido').textContent=miles(y*g/100)+' kcal';
 $('porque').textContent=`Al cocer, ${art} ${n==='Garbanzos'?'cogen':'coge'} agua. ${g} g en seco son unos ${miles(g*x/y/5)*5||miles(g*x/y)} g en el plato. Le dices a la app cómo lo pesas y hace la cuenta.`}
SECOS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.textContent=s[0];b.setAttribute('aria-pressed',!i);b.onclick=()=>{sec=i;[...$('secos').children].forEach((q,j)=>q.setAttribute('aria-pressed',j===i));pesa()};$('secos').append(b)});$('m-peso').oninput=()=>{pesa();if(Son.cada('p',50))tic(260+$('m-peso').value*1.2,.16)};$('secos').addEventListener('click',()=>{for(let i=0;i<9;i++)Son.ruido({de:3000+Math.random()*2500,dura:.02,vol:.2,q:4,en:i*.022})});

/* racha: los mismos niveles que la app */
const NIV=[1,3,7,14,21,30,45,60,80,...Array.from({length:91},(_,i)=>100+i*10)];
function racha(){const i=+$('m-dias').value,d=NIV[i];pinta($('m-dias'));$('llama').src=`app/level${i}.png`;$('dias').textContent=miles(d)+(d===1?' día':' días');$('seguido').textContent=d===1?'seguido':'seguidos';$('m-dias').setAttribute('aria-valuetext',d+' días')}
$('m-dias').oninput=()=>{racha();if(Son.cada('r',70)){const i=+$('m-dias').value;Son.ruido({de:300+i*8,a:900+i*16,dura:.22,vol:.24,q:.7,ataque:.05});Son.tono(196*2**(i/36),{dura:.18,vol:.12,tipo:'triangle'})}};

/* cien platos */
const orden=[...Array(100).keys()],zz=azar(12);for(let i=99;i;i--){const j=Math.floor(zz()*(i+1));[orden[i],orden[j]]=[orden[j],orden[i]]}
$('cien').innerHTML='<i></i>'.repeat(100);
function aciertos(n){$('cuantos').textContent=n;orden.forEach((k,i)=>$('cien').children[k].classList.toggle('si',i<n));[...$('version').children].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n))}
$('version').onclick=e=>{const n=+e.target.dataset.n;if(n){aciertos(n);for(let i=0;i<10;i++)pop(300+i*(n>70?55:30),i*.035)}};

let ancho=0;function todo(){dibuja();pesa()}
addEventListener('resize',()=>{if(innerWidth!==ancho){ancho=innerWidth;todo()}});
racha();aciertos(73);ancho=innerWidth;
document.fonts.ready.then(()=>{pesa();sirve(0,true)});

/* el móvil que gira: de frente, por detrás y otra vez de frente con otra pantalla. Se para un rato en cada cara */
{const caja=document.getElementById('gira'),v=document.getElementById('vuelta'),et=[...document.getElementById('etapas').children];
 const pon=n=>{if(pon.n!==undefined&&pon.n!==n)Son.ruido({de:n>pon.n?300:1100,a:n>pon.n?1500:260,dura:.3,vol:.3,q:.9,ataque:.1});pon.n=n;et.forEach((e,i)=>{e.classList.toggle('ya',i===n);e.classList.toggle('fue',i<n)})};pon(0);
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){let meta=0,va=null,antes=0,corre=false;
  const mira=()=>{const r=caja.getBoundingClientRect(),H=innerHeight;meta=Math.min(1,Math.max(0,-r.top/(r.height-H)));if(!corre&&r.top<H&&r.bottom>0){corre=true;antes=performance.now();requestAnimationFrame(paso)}};
  // el giro persigue al dedo con inercia, igual a 60 que a 120 imágenes por segundo
  const paso=ms=>{const dt=Math.min(.1,Math.max(0,(ms-antes)/1000));antes=ms;if(va===null)va=meta;va+=(meta-va)*(1-Math.exp(-dt*9));
   const u=Math.min(1.9999,va*2),n=Math.floor(u),f=Math.min(1,Math.max(0,(u-n-.2)/.6)),s=f*f*f*(f*(f*6-15)+10),g=(n+s)*180;
   v.style.setProperty('--g',(-24+g+(n+s)*12).toFixed(2)+'deg');v.style.setProperty('--z',(3-Math.sin(s*Math.PI)*7).toFixed(2)+'deg');
   v.classList.toggle('otra',g>180);pon(Math.round(n+s));
   if(Math.abs(meta-va)>.0004)requestAnimationFrame(paso);else corre=false};
  addEventListener('scroll',mira,{passive:true});addEventListener('resize',mira);mira()}}
document.addEventListener('click',e=>{if(e.target.closest('summary,a.boton'))pop(330)});

/* la descarga: siempre la última versión publicada. Si esto falla, queda la que va escrita en la página */
fetch('https://raw.githubusercontent.com/pan23o/porfolio/kcalculator-avisos/avisos.json').then(r=>r.json()).then(({latest:v})=>{
 if(!/^https:\/\/github\.com\/pan23o\/porfolio\/releases\/download\/[\w.-]+\/[\w.-]+\.apk$/.test(v.url))return;
 document.querySelectorAll('.baja').forEach(a=>a.href=v.url);document.querySelectorAll('.pesa').forEach(s=>s.textContent=`Versión ${v.label}, ${Math.round(v.size/1e6)} MB`)}).catch(()=>{});

/* el déficit, con la misma cuenta que hace la app */
{const sv=$('pizza'),N=20,R=118,pt=(r,g)=>`${(r*Math.sin(g)).toFixed(1)} ${(-r*Math.cos(g)).toFixed(1)}`;let c=10;
 sv.innerHTML=Array.from({length:N},(_,i)=>{const a=i*2*Math.PI/N,b=a+2*Math.PI/N,m=(a+b)/2,q=(r,g,t,f)=>`<circle cx="${(r*Math.sin(g)).toFixed(1)}" cy="${(-r*Math.cos(g)).toFixed(1)}" r="${t}" fill="${f}"/>`;
  return`<g style="--n:${i%4};--x:${(26*Math.sin(m)).toFixed(1)}px;--y:${(-26*Math.cos(m)).toFixed(1)}px"><path d="M0 0L${pt(R,a)}A${R} ${R} 0 0 1 ${pt(R,b)}Z" fill="#c9782b"/><path d="M0 0L${pt(R-11,a)}A${R-11} ${R-11} 0 0 1 ${pt(R-11,b)}Z" fill="#fff0b8" stroke="#e8b84a" stroke-width="1.5"/>${q(i%2?86:62,m,i%2?11:8,'#d9341f')}${q(i%2?46:98,m+(i%3-1)*.05,3.6,'#17643f')}</g>`}).join('');
 const g=[...sv.children],bt=[0,5,10,15,20].map(v=>{const b=document.createElement('button');b.type='button';b.textContent=v?v+' %':'Nada';b.onclick=()=>{const antes=c;c=v;cuenta();if(v!==antes)for(let i=0;i<Math.abs(v-antes)/5;i++)pop(v>antes?420-i*50:300+i*60,i*.06)};$('deficit').append(b);return b});
 function cuenta(){pinta($('m-gastas'));const t=+$('m-gastas').value,k=Math.round(t*(1-c/100)/10)*10,kg=Math.max(.05,Math.round((t-k)*7/7700*20)/20);
  $('o-gastas').textContent=miles(t)+' kcal';$('come').textContent=miles(k)+' kcal';$('baja').textContent=c?`al día. Unos ${kg.toLocaleString('es-ES',{maximumFractionDigits:1})} kg menos por semana.`:'al día. Te quedas como estás.';
  bt.forEach((b,i)=>b.setAttribute('aria-pressed',i*5===c));g.forEach((x,i)=>x.classList.toggle('fuera',i<c/5))}
 $('m-gastas').oninput=()=>{cuenta();if(Son.cada('g',50))tic(400+($('m-gastas').value-2000)/3)};cuenta()}

/* el mismo peso en las dos apps: lo que tocas en una llega a la otra */
{const [k,t]=document.querySelectorAll('#mismo .uno'),pon=u=>u.querySelector('b').textContent=peso.toLocaleString('es-ES',{minimumFractionDigits:1})+' kg';let peso=74.5,va;pon(k);pon(t);
 $('mismo').onclick=e=>{const d=+e.target.dataset.d;if(!d)return;const de=e.target.closest('.uno'),a=de===k?t:k,n=Math.min(150,Math.max(40,peso+d/2));if(n===peso)return;peso=n;pon(de);tic(d>0?700:480);clearTimeout(va);
  const s=de===k?1:-1;if(!quieto)$('pasa').animate([{transform:`translateX(${-60*s}px) scale(.4)`,opacity:0},{opacity:1,offset:.4},{transform:`translateX(${60*s}px) scale(.4)`,opacity:0}],{duration:380,easing:'ease-in-out'});
  va=setTimeout(()=>{pon(a);a.classList.remove('llega');void a.offsetWidth;a.classList.add('llega');pop(d>0?520:360)},quieto?0:320)}}

/* la semana de Tiburón: la aleta cruza y deja cada entreno en su día */
{const DIAS=[['L','lunes',320],['M','martes',285],['X','miércoles',0],['J','jueves',360],['V','viernes',0],['S','sábado',449],['D','domingo',0]],ol=$('semana'),al=$('aleta');
 ol.innerHTML=DIAS.map(d=>`<li style="--k:${d[2]/449}">${d[2]?`<b>${d[2]}</b><i></i>`:''}<span class="dia" title="${d[1]}">${d[0]}</span></li>`).join('');
 const li=[...ol.children],T=[];let va=0;const dice=(t,k)=>{$('cuentame').textContent=t;$('gastado').textContent=miles(k)+' kcal'},suma=()=>DIAS.reduce((s,d,i)=>s+(li[i].classList.contains('ya')?d[2]:0),0),luego=(f,ms)=>T.push(setTimeout(f,quieto?0:ms));
 const para=()=>{T.splice(0).forEach(clearTimeout);cancelAnimationFrame(va);li.forEach(l=>l.classList.remove('doble'))};
 function trae(f){para();li.forEach(l=>l.classList.remove('ya'));dice('Llegan de Tiburón…',0);const an=ol.clientWidth,t0=performance.now(),dur=quieto?1:1900;let hechos=0;
  const paso=t=>{const e=Math.min(1,(t-t0)/dur),x=-60+(an+80)*e;al.style.transform=`translate(${x}px,${6+Math.sin(t/110)*3}px)`;
   while(hechos<7&&x>an*(hechos+.5)/7-23){if(DIAS[hechos][2]){li[hechos].classList.add('ya');$('gastado').textContent=miles(suma())+' kcal';if(f)pop(330+hechos*70)}hechos++}
   if(e<1)va=requestAnimationFrame(paso);else dice('Cuatro entrenos, cada uno en su día.',suma())};va=requestAnimationFrame(paso)}
 const listo=()=>{para();li.forEach((l,i)=>l.classList.toggle('ya',!!DIAS[i][2]))};
 $('hazlo').onclick=e=>{const h=e.target.dataset.h;if(!h)return;
  if(h==='trae')return trae(true);listo();
  if(h==='doble'){void ol.offsetWidth;li.forEach((l,i)=>DIAS[i][2]&&l.classList.add('doble'));dice('El reloj trae los mismos cuatro. No se suman dos veces: cuenta el de Tiburón.',suma());for(let i=0;i<4;i++)Son.tono(170,{hasta:90,dura:.12,vol:.25,en:.3+i*.03});luego(()=>Son.tono(520,{hasta:140,dura:.3,vol:.14,tipo:'triangle'}),850)}
  else{li[1].classList.remove('ya');dice('Lo borras en Tiburón y aquí se quita también, aunque sea de otro día.',suma());Son.tono(420,{hasta:110,dura:.22,vol:.2,tipo:'triangle'})}};
 dice('Pulsa y mira cómo llegan.',0);new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();trae(false)}},{threshold:.6}).observe(ol)}
