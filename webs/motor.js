// Motor común de las webs hechas. Lee DATOS (datos/<web>.js), aplica los ajustes y conecta WhatsApp, teléfono, mapa y redes.
// En la muestra (DATOS.demo) los envíos se enseñan; en la web del cliente se abren de verdad. Se cambia todo desde panel.html.
const pulsa = (grupo, b) => $$('[aria-pressed]', grupo).forEach(x => x.setAttribute('aria-pressed', x === b))
// Grupo de botones donde solo hay uno elegido
const elige = (caja, lista, puesto, hace, clase = 'chip') => {
  caja.replaceChildren(...lista.map(([v, t]) => {
    const b = crea('button', t, clase)
    b.setAttribute('aria-pressed', v === puesto)
    b.onclick = () => { pulsa(caja, b); hace(v) }
    return b
  }))
}

// Con ?marco es la vista previa del panel; con ?ver, la versión que ha mandado alguien en un enlace.
const ID = DATOS.id, DONDE = new URLSearchParams(location.search), MARCO = DONDE.has('marco')
if (MARCO) Object.assign(DATOS, revisa(ID, lee('borrador-' + ID, sessionStorage)).bien)
else if (DATOS.demo) {
  const TIPO = typeof TIPOS === 'undefined' ? 0 : TIPOS[ID][DONDE.get('tipo')]
  if (location.hash.startsWith('#a=')) {
    descomprime(location.hash.slice(3)).then(d => { pon('ver-' + ID, revisa(ID, d).bien, sessionStorage); return '?ver' }, () => '').then(q => location.replace(location.pathname + q))
  }
  Object.assign(DATOS, DONDE.has('ver') ? revisa(ID, lee('ver-' + ID, sessionStorage)).bien : TIPO ? {...TIPO, tipo: DONDE.get('tipo')} : borrador(ID))
}

// Colores que siempre se leen: 4,5 a 1 como mínimo
const luz = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05) }
const sobre = h => { const [o, n] = ['#17141c', '#ffffff'].sort((a, b) => contraste(b, h) - contraste(a, h)); return contraste(o, h) >= 4.5 ? o : '#000000' }
const mezcla = (a, b, n) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - n) + parseInt(b.slice(i, i + 2), 16) * n).toString(16).padStart(2, 0)).join('')
// El color de la marca, aclarado u oscurecido lo justo para usarlo de letra sobre ese fondo
const legible = (h, fondo) => { const t = sobre(fondo); let r = h; for (let n = .1; contraste(r, fondo) < 4.6 && n < 1; n += .1) r = mezcla(h, t, n); return r }
const minutos = h => h.split(':').reduce((a, x) => a * 60 + +x, 0)
const abierto = (cuando = new Date()) => {
  const m = cuando.getHours() * 60 + cuando.getMinutes(), pasa = (l, f) => l.find(([a, b]) => f(minutos(a), minutos(b) || 1440))
  // El tramo de ayer cuenta si acaba de madrugada
  return pasa(elDia(DATOS, cuando).tramos, (i, f) => m >= i && (f <= i || m < f)) || pasa(elDia(DATOS, suma(cuando, -1)).tramos, (i, f) => f <= i && m < f)
}
const sinCero = h => h.replace(/^0/, ''), tramosEn = l => l.map(t => t.map(sinCero).join(' a ')).join(' y de ')
const abre = () => {
  const ya = new Date()
  for (let i = 0; i < 60; i++) for (const [a] of elDia(DATOS, suma(ya, i)).tramos) { const f = suma(ya, i); f.setHours(...a.split(':')); if (f > ya) return `${i ? i === 1 ? 'mañana' : i < 7 ? 'el ' + DIAS[f.getDay()].toLowerCase() : 'el ' + f.toLocaleDateString('es-ES', {day: 'numeric', month: 'long'}) : ''} a las ${sinCero(a)}`.trim() }
}
const comoEstamos = () => { const t = abierto(), a = abre(); return t ? `Abierto hasta las ${sinCero(t[1]).replace(/^0:00$/, '12 de la noche')}` : a ? `Cerrado. Abrimos ${a}` : 'Cerrado' }
const hoyAbre = () => { const {tramos, motivo} = elDia(DATOS, new Date()); return tramos.length ? `Hoy, de ${tramosEn(tramos)}` : 'Hoy cerramos' + (motivo ? ': ' + motivo.toLowerCase().replace(/^./, l => motivo[0]) : '') }
// «Del 3 al 17 de agosto», «Viernes 1 de enero»
const cuandoEs = ({de, a}) => { const n = (f, m = true, s) => f.toLocaleDateString('es-ES', {weekday: s ? 'long' : undefined, day: 'numeric', month: m ? 'long' : undefined}).replace(',', ''); return de === a ? n(de, true, true).replace(/^./, l => l.toUpperCase()) : `Del ${n(de, de.getMonth() !== a.getMonth())} al ${n(a)}` }
const queHace = t => t.length ? 'de ' + tramosEn(t) : 'cerrado'
// Sin prefijo se entiende que es de España
const numero = t => { const n = t.replace(/\D/g, '').replace(/^00/, ''); return n.length === 9 ? '34' + n : n }
const telefono = () => DATOS.telefono || DATOS.whatsapp

