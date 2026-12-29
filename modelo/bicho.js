// ---------- tu tiburón: crece con lo que levantas y pierde fuerza los días que fallas ----------
// No se guarda nada de él: sale entero de los entrenos, así que es el mismo en todos tus móviles.
Object.assign(Logica, (L => {
  const FASES = [{ n: 'Bebé', xp: 0, m: .4 }, { n: 'Cría', xp: 500, m: 1.2 }, { n: 'Joven', xp: 2500, m: 2.4 }, { n: 'Gran blanco', xp: 10000, m: 3.8 }, { n: 'Megalodón', xp: 26000, m: 10 }, { n: 'Mosasaurio', xp: 60000, m: 15 }]
  const SUBE = 8, BAJA = 6, SUELO = 10
  const mas = (d, n) => { const f = new Date(d + 'T12:00'); f.setDate(f.getDate() + n); return L.dia(+f) }, dow = d => (new Date(d + 'T12:00').getDay() + 6) % 7 + 1
  /** Lo que alimenta un entreno: series, kilos y récords. Con tope, para que un número mal puesto no lo dispare. */
  const come = (w, ej, rec = []) => { const r = L.resumen(w, ej); return Math.round(Math.min(600, r.series * 5 + r.vol / 100) + Math.min(5, new Set(rec.map(x => x.e)).size) * 15) }
  /** Fase con decimales (2,4 = cazador, a un 40 % de la siguiente) y metros. */
  function talla(xp) {
    let i = FASES.length - 1; while (i && xp < FASES[i].xp) i--
    const a = FASES[i], b = FASES[i + 1], k = b ? (xp - a.xp) / (b.xp - a.xp) : 0
    return { fase: i, k, m: b ? a.m + (b.m - a.m) * k : Math.min(20, a.m + Math.log2(xp / a.xp) * 1.5) }
  }
  /** Días de descanso que valían ese día: [1..7], o undefined si aún no se han elegido. */
  const libreEl = (aj, d) => (aj.libres || []).filter(x => x.d <= d).at(-1)?.l
  /** Fuerza de 0 a 100, día a día. Sin descansos elegidos, cada semana hay tantos días libres como deje la meta. */
  function bicho(entrenos, ej, recs, aj, hoy = Date.now()) {
    const l = [...entrenos].sort((a, b) => a.a - b.a), por = {}; let xp = 0
    for (const w of l) { const x = come(w, ej, recs[w.id]), d = L.dia(w.a); xp += x; por[d] = (por[d] || 0) + x }
    const H = L.dia(hoy), dias = [], suel = new Set(aj.sueltos || []); let f = 50, gast = 0
    if (l.length) for (let d = L.dia(l[0].a); d <= H; d = mas(d, 1)) {
      const s = dow(d); if (s === 1) gast = 0
      let e; if (por[d]) { e = 'si'; f = Math.min(100, f + SUBE) }
      else if (suel.has(d)) e = 'libre'
      else { const q = libreEl(aj, d); e = q ? q.includes(s) ? 'libre' : 'falta' : ++gast <= 7 - (aj.meta || 3) ? 'libre' : 'falta'; if (d === H) { if (e === 'falta') e = 'hoy' } else if (e === 'falta') f = Math.max(SUELO, f - BAJA) }
      dias.push({ d, e, f })
    }
    return { xp, ...talla(xp), fuerza: f, dias, hoy: dias.at(-1)?.e, quedan: Math.max(0, 7 - (aj.meta || 3) - gast) }
  }
  return { FASES, come, talla, bicho, libreEl, BAJA }
})(Logica))

