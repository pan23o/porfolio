// Servidor de la web de un cliente, para Cloudflare Pages. preparar.mjs lo junta con webs/base.js en _worker.js.
// Necesita un almacén KV enlazado como TIENDA y una contraseña secreta en CLAVE.
const responde = (o, estado = 200, mas = {}) => new Response(JSON.stringify(o), {status: estado, headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...mas}})
const DURA = 30 * 864e5 // la sesión aguanta 30 días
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
  const {keys} = await kv.list({prefix: 'foto/'})
  await Promise.all(keys.filter(k => !datos.includes(k.name) && k.metadata?.f < Date.now() - 864e5).slice(0, 20).map(k => kv.delete(k.name)))
}

const atiende = async (pide, env, luego) => {
  const url = new URL(pide.url), ruta = url.pathname, kv = env.TIENDA, clave = env.CLAVE || ''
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
    let dada
    try { dada = JSON.parse(new TextDecoder().decode(b)).clave } catch { /* mal hecha */ }
    if (typeof dada !== 'string' || !await igual(clave, dada.trim(), clave)) { await new Promise(r => setTimeout(r, 700)); return responde({error: 'Esa contraseña no es.'}, 401) }
    const hasta = Date.now() + DURA
    return responde({ok: 1}, 200, {'Set-Cookie': `sesion=${hasta}.${await firma(clave, 'sesion' + hasta)}; Path=/api; Max-Age=${DURA / 1000}; HttpOnly; Secure; SameSite=Strict`})
  }
  if (!await dentro(pide, clave)) return responde({error: 'Entra con tu contraseña.'}, 401)
  if (ruta === '/api/yo') return responde({ok: 1})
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
    await kv.put('datos', JSON.stringify({v, datos: bien}))
    luego(barre(kv, JSON.stringify(bien)).catch(() => {}))
    return responde({v})
  }
  return responde({error: 'Eso no existe.'}, 404)
}
export default {
  fetch: (pide, env, ctx) => atiende(pide, env, p => ctx.waitUntil(p)).catch(() => responde({error: 'No se ha podido guardar. Prueba dentro de un rato.'}, 500))
}
