// Lo que comparten la web, su panel de administración y el servidor: utilidades, letras y qué se puede cambiar.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const euros = n => n.toLocaleString('es-ES', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}) + '\u00a0€'
const crea = (tipo, texto = '', clase = '') => { const e = document.createElement(tipo); e.textContent = texto; if (clase) e.className = clase; if (tipo === 'button') e.type = 'button'; return e }
const lee = (k, donde = localStorage) => { try { return JSON.parse(donde.getItem(k)) || {} } catch { return {} } }
const pon = (k, v, donde = localStorage) => { try { donde.setItem(k, JSON.stringify(v)); return true } catch { return false } }

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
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
const cargadas = new Set()
const cargaLetra = k => {
  if (cargadas.has(k)) return
  cargadas.add(k)
  const l = document.createElement('link'), [, , , , a, b] = LETRAS[k]
  l.rel = 'stylesheet'
  l.href = `https://fonts.googleapis.com/css2?family=${a}${b ? '&family=' + b : ''}&display=swap`
  document.head.append(l)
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
  portada: V.foto, fotos: V.lista(V.foto, 12), textos: V.mapa(V.texto(300), 30)
}
const PROPIO = {
  restaurante: {
    menu: v => v === null || (!!v && precio(v.precio) && V.texto(80)(v.dias) && V.texto(120)(v.incluye) && V.mapa(V.lista(V.texto(90), 15), 4, 1)(v.platos)),
    destacados: V.lista(V.fila(V.texto(60), precio, V.foto), 6),
    carta: V.mapa(V.lista(V.fila(V.texto(70), V.texto(140), precio, v => V.texto(3)(v) && /^[glv]*$/.test(v), V.quizas(v => typeof v === 'string' && /^(-|[a-n]{0,14})$/.test(v))), 60, 1), 15, 1),
    zonas: V.lista(V.texto(40), 6, 1), maximo: V.numero(1, 60)
  },
  barberia: {
    servicios: V.lista(V.fila(V.texto(50), V.texto(120), V.numero(5, 480), precio), 40, 1), equipo: V.lista(V.texto(40), 12)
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
