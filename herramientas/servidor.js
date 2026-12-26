// Servidor de la web de un cliente, para Cloudflare Pages. preparar.mjs lo junta con webs/base.js en _worker.js.
// Necesita un almacén KV enlazado como TIENDA y una contraseña secreta en CLAVE.
const responde = (o, estado = 200, mas = {}) => new Response(JSON.stringify(o), {status: estado, headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...mas}})
const DURA = 30 * 864e5, CORTA = 12 * 36e5 // 30 días si pide mantenerla; si no, medio día y se va al cerrar el navegador
const firma = async (clave, texto) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign'])
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texto)))].map(b => b.toString(16).padStart(2, 0)).join('')
}
// Se comparan las firmas, no los textos: así el tiempo que tarda no da pistas
const igual = async (clave, a, b) => await firma(clave, 'x' + a) === await firma(clave, 'x' + b)
const dentro = async (pide, clave) => {
  const [, hasta, sello] = (pide.headers.get('Cookie') || '').match(/(?:^|;\s*)sesion=(\d+)\.([\da-f]{64})(?:;|$)/) || []
  return !!hasta && +hasta > Date.now() && await igual(clave, sello, await firma(clave, 'sesion' + hasta))
}
const tipoDe = b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'image/png' : ''
// Lee el cuerpo sin pasarse del tope
const cuerpo = async (pide, tope) => {
  if (+pide.headers.get('Content-Length') > tope) return null
  const b = new Uint8Array(await pide.arrayBuffer())
  return b.length > tope ? null : b
}
// Borra las fotos que ya no salen en la web, dejando un día por si se está editando
const barre = async (kv, datos) => {
  // Las fotos de las copias también se quedan, por si se vuelve atrás
  const copias = (await kv.list({prefix: 'copia/'})).keys.map(k => k.name).sort()
  await Promise.all(copias.slice(0, -10).map(k => kv.delete(k)))
  datos += (await Promise.all(copias.slice(-10).map(k => kv.get(k)))).join('')
  const {keys} = await kv.list({prefix: 'foto/'})
  await Promise.all(keys.filter(k => !datos.includes(k.name) && k.metadata?.f < Date.now() - 864e5).slice(0, 20).map(k => kv.delete(k.name)))
}

