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
  if (location.hash.startsWith('#a=')) {
    descomprime(location.hash.slice(3)).then(d => { pon('ver-' + ID, revisa(ID, d).bien, sessionStorage); return '?ver' }, () => '').then(q => location.replace(location.pathname + q))
  }
  Object.assign(DATOS, DONDE.has('ver') ? revisa(ID, lee('ver-' + ID, sessionStorage)).bien : borrador(ID))
}

const sobre = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r * .299 + g * .587 + b * .114 > 145 ? '#17141c' : '#ffffff' }
const minutos = h => h.split(':').reduce((a, x) => a * 60 + +x, 0)
const abierto = (cuando = new Date()) => {
  const m = cuando.getHours() * 60 + cuando.getMinutes(), hoy = cuando.getDay(), ayer = (hoy + 6) % 7
  return DATOS.tramos.some(([a, b]) => {
    const i = minutos(a), f = minutos(b) || 1440
    return f > i ? !DATOS.cerrado.includes(hoy) && m >= i && m < f : (!DATOS.cerrado.includes(hoy) && m >= i) || (!DATOS.cerrado.includes(ayer) && m < f)
  })
}
// «13:00 a 16:30 y 20:00 a 23:30», o que hoy cierra
const hoyAbre = () => DATOS.cerrado.includes(new Date().getDay()) ? 'Hoy cerramos' : 'Hoy, de ' + DATOS.tramos.map(t => t.join(' a ')).join(' y de ')
// Sin prefijo se entiende que es de España
const numero = t => { const n = t.replace(/\D/g, '').replace(/^00/, ''); return n.length === 9 ? '34' + n : n }
const telefono = () => DATOS.telefono || DATOS.whatsapp

