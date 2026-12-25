// El tique: precios, cuentas, dibujo como imagen y enlace corto para mandarlo por WhatsApp.
// Un tique es {k: tipo, n: número, f: fecha, l: [[línea, precio]], t: total, o: nota, d: [[dato, valor]], x: explicación}
const MIO = {correo: 'ivanledesmamartinez2007@gmail.com', whatsapp: '34627000784', telefono: '627 00 07 84'}

// PRECIOS en euros. Para cambiarlos, toca solo estos números (de 5 en 5, hasta 1275).
// Si añades opciones, ponlas al final de su lista: los enlaces ya enviados van por posición.
const COSAS = {
  web: ['Web sencilla', 'Una página para presentarte', 140],
  completa: ['Web completa', 'Varias páginas y formulario', 290],
  tienda: ['Tienda online', 'Catálogo, carrito y pagos', 490],
  movil: ['App de Android', 'Para el móvil', 590],
  pc: ['Programa de Windows', 'Para el ordenador', 420],
  ia: ['Asistente o automatismo', 'Que haga tareas solo', 350],
  otra: ['Otra cosa', 'Me la cuentas y te digo', 0],
  hablar: ['Solo hablar', 'Una duda, un trabajo, un café', null],
  lista: ['Web ya hecha', 'Restaurante, barbería o gimnasio, con tu marca, dominio y panel para cambiarla tú', 220]
}
// Las que se venden (A_LA_VENTA) están en webs/<clave>.html, con su foto en img/web-<clave>.webp. Las demás solo siguen aquí por los tiques ya enviados.
const PLANTILLAS = {
  bar: ['Bar de tapas', 'Alegre'],
  restaurante: ['Restaurante', 'De toda la vida'],
  cafeteria: ['Cafetería o panadería', 'Dulce'],
  fruteria: ['Frutería o tienda de barrio', 'De mercado'],
  barberia: ['Barbería', 'Atrevida'],
  ropa: ['Tienda de ropa', 'Limpia'],
  estetica: ['Estética y masaje', 'Elegante'],
  gimnasio: ['Gimnasio', 'Oscura y con fuerza'],
  peluqueria: ['Peluquería', 'Con probador']
}
const A_LA_VENTA = ['restaurante', 'barberia', 'gimnasio']
// Lo que ya no se ofrece. Sigue en las listas para que se abran los tiques de antes.
const YA_NO = ['ia']
const EXTRAS = {
  cuentas: ['Cuentas de usuario', 90],
  panel: ['Panel para cambiarlo tú', 120],
  pagos: ['Cobros con tarjeta', 120],
  ia: ['Inteligencia artificial', 150],
  avisos: ['Avisos o correos automáticos', 45],
  reservas: ['Agenda que bloquea las horas cogidas', 90],
  carta: ['Carta o catálogo', 45],
  galeria: ['Galería de fotos', 30],
  mapa: ['Mapa y horario', 20],
  whatsapp: ['Botón de WhatsApp', 15],
  idiomas: ['Otro idioma', 45],
  logo: ['Logo sencillo', 60],
  dominio: ['Dominio y alojamiento, primer año', 20]
}
// Lo que paga el cliente cada año, desde el segundo, por seguir con su dominio y la web en marcha
const CUOTA = 30
const PLAZOS = {
  calma: ['Sin prisa', 0],
  mes: ['En un mes', 0],
  quincena: ['En dos semanas', 25],
  ya: ['Lo antes posible', 40]
}
// Lo que se recomienda según el presupuesto: [cosa, extras, para quién]. El precio sale solo de las listas.
const PACKS = [
  ['web', [], 'Una página con quién eres, qué haces y cómo llamarte. El dominio va aparte.'],
  ['web', ['dominio'], 'Una página con quién eres y cómo llamarte, con tu propio dominio.'],
  ['web', ['dominio', 'whatsapp', 'mapa'], 'Una página con tu dominio, tu horario, el mapa y tu WhatsApp.'],
  ['web', ['dominio', 'whatsapp', 'mapa', 'carta'], 'Una página con tu dominio, tu carta o catálogo, el mapa y tu WhatsApp.'],
  ['lista', [], 'Restaurante, barbería o gimnasio. Con dominio, y la cambias tú desde tu panel.'],
  ['lista', ['reservas'], 'Con dominio y panel para cambiarla tú, y las horas cogidas se bloquean solas.'],
  ['completa', [], 'Varias páginas, diseñada desde cero. El dominio va aparte.'],
  ['completa', ['dominio'], 'Varias páginas, diseñada desde cero y con tu dominio.'],
  ['completa', ['dominio', 'reservas'], 'Diseñada desde cero, con tu dominio y agenda de citas.'],
  ['completa', ['dominio', 'reservas', 'panel'], 'Diseñada desde cero, con tu dominio y agenda, y la cambias tú.'],
  ['tienda', [], 'Para vender por internet y cobrar con tarjeta. El dominio va aparte.'],
  ['tienda', ['dominio'], 'Para vender por internet y cobrar con tarjeta, con tu dominio.'],
  ['tienda', ['dominio', 'panel'], 'Para vender por internet, y cambias tú los productos y los precios.'],
  ['movil', [], 'Una app sencilla para Android.'],
  ['movil', ['cuentas', 'avisos'], 'Una app para Android donde cada cliente entra con su cuenta y recibe avisos.']
]
const USOS = ['Conseguir clientes', 'Vender', 'Dar citas o reservas', 'Enseñar mi trabajo', 'Organizarme por dentro', 'Otra cosa']
const ESTILOS = {limpio: 'Limpio', alegre: 'Alegre', elegante: 'Elegante', atrevido: 'Atrevido', retro: 'Retro', natural: 'Natural', app: 'Como mis apps', neon: 'Neón', artesano: 'Artesano', industrial: 'Industrial', nose: 'No lo sé', propio: 'Mi propio estilo'}
const COLORES = {'#0a7a4a': 'Verde', '#1457d9': 'Azul', '#d3222f': 'Rojo', '#ff7a3d': 'Naranja', '#ffd93b': 'Amarillo', '#e35d9b': 'Rosa', '#6b3fd4': 'Morado', '#17141c': 'Negro'}
const TENGO = ['Fotos', 'Textos', 'Dominio', 'Una web antigua']