// La ficha del negocio para Google y lo que se ve al compartir la web. Se hace aquí para que lleve siempre lo último que puso el dueño.
const TIPO = {restaurante: 'Restaurant', barberia: 'HairSalon', gimnasio: 'ExerciseGym', bar: 'BarOrPub', cafeteria: 'CafeOrCoffeeShop', unas: 'NailSalon', masajes: 'DaySpa', tatuajes: 'TattooParlor', mascotas: 'LocalBusiness', yoga: 'ExerciseGym', baile: 'LocalBusiness', lucha: 'SportsActivityLocation', academia: 'LocalBusiness'}
const SEMANA = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const seguro = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const cabecera = (d, origen) => {
  const web = origen + '/', entera = f => f && !f.startsWith('data:') ? new URL(f, web).href : '', foto = entera(d.portada) || entera(d.logo), quita = s => encodeURIComponent(s.replace(/^@/, '').trim())
  const tel = (d.telefono || d.whatsapp).replace(/\D/g, '').replace(/^00/, ''), precios = CUAL === 'restaurante' ? Object.values(d.carta).flat().map(p => p[2]) : CUAL === 'barberia' ? d.servicios.map(s => s[3]) : d.cuotas.map(c => c[1])
  const redes = [d.instagram && 'https://www.instagram.com/' + quita(d.instagram), d.facebook && 'https://www.facebook.com/' + quita(d.facebook), d.tiktok && 'https://www.tiktok.com/@' + quita(d.tiktok)].filter(Boolean)
  const abren = [1, 2, 3, 4, 5, 6, 0].filter(n => !d.cerrado.includes(n)).map(n => SEMANA[n])
  const ficha = {
    '@context': 'https://schema.org', '@type': TIPO[d.tipo] || TIPO[CUAL], '@id': web, url: web, name: d.nombre, description: d.lema || undefined,
    image: [entera(d.portada), ...(d.fotos || []).map(entera)].filter(Boolean).slice(0, 6), logo: entera(d.logo) || undefined,
    telephone: tel ? '+' + (tel.length === 9 ? '34' + tel : tel) : undefined, email: d.correo || undefined,
    address: d.direccion ? {'@type': 'PostalAddress', streetAddress: d.direccion, addressCountry: 'ES'} : undefined,
    openingHoursSpecification: d.tramos.map(([a, b]) => ({'@type': 'OpeningHoursSpecification', dayOfWeek: abren, opens: a, closes: b === '00:00' ? '23:59' : b})),
    // Festivos y vacaciones de los dos próximos meses, para que Google no diga que está abierto
    specialOpeningHoursSpecification: proximos(d, 60).flatMap(x => (x.tramos.length ? x.tramos : [['00:00', '00:00']]).map(([a, b]) => ({'@type': 'OpeningHoursSpecification', validFrom: diaDe(x.de), validThrough: diaDe(x.a), opens: a, closes: b === '00:00' && a !== '00:00' ? '23:59' : b}))),
    priceRange: `${Math.min(...precios)}-${Math.max(...precios)} €`.replaceAll('.', ','), sameAs: redes.length ? redes : undefined,
    ...(CUAL === 'restaurante' && {menu: web + '#carta', acceptsReservations: true})
  }
  if (!ficha.image.length) delete ficha.image
  return [
    `<title>${seguro(tituloDe(d))}</title>`, d.lema && `<meta name="description" content="${seguro(d.lema)}">`, `<link rel="canonical" href="${seguro(web)}">`,
    '<meta property="og:type" content="website"><meta property="og:locale" content="es_ES">', `<meta property="og:url" content="${seguro(web)}"><meta property="og:title" content="${seguro(d.nombre)}">`,
    d.lema && `<meta property="og:description" content="${seguro(d.lema)}">`, foto && `<meta property="og:image" content="${seguro(foto)}"><meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(ficha).replace(/</g, '\\u003c')}</script>`
  ].filter(Boolean).join('\n')
}
const portadaWeb = async (pide, env, url) => {
  const r = await env.ASSETS.fetch(new Request(new URL('/', url)))
  if (!r.ok) return r
  let html = await r.text()
  try {
    const g = await env.TIENDA?.get('datos', 'json').catch(() => null), d = {...BASE, ...g?.datos}
    if (d.nombre) { const c = cabecera(d, url.origin); html = html.replace(/<title>.*?<\/title>/, '').replace('<!--ficha-->', () => c) }
  } catch { /* sin ficha, pero la web se ve igual */ }
  return new Response(html, {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Strict-Transport-Security': 'max-age=31536000', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "frame-ancestors 'self'",
    // La dirección de pruebas de Cloudflare no debe salir en Google: solo el dominio del cliente
    ...(url.hostname.endsWith('.pages.dev') && {'X-Robots-Tag': 'noindex'})}})
}

