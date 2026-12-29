// ---------- modo presa: cada semana hay algo que cazar, y le quitas vida entrenando ----------
// Tampoco se guarda nada: la presa sale de la fecha y su vida, de lo que sueles entrenar. Es la misma en todos tus móviles.
const PRESAS = {
  caballa: { n: 'Caballa', el: 'la caballa', t: .5, forma: { claro: 1, brillo: .9 }, d: 'Nunca va sola: donde hay una, hay miles.' },
  barracuda: { n: 'Barracuda', el: 'la barracuda', t: .62, forma: { claro: .95, brillo: .8 }, d: 'Acelera como un disparo y luego se queda quieta.' },
  atun: { n: 'Atún rojo', el: 'el atún rojo', t: .66, forma: { claro: 1.15, brillo: .9 }, d: 'Puro músculo. Cruza un océano entero para comer.' },
  pulpo: { n: 'Pulpo', el: 'el pulpo', t: .66, f: .5, v: .7, forma: { claro: .8, brillo: .5 }, d: 'Tiene tres corazones y se escapa por cualquier rendija.' },
  raya: { n: 'Raya águila', el: 'la raya águila', t: .8, f: .15, al: 1.5, v: .6, forma: { claro: 1.1, brillo: .5 }, d: 'Vuela bajo el agua y rompe conchas con los dientes.' },
  tortuga: { n: 'Tortuga marina', el: 'la tortuga', t: .62, f: .08, al: .7, v: .55, forma: { claro: .95, brillo: .35 }, d: 'Lenta, pero su caparazón aguanta lo que le eches.' },
  rape: { n: 'Rape abisal', el: 'el rape abisal', t: .52, f: .6, v: .8, forma: { claro: 1.3, brillo: .6 }, d: 'Pesca a oscuras con su propia lámpara.' },
  orca: { n: 'Orca', el: 'la orca', jefe: 1, t: .92, f: .45, v: .7, forma: { claro: .95, brillo: .8 }, d: 'La única que se atreve con un gran blanco.' },
  calamar: { n: 'Calamar gigante', el: 'el calamar gigante', jefe: 1, t: .95, f: .5, v: .6, forma: { claro: 1, brillo: .8 }, d: 'Sus ojos son como balones y pelea con cachalotes.' },
  ictio: { n: 'Ictiosaurio', el: 'el ictiosaurio', jefe: 1, t: .92, f: .75, v: .9, forma: { claro: .95, brillo: .6 }, d: 'Mandaba en el mar cuando los dinosaurios mandaban en tierra.' },
  ballena: { n: 'Ballena jorobada', el: 'la ballena jorobada', jefe: 1, t: 1, f: .25, v: .45, forma: { claro: 1.2, brillo: .6 }, d: 'Pesa como cinco camiones y aun así salta fuera del agua.' }
}
for (const [k, p] of Object.entries(PRESAS)) Object.assign(p.forma, { ani: k, carne: 0 })

Object.assign(Logica, (L => {
  const TODAS = Object.keys(PRESAS), CHICAS = TODAS.filter(k => !PRESAS[k].jefe), JEFES = TODAS.filter(k => PRESAS[k].jefe), PRIMERA = 240, DUELO = 150
  const numSem = d => Math.round((Date.parse(d + 'T00:00Z') / 864e5 + 3) / 7)
  /** Qué toca la semana que empieza el lunes d. La primera de cada mes, un jefe. */
  const queToca = d => { const n = numSem(d); return +d.slice(8) <= 7 ? JEFES[(+d.slice(0, 4) * 12 + +d.slice(5, 7)) % JEFES.length] : CHICAS[n * 3 % CHICAS.length] }
  /** Todas las semanas desde el primer entreno. `normal` es lo que sueles hacer en una semana; `g`, lo hecho sobre eso, en %. */
  function cazas(entrenos, ej, recs, hoy = Date.now()) {
    const l = [...entrenos].sort((a, b) => a.a - b.a), por = {}, out = []; if (!l.length) l.push({ a: hoy, vacia: 1 })
    for (const w of l) if (!w.vacia) { const d = L.dia(L.lunes(w.a)), r = recs[w.id] || []; (por[d] ||= []).push({ id: w.id, t: w.t, a: w.a, x: L.come(w, ej, r), crit: new Set(r.map(x => x.e)).size }) }
    const fin = L.dia(L.lunes(hoy)), suma = d => (por[d] || []).reduce((n, g) => n + g.x, 0), previas = []
    for (let d = L.dia(L.lunes(l[0].a)); d <= fin; d = L.masDias(d, 7)) {
      const u = previas.filter(p => p.x && p.d >= L.masDias(d, -182)).slice(-8).map(p => p.x).sort((a, b) => a - b), m = u.length >> 1, normal = Math.max(60, Math.round(u.length ? u.length % 2 ? u[m] : (u[m - 1] + u[m]) / 2 : PRIMERA))
      const p = queToca(d), parada = u.length && !previas.at(-1).x, vida = Math.round(normal * (PRESAS[p].jefe ? 1.25 : 1) * (parada ? .8 : 1) / 5) * 5, x = suma(d)
      out.push({ d, p, normal, vida, x, golpes: por[d] || [], cazada: x >= vida, g: Math.min(250, Math.round(100 * x / normal)) }); previas.push({ d, x })
    }
    const col = {}; for (const s of out) if (s.cazada) (col[s.p] ||= []).push(s.d)
    return { sem: out, hoy: out.at(-1), col, n: out.filter(s => s.cazada).length }
  }
  /** Semanas ya cerradas de un duelo, desde que sois amigos, y la de ahora. */
  function duelo(mias, suyas, desde, hoy = Date.now()) {
    const h = L.dia(L.lunes(hoy)), d0 = L.dia(L.lunes(Date.parse(desde + 'T12:00'))), l = []
    for (let i = 0, d = h; i < 12 && d >= d0; i++, d = L.masDias(d, -7)) l.push({ d, yo: mias[d] || 0, el: suyas[d] || 0 })
    const c = l.slice(1).filter(s => s.yo || s.el); return { hoy: l[0] || { d: h, yo: 0, el: 0 }, antes: c, gano: c.filter(s => s.yo > s.el).length, pierdo: c.filter(s => s.yo < s.el).length }
  }
  return { queToca, cazas, duelo, DUELO }
})(Logica))

