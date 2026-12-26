// Lo que comparten la web, su panel de administración y el servidor: utilidades, letras y qué se puede cambiar.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const euros = n => n.toLocaleString('es-ES', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + '\u00a0€'
const crea = (tipo, texto = '', clase = '') => { const e = document.createElement(tipo); e.textContent = texto; if (clase) e.className = clase; if (tipo === 'button') e.type = 'button'; return e }
const lee = (k, donde = localStorage) => { try { return JSON.parse(donde.getItem(k)) || {} } catch { return {} } }
const pon = (k, v, donde = localStorage) => { try { donde.setItem(k, JSON.stringify(v)); return true } catch { return false } }

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
// Títulos, texto, grosor y espacio del título. Los archivos van en letras/, con su licencia: nada se pide a Google.
const LETRAS = {
  rotulo: ['Lilita One', 'Nunito Sans', 400, 0], fuerza: ['Anton', 'Barlow', 400, 0], ancha: ['Archivo Black', 'Archivo', 400, '-.03em'], cartel: ['Big Shoulders Display', 'Hanken Grotesk', 900, 0],
  clasica: ['Young Serif', 'Figtree', 400, '-.02em'], elegante: ['Marcellus', 'Mulish', 400, '-.02em'], curvas: ['Shrikhand', 'Outfit', 400, 0], moderna: ['Familjen Grotesk', 'Familjen Grotesk', 700, '-.05em']
}
const FIJAS = {'Lilita One': 400, Anton: 400, 'Archivo Black': 400, 'Young Serif': 400, Marcellus: 400, Shrikhand: 400}
const cargadas = new Set()
const cargaLetra = k => LETRAS[k].slice(0, 2).forEach(n => {
  if (cargadas.has(n)) return
  cargadas.add(n)
  const de = (f, peso) => { const l = new FontFace(n, `url(letras/${f}.woff2)`, {weight: String(peso), display: 'swap'}); document.fonts.add(l); l.load().catch(() => {}) }, f = n.toLowerCase().replaceAll(' ', '-')
  if (n === 'Barlow') { de('barlow-500', '400 600'); de('barlow-700', '601 900') } else if (n !== 'Archivo') de(f, FIJAS[n] || '100 900')
})
// Forma de los botones y las esquinas
const FORMAS = {tecla: 'Con canto', suave: 'Suave', pastilla: 'Redonda', recta: 'Recta'}