const PAGOS = ['Bizum', 'Transferencia', 'Lo hablamos'], PRIMERO = 25 // % que se paga al aprobar la primera versión
const LOGOS = ['Lo tiene, lo manda por WhatsApp', 'Que se lo haga yo', 'No necesita'], VIAS = ['WhatsApp', 'Correo', 'Llamada']
const euros = n => n.toLocaleString('es-ES') + ' €'

const precio = p => p.hablar ? 'Gratis' : p.cosa === 'otra' ? (p.total ? 'Desde ' + euros(p.total) : 'A medida') : euros(p.total)

// Los dos pagos: uno al aprobar la primera versión y el resto con la final.
const reparto = p => {
  const uno = Math.round(p.total * p.primero / 100), fijo = p.total && p.cosa !== 'otra'
  const parte = (dinero, tanto) => fijo ? `${euros(dinero)} (${tanto} %)`.replaceAll(' ', '\u00a0') : `${tanto}\u00a0%`
  return [parte(uno, p.primero), parte(p.total - uno, 100 - p.primero)]
}
const lineas = p => [
  p.cosa && [COSAS[p.cosa][0] + (p.plantilla ? `: ${PLANTILLAS[p.plantilla][0].toLowerCase()}` : ''), p.hablar ? '' : p.base ? euros(p.base) : 'a medida'],
  ...p.extras.map(e => [EXTRAS[e][0], euros(p.precios?.[e] ?? EXTRAS[e][1])]),
  p.prisa && [`Prisa (${PLAZOS[p.plazo][0].toLowerCase()})`, euros(p.prisa)]
].filter(Boolean)
// Las webs hechas llevan dominio desde que cuestan 220 €; en los tiques de antes no iba
const conCuota = p => p.extras.includes('dominio') || p.cosa === 'lista' && p.base >= 220
const datos = p => [
  p.negocio && ['Negocio', p.negocio],
  p.sector && ['A qué se dedica', p.sector],
  p.uso && ['Para', p.uso],
  p.estilo && ['Estilo', p.estilo],
  p.logotipo && ['Colores', [p.color, p.segundo].filter(Boolean).map(c => COLORES[c] ? `${COLORES[c]} (${c})` : c).join(' y ')],
  p.logotipo && ['Logo', p.logotipo],
  p.gusta && ['Le gusta', p.gusta],
  p.tengo.length && ['Ya tiene', p.tengo.join(', ')],
  conCuota(p) && ['Dominio y alojamiento', `Primer año incluido. Después, ${euros(CUOTA)} al año`],
  p.plazo && ['Plazo', PLAZOS[p.plazo][0]],
  p.pago && ['Al aprobar la primera versión', reparto(p)[0]],
  p.pago && ['Con la versión final', reparto(p)[1]],
  p.pago && ['Forma de pago', p.pago],
  p.permiso && ['Permiso para enseñar el trabajo', 'Sí'],
  p.nombre && ['Cliente', p.nombre],
  p.correo && ['Correo', p.correo],
  p.telefono && ['Teléfono', p.telefono],
  p.nombre && ['Contestar por', p.via]
].filter(Boolean)
const resumen = (p, numero, fecha) => ({k: p.hablar ? 'Mensaje' : 'Pedido', n: numero, f: fecha, l: lineas(p), t: p.hablar ? '' : precio(p), o: 'Precio orientativo. No compromete a nada.', d: datos(p), x: p.detalle})