let cazC = null
const misCazas = () => { const b = miBicho(); if (cazC?.b !== b) cazC = { b, v: Logica.cazas(db.entrenos, ej, Logica.records(db.entrenos, ej)) }; return cazC.v }
const May = t => t[0].toUpperCase() + t.slice(1)
const barraV = (v, de, t) => `<div class="vidaP" role="progressbar" aria-label="${esc(t)}" aria-valuenow="${Math.max(0, v)}" aria-valuemax="${de}"><i style="width:${Math.max(0, Math.min(100, 100 * v / de))}%"></i></div>`
const diasQ = () => { const n = 7 - (new Date().getDay() + 6) % 7; return n === 1 ? 'Se va esta noche' : `Quedan ${n} días` }
const fotoP = (k, si) => `<img class="fp${si ? '' : ' no'}" alt="" loading="lazy" src="animales/foto/${k}.webp">`

// ---------- el segundo animal de la pecera ----------
const otros = {}
/** data-otro: "presa:atun" o "amigo:id". Devuelve lo que nada con tu tiburón. */
function otroDe(h) {
  const [t, id] = (h?.dataset.otro || '').split(':'); if (!t) return null
  if (t === 'presa') { const p = PRESAS[id]; Tiburon.pide(id); return otros[id] ||= { modo: 'presa', forma: p.forma, t0: p.t, f: p.f, al: p.al, v: p.v } }
  const a = amigoDe(id); if (!a) return null; const T = Logica.talla(a.xp), q = cuerpoB(T.fase, T.k, a.fuerza); Tiburon.pide(q.forma.ani); return otros[id + a.xp + a.fuerza] ||= { modo: 'rival', forma: q.forma, t0: q.t * .82, v: q.brio }
}
function ponOtro(h) {
  const c = bic.c, o = otroDe(h); if (o) o.t = Math.min(1.15, o.t0 * .62 * (c.clientWidth || 2) / (c.clientHeight || 1)); bic.N.otro(o); return o
}