const alPintar = []
const aplica = () => {
  const e = document.documentElement.style, [t, x, w, l] = LETRAS[DATOS.letra]
  cargaLetra(DATOS.letra)
  for (const [k, v] of Object.entries({c: DATOS.c, c2: DATOS.c2, p: DATOS.p, s: sobre(DATOS.c), s2: sobre(DATOS.c2), t: sobre(DATOS.p), ct: legible(DATOS.c, DATOS.p), cs: legible(DATOS.c, sobre(DATOS.p) === '#ffffff' ? mezcla(DATOS.p, '#ffffff', .08) : '#ffffff'), c2t: legible(DATOS.c2, DATOS.c), ft: `"${t}"`, fx: `"${x}"`, fw: w, fl: l})) e.setProperty('--' + k, v)
  $$('[data-d]').forEach(n => n.textContent = DATOS[n.dataset.d])
  $$('[data-t]').forEach(n => { if (DATOS.textos?.[n.dataset.t] !== undefined) n.textContent = DATOS.textos[n.dataset.t] })
  document.documentElement.dataset.forma = DATOS.forma || 'tecla'
  document.documentElement.dataset.tipo = DATOS.tipo || ID
  document.documentElement.dataset.luz = sobre(DATOS.p) === '#ffffff' ? 'noche' : 'dia'
  $('meta[name=theme-color]').content = DATOS.p
  document.title = tituloDe(DATOS)
  $$('.hoy-abre').forEach(n => n.textContent = hoyAbre())
  $$('.logo').forEach(caja => {
    if (DATOS.logo) { const i = new Image(); i.src = DATOS.logo; i.alt = DATOS.nombre; caja.replaceChildren(i) }
    else if (DATOS.demo) { const a = crea('a', 'Tu logo aquí'); a.href = `panel.html?web=${ID}`; caja.replaceChildren(a) }
    else caja.replaceChildren()
  })
  const si = abierto()
  $$('.esta').forEach(n => { n.textContent = n.closest('.cab') ? (si ? 'Abierto' : 'Cerrado') : comoEstamos(); n.classList.toggle('no', !si) })
  $$('.horario').forEach(u => u.replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(d => {
    const li = crea('li', '', d === new Date().getDay() ? 'hoy' : '')
    const hoy = elDia(DATOS, new Date()), raro = d === new Date().getDay() && hoy.motivo
    if (raro) li.append(crea('span', `${DIAS[d]}, ${hoy.motivo}`), crea('span', queHace(hoy.tramos).replace(/^de /, '').replace(/^c/, 'C')))
    else li.append(crea('span', DIAS[d]), crea('span', DATOS.cerrado.includes(d) ? 'Cerrado' : DATOS.tramos.map(t => t.map(sinCero).join(' a ')).join(' y ')))
    return li
  })))
  const pronto = proximos(DATOS, 60).slice(0, 6)
  $$('.fechas').forEach(u => { u.hidden = !pronto.length; $('ul', u).replaceChildren(...pronto.map(x => { const li = crea('li'), a = crea('span', cuandoEs(x)); a.append(crea('small', x.motivo)); li.append(a, crea('span', queHace(x.tramos).replace(/^./, l => l.toUpperCase()))); return li })) })
  cintas(); adorna()
  // Las conexiones: solo salen las que tienen dato
  const quita = s => s.replace(/^@/, '').trim(), red = (u, s) => u + encodeURIComponent(quita(s))
  const lazos = [
    ['WhatsApp', DATOS.whatsapp, DATOS.whatsapp && `https://wa.me/${numero(DATOS.whatsapp)}`, 'tu WhatsApp'], ['Llamar', telefono(), telefono() && `tel:+${numero(telefono())}`, 'una llamada a tu teléfono'], ['Correo', DATOS.correo, DATOS.correo && 'mailto:' + DATOS.correo, 'un correo para ti'],
    ['Cómo llegar', DATOS.direccion, DATOS.direccion && 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(DATOS.direccion), 'el mapa con el camino hasta tu puerta'],
    ['Instagram', DATOS.instagram && '@' + quita(DATOS.instagram), DATOS.instagram && red('https://www.instagram.com/', DATOS.instagram), 'tu Instagram'], ['Facebook', DATOS.facebook, DATOS.facebook && red('https://www.facebook.com/', DATOS.facebook), 'tu Facebook'],
    ['TikTok', DATOS.tiktok && '@' + quita(DATOS.tiktok), DATOS.tiktok && red('https://www.tiktok.com/@', DATOS.tiktok), 'tu TikTok'], ['Opiniones en Google', DATOS.resenas && 'Léelas', DATOS.resenas, 'tus opiniones de Google']
  ]
  $$('.lazos').forEach(c => c.replaceChildren(...lazos.filter(l => l[2]).map(([n, v, u, que]) => {
    const a = crea('a')
    a.append(ico({WhatsApp: 'chat', Llamar: 'tel', Correo: 'correo', 'Cómo llegar': 'mapa', Instagram: 'insta', Facebook: 'red', TikTok: 'video'}[n] || 'estrella'), crea('b', n), crea('span', v)); a.href = u; a.target = '_blank'; a.rel = 'noopener'
    if (DATOS.demo) a.onclick = e => { e.preventDefault(); avisa('Aquí se abre ' + que, 'En tu web, este botón va conectado con tus datos.') }
    return a
  })))
  // Botones de llamar que hay repartidos por la página
  $$('.llama').forEach(a => {
    a.hidden = !telefono()
    if (!telefono()) return
    a.href = `tel:+${numero(telefono())}`; a.replaceChildren(ico('tel'), (a.dataset.antes || '') + telefono())
    if (DATOS.demo) a.onclick = e => { e.preventDefault(); avisa('Aquí te llaman', `En el móvil, este botón marca el ${telefono()}.`) }
  })
  alPintar.forEach(f => f())
  ajustaNombre()
  document.fonts.load(`${w} 40px "${t}"`, DATOS.nombre).then(ajustaNombre, () => {})
}
// El nombre baja de tamaño hasta que ninguna palabra se parte
const ajustaNombre = () => {
  const h = $('h1'), e = document.documentElement.style
  h.classList.remove('parte')
  let n = Math.max(.4, Math.min(1, 9 / (DATOS.nombre.length || 1)))
  for (e.setProperty('--n', n); h.scrollWidth > h.clientWidth + 1 && n > .1; e.setProperty('--n', n)) n *= .94
  if (h.scrollWidth > h.clientWidth + 1) h.classList.add('parte')
}
addEventListener('resize', ajustaNombre)
document.fonts.addEventListener('loadingdone', ajustaNombre)