const mBicho = m => m < 1 ? `${nf(m * 100, 0)} cm` : `${nf(m, m < 10 ? 2 : 1)} m`
const comoEsB = m => m < 1 ? 'Cabe en una bañera' : m < 2 ? 'Como una persona tumbada' : m < 4 ? 'Como una barca pequeña' : m < 6 ? 'Más largo que un coche' : m < 10 ? 'Como una furgoneta larga' : m < 15 ? 'Como un autobús' : 'Más largo que un autobús'
const animoB = f => f >= 85 ? 'A tope' : f >= 60 ? 'Fuerte' : f >= 35 ? 'Aguanta' : f > 10 ? 'Flojo' : 'Dormido'
const nomB = () => db.ajustes.bicho || 'Tu tiburón'
let bicC = null
function miBicho() {                                                              // pinta() es frecuente y los récords cuestan: solo se rehace si algo cambia
  const k = db.entrenos.length + '|' + db.entrenos.reduce((n, w) => n + w.b % 1e7 + w.ej.reduce((m, x) => m + x.s.reduce((q, s) => q + (s.kg || 0) * 7 + (s.r || 0) * 3 + (s.seg || 0) + (s.t ? 1 : 0), x.s.length), 0), 0) + JSON.stringify([db.ajustes.libres, db.ajustes.sueltos, db.ajustes.meta]) + Logica.dia(Date.now())
  if (bicC?.k !== k) bicC = { k, v: Logica.bicho(db.entrenos, ej, Logica.records(db.entrenos, ej), db.ajustes) }
  return bicC.v
}
// ---------- cómo se ve: cada fase tiene su cuerpo y la fuerza lo llena o lo deja en los huesos ----------
const CUERPOS = [
  { ani: 'whaler', boca: .4, t: .8, fino: 1, cria: 1, claro: .85, lomo: .75, gris: .45, tinte: [1, 1, 1], fiera: 0 }, { ani: 'whaler', boca: .4, t: .86, fino: 1, cria: .45, claro: .75, lomo: .9, gris: .4, tinte: [.98, 1, 1.02], fiera: 0 }, { ani: 'whaler', boca: .4, t: .9, fino: 1.1, claro: .65, lomo: 1, gris: .4, tinte: [.92, 1, 1.08], fiera: .1 },
  { ani: 'blanco', t: .88, fino: 1, claro: .78, lomo: .3, gris: .2, tinte: [.96, 1, 1.03], fiera: .35 }, { ani: 'creto', t: .93, fino: 1.06, claro: .95, gris: .6, tinte: [.93, 1, 1.05], fiera: .8 }, { ani: 'tylo', t: .98, fino: 1, claro: .8, gris: .75, liso: .5, tinte: [.72, 1, 1.18], fiera: 1 }]
