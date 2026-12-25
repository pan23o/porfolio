// Motor común de las webs hechas. Lee DATOS (datos/<web>.js), aplica los ajustes y conecta WhatsApp, teléfono, mapa y redes.
// En la muestra (DATOS.demo) hay panel de ajustes y los envíos se enseñan; en la web del cliente se abren de verdad.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const euros = n => n.toLocaleString('es-ES', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + '\u00a0€'
const crea = (tipo, texto = '', clase = '') => { const e = document.createElement(tipo); e.textContent = texto; if (clase) e.className = clase; if (tipo === 'button') e.type = 'button'; return e }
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

const LETRAS = {
  rotulo: ['Lilita One', 'Nunito Sans', 400, 0, 'Lilita+One', 'Nunito+Sans:wght@400..900'],
  fuerza: ['Anton', 'Barlow', 400, 0, 'Anton', 'Barlow:wght@500;600;700;800'],
  ancha: ['Archivo Black', 'Archivo', 400, '-.03em', 'Archivo+Black', 'Archivo:wght@400..900'],
  cartel: ['Big Shoulders', 'Hanken Grotesk', 900, 0, 'Big+Shoulders:wght@900', 'Hanken+Grotesk:wght@400..800'],
  clasica: ['Young Serif', 'Figtree', 400, '-.02em', 'Young+Serif', 'Figtree:wght@400..800'],
  elegante: ['Marcellus', 'Mulish', 400, '-.02em', 'Marcellus', 'Mulish:wght@400..800'],
  curvas: ['Shrikhand', 'Outfit', 400, 0, 'Shrikhand', 'Outfit:wght@400..800'],
  moderna: ['Familjen Grotesk', 'Familjen Grotesk', 700, '-.05em', 'Familjen+Grotesk:wght@400..700', '']
}
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const ID = DATOS.id, ORIGEN = structuredClone(DATOS)
// Lo que se puede cambiar desde el panel o desde un enlace, y cómo se comprueba
const color = v => /^#[\da-f]{6}$/i.test(v), corto = n => v => typeof v === 'string' && v.length <= n, hora = v => v === '' || /^\d\d:\d\d$/.test(v)
const VALE = {
  nombre: corto(40), lema: corto(140), c: color, c2: color, p: color, letra: v => Object.hasOwn(LETRAS, v), whatsapp: corto(20), direccion: corto(90),
  instagram: corto(40), facebook: corto(60), tiktok: corto(40), resenas: v => corto(200)(v) && (!v || /^https:\/\//.test(v)),
  tramos: v => Array.isArray(v) && v.length < 3 && v.every(t => Array.isArray(t) && t.length === 2 && t.every(h => hora(h) && h)), cerrado: v => Array.isArray(v) && v.every(d => d >= 0 && d < 7)
}
const limpia = a => Object.fromEntries(Object.entries(a || {}).filter(([k, v]) => VALE[k]?.(v)))
const lee = k => { try { return JSON.parse(localStorage.getItem(k)) || {} } catch { return {} } }
const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin sitio: vale solo en esta visita */ } }
let ajustes = {}, logo = DATOS.logo || ''

const pasa = (d, via) => new Response(new Blob([d]).stream().pipeThrough(via)).arrayBuffer()
const enlace = async () => {
  const b = new Uint8Array(await pasa(JSON.stringify(ajustes), new CompressionStream('deflate-raw')))
  return location.href.split(/[?#]/)[0].replace(/\.html$/, '') + '#a=' + btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
const deEnlace = async t => limpia(JSON.parse(new TextDecoder().decode(await pasa(Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), l => l.charCodeAt(0)), new DecompressionStream('deflate-raw')))))

const sobre = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r * .299 + g * .587 + b * .114 > 145 ? '#17141c' : '#ffffff' }
const minutos = h => h.split(':').reduce((a, x) => a * 60 + +x, 0)
const abierto = (cuando = new Date()) => {
  const m = cuando.getHours() * 60 + cuando.getMinutes(), hoy = cuando.getDay(), ayer = (hoy + 6) % 7
  return DATOS.tramos.some(([a, b]) => {
    const i = minutos(a), f = minutos(b) || 1440
    return f > i ? !DATOS.cerrado.includes(hoy) && m >= i && m < f : (!DATOS.cerrado.includes(hoy) && m >= i) || (!DATOS.cerrado.includes(ayer) && m < f)
  })
}
const cargadas = new Set()
const cargaLetra = k => {
  if (cargadas.has(k)) return
  cargadas.add(k)
  const l = document.createElement('link'), [, , , , a, b] = LETRAS[k]
  l.rel = 'stylesheet'
  l.href = `https://fonts.googleapis.com/css2?family=${a}${b ? '&family=' + b : ''}&display=swap`
  document.head.append(l)
}
const numero = () => { const n = DATOS.whatsapp.replace(/\D/g, ''); return n.length === 9 ? '34' + n : n }