// --- Fechas ---
const dos = n => String(n).padStart(2, 0), diaDe = f => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`
const suma = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n)
// Domingo de Pascua (algoritmo de Meeus)
const pascua = a => { const b = a % 19, c = a / 100 | 0, d = a % 100, e = (19 * b + c - (c >> 2) - ((c - ((c + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, f = (32 + 2 * (c % 4) + 2 * (d >> 2) - e - d % 4) % 7, g = (b + 11 * e + 22 * f) / 451 | 0, h = e + f - 7 * g + 114; return new Date(a, (h / 31 | 0) - 1, h % 31 + 1) }
// Nacionales, Jueves Santo y el de Andalucía. Los del pueblo se añaden a mano. Un número es días desde Pascua.
const FESTIVOS = {ano: ['Año Nuevo', '01-01'], reyes: ['Reyes', '01-06'], andalucia: ['Día de Andalucía', '02-28'], jueves: ['Jueves Santo', -3], viernes: ['Viernes Santo', -2], trabajo: ['Día del Trabajo', '05-01'], agosto: ['La Asunción', '08-15'], hispanidad: ['Fiesta Nacional', '10-12'], santos: ['Todos los Santos', '11-01'], constitucion: ['Día de la Constitución', '12-06'], inmaculada: ['La Inmaculada', '12-08'], navidad: ['Navidad', '12-25']}
const festivo = f => Object.keys(FESTIVOS).find(k => { const q = FESTIVOS[k][1]; return (typeof q === 'number' ? diaDe(suma(pascua(f.getFullYear()), q)) : `${f.getFullYear()}-${q}`) === diaDe(f) })
// Qué pasa un día concreto: {tramos, motivo}. Manda lo que se haya puesto para esa fecha; luego los festivos, el día de cierre y las vísperas.
const elDia = (d, f) => {
  const k = diaDe(f), e = (d.especiales || []).find(x => x[1] <= k && k <= x[2]), fiesta = festivo(f)
  if (e) return {tramos: e[3], motivo: e[0]}
  if ((d.festivos || []).includes(fiesta)) return {tramos: [], motivo: FESTIVOS[fiesta][0]}
  if (d.cerrado.includes(f.getDay())) return {tramos: [], motivo: ''}
  const v = {'12-24': 'Nochebuena', '12-31': 'Nochevieja'}[k.slice(5)]
  return d.visperas && v ? {tramos: d.tramos.filter(t => t[0] < d.visperas).map(([a, b]) => [a, b <= a || b > d.visperas ? d.visperas : b]), motivo: v} : {tramos: d.tramos, motivo: ''}
}
// Los próximos días en que el horario cambia, juntando los seguidos
const proximos = (d, cuantos, desde = new Date()) => {
  const l = []
  for (let i = 0; i < cuantos; i++) {
    const f = suma(desde, i), {tramos, motivo} = elDia(d, f), u = l.at(-1)
    if (!motivo || (!tramos.length && d.cerrado.includes(f.getDay()) && !(d.especiales || []).some(x => x[0] === motivo))) continue
    if (u && u.motivo === motivo && diaDe(suma(u.a, 1)) === diaDe(f) && JSON.stringify(u.tramos) === JSON.stringify(tramos)) u.a = f
    else l.push({de: f, a: f, tramos, motivo})
  }
  return l
}
// Épocas del año: cuándo empieza y acaba si no se cambia, y qué se dice
const EPOCAS = {navidad: ['Navidad', '12-01', '01-06', 'Felices fiestas'], amor: ['San Valentín', '02-07', '02-14', 'Feliz San Valentín'], feria: ['Feria', '07-10', '07-20', 'Nos vemos en la feria'], verano: ['Verano', '06-21', '08-31', 'Feliz verano'], halloween: ['Halloween', '10-24', '10-31', 'Feliz Halloween'], ofertas: ['Ofertas', '11-20', '11-30', 'Semana de ofertas']}
const epocaDe = (d, f = new Date()) => { const k = diaDe(f).slice(5); return (d.epocas || []).find(([, a, b]) => a <= b ? a <= k && k <= b : k >= a || k <= b) }
// Lo que se puede marcar en «Lo que tenemos»: [texto, dibujo]
const TENEMOS = {tarjeta: ['Se paga con tarjeta', 'tarjeta'], bizum: ['Se paga con Bizum', 'movil'], acceso: ['Sin escalones', 'acceso'], coche: ['Aparcamiento', 'coche'], terraza: ['Terraza', 'terraza'], aire: ['Aire acondicionado', 'aire'], wifi: ['Wifi', 'wifi'], perro: ['Se admiten perros', 'perro'], ninos: ['Para venir con niños', 'ninos'], grupos: ['Grupos', 'grupos'], llevar: ['Para llevar', 'llevar'], reparto: ['A domicilio', 'reparto'], ducha: ['Duchas', 'ducha'], taquilla: ['Taquillas', 'taquilla'], cafe: ['Café', 'cafe'], sincita: ['También sin cita', 'reloj']}
// Las partes de cada web, en su orden
const SECCIONES = {
  restaurante: {menu: 'Menú del día', carta: 'Carta', mesa: 'Pedir mesa', galeria: 'Fotos', regalo: 'Vales regalo', dudas: 'Preguntas', donde: 'Dónde estamos'},
  barberia: {precios: 'Precios', cita: 'Pedir cita', galeria: 'Fotos', regalo: 'Vales regalo', dudas: 'Preguntas', donde: 'Dónde estamos'},
  gimnasio: {precios: 'Precios', clases: 'Clases', galeria: 'Fotos', regalo: 'Vales regalo', dudas: 'Preguntas', donde: 'Dónde estamos'}
}

// Qué se puede cambiar y cómo se comprueba. Lo usa el servidor antes de guardar y la web antes de abrir un enlace ajeno.
const V = {
  texto: n => v => typeof v === 'string' && v.length <= n,
  numero: (a, b) => v => typeof v === 'number' && v >= a && v <= b,
  uno: l => v => l.includes(v),
  lista: (f, max, min = 0) => v => Array.isArray(v) && v.length <= max && v.length >= min && v.every(f),
  fila: (...fs) => v => Array.isArray(v) && v.length <= fs.length && fs.every((f, i) => f(v[i])),
  mapa: (f, max, min = 0) => v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= max && Object.keys(v).length >= min && Object.entries(v).every(([k, x]) => k.length <= 60 && f(x)),
  color: v => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v),
  hora: v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v),
  fecha: v => typeof v === 'string' && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v),
  dia: v => typeof v === 'string' && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v),
  foto: v => typeof v === 'string' && (v === '' || /^(https:\/\/cdn\.stocksnap\.io\/[\w./-]+|api\/foto\/[\da-f-]{36}|[\w-]+\.(webp|png|jpe?g|svg)|data:image\/(webp|png|jpeg);base64,[\w+/=]+)$/i.test(v)),
  quizas: f => v => v === undefined || f(v)
}
const precio = V.numero(0, 9999)
const COMUN = {
  nombre: v => V.texto(40)(v) && !!v.trim(), lema: V.texto(160), c: V.color, c2: V.color, p: V.color, letra: V.uno(Object.keys(LETRAS)), logo: V.foto,
  telefono: V.texto(20), whatsapp: V.texto(20), correo: v => v === '' || (V.texto(100)(v) && /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]{2,}$/.test(v)), direccion: V.texto(110),
  instagram: V.texto(60), facebook: V.texto(60), tiktok: V.texto(60), resenas: v => v === '' || (V.texto(300)(v) && /^https:\/\/\S+$/.test(v)),
  titular: V.texto(90), nif: V.texto(20), domicilio: V.texto(110), registro: V.texto(160),
  tramos: V.lista(V.fila(V.hora, V.hora), 2, 1), cerrado: v => V.lista(V.uno([0, 1, 2, 3, 4, 5, 6]), 6)(v),
  portada: V.foto, fotos: V.lista(V.foto, 12), textos: V.mapa(V.texto(300), 40),
  tipo: V.texto(20), forma: V.uno(Object.keys(FORMAS)), festivos: V.lista(V.uno(Object.keys(FESTIVOS)), 12), visperas: v => v === '' || V.hora(v),
  especiales: V.lista(v => V.fila(V.texto(60), V.fecha, V.fecha, V.lista(V.fila(V.hora, V.hora), 2))(v) && v[1] <= v[2], 40),
  epocas: V.lista(V.fila(V.uno(Object.keys(EPOCAS)), V.dia, V.dia, V.texto(80)), 8), cartel: V.fila(V.texto(160), v => v === '' || V.fecha(v)),
  tenemos: V.lista(V.uno(Object.keys(TENEMOS)), 16), vales: V.lista(V.numero(1, 2000), 6), dudas: V.lista(V.fila(V.texto(120), V.texto(500)), 15),
  orden: V.lista(V.texto(20), 12), ocultas: V.lista(V.texto(20), 12)
}
const CITAS = V.fila(V.numero(5, 240), V.numero(0, 168), V.numero(1, 90)) // cada cuántos minutos, con cuántas horas de antelación y hasta cuántos días
const PROPIO = {
  restaurante: {
    menu: v => v === null || (!!v && precio(v.precio) && V.texto(80)(v.dias) && V.texto(120)(v.incluye) && V.mapa(V.lista(V.texto(90), 15), 4, 1)(v.platos)),
    destacados: V.lista(V.fila(V.texto(60), precio, V.foto), 6),
    carta: V.mapa(V.lista(V.fila(V.texto(70), V.texto(140), precio, v => V.texto(3)(v) && /^[glv]*$/.test(v), V.quizas(v => typeof v === 'string' && /^(-|[a-n]{0,14})$/.test(v))), 60, 1), 15, 1),
    zonas: V.lista(V.texto(40), 6, 1), maximo: V.numero(1, 60), citas: CITAS, llevar: v => typeof v === 'boolean'
  },
  barberia: {
    servicios: V.lista(V.fila(V.texto(50), V.texto(120), V.numero(5, 480), precio), 40, 1), equipo: V.lista(V.texto(40), 12), citas: CITAS
  },
  gimnasio: {
    cuotas: V.lista(V.fila(V.texto(50), precio, V.texto(30), V.lista(V.texto(90), 10), V.quizas(v => typeof v === 'boolean')), 8, 1), aviso: V.texto(200), matricula: V.texto(200), permanencia: V.texto(200), baja: V.texto(200),
    clases: V.lista(V.fila(V.texto(50), V.texto(140), V.texto(40), V.numero(5, 240), V.foto, V.lista(V.fila(V.uno([0, 1, 2, 3, 4, 5, 6]), V.hora), 30)), 25, 1)
  }
}
// Los 14 que hay que declarar. En cada plato se guardan sus letras; «-» es que no lleva ninguno, y vacío, que falta decirlo.
const ALERGENOS = {a: 'Gluten', b: 'Crustáceos', c: 'Huevos', d: 'Pescado', e: 'Cacahuetes', f: 'Soja', g: 'Lácteos', h: 'Frutos secos', i: 'Apio', j: 'Mostaza', k: 'Sésamo', l: 'Sulfitos', m: 'Altramuces', n: 'Moluscos'}
// Lo que sale en la pestaña y en Google
const tituloDe = d => d.direccion && d.nombre.length + d.direccion.length < 68 ? `${d.nombre}, ${d.direccion}` : d.nombre
// Separa lo que vale de lo que no
const revisa = (id, datos) => {
  const reglas = {...COMUN, ...PROPIO[id]}, bien = {}, mal = []
  for (const [k, v] of Object.entries(datos && typeof datos === 'object' ? datos : {})) Object.hasOwn(reglas, k) && reglas[k](v) ? bien[k] = v : mal.push(k)
  return {bien, mal}
}

// Enlace con todos los cambios dentro: es lo que manda el cliente en su pedido
const pasa = (d, via) => new Response(new Blob([d]).stream().pipeThrough(via)).arrayBuffer()
const comprime = async o => btoa(String.fromCharCode(...new Uint8Array(await pasa(JSON.stringify(o), new CompressionStream('deflate-raw'))))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const descomprime = async t => JSON.parse(new TextDecoder().decode(await pasa(Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), l => l.charCodeAt(0)), new DecompressionStream('deflate-raw'))))

// Los cambios hechos en la muestra se quedan en el navegador de quien la prueba
const borrador = id => {
  const m = lee('muestra')
  return revisa(id, {...lee('tienda-' + id), ...(m.nombre && {nombre: m.nombre}), ...(m.logo && {logo: m.logo})}).bien
}