// ---------- pantalla de la presa ----------
function filaPresa() {
  const s = misCazas().hoy, p = PRESAS[s.p], q = Math.max(0, s.vida - s.x)
  return `<button class="filaP" ${at('va', 'presa')}>${fotoP(s.p, 1)}<span class="t"><small>${s.cazada ? 'Presa cazada' : p.jefe ? 'Jefe del mes' : 'Presa de la semana'}</small><b>${p.n}</b>${s.cazada ? '<small>La próxima llega el lunes</small>' : barraV(q, s.vida, 'Vida de ' + p.el)}</span>${s.cazada ? '' : `<b class="num">${nf(q, 0)}</b>`}${ic('der')}</button>`
}
PANT.presa = () => {
  const c = misCazas(), s = c.hoy, p = PRESAS[s.p], q = Math.max(0, s.vida - s.x), ult = [...db.entrenos].sort((a, b) => b.a - a.a).slice(0, 8), R = ult.length ? Logica.records(db.entrenos, ej) : {}, med = ult.length ? ult.reduce((n, w) => n + Logica.come(w, ej, R[w.id]), 0) / ult.length : 80, faltan = Math.ceil(q / Math.max(20, med)), previas = c.sem.slice(0, -1).filter(x => x.x).slice(-6).reverse()
  return cab('Modo presa') + `<div class="pecera gorda" data-bicho ${s.cazada ? '' : `data-otro="presa:${s.p}"`}><div class="rot" id="rotB"><b>${p.n}</b><span>${s.cazada ? 'Cazada' : p.jefe ? 'Jefe del mes' : 'Presa de la semana'}</span></div></div>
  <div class="bloque">${s.cazada ? `<b>¡Cazada! ${esc(nomB())} se ha comido ${p.el}</b><p class="suave peq">Le has hecho ${nf(s.x, 0)} de daño y tenía ${nf(s.vida, 0)} de vida. La próxima presa llega el lunes.</p>` : `<div class="fzL"><b>Vida</b><b class="num">${nf(q, 0)} de ${nf(s.vida, 0)}</b></div>${barraV(q, s.vida, 'Vida de ' + p.el)}<p class="suave peq">${diasQ()}. ${s.x ? `Te ${faltan === 1 ? 'falta un entreno' : `faltan unos ${faltan} entrenos`} como los tuyos.` : `Con ${faltan === 1 ? 'un entreno' : `unos ${faltan} entrenos`} como los tuyos cae.`}</p>`}<p class="suave peq">${p.d}</p></div>
  ${s.golpes.length ? `<h2>Mordiscos de esta semana</h2><div class="lista">${[...s.golpes].reverse().map(g => `<button ${at('va', 'entreno', g.id)}><span class="t"><b>${esc(g.t)}</b><small>${fecha(g.a)}${g.crit ? `. Golpe crítico: ${plural(g.crit, 'récord', 'récords')}` : ''}</small></span><b class="num golpe">−${nf(g.x, 0)}</b></button>`).join('')}</div>` : ''}
  <button class="boton iz" ${at('va', 'amigos')}>${ic('perfil')}Duelos con amigos</button>
  <h2>Colección</h2><p class="suave peq" style="margin-bottom:10px">${c.n ? `${plural(c.n, 'presa cazada', 'presas cazadas')}, ${Object.keys(c.col).length} de ${Object.keys(PRESAS).length} especies.` : 'Aquí se quedan las que caces.'}</p>
  <div class="colec">${Object.entries(PRESAS).map(([k, x]) => `<button ${at('verPresa', k)} aria-label="${x.n}, ${c.col[k] ? plural(c.col[k].length, 'vez', 'veces') : 'sin cazar'}">${fotoP(k, c.col[k])}<b>${c.col[k] ? x.n : '¿?'}</b><small>${c.col[k] ? plural(c.col[k].length, 'vez', 'veces') : x.jefe ? 'Jefe' : 'Sin cazar'}</small></button>`).join('')}</div>
  ${previas.length ? `<h2>Últimas cacerías</h2><div class="lista">${previas.map(x => `<div>${fotoP(x.p, 1)}<span class="t"><b>${PRESAS[x.p].n}</b><small>Semana del ${fecha(Date.parse(x.d + 'T12:00'), { day: 'numeric', month: 'long' })}</small></span><b class="${x.cazada ? 'bien' : 'suave'}">${x.cazada ? 'Cazada' : `Escapó, ${nf(100 - 100 * x.x / x.vida, 0)} %`}</b></div>`).join('')}</div>` : ''}
  <p class="suave peq" style="margin-top:16px">Cada entreno muerde según tus series, tus kilos y tus récords. La vida de la presa se ajusta a lo que haces en una semana normal, y si se escapa no pierdes nada.</p>`
}
Object.assign(A, {
  verPresa: k => {
    const c = misCazas(), p = PRESAS[k]; if (!c.col[k]) return avisa(p.jefe ? 'Un jefe que aún no has cazado. Sale uno el primer lunes de cada mes' : 'Aún no la has cazado')
    const h = $('.pecera.gorda'); h.dataset.otro = 'presa:' + k; $('#rotB').innerHTML = `<b>${p.n}</b><span>${plural(c.col[k].length, 'vez cazada', 'veces cazada')}</span>`; ponBicho(); h.scrollIntoView({ block: 'center', behavior: quietoB() ? 'auto' : 'smooth' })
    clearTimeout(bic.v); bic.v = setTimeout(() => { if (ruta[0] === 'presa' && !dlg().open) pinta() }, 9000)
  }
})
/** Lo que ha mordido este entreno, para la pantalla de «entreno hecho». */
function muerdeCon(w) {
  const s = misCazas().hoy, g = s.golpes.find(x => x.id === w.id); if (!g) return null
  const antes = s.x - g.x, p = PRESAS[s.p]; if (antes >= s.vida) return null
  return { p: s.p, caza: s.cazada, html: `<div class="bloque golpeP">${fotoP(s.p, 1)}<span class="t"><b>${s.cazada ? `¡Cazada! Se ha comido ${p.el}` : `${nf(g.x, 0)} de daño a ${p.el}`}</b>${g.crit ? `<small class="rec">Golpe crítico por ${g.crit === 1 ? 'tu récord' : 'tus récords'}</small>` : ''}${s.cazada ? `<small>${misCazas().col[s.p].length === 1 ? 'Nueva en tu colección' : 'Otra más para tu colección'}</small>` : barraV(s.vida - s.x, s.vida, 'Vida de ' + p.el) + `<small>Le ${s.vida - s.x === 1 ? 'queda' : 'quedan'} ${nf(s.vida - s.x, 0)} de vida</small>`}</span></div>` }
}