const atiende = async (pide, env, luego) => {
  const url = new URL(pide.url), ruta = url.pathname, kv = env.TIENDA, clave = env.CLAVE || ''
  if (ruta === '/') return portadaWeb(pide, env, url)
  if (ruta === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`, {headers: {'Content-Type': 'text/plain; charset=utf-8'}})
  if (ruta === '/sitemap.xml') return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url.origin}/</loc></url></urlset>\n`, {headers: {'Content-Type': 'application/xml; charset=utf-8'}})
  if (ruta === '/datos.js') {
    const base = await (await env.ASSETS.fetch(new Request(new URL('/datos.js', url)))).text()
    const g = await kv?.get('datos', 'json').catch(() => null)
    return new Response(base + (g ? `\nObject.assign(DATOS, ${JSON.stringify({...g.datos, v: g.v})})\n` : ''), {headers: {'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff'}})
  }
  if (!ruta.startsWith('/api/')) return env.ASSETS.fetch(pide)
  if (!kv || clave.length < 12) return responde({error: 'Falta terminar de configurar la web. Avisa a quien te la hizo.'}, 503)

  if (ruta.startsWith('/api/foto/') && pide.method === 'GET') {
    const id = ruta.slice(10)
    const {value, metadata} = /^[\da-f-]{36}$/.test(id) ? await kv.getWithMetadata('foto/' + id, 'arrayBuffer') : {}
    return value ? new Response(value, {headers: {'Content-Type': metadata.tipo, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff'}}) : new Response('', {status: 404})
  }
  // Lo que cambia algo solo puede venir de la propia web
  if (pide.method !== 'GET' && pide.headers.get('Origin') !== url.origin) return responde({error: 'Petición de otro sitio.'}, 403)
  if (ruta === '/api/entrar' && pide.method === 'POST') {
    const b = await cuerpo(pide, 1000)
    let dada, sigue
    try { ({clave: dada, sigue} = JSON.parse(new TextDecoder().decode(b))) } catch { /* mal hecha */ }
    if (typeof dada !== 'string' || !await igual(clave, dada.trim(), clave)) { await new Promise(r => setTimeout(r, 700)); return responde({error: 'Esa contraseña no es.'}, 401) }
    const hasta = Date.now() + (sigue === true ? DURA : CORTA)
    return responde({ok: 1}, 200, {'Set-Cookie': `sesion=${hasta}.${await firma(clave, 'sesion' + hasta)}; Path=/api;${sigue === true ? ` Max-Age=${DURA / 1000};` : ''} HttpOnly; Secure; SameSite=Strict`})
  }
  if (!await dentro(pide, clave)) return responde({error: 'Entra con tu contraseña.'}, 401)
  if (ruta === '/api/yo') return responde({ok: 1})
  // Las diez últimas versiones, para volver atrás
  if (ruta === '/api/copias') return responde((await kv.list({prefix: 'copia/'})).keys.map(k => +k.name.slice(6)).sort((a, b) => b - a).slice(0, 10))
  if (/^\/api\/copias\/\d{13}$/.test(ruta)) { const c = await kv.get('copia/' + ruta.slice(12), 'json'); return c ? responde(c) : responde({error: 'Esa copia ya no está.'}, 404) }
  if (ruta === '/api/foto' && pide.method === 'POST') {
    const b = await cuerpo(pide, 3e6)
    if (!b) return responde({error: 'Esa foto pesa demasiado.'}, 413)
    const tipo = tipoDe(b)
    if (!tipo) return responde({error: 'Esa imagen no vale. Prueba con un JPG o un PNG.'}, 415)
    const id = crypto.randomUUID()
    await kv.put('foto/' + id, b, {metadata: {tipo, f: Date.now()}})
    return responde({foto: 'api/foto/' + id})
  }
  if (ruta === '/api/datos' && pide.method === 'PUT') {
    const b = await cuerpo(pide, 2e5)
    let m
    try { m = JSON.parse(new TextDecoder().decode(b)) } catch { return responde({error: 'No ha llegado bien. Prueba otra vez.'}, 400) }
    const {bien, mal} = revisa(CUAL, m?.datos)
    if (mal.length || !Object.keys(bien).length || JSON.stringify(bien).includes('data:image')) return responde({error: 'Hay algo que no vale en: ' + (mal.join(', ') || 'las fotos') + '.'}, 400)
    const g = await kv.get('datos', 'json')
    if (g && g.v > (+m.v || 0)) return responde({error: 'La web se ha cambiado desde otro sitio. Recarga la página y repite el cambio.'}, 409)
    const v = Date.now()
    if (g) await kv.put('copia/' + g.v, JSON.stringify(g.datos))
    await kv.put('datos', JSON.stringify({v, datos: bien}))
    luego(barre(kv, JSON.stringify(bien)).catch(() => {}))
    return responde({v})
  }
  return responde({error: 'Eso no existe.'}, 404)
}
export default {
  fetch: (pide, env, ctx) => atiende(pide, env, p => ctx.waitUntil(p)).catch(() => responde({error: 'No se ha podido guardar. Prueba dentro de un rato.'}, 500))
}