const alPintar = []
const aplica = () => {
  const e = document.documentElement.style, [t, x, w, l] = LETRAS[DATOS.letra]
  cargaLetra(DATOS.letra)
  for (const [k, v] of Object.entries({c: DATOS.c, c2: DATOS.c2, p: DATOS.p, s: sobre(DATOS.c), s2: sobre(DATOS.c2), t: sobre(DATOS.p), ft: `"${t}"`, fx: `"${x}"`, fw: w, fl: l})) e.setProperty('--' + k, v)
  $$('[data-d]').forEach(n => n.textContent = DATOS[n.dataset.d])
  $$('[data-t]').forEach(n => { if (DATOS.textos?.[n.dataset.t] !== undefined) n.textContent = DATOS.textos[n.dataset.t] })
  document.title = tituloDe(DATOS)
  $$('.hoy-abre').forEach(n => n.textContent = hoyAbre())
  $$('.logo').forEach(caja => {
    if (DATOS.logo) { const i = new Image(); i.src = DATOS.logo; i.alt = DATOS.nombre; caja.replaceChildren(i) }
    else if (DATOS.demo) { const a = crea('a', 'Tu logo aquí'); a.href = `panel.html?web=${ID}`; caja.replaceChildren(a) }
    else caja.replaceChildren()
  })
  const si = abierto()
  $$('.esta').forEach(n => { n.textContent = n.closest('.cab') ? (si ? 'Abierto' : 'Cerrado') : si ? 'Abierto ahora' : 'Ahora cerrado'; n.classList.toggle('no', !si) })
  $$('.horario').forEach(u => u.replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(d => {
    const li = crea('li', '', d === new Date().getDay() ? 'hoy' : '')
    li.append(crea('span', DIAS[d]), crea('span', DATOS.cerrado.includes(d) ? 'Cerrado' : DATOS.tramos.map(t => t.join(' a ')).join(' y ')))
    return li
  })))
  // Las conexiones: solo salen las que tienen dato
  const quita = s => s.replace(/^@/, '').trim(), red = (u, s) => u + encodeURIComponent(quita(s))
  const lazos = [
    ['WhatsApp', DATOS.whatsapp, DATOS.whatsapp && `https://wa.me/${numero(DATOS.whatsapp)}`, 'tu WhatsApp'], ['Llamar', telefono(), telefono() && `tel:+${numero(telefono())}`, 'una llamada a tu teléfono'], ['Correo', DATOS.correo, DATOS.correo && 'mailto:' + DATOS.correo, 'un correo para ti'],
    ['Cómo llegar', DATOS.direccion, DATOS.direccion && 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(DATOS.direccion), 'el mapa con el camino hasta tu puerta'],
    ['Instagram', DATOS.instagram && '@' + quita(DATOS.instagram), DATOS.instagram && red('https://www.instagram.com/', DATOS.instagram), 'tu Instagram'], ['Facebook', DATOS.facebook, DATOS.facebook && red('https://www.facebook.com/', DATOS.facebook), 'tu Facebook'],
    ['TikTok', DATOS.tiktok && '@' + quita(DATOS.tiktok), DATOS.tiktok && red('https://www.tiktok.com/@', DATOS.tiktok), 'tu TikTok'], ['Opiniones en Google', DATOS.resenas && 'Léelas', DATOS.resenas, 'tus opiniones de Google']
  ]
  $$('.lazos').forEach(c => c.replaceChildren(...lazos.filter(l => l[2]).map(([n, v, u, que]) => {
    const a = crea('a', n)
    a.append(crea('span', v)); a.href = u; a.target = '_blank'; a.rel = 'noopener'
    if (DATOS.demo) a.onclick = e => { e.preventDefault(); avisa('Aquí se abre ' + que, 'En tu web, este botón va conectado con tus datos.') }
    return a
  })))
  // Botones de llamar que hay repartidos por la página
  $$('.llama').forEach(a => {
    a.hidden = !telefono()
    if (!telefono()) return
    a.href = `tel:+${numero(telefono())}`; a.textContent = (a.dataset.antes || '') + telefono()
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

// Días y horas según el horario de la tienda. Devuelve lo elegido: {texto, fecha}
const citas = (caja, cada = 45, antes = 45) => {
  let dia, sel, rejilla, puesta = ''
  const pintaHoras = () => {
    sel = null
    const horas = DATOS.tramos.flatMap(([a, b]) => { const f = (minutos(b) || 1440) + (minutos(b) && minutos(b) <= minutos(a) ? 1440 : 0), l = []; for (let m = minutos(a); m <= f - antes && m < 1440; m += cada) l.push(m); return l }).filter(m => { const d = new Date(dia); d.setHours(0, m); return d > Date.now() + 18e5 })
    elige(rejilla, horas.map(m => [m, `${Math.floor(m / 60)}:${String(m % 60).padStart(2, 0)}`]), null, m => { sel = new Date(dia); sel.setHours(Math.floor(m / 60), m % 60) })
  }
  const pinta = () => {
    const firma = JSON.stringify([DATOS.tramos, DATOS.cerrado])
    if (firma === puesta) return
    puesta = firma
    const dias = crea('div', '', 'fila dias'), hoy = new Date(), l = []
    rejilla = crea('div', '', 'fila horas')
    for (let i = 0; l.length < 7 && i < 15; i++) { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i); if (!DATOS.cerrado.includes(d.getDay()) && (i || DATOS.tramos.some(t => (minutos(t[1]) || 1440) - antes > hoy.getHours() * 60 + hoy.getMinutes() + 30 + cada))) l.push(d) }
    dias.setAttribute('role', 'group'); dias.setAttribute('aria-label', 'Día'); rejilla.setAttribute('role', 'group'); rejilla.setAttribute('aria-label', 'Hora')
    dias.append(...l.map((d, i) => {
      const b = crea('button', '', 'chip')
      b.append(crea('span', d.toLocaleDateString('es-ES', {weekday: 'short'})), crea('small', d.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'})))
      b.setAttribute('aria-pressed', !i)
      b.onclick = () => { dia = d; pulsa(dias, b); pintaHoras() }
      return b
    }))
    caja.replaceChildren(dias, rejilla)
    dia = l[0]
    if (dia) pintaHoras()
  }
  alPintar.push(pinta)
  return () => sel && {fecha: sel, texto: `${sel.toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'})}, a las ${sel.toLocaleTimeString('es-ES', {hour: 'numeric', minute: '2-digit'})}`}
}

// Foto de portada y galería
const portada = src => $$('.portada').forEach(i => { i.hidden = !src; if (src) i.src = src })
const fotos = caja => {
  const l = (DATOS.fotos || []).filter(Boolean)
  if (!l.length) { caja.closest('section').hidden = true; return }
  caja.replaceChildren(...l.map(f => { const caso = crea('div'), i = new Image(); i.src = f; i.alt = ''; i.loading = 'lazy'; caso.append(i); return caso }))
}

const barra = () => {
  document.body.classList.add('demo')
  const b = crea('div', '', 'mu')
  b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Muestra')
  b.innerHTML = `<a href="../#webs">Volver</a><a class="aj" href="panel.html?web=${ID}">Editarla<span>&nbsp;a mi gusto</span></a><a class="si" href="../?plantilla=${ID}#contacto">La quiero<span>,&nbsp;220&nbsp;€</span></a>`
  document.body.append(b)
}

// Cada web llama a arranca() cuando ya ha montado lo suyo
const arranca = () => {
  portada(DATOS.portada)
  $$('.fotos').forEach(fotos)
  if (DATOS.demo && !MARCO) barra()
  aplica()
}