function cuerpoB(fase, k, f) {
  const a = CUERPOS[fase], b = CUERPOS[fase + 1] || a, x = (p, q) => p + (q - p) * k * .6, d = 1 - f / 100
  return { t: a.t + (b.t - a.t) * k * .6, brio: .35 + .75 * f / 100, forma: { ani: a.ani, boca: a.boca, gordo: .05 * f / 100 - .3 * Math.pow(d, 1.3), fino: a.ani === b.ani ? x(a.fino, b.fino) : a.fino, claro: a.ani === b.ani ? x(a.claro, b.claro) : a.claro, cria: a.cria && x(a.cria, b.cria || 0), gris: a.gris, liso: a.liso, lomo: a.lomo, tinte: a.tinte, fiera: x(a.fiera, b.fiera) * (1 - d * .6), palido: Math.pow(d, 1.4) } }
}
const bic = { c: null, N: null }
const quietoB = () => matchMedia('(prefers-reduced-motion:reduce)').matches
function vista(fase, k, f) { const q = cuerpoB(fase, k, f); Tiburon.pide(q.forma.ani); if (k > .8) Tiburon.pide(CUERPOS[fase + 1]?.ani); const c = bic.c; bic.N?.talla((bic.o ? .6 : 1) * Math.min(1.65, q.t * 1.26 * (c?.clientWidth || 2) / (c?.clientHeight || 1))); bic.N?.forma(q.forma, q.brio); bic.N?.hondo(f <= 10 ? .7 : 0) }
/** Un solo lienzo para toda la app: se muda al hueco que haya en pantalla. */
function ponBicho() {
  const h = (dlg().open && dlg().querySelector('[data-bicho]')) || $('#vista [data-bicho]'); if (!h) return cuidaBicho()
  if (!bic.c) {
    const c = bic.c = document.createElement('canvas'); c.className = 'bicho3'; c.setAttribute('aria-hidden', 'true'); h.append(c)
    try { bic.N = Nado(c) } catch { bic.N = null }
    if (!bic.N) c.remove()
    c.addEventListener('webglcontextlost', () => { bic.N?.para(); bic.N = null; c.remove(); bic.c = null })
    const va = e => { const r = c.getBoundingClientRect(); bic.N?.sigue((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2) }
    c.addEventListener('pointerdown', e => { va(e); N?.vibra(18); bic.N?.muerde(); clearTimeout(bic.s); bic.s = setTimeout(() => bic.N?.sigue(), 1600) }); c.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') va(e) })
  } else if (bic.N && bic.c.parentNode !== h) h.append(bic.c)
  if (!bic.N) return h.classList.add('sin3')
  bic.N.mide(); const b = miBicho(); bic.o = ponOtro(h); if (!bic.anim) vista(b.fase, b.k, b.fuerza); cuidaBicho()
}
/** Solo se mueve cuando se ve: entrenando o detrás de un diálogo no gasta batería. */
function cuidaBicho() {
  if (!bic.N) return
  const ve = bic.c.isConnected && !document.hidden && !$('#wrap').classList.contains('on') && !$('#hoja').classList.contains('on') && (!dlg().open || dlg().contains(bic.c))
  if (ve && quietoB()) { bic.N.para(); bic.N.foto() } else ve ? bic.N.anda() : bic.N.para()
}
document.addEventListener('visibilitychange', () => cuidaBicho())
addEventListener('animal', () => { if (quietoB()) cuidaBicho() }) // sin movimiento solo hay una foto: se repite al llegar el animal
/** De una medida a otra, pasando por las fases que haya en medio. */
function crecer(de, a, ms, cada, fin) {
  const t0 = performance.now(), yo = bic.anim = {}; let fase = Logica.talla(de.xp).fase
  const paso = t => {
    if (bic.anim !== yo) return; const q = quietoB() ? 1 : Math.min(1, Math.max(0, (t - t0) / ms)), s = q * q * (3 - 2 * q), xp = de.xp + (a.xp - de.xp) * s, T = Logica.talla(xp), f = de.f + (a.f - de.f) * s
    vista(T.fase, T.k, f); cada?.(T, f, s); if (T.fase > fase) { fase = T.fase; evoluciona(T.fase) }
    if (q < 1) requestAnimationFrame(paso); else { bic.anim = null; cuidaBicho(); fin?.() }
  }; requestAnimationFrame(paso)
}
function evoluciona(f) { const h = bic.c?.parentNode; if (h) { h.classList.remove('evo'); void h.offsetWidth; h.classList.add('evo') } bic.N?.muerde(); N?.vibra(f > 3 ? 90 : 45) }

// ---------- dónde sale ----------
const barraF = f => `<div class="fuerzaB ${f < 35 ? 'baja' : ''}" role="progressbar" aria-label="Fuerza" aria-valuenow="${f}" aria-valuemax="100"><i style="width:${f}%"></i></div>`
function estadoB(b) {
  if (!db.entrenos.length) return 'Haz tu primer entreno y empezará a crecer.'
  if (b.hoy === 'si') return 'Hoy ya ha comido.'
  if (b.hoy === 'hoy') return b.fuerza > 10 ? `Tiene hambre. Si hoy no entrenas, pierde ${Math.min(Logica.BAJA, b.fuerza - 10)} de fuerza.` : 'Está dormido. Un entreno lo despierta.'
  return Logica.libreEl(db.ajustes, Logica.dia(Date.now())) || (db.ajustes.sueltos || []).includes(Logica.dia(Date.now())) ? 'Hoy descansa. No pierde fuerza.' : b.quedan ? `Si hoy descansas no pierde fuerza. Esta semana te ${b.quedan === 1 ? 'queda 1 día libre' : `quedan ${b.quedan} días libres`} más.` : 'Si hoy descansas no pierde fuerza, pero es tu último día libre de la semana.'
}
function tarjetaBicho() {
  const b = miBicho()
  return `<div class="bichoT"><div class="pecera" data-bicho ${db.entrenos.length && !misCazas().hoy.cazada ? `data-otro="presa:${misCazas().hoy.p}"` : ''}></div><button ${at('va', 'bicho')}><span class="t"><b>${esc(nomB())}</b><small>${Logica.FASES[b.fase].n}, ${mBicho(b.m)}</small></span><span class="fz"><small>Fuerza <b class="num">${b.fuerza}</b></small>${barraF(b.fuerza)}</span>${ic('der')}<small class="hoyB">${estadoB(b)}</small></button>${db.entrenos.length ? filaPresa() : ''}${filaDuelo()}</div>`
}
const L7 = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], N7 = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
PANT.bicho = () => {
  const b = miBicho(), s = Logica.FASES[b.fase + 1], hoy = Logica.dia(Date.now()), lib = Logica.libreEl(db.ajustes, hoy), dd = b.dias.slice(-14), E = { si: 'Entreno', libre: 'Descanso', falta: 'Fallado', hoy: 'Hoy' }
  return cab(esc(nomB()), `<button class="redondo" ${at('nomBicho')} aria-label="Cambiar el nombre">${ic('nota')}</button>`) + `<div class="pecera gorda" data-bicho><div class="rot" id="rotB"><b>${Logica.FASES[b.fase].n}</b><span class="num">${mBicho(b.m)}</span></div></div>
  <div class="bloque"><div class="fzL"><b>${animoB(b.fuerza)}</b><b class="num">Fuerza ${b.fuerza} de 100</b></div>${barraF(b.fuerza)}<p class="suave peq">${estadoB(b)}</p></div>
  <div class="bloque"><div class="fzL"><b>${s ? `Siguiente: ${s.n}` : 'Fase máxima'}</b>${s ? `<b class="num">${nf(b.k * 100, 0)} %</b>` : ''}</div>${s ? `<div class="fuerzaB crece"><i style="width:${b.k * 100}%"></i></div>` : ''}<p class="suave peq">${comoEsB(b.m)}. Crece con tus series, tus kilos y tus récords, y lo que crece no se pierde.</p>${db.entrenos.length > 1 ? `<button class="boton" ${at('crecio')}>${ic('play')}Ver cómo ha crecido</button>` : ''}</div>
  <h2>Fases</h2><div class="fases">${Logica.FASES.map((f, i) => `<button class="${i === b.fase ? 'on' : i > b.fase ? 'no' : ''}" ${at('verFase', i)}><b>${f.n}</b><small class="num">Desde ${mBicho(f.m)}</small></button>`).join('')}</div>
  <h2>Días de descanso</h2><p class="suave peq" style="margin-bottom:10px">${lib ? 'Esos días no pierde fuerza. Los demás que no entrenes, un poco.' : `Aún no has elegido. Mientras, tienes ${plural(7 - (db.ajustes.meta || 3), 'día libre', 'días libres')} a la semana, según tu meta.`}</p>
  <div class="dias7" role="group" aria-label="Días de descanso">${L7.map((l, i) => `<button class="${lib?.includes(i + 1) ? 'on' : ''}" aria-pressed="${!!lib?.includes(i + 1)}" aria-label="${N7[i]}" ${at('libre', i + 1)}>${l}</button>`).join('')}</div>
  ${dd.length ? `<h2>Últimas dos semanas</h2><p class="suave peq" style="margin-bottom:10px">¿Malo o de vacaciones? Toca un día sin entreno para marcarlo como descanso.</p><div class="dias14">${dd.map(x => { const su = (db.ajustes.sueltos || []).includes(x.d), t = fecha(Date.parse(x.d + 'T12:00'), { weekday: 'long', day: 'numeric' }); return `<button class="${x.e}" ${x.e === 'si' || x.e === 'libre' && !su ? 'disabled' : at('suelto', x.d)} aria-label="${t}: ${E[x.e]}"><small>${L7[(new Date(x.d + 'T12:00').getDay() + 6) % 7]}</small><i>${x.e === 'si' ? ic('ok') : ''}</i><b class="num">${+x.d.slice(8)}</b></button>` }).join('')}</div><p class="suave peq leyB"><span class="si"><i></i>Entreno</span><span class="libre"><i></i>Descanso</span><span class="falta"><i></i>Fallado</span></p>` : ''}`
}
const rotulo = (T, x) => { const r = $('#rotB'); if (r) r.innerHTML = `<b>${x || Logica.FASES[T.fase].n}</b><span class="num">${mBicho(T.m)}</span>` }
Object.assign(A, {
  verFase: i => { const f = Logica.FASES[i], b = miBicho(); bic.anim = null; clearTimeout(bic.v); vista(+i, 0, 100); if (quietoB()) cuidaBicho(); rotulo({ fase: +i, m: f.m }); $('.pecera.gorda')?.scrollIntoView({ block: 'center', behavior: quietoB() ? 'auto' : 'smooth' }); evoluciona(+i); bic.v = setTimeout(() => { if (ruta[0] === 'bicho' && !bic.anim) { vista(b.fase, b.k, b.fuerza); rotulo(b); cuidaBicho() } }, 6000) },
  crecio: () => {
    const b = miBicho(), l = [...db.entrenos].sort((x, y) => x.a - y.a), R = Logica.records(db.entrenos, ej); let s = 0; const ac = l.map(w => [s += Logica.come(w, ej, R[w.id]), w.a]); clearTimeout(bic.v)
    $('.pecera.gorda').scrollIntoView({ block: 'center' }); crecer({ xp: 0, f: 100 }, { xp: b.xp, f: 100 }, 3000 + b.fase * 1100, (T, f, q) => rotulo(T, fecha((ac.find(x => x[0] >= b.xp * q) || ac.at(-1))[1], { month: 'long', year: 'numeric' })), () => { rotulo(b); vista(b.fase, b.k, b.fuerza) })
  },
  libre: n => {
    n = +n; const hoy = Logica.dia(Date.now()), q = Logica.libreEl(db.ajustes, hoy) || [], l = q.includes(n) ? q.filter(x => x !== n) : [...q, n].sort(); if (l.length > 6) return avisa('Deja al menos un día para entrenar')
    db.ajustes.libres = [...(db.ajustes.libres || []).filter(x => x.d < hoy), { d: hoy, l }].slice(-40); db.ajustes.meta = 7 - l.length; guarda(1); marchaNativa(); pinta()
  },
  suelto: d => { const s = db.ajustes.sueltos || []; db.ajustes.sueltos = s.includes(d) ? s.filter(x => x !== d) : [...s, d].sort().slice(-200); guarda(1); pinta() },
  nomBicho: () => abre(`<h2>¿Cómo se llama?</h2><label class="campo"><span>Nombre del tiburón</span><input id="nbi" maxlength="20" value="${esc(db.ajustes.bicho || '')}"></label><button class="boton p" ${at('okBicho')}>Guardar</button><button class="boton lim" ${at('cierra')}>Cancelar</button>`),
  okBicho: () => { db.ajustes.bicho = $('#nbi').value.trim().slice(0, 20); guarda(1); cierra(); pinta() }
})
/** Al acabar un entreno: se le ve crecer lo que ha crecido con él. */
function creceCon(w) {
  const b = miBicho(), g = Logica.come(w, ej, Logica.records(db.entrenos, ej)[w.id]), a = Logica.talla(b.xp - g), h = b.dias.find(x => x.d === Logica.dia(w.a)), otra = db.entrenos.some(x => x !== w && Logica.dia(x.a) === Logica.dia(w.a)), f0 = b.hoy === 'si' && !otra ? (b.dias.at(-2)?.f ?? 50) : b.fuerza, evo = b.fase > a.fase, mu = muerdeCon(w), cm = Math.max(1, Math.round((b.m - a.m) * 100))
  return {
    html: `<div class="pecera" data-bicho ${mu ? `data-otro="presa:${mu.p}"` : ''}><div class="rot" id="rotB"><b>${Logica.FASES[a.fase].n}</b><span class="num">${mBicho(a.m)}</span></div></div><p class="crecio"><b>${evo ? `${esc(nomB())} ha evolucionado: ${Logica.FASES[b.fase].n}` : `${esc(nomB())} ha crecido ${nf(cm, 0)} cm`}</b>${b.fuerza > f0 ? ` <span class="suave">Fuerza +${b.fuerza - f0}</span>` : ''}</p>${mu ? mu.html : ''}`,
    anima: () => { bic.anim = {}; ponBicho(); vista(a.fase, a.k, f0); const yo = bic.anim; setTimeout(() => { if (bic.anim !== yo || !dlg().open) { if (bic.anim === yo) bic.anim = null; return } if (mu && bic.o) bic.N?.caza(mu.caza); if (!evo || mu) bic.N?.muerde(); crecer({ xp: b.xp - g, f: f0 }, { xp: b.xp, f: b.fuerza }, 2200, T => rotulo(T), () => rotulo(b)) }, 700) }
  }
}
// al cerrar un diálogo el tiburón vuelve a su sitio
setTimeout(() => dlg()?.addEventListener('close', () => { if (bic.c && !bic.c.isConnected || dlg().contains(bic.c)) bic.anim = null; ponBicho() }))