const dibujaTique = async (q, logo) => {
  const tipo = '"Segoe UI", system-ui, sans-serif'
  try { await Promise.all([500, 700, 900].map(p => document.fonts.load(`${p} 24px Archivo`))) } catch { /* con la letra del sistema */ }
  const W = 720, M = 48, c = document.createElement('canvas'), x = c.getContext('2d')
  const F = (peso, t) => `${peso} ${t}px Archivo, ${tipo}`
  const parte = (t, f, ancho) => {
    x.font = f
    return t.split('\n').flatMap(renglon => {
      const sale = ['']
      for (let palabra of renglon.split(' ')) {
        while (x.measureText(palabra).width > ancho) {
          let n = palabra.length - 1
          while (n > 1 && x.measureText(palabra.slice(0, n)).width > ancho) n--
          sale.push(palabra.slice(0, n))
          palabra = palabra.slice(n)
        }
        const junto = sale.at(-1) ? sale.at(-1) + ' ' + palabra : palabra
        if (x.measureText(junto).width > ancho) sale.push(palabra)
        else sale[sale.length - 1] = junto
      }
      return sale.filter((s, i) => s || i)
    })
  }
  // Se recorre dos veces: la primera mide el alto y la segunda dibuja.
  const recorre = pinta => {
    let y = 80
    const centro = (t, f, salto) => { if (pinta) { x.font = f; x.textAlign = 'center'; x.fillText(t, W / 2, y, W - M * 2) } y += salto }
    const raya = () => { if (pinta) { x.setLineDash([10, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(M, y - 22); x.lineTo(W - M, y - 22); x.stroke() } y += 26 }
    const par = (a, b, f = F(500, 25), g = F(700, 25), salto = 36) => {
      x.font = f
      const trozos = parte(b, g, W - M * 2 - x.measureText(a).width - 28)
      if (pinta) {
        x.font = f; x.textAlign = 'left'; x.fillText(a, M, y)
        x.font = g; x.textAlign = 'right'; trozos.forEach((t, i) => x.fillText(t, W - M, y + i * 32))
      }
      y += salto + Math.max(0, trozos.length - 1) * 32
    }
    centro('Iván Ledesma', F(900, 46), 44)
    centro(`${q.k} ${q.n}`, F(700, 26), 34)
    centro(q.f, F(500, 24), 54)
    if (logo?.naturalWidth) {
      const e = Math.min(260 / logo.naturalWidth, 130 / logo.naturalHeight), w = logo.naturalWidth * e, h = logo.naturalHeight * e
      if (pinta) x.drawImage(logo, (W - w) / 2, y - 26, w, h)
      y += h + 24
    }
    raya(); q.l.forEach(([a, b]) => par(a, b)); y += 14
    if (q.t) { raya(); y += 12; par('Total', q.t, F(700, 30), F(900, 44), 40); centro(q.o, F(500, 21), 50) }
    if (q.d.length) { raya(); q.d.forEach(([a, b]) => par(a, b)); y += 14 }
    if (q.x) {
      raya()
      const trozos = parte(q.x, F(500, 25), W - M * 2)
      if (pinta) { x.textAlign = 'left'; x.font = F(700, 25); x.fillText('Qué me cuenta', M, y); x.font = F(500, 25); trozos.forEach((t, i) => x.fillText(t, M, y + 36 + i * 33)) }
      y += 36 + trozos.length * 33 + 22
    }
    raya()
    centro(`WhatsApp ${MIO.telefono}`, F(700, 25), 34)
    centro(MIO.correo, F(500, 24), 34)
    return y + 10
  }
  const alto = recorre(false)
  c.width = W
  c.height = alto
  x.fillStyle = '#fff'
  x.fillRect(0, 0, W, alto)
  x.fillStyle = x.strokeStyle = '#17141c'
  recorre(true)
  return new Promise(r => c.toBlob(b => r(new File([b], `tique-${String(q.n).replace(/[^\w-]/g, '')}.png`, {type: 'image/png'})), 'image/png'))
}

const bajaTique = foto => {
  const a = document.createElement('a')
  a.download = foto.name
  a.href = URL.createObjectURL(foto)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

// Enlace corto: cada elección ocupa un número, con los precios de ese día. Va detrás de la almohadilla, así que no pasa por ningún servidor.
const DIA = 864e5, INICIO = Date.UTC(2026, 0, 1)
const lugar = (lista, v) => lista.indexOf(v) + 1
const marca = (lista, puestos) => lista.reduce((s, v, i) => s | (puestos.includes(v) ? 1 << i : 0), 0)
const trio = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const codigo = (p, numero, hoy) => {
  const n = +numero.split('-')[1], dia = Math.round((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - INICIO) / DIA)
  const ex = Object.keys(EXTRAS), marcas = marca(ex, p.extras), b = [Object.keys(COSAS).indexOf(p.cosa), dia >> 8, dia & 255, n >> 8, n & 255, lugar(VIAS, p.via)]
  if (!p.hablar) {
    b.push(p.base / 5, lugar(USOS, p.uso), lugar(Object.values(ESTILOS), p.estilo), lugar(LOGOS, p.logotipo), marcas >> 8, marcas & 255, marca(TENGO, p.tengo),
      lugar(Object.keys(PLAZOS), p.plazo), PLAZOS[p.plazo][1], lugar(PAGOS, p.pago), p.primero, p.permiso ? 1 : 0, lugar(Object.keys(PLANTILLAS), p.plantilla), ...trio(p.color), p.segundo ? 1 : 0, ...(p.segundo ? trio(p.segundo) : []), ...ex.filter(e => p.extras.includes(e)).map(e => EXTRAS[e][1] / 5))
  }
  b.push(...new TextEncoder().encode(`${p.nombre}\n${p.negocio}`))
  return btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '') + '.3'
}
const deCodigo = t => {
  const b = Uint8Array.from(atob(t.slice(0, -2).replaceAll('-', '+').replaceAll('_', '/')), l => l.charCodeAt(0))
  let i = 0
  const saca = () => { if (i >= b.length) throw Error('corto'); return b[i++] }
  const color = () => '#' + [saca(), saca(), saca()].map(v => v.toString(16).padStart(2, 0)).join('')
  const cosa = Object.keys(COSAS)[saca()], fecha = new Date(INICIO + (saca() * 256 + saca()) * DIA), n = saca() * 256 + saca()
  const p = {cosa, hablar: cosa === 'hablar', via: VIAS[saca() - 1], extras: [], tengo: [], precios: {}}
  if (!COSAS[cosa] || !p.via) throw Error('roto')
  if (!p.hablar) {
    p.base = saca() * 5; p.uso = USOS[saca() - 1]; p.estilo = Object.values(ESTILOS)[saca() - 1]; p.logotipo = LOGOS[saca() - 1]
    const marcas = saca() * 256 + saca(), tengo = saca()
    p.plazo = Object.keys(PLAZOS)[saca() - 1]
    const recargo = saca()
    if (!t.endsWith('.1')) { p.pago = PAGOS[saca() - 1]; p.primero = saca(); p.permiso = !!saca() }
    if (t.endsWith('.3')) p.plantilla = Object.keys(PLANTILLAS)[saca() - 1]
    p.color = color()
    if (saca()) p.segundo = color()
    p.extras = Object.keys(EXTRAS).filter((_, j) => marcas >> j & 1)
    p.tengo = TENGO.filter((_, j) => tengo >> j & 1)
    p.extras.forEach(e => p.precios[e] = saca() * 5)
    const suma = p.extras.reduce((s, e) => s + p.precios[e], p.base)
    p.prisa = Math.round(suma * recargo / 100)
    p.total = suma + p.prisa
  }
  ;[p.nombre, p.negocio] = new TextDecoder('utf-8', {fatal: true}).decode(b.slice(i)).split('\n')
  if (!p.nombre) throw Error('corto')
  const [a, m, d] = fecha.toISOString().slice(2, 10).split('-')
  return resumen(p, `${a}${m}${d}-${n}`, fecha.toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}))
}

// Los primeros enlaces llevaban el tique entero comprimido; se siguen pudiendo abrir.
const pasa = (datos, via) => new Response(new Blob([datos]).stream().pipeThrough(via)).arrayBuffer()
const abreTique = async t => {
  if (/\.[1-3]$/.test(t)) return deCodigo(t)
  const b = Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), l => l.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(await pasa(b, new DecompressionStream('deflate-raw'))))
}