const alPintar = []
const aplica = () => {
  Object.assign(DATOS, structuredClone(ORIGEN), ajustes)
  const e = document.documentElement.style, [t, x, w, l] = LETRAS[DATOS.letra]
  cargaLetra(DATOS.letra)
  for (const [k, v] of Object.entries({c: DATOS.c, c2: DATOS.c2, p: DATOS.p, s: sobre(DATOS.c), s2: sobre(DATOS.c2), t: sobre(DATOS.p), ft: `"${t}"`, fx: `"${x}"`, fw: w, fl: l})) e.setProperty('--' + k, v)
  $$('[data-d]').forEach(n => n.textContent = DATOS[n.dataset.d])
  document.title = DATOS.nombre
  $$('.logo').forEach(caja => {
    if (logo) { const i = new Image(); i.src = logo; i.alt = DATOS.nombre; caja.replaceChildren(i) }
    else if (DATOS.demo) { const b = crea('button', 'Tu logo aquí'); b.onclick = () => abrePanel('logo'); caja.replaceChildren(b) }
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
    ['WhatsApp', DATOS.whatsapp, DATOS.whatsapp && `https://wa.me/${numero()}`, 'tu WhatsApp'], ['Llamar', DATOS.whatsapp, DATOS.whatsapp && `tel:+${numero()}`, 'una llamada a tu teléfono'],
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
  alPintar.forEach(f => f())
  ajustaNombre()
  document.fonts.load(`${w} 40px "${t}"`, DATOS.nombre).then(ajustaNombre, () => {})
}
// El nombre baja de tamaño hasta que ninguna palabra se parte
const ajustaNombre = () => {
  const h = $('h1'), e = document.documentElement.style
  h.classList.remove('parte')
  let n = Math.max(.4, Math.min(1, 9 / (DATOS.nombre.length || 1)))
  for (e.setProperty('--n', n); h.scrollWidth > h.clientWidth + 1 && n > .25; e.setProperty('--n', n)) n *= .94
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
  if (!DATOS.demo) window.open(`https://wa.me/${numero()}?text=${encodeURIComponent(t)}`, '_blank', 'noopener')
  avisa(DATOS.demo ? 'Así te llega a tu WhatsApp' : 'Dale a enviar en WhatsApp', DATOS.demo ? t : 'Te confirmamos por ahí mismo.', DATOS.demo, fecha)
}

// Días y horas según el horario de la tienda. Devuelve lo elegido: {texto, fecha}
const citas = (caja, cada = 45, antes = 45) => {
  let dia, sel, rejilla, puesta = ''
  const pintaHoras = () => {
    sel = null
    const horas = DATOS.tramos.flatMap(([a, b]) => { const f = (minutos(b) || 1440) + (minutos(b) && minutos(b) <= minutos(a) ? 1440 : 0), l = []; for (let m = minutos(a); m <= f - antes && m < 1440; m += cada) l.push(m); return l })
    elige(rejilla, horas.map(m => [m, `${Math.floor(m / 60)}:${String(m % 60).padStart(2, 0)}`]), null, m => { sel = new Date(dia); sel.setHours(Math.floor(m / 60), m % 60) })
  }
  const pinta = () => {
    const firma = JSON.stringify([DATOS.tramos, DATOS.cerrado])
    if (firma === puesta) return
    puesta = firma
    const dias = crea('div', '', 'fila dias'), hoy = new Date(), l = []
    rejilla = crea('div', '', 'fila horas')
    for (let i = 1; l.length < 6 && i < 15; i++) { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i); if (!DATOS.cerrado.includes(d.getDay())) l.push(d) }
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

// Fotos: las de la tienda, o huecos para probar con las suyas
const fotos = caja => {
  const l = DATOS.fotos || []
  if (!l.length && !DATOS.demo) { caja.closest('section').hidden = true; return }
  caja.replaceChildren(...(l.length ? l : ['Aquí, tu mejor foto', 'Tu foto', 'Tu foto', 'Tu foto', 'Tu foto']).map((f, n) => {
    const caso = crea(l.length ? 'div' : 'label', l.length ? '' : f)
    const muestra = (src, alt) => { const i = new Image(); i.src = src; i.alt = alt; i.loading = 'lazy'; i.style.cssText = 'position:absolute;inset:0;pointer-events:none'; caso.append(i) }
    if (l.length) muestra(f, `Foto de ${DATOS.nombre}`)
    else { caso.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${DIBUJOS[ID][n]}</svg>`); const x = document.createElement('input'); x.type = 'file'; x.accept = 'image/*'; x.setAttribute('aria-label', 'Probar con una foto tuya'); x.onchange = () => { if (x.files[0]) { $('img', caso)?.remove(); muestra(URL.createObjectURL(x.files[0]), 'Tu foto') } }; caso.append(x) }
    return caso
  }))
}

// Dibujos de muestra para los huecos de las fotos
const DIBUJOS = {
  bar: ['<path d="M8 50Q30 22 62 42L88 26Q82 50 88 74L62 58Q30 78 8 50Z"/><circle cx="26" cy="47" r="4" fill="var(--x)"/>', '<path d="M24 30H66V88H24ZM66 40H80Q86 40 86 48V66Q86 74 78 74H66V66H76V48H66Z"/><path d="M20 30Q18 16 32 18 40 6 52 14 70 10 70 30Z" opacity=".55"/>', '<path d="M8 46Q50 2 92 46 81 38 71 46 60 38 50 46 40 38 29 46 19 38 8 46Z"/><path d="M47 40H53V92H47Z" opacity=".55"/>', '<path d="M30 10H70Q74 50 53 54V82H68V90H32V82H47V54Q26 50 30 10Z"/><path d="M34 24H66L65 32H35Z" fill="var(--x)"/>', '<path d="M70 24Q30 16 26 50 24 76 54 78" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/><path d="M58 70L88 62 82 94ZM70 16Q90 10 94 30L88 32Q84 20 72 24Z"/><circle cx="66" cy="22" r="4" fill="var(--x)"/>'],
  peluqueria: ['<g fill="none" stroke="currentColor" stroke-width="8"><circle cx="28" cy="78" r="12"/><circle cx="72" cy="78" r="12"/></g><path d="M34 68L64 8 70 12 42 72ZM66 68L36 8 30 12 58 72Z"/>', '<path d="M10 22H62Q84 22 84 42T62 62H10ZM46 62H64L58 92H44Z"/><circle cx="62" cy="42" r="9" fill="var(--x)"/>', '<path d="M34 34H66Q72 38 72 46V90H28V46Q28 38 34 34ZM42 14H58V30H42Z"/><path d="M36 54H64V74H36Z" fill="var(--x)"/>', '<path d="M10 28H90V46H10ZM12 46h6v28h-6zM24 46h6v28h-6zM36 46h6v28h-6zM48 46h6v28h-6zM60 46h6v28h-6zM72 46h6v28h-6zM84 46h6v28h-6z"/>', '<circle cx="50" cy="36" r="29"/><circle cx="50" cy="36" r="20" fill="var(--x)"/><path d="M45 62H55V94H45Z"/>'],
  gimnasio: ['<path d="M34 40Q22 8 50 8T66 40Q84 52 80 72 74 92 50 92T20 72Q16 52 34 40ZM42 36H58Q64 18 50 18T42 36Z" fill-rule="evenodd"/>', '<path d="M24 56Q14 14 48 14 82 12 82 44 82 56 72 64V70H30Q28 64 24 56ZM30 76H72V90H30Z"/>', '<path d="M38 8H62V22H38ZM30 26H70V92H30Z"/><path d="M30 46H70V60H30Z" fill="var(--x)"/>', '<path d="M4 40H12V60H4ZM14 28H28V72H14ZM28 45H72V55H28ZM72 28H86V72H72ZM88 40H96V60H88Z"/>', '<path d="M44 4H56V20H44Z"/><circle cx="50" cy="56" r="36"/><path d="M50 56V34M50 56L66 64" stroke="var(--x)" stroke-width="7" stroke-linecap="round"/>']
}
let abrePanel = () => {}
const panel = () => {
  document.body.classList.add('demo')
  const barra = crea('div', '', 'mu'), p = crea('aside', '', 'pan'), f = crea('form')
  p.hidden = true
  p.setAttribute('aria-label', 'Ajustes')
  barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Muestra')
  barra.innerHTML = `<a href="../#webs">Volver</a><button type="button" class="aj" aria-expanded="false">Ajustar<span>&nbsp;a mi gusto</span></button><a class="si" href="../?plantilla=${ID}#contacto">La quiero<span>,&nbsp;200&nbsp;€</span></a>`
  p.innerHTML = '<header><h2>Ponla a tu gusto</h2><button type="button">Cerrar</button></header>'
  p.append(f)
  document.body.append(barra, p)
  const abre = $('.aj', barra)
  const guarda = async () => {
    aplica()
    pon('ajustes-' + ID, {...ajustes})
    pon('muestra', {...lee('muestra'), nombre: ajustes.nombre || '', color: ajustes.c || '', logo: logo.startsWith('data:') ? logo : ''})
    pon('enlace-' + ID, {url: Object.keys(ajustes).length ? await enlace() : ''})
  }
  const cambia = (k, v) => { if (VALE[k](v) && v !== '' && JSON.stringify(v) !== JSON.stringify(ORIGEN[k])) ajustes[k] = v; else delete ajustes[k]; guarda() }
  const grupo = (id, titulo, ...cosas) => { const d = crea('details'), c = crea('div'); d.dataset.g = id; d.name = 'ajustes'; d.append(crea('summary', titulo), c); c.append(...cosas); f.append(d) }
  const texto = (k, etiqueta, tipo = 'text', max = 40) => { const l = crea('label', etiqueta), i = document.createElement('input'); i.type = tipo; i.maxLength = max; i.value = ajustes[k] || ''; i.placeholder = ORIGEN[k] || ''; i.oninput = () => cambia(k, i.value.trim()); l.append(i); return l }

  const pinta = () => {
    f.replaceChildren()
    grupo('negocio', 'Tu negocio', texto('nombre', 'Nombre'), texto('lema', 'Una frase tuya', 'text', 140))
    const sube = crea('label', logo ? 'Cambiar el logo' : 'Elegir mi logo', 'sube'), archivo = document.createElement('input'), fuera = crea('button', 'Quitar el logo', 'li')
    archivo.type = 'file'; archivo.accept = 'image/*'; fuera.hidden = !logo
    archivo.onchange = async () => {
      if (!archivo.files[0]) return
      const img = new Image(); img.src = URL.createObjectURL(archivo.files[0])
      try { await img.decode() } catch { sube.firstChild.textContent = 'Prueba con un JPG o un PNG'; return }
      const c = document.createElement('canvas'), e = Math.min(1, 300 / Math.max(img.naturalWidth, img.naturalHeight))
      c.width = Math.max(1, img.naturalWidth * e); c.height = Math.max(1, img.naturalHeight * e)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      logo = c.toDataURL('image/png'); sube.firstChild.textContent = 'Cambiar el logo'; fuera.hidden = false; guarda()
    }
    fuera.onclick = () => { logo = ''; archivo.value = ''; sube.firstChild.textContent = 'Elegir mi logo'; fuera.hidden = true; guarda() }
    sube.append(archivo)
    grupo('logo', 'Logo', sube, fuera, crea('small', 'Se queda en tu navegador. Con fondo transparente queda mejor.'))
    const pal = crea('div', '', 'pal'), tres = crea('div', '', 'tres'), pone = v => ['c', 'c2', 'p'].forEach((k, i) => { cambia(k, v[i]); $$('input', tres)[i].value = v[i] })
    pal.append(...ORIGEN.paletas.map((v, i) => { const b = crea('button'); b.setAttribute('aria-label', `Colores ${i + 1}`); b.setAttribute('aria-pressed', [DATOS.c, DATOS.c2, DATOS.p].join() === v.join()); v.forEach(x => { const s = crea('i'); s.style.background = x; b.append(s) }); b.onclick = () => { pone(v); pulsa(pal, b) }; return b }))
    ;[['c', 'Marca'], ['c2', 'Segundo'], ['p', 'Fondo']].forEach(([k, t]) => { const l = crea('label', t), i = document.createElement('input'); i.type = 'color'; i.value = DATOS[k]; i.oninput = () => { cambia(k, i.value); pulsa(pal) }; l.append(i); tres.append(l) })
    grupo('colores', 'Colores', pal, tres, crea('small', 'El texto se pone claro u oscuro solo, para que siempre se lea.'))
    const letras = crea('div', '', 'letras')
    elige(letras, Object.entries(LETRAS).map(([k, l]) => [k, 'Mi negocio']), DATOS.letra, v => cambia('letra', v), '')
    ;[...letras.children].forEach((b, i) => { const [k, l] = Object.entries(LETRAS)[i]; b.style.fontFamily = `"${l[0]}"`; b.style.fontWeight = l[2]; b.setAttribute('aria-label', `Letra ${l[0]}`) })
    grupo('letra', 'Tipo de letra', letras)
    $('[data-g=letra]', f).addEventListener('toggle', e => { if (e.target.open) Object.keys(LETRAS).forEach(cargaLetra) })
    grupo('conexiones', 'Conexiones', texto('whatsapp', 'WhatsApp y teléfono', 'tel', 20), texto('direccion', 'Dirección, para el mapa', 'text', 90), texto('instagram', 'Instagram'), texto('facebook', 'Facebook', 'text', 60), texto('tiktok', 'TikTok'), texto('resenas', 'Enlace a tus opiniones de Google', 'url', 200))
    const horas = crea('div', '', 'dos'), v = [DATOS.tramos[0]?.[0], DATOS.tramos[0]?.[1], DATOS.tramos[1]?.[0] || '', DATOS.tramos[1]?.[1] || '']
    ;['Abre', 'Cierra', 'Abre por la tarde', 'Cierra por la noche'].forEach((t, i) => { const l = crea('label', t), x = document.createElement('input'); x.type = 'time'; x.value = v[i]; x.onchange = () => { v[i] = x.value; cambia('tramos', [[v[0], v[1]], [v[2], v[3]]].filter(t => t[0] && t[1])) }; l.append(x); horas.append(l) })
    const cierra = crea('div', '', 'cierra')
    cierra.append(...[1, 2, 3, 4, 5, 6, 0].map(d => { const b = crea('button', 'DLMXJVS'[d]); b.setAttribute('aria-label', DIAS[d]); b.setAttribute('aria-pressed', DATOS.cerrado.includes(d)); b.onclick = () => { const l = DATOS.cerrado.includes(d) ? DATOS.cerrado.filter(x => x !== d) : [...DATOS.cerrado, d]; if (l.length < 7) { b.setAttribute('aria-pressed', l.includes(d)); cambia('cerrado', l) } }; return b }))
    grupo('horario', 'Horario', horas, crea('small', 'Días que cierras:'), cierra)
    const copia = crea('button', 'Copiar el enlace de mi versión', 'li'), cero = crea('button', 'Dejarla como estaba', 'li')
    copia.onclick = async () => { try { await navigator.clipboard.writeText(await enlace()); copia.textContent = 'Copiado' } catch { copia.textContent = 'No se ha podido copiar' } setTimeout(() => copia.textContent = 'Copiar el enlace de mi versión', 2200) }
    cero.onclick = () => { ajustes = {}; logo = ''; guarda(); pinta() }
    const fin = crea('div'); fin.style.cssText = 'display:grid;gap:8px;margin-top:16px'; fin.append(copia, cero); f.append(fin)
  }
  const mueve = si => { p.hidden = !si; abre.setAttribute('aria-expanded', si) }
  abrePanel = g => { if (p.hidden) pinta(); mueve(true); const d = $(`[data-g=${g}]`, f); d.open = true; $('summary', d).focus() }
  abre.onclick = () => p.hidden ? abrePanel('negocio') : mueve(false)
  $('header button', p).onclick = () => { mueve(false); abre.focus() }
  p.onkeydown = e => { if (e.key === 'Escape') { mueve(false); abre.focus() } }
  f.onsubmit = e => e.preventDefault()
}

// Cada web llama a arranca() cuando ya ha montado lo suyo
const arranca = async () => {
  $$('.fotos').forEach(fotos)
  if (DATOS.demo) {
    ajustes = limpia(lee('ajustes-' + ID))
    const m = lee('muestra')
    if (!ajustes.nombre && VALE.nombre(m.nombre) && m.nombre) ajustes.nombre = m.nombre
    if (/^data:image\//.test(m.logo)) logo = m.logo
    if (location.hash.startsWith('#a=')) try { ajustes = await deEnlace(location.hash.slice(3)); logo = '' } catch { /* enlace cortado: sale la muestra */ }
    panel()
  }
  aplica()
}