// Aviso y calendario
const aviso = crea('dialog', '', 'avi')
document.body.append(aviso)
const avisa = (titulo, texto, chat, fecha) => {
  const listo = crea('button', 'Entendido')
  listo.onclick = () => aviso.close()
  aviso.replaceChildren(crea('h2', titulo))
  if (chat) { const c = crea('div', '', 'chat'); c.append(crea('p', texto)); aviso.append(c) } else aviso.append(crea('p', texto))
  if (fecha) {
    const b = crea('button', 'Guardar en mi calendario', 'li'), z = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), esc = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n')
    b.onclick = () => {
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Web//ES', 'BEGIN:VEVENT', `UID:${+fecha}@web`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(fecha)}`, `DTEND:${z(new Date(+fecha + 36e5))}`, `SUMMARY:${esc(DATOS.nombre)}`, `LOCATION:${esc(DATOS.direccion)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'})); a.download = 'cita.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    }
    aviso.append(b)
  }
  aviso.append(listo)
  aviso.showModal()
}
// Todo lo que reserva, pide o pregunta un cliente pasa por aquí
const manda = (lineas, fecha) => {
  const t = lineas.filter(Boolean).join('\n')
  if (DATOS.demo) return avisa('Así te llega a tu WhatsApp', t, true, fecha)
  // Sin WhatsApp va por correo; sin correo, se pide que llamen
  if (DATOS.whatsapp) { window.open(`https://wa.me/${numero(DATOS.whatsapp)}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); avisa('Dale a enviar en WhatsApp', 'Te confirmamos por ahí mismo.', false, fecha) }
  else if (DATOS.correo) { location.href = `mailto:${DATOS.correo}?subject=${encodeURIComponent('Reserva')}&body=${encodeURIComponent(t)}`; avisa('Dale a enviar en tu correo', 'Te contestamos por ahí mismo.', false, fecha) }
  else avisa('Llámanos y te lo apuntamos', telefono() || 'Pásate por aquí y lo vemos.', false, fecha)
}

// Minutos del día en que se puede reservar, según el horario y la antelación que pide el dueño
const horasDe = (f, antes) => {
  const [cada, espera] = DATOS.citas || [30, 1, 15], pronto = Date.now() + Math.max(.5, espera) * 36e5
  return elDia(DATOS, f).tramos.flatMap(([a, b]) => { const i = minutos(a), z = minutos(b), fin = z > i ? z : z + 1440, l = []; for (let m = i; m <= fin - antes && m < 1440; m += cada) l.push(m); return l }).filter(m => { const d = new Date(f); d.setHours(0, m); return d > pronto })
}
const enHora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, 0)}`
// Días y horas según el horario de la tienda. Devuelve lo elegido: {texto, fecha}; con .pon(fecha) se elige desde fuera
const citas = (caja, antes = 45) => {
  const [, , dias] = DATOS.citas || [30, 1, 15]
  let dia, sel, rejilla, tiraDias, lista = [], puesta = ''
  const pintaHoras = () => {
    sel = null
    const horas = horasDe(dia, antes)
    elige(rejilla, horas.map(m => [m, enHora(m)]), null, m => { sel = new Date(dia); sel.setHours(Math.floor(m / 60), m % 60) })
  }
  const pinta = () => {
    const firma = JSON.stringify([DATOS.tramos, DATOS.cerrado, DATOS.festivos, DATOS.visperas, DATOS.especiales, DATOS.citas])
    if (firma === puesta) return
    puesta = firma
    const tira = crea('div', '', 'fila dias'), hoy = new Date(), l = []
    rejilla = crea('div', '', 'fila horas')
    for (let i = 0; l.length < 21 && i <= dias; i++) { const d = suma(hoy, i); if (horasDe(d, antes).length) l.push(d) }
    tiraDias = tira; lista = l
    tira.setAttribute('role', 'group'); tira.setAttribute('aria-label', 'Día'); rejilla.setAttribute('role', 'group'); rejilla.setAttribute('aria-label', 'Hora')
    tira.append(...l.map((d, i) => {
      const b = crea('button', '', 'chip')
      b.append(crea('span', d.toLocaleDateString('es-ES', {weekday: 'short'})), crea('small', d.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'})))
      b.setAttribute('aria-pressed', !i)
      b.onclick = () => { dia = d; pulsa(tira, b); pintaHoras() }
      return b
    }))
    caja.replaceChildren(...(l.length ? [tira, rejilla] : [crea('p', 'Ahora mismo no hay horas para reservar por aquí.')]))
    dia = l[0]
    if (dia) pintaHoras()
  }
  alPintar.push(pinta)
  const pon = f => {
    const i = lista.findIndex(d => diaDe(d) === diaDe(f)), b = tiraDias?.children[i]
    if (!b) return
    b.click(); b.scrollIntoView({block: 'nearest', inline: 'center'})
    const h = [...rejilla.children].find(x => x.textContent === enHora(f.getHours() * 60 + f.getMinutes()))
    h?.click(); if (h) rejilla.scrollTop = h.offsetTop - rejilla.offsetTop - 60
  }
  return Object.assign(() => sel && {fecha: sel, texto: `${sel.toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'})}, a las ${sel.toLocaleTimeString('es-ES', {hour: 'numeric', minute: '2-digit'})}`}, {pon})
}

// Foto de portada. Sin foto, o si no carga, sale un dibujo del oficio con los colores del negocio.
const DIBUJO = {restaurante: 'menu', bar: 'cerveza', cafeteria: 'cafe', pizzeria: 'pizza', marisqueria: 'barca', barberia: 'tijeras', peluqueria: 'peine', unas: 'unas', masajes: 'masaje', tatuajes: 'tinta', mascotas: 'perro', gimnasio: 'clases', yoga: 'yoga', baile: 'baile', lucha: 'lucha', academia: 'idioma'}
const portada = src => $$('.portada').forEach(i => {
  const pone = () => { i.hidden = true; if (!$('.dibujo', i.parentElement)) { const d = crea('div', '', 'dibujo'); d.setAttribute('aria-hidden', 'true'); d.append(ico(DIBUJO[DATOS.tipo] || DIBUJO[ID])); i.after(d) } }
  if (!src) return pone()
  i.hidden = false; i.onerror = pone; i.src = src
})
const fotos = caja => {
  const l = (DATOS.fotos || []).filter(Boolean), s = caja.closest('section'), quita = c => { c.remove(); s.hidden = !caja.childElementCount }
  if (!l.length) { s.hidden = true; return }
  caja.replaceChildren(...l.map((f, n) => {
    const b = crea('button'), i = new Image(); i.alt = ''; i.loading = 'lazy'; i.onerror = () => quita(b); i.src = f
    b.setAttribute('aria-label', `Ver la foto ${n + 1}`); b.append(i)
    b.onclick = () => { const g = new Image(), x = crea('button', 'Cerrar', 'b'); g.src = f; g.alt = ''; visor.replaceChildren(g, x); x.onclick = () => visor.close(); visor.showModal() }
    return b
  }))
}
const visor = crea('dialog', '', 'visor'); visor.setAttribute('aria-label', 'Foto'); visor.onclick = e => e.target === visor && visor.close(); document.body.append(visor)

// Avisos de arriba: el que escribe el dueño, la felicitación de la época y los cierres que vienen
const cintas = () => {
  const caja = $('.cintas'), hoy = diaDe(new Date()), [texto, hasta] = DATOS.cartel || ['', ''], ep = epocaAhora(), l = []
  if (texto && (!hasta || hasta >= hoy)) l.push(['aviso', texto])
  for (const x of proximos(DATOS, 10).slice(0, 3)) l.push(['reloj', `${diaDe(x.de) === hoy && x.de === x.a ? 'Hoy' : cuandoEs(x)}, ${x.motivo}: ${queHace(x.tramos)}`])
  if (ep?.[3]) l.push([ep[0] === 'amor' ? 'masaje' : 'epoca', ep[3]])
  caja.hidden = !l.length
  caja.replaceChildren(...l.map(([i, t]) => { const p = crea('p'); p.append(ico(i), crea('span', t)); return p }))
}
// En la muestra y en el panel se puede ver cualquier época sin esperar a que llegue
const epocaAhora = () => { const v = DONDE.get('epoca'); return v && (MARCO || DATOS.demo) && EPOCAS[v] ? (DATOS.epocas || []).find(e => e[0] === v) || [v, ...EPOCAS[v].slice(1)] : epocaDe(DATOS) }
// Guirnalda que cuelga de la cabecera: bombillas, corazones, farolillos…
const CUELGA = {
  navidad: c => `<rect x="-4" y="0" width="8" height="7" rx="2" fill="#3b3b45"/><path class="luce" d="M0 5c7 5 8 14 0 20-8-6-7-15 0-20z" fill="${c}"/>`,
  amor: c => `<path d="M0 26C-15 15-11 5-5 5c3 0 5 3 5 5 0-2 2-5 5-5 6 0 10 10-5 21z" fill="${c}"/>`,
  feria: c => `<rect x="-5" y="1" width="10" height="4" fill="#3b3b45"/><circle cy="16" r="12" fill="${c}"/><path d="M-11 12h22M-12 17h24M-10 22h20" stroke="#fff8" stroke-width="2"/><path d="M-3 28v7M0 28v9M3 28v7" stroke="${c}" stroke-width="2"/>`,
  verano: c => `<path d="M-13 0h26L0 27z" fill="${c}"/>`,
  halloween: c => `<path d="M-2 1h4v6h-4z" fill="#4c7a34"/><ellipse cy="17" rx="14" ry="11" fill="#ff7a1a"/><path d="M-8 15l3-5 3 5zM2 15l3-5 3 5zM-8 19q8 7 16 0l-3 1-2 3-3-3-3 3-2-3z" fill="#2a1405"/>`,
  ofertas: c => `<g transform="rotate(12)"><path d="M-10 9L0 2l10 7v21h-20z" fill="${c}"/><circle cy="10" r="2.500" fill="#0008"/><path d="M-5 25l10-9" stroke="#0009" stroke-width="2"/></g>`
}
const adorna = () => {
  const ep = epocaAhora(), g = $('.guirnalda'), k = ep?.[0]
  g.hidden = !k
  if (!k) return
  const W = innerWidth, n = Math.max(5, Math.round(W / 74)), paso = W / n, col = k === 'navidad' ? ['#ffd45e', '#ff5a5a', '#5ee39a', '#7cc7ff'] : k === 'amor' ? ['#ff5a7d', '#ffb3c4'] : k === 'feria' ? ['#e2382f', '#ffffff', '#2f9e4f'] : [DATOS.c, '#ffd45e', DATOS.c2]
  g.innerHTML = `<svg width="${W}" height="66" viewBox="0 0 ${W} 66"><path d="M0 4${Array.from({length: n}, () => `q${paso / 2} 26 ${paso} 0`).join('')}" fill="none" stroke="#3b3b45" stroke-width="2.500"/>${Array.from({length: n}, (_, i) => `<g transform="translate(${(i + .5) * paso} 16)"><g class="cuelga" style="--i:${i % 7}">${CUELGA[k](col[i % col.length])}</g></g>`).join('')}</svg>`
}
addEventListener('resize', () => adorna())

// Partes que comparten las tres webs: lo que tenemos, vales, preguntas y dónde estamos
const comunes = () => {
  $('.tenemos')?.replaceChildren(...(DATOS.tenemos || []).map(k => { const li = crea('li'); li.append(ico(TENEMOS[k][1]), TENEMOS[k][0]); return li }))
  $$('.tenemos').forEach(u => u.hidden = !u.childElementCount)
  const r = $('#regalo'), importes = DATOS.vales || []
  if (importes.length) {
    r.innerHTML = '<div class="in vale-in"><div><h2 data-t="regalo">Regala un vale</h2><p data-t="regalotexto"></p><div class="vale" aria-hidden="true"><b></b><strong></strong><p><span>Para</span><i></i></p><p><span>De</span><i></i></p></div></div><div class="reserva"><div><h3>¿De cuánto?</h3><div class="fila importes" role="group" aria-label="Importe"></div></div><div class="par"><label class="dato">Para quién<input maxlength="40" autocomplete="off"></label><label class="dato">De parte de<input maxlength="40" autocomplete="name"></label></div><p class="falta" role="alert"></p><button type="button" class="b"><i data-i="regalo"></i>Pedir el vale</button><p class="priva">No se paga aquí. Te contestamos para decirte cómo recogerlo.</p></div></div>'
    let cuanto = importes[Math.min(1, importes.length - 1)]
    const [para, de] = $$('input', r), ve = () => { $('.vale b', r).textContent = DATOS.nombre; $('.vale strong', r).textContent = euros(cuanto); $$('.vale i', r).forEach((e, i) => e.textContent = [para, de][i].value.trim() || '…') }
    elige($('.importes', r), importes.map(v => [v, euros(v)]), cuanto, v => { cuanto = v; ve() })
    r.oninput = ve; alPintar.push(ve)
    $('.b', r).onclick = () => {
      const p = para.value.trim(), q = de.value.trim()
      $('.falta', r).textContent = !p ? 'Escribe para quién es.' : !q ? 'Escribe de parte de quién.' : ''
      if (!p || !q) return (p ? de : para).focus()
      manda(['Hola, quiero un vale regalo.', `De ${euros(cuanto)}.`, `Para ${p}, de parte de ${q}.`])
    }
  } else r.hidden = true
  const q = $('#dudas'), l = DATOS.dudas || []
  q.hidden = !l.length
  q.innerHTML = '<div class="in"><h2 data-t="dudas">Preguntas</h2><div class="dudas"></div></div>'
  $('.dudas', q).append(...l.map(([a, b]) => { const x = crea('details'), s = crea('summary', a); s.append(ico('mas')); x.append(s, crea('p', b)); return x }))
  $('#donde').innerHTML = '<div class="in donde"><div><h2 data-t="donde">Dónde estamos</h2><p class="calle" data-d="direccion"></p><p class="esta"></p><ul class="horario"></ul><div class="fechas"><h3>Días especiales</h3><ul></ul></div></div><div><div class="lazos"></div><button type="button" class="b dos comparte"><i data-i="compartir"></i>Compartir esta web</button></div></div>'
  $('.comparte').onclick = async () => {
    const url = location.origin + location.pathname
    try { navigator.share ? await navigator.share({title: DATOS.nombre, url}) : (await navigator.clipboard.writeText(url), avisa('Enlace copiado', 'Pégalo donde quieras.')) } catch (e) { if (e.name !== 'AbortError') avisa('Copia este enlace', url) }
  }
}
// Orden y partes escondidas. Se mueven de verdad, para que el teclado y los lectores sigan el mismo orden.
const ordena = () => {
  const todas = Object.keys(SECCIONES[ID]), orden = [...new Set([...(DATOS.orden || []), ...todas])].filter(k => todas.includes(k)), m = $('main')
  orden.forEach(k => m.append($('#' + k)))
  ;(DATOS.ocultas || []).forEach(k => { const s = $('#' + k); if (s && todas.includes(k)) s.hidden = true })
  $$('a[href^="#"]').forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s?.hidden || s?.closest('section[hidden]')) a.hidden = true })
}
// En el móvil el menú va abajo, con dibujos, como en una aplicación
const dock = () => {
  const n = crea('nav', '', 'dock'); n.setAttribute('aria-label', 'Menú')
  n.append(...$$('.cab nav a:not([hidden])').slice(0, 5).map(a => { const x = a.cloneNode(true); x.className = a.classList.contains('b') ? 'si' : ''; const c = $('[data-corto]', x) || x; if (c.dataset?.corto) { c.textContent = c.dataset.corto; c.removeAttribute('data-t') } return x }))
  document.body.append(n)
  const ve = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) $$('a', n).forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id)) }), {rootMargin: '-45% 0px -50%'})
  $$('a', n).forEach(a => { const s = $(a.hash); s && ve.observe(s) })
}

const barra = () => {
  document.body.classList.add('demo')
  const b = crea('div', '', 'mu'), q = DONDE.get('tipo') ? '&tipo=' + encodeURIComponent(DONDE.get('tipo')) : ''
  b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Muestra')
  b.innerHTML = `<a href="../#webs" aria-label="Volver a la página de Iván"></a><span>Es una muestra</span><a class="aj" href="panel.html?web=${ID}${q}">Editarla</a><a class="si" href="../?plantilla=${ID}#contacto">La quiero<i>, 220&nbsp;€</i></a>`
  b.firstChild.append(ico('atras')); $('.aj', b).prepend(ico('editar'))
  document.body.prepend(b)
}

// Cada web llama a arranca() cuando ya ha montado lo suyo
const arranca = () => {
  comunes()
  ordena()
  portada(DATOS.portada)
  $$('.fotos').forEach(fotos)
  $$('[data-i]').forEach(e => e.replaceWith(ico(e.dataset.i)))
  // Lo que se desliza con el dedo también se puede mover con el teclado
  $$('.cintas, .tenemos').forEach(e => e.tabIndex = 0)
  dock()
  if (DATOS.demo && !MARCO) barra()
  aplica()
}
