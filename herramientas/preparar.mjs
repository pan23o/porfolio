// Saca la web de un cliente con su panel de administración, lista para subir, a partir del enlace que manda en su pedido («Así la he dejado: …»).
//   node herramientas/preparar.mjs "<enlace>" <carpeta nueva> [logo.png]
// Lo que el cliente no haya puesto se queda vacío. Lo que no puede ir vacío (carta, precios, clases, horario y festivos) sale de ejemplo, y se avisa al final y en su panel.
import fs from 'node:fs'
import path from 'node:path'
import {randomInt} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {inflateRawSync} from 'node:zlib'

const [enlace, destino, logo] = process.argv.slice(2)
const sale = t => { console.error(t); process.exit(1) }
if (!enlace || !destino) sale('Uso: node herramientas/preparar.mjs "<enlace>" <carpeta> [logo.png]')
const id = enlace.match(/\/webs\/(restaurante|barberia|gimnasio)(?:\.html)?(?:[?#]|$)/)?.[1]
if (!id) sale('Ese enlace no es de una de las webs hechas.')
if (fs.existsSync(destino) && fs.readdirSync(destino).length) sale(`La carpeta ${destino} ya tiene cosas. Elige otra.`)
if (logo && !/\.(png|jpe?g|webp|svg)$/i.test(logo)) sale('El logo tiene que ser PNG, JPG, WebP o SVG.')

const aqui = path.dirname(fileURLToPath(import.meta.url)), webs = path.join(aqui, '..', 'webs'), lee = (...f) => fs.readFileSync(path.join(...f), 'utf8')
const base = lee(webs, 'base.js'), {revisa} = new Function(base + '\nreturn {revisa}')()
const muestra = new Function(lee(webs, 'datos', id + '.js') + '\nreturn DATOS')()
let suyo = {}
const codigo = enlace.split('#a=')[1]
if (codigo) try { suyo = revisa(id, JSON.parse(inflateRawSync(Buffer.from(codigo, 'base64url'), {maxOutputLength: 200000}))).bien } catch { sale('El enlace está cortado. Pídele que lo copie entero.') }
// Las fotos de la muestra no son del cliente: fuera
const sinFotos = v => typeof v === 'string' ? (/^https:\/\/cdn\.stocksnap/.test(v) ? '' : v) : Array.isArray(v) ? v.map(sinFotos) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sinFotos(x)])) : v
const VACIO = {nombre: '', lema: '', telefono: '', whatsapp: '', correo: '', direccion: '', instagram: '', facebook: '', tiktok: '', resenas: '', titular: '', nif: '', domicilio: '', registro: '', ...(id === 'gimnasio' && {aviso: '', matricula: '', permanencia: '', baja: ''}), ...(id === 'barberia' && {equipo: []}), cartel: ['', ''], especiales: [], vales: [], dudas: [], tenemos: [], destacados: undefined}
const datos = sinFotos({...muestra, ...VACIO, ...suyo, demo: false, logo: ''})
datos.fotos = datos.fotos.filter(Boolean)
if (id === 'restaurante') { datos.destacados = suyo.destacados ? sinFotos(suyo.destacados) : []; if (!suyo.menu) datos.menu = null } else delete datos.destacados
// Lo que no puede ir vacío y el cliente no ha tocado: el panel se lo recuerda hasta que lo mire
datos.ejemplo = Object.entries({carta: 'Carta', servicios: 'Precios', cuotas: 'Precios', clases: 'Clases', tramos: 'Horario', festivos: 'Días especiales'}).filter(([k]) => datos[k] && !suyo[k]).map(x => x[1])
// Los alérgenos y las marcas de los platos de la muestra tampoco valen: los pone el dueño
if (datos.carta) {
  const deMuestra = new Set(Object.values(muestra.carta).flat().map(p => JSON.stringify(p)))
  for (const l of Object.values(datos.carta)) l.forEach((p, i) => { if (deMuestra.has(JSON.stringify(p))) l[i] = [p[0], p[1], p[2], '', ''] })
}

// Ni los monitores de las clases de la muestra
if (datos.clases) { const suyos = new Set(muestra.clases.map(c => c[2])); datos.clases = datos.clases.map(c => suyos.has(c[2]) && !suyo.clases ? c.with(2, '') : c) }

const web = path.join(destino, 'web'), pon = (f, t) => fs.writeFileSync(path.join(web, f), t)
fs.mkdirSync(web, {recursive: true})
if (logo) { datos.logo = 'logo' + path.extname(logo).toLowerCase(); fs.copyFileSync(logo, path.join(web, datos.logo)) }
fs.cpSync(path.join(webs, 'letras'), path.join(web, 'letras'), {recursive: true})
for (const f of ['motor.css', 'motor.js', 'base.js', 'iconos.js', 'panel.css', 'panel.js']) fs.copyFileSync(path.join(webs, f), path.join(web, f))
// Sin logo, el icono de la pestaña es la inicial del negocio con sus colores
const seguro = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), luz = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
if (!datos.logo) pon('icono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${datos.c}"/><text x="32" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="40" fill="${luz(datos.c) > .18 ? '#111' : '#fff'}">${seguro([...(datos.nombre.trim() || 'W')][0].toUpperCase())}</text></svg>\n`)
const icono = `<link rel="icon" href="/${datos.logo || 'icono.svg'}">`
const sinMuestra = t => t.replaceAll(`legal.html?web=${id}`, 'legal').replace('<link rel="icon" href="../img/icono.svg">', () => icono).replace(/<!--muestra-->.*?<!--\/muestra-->\n/s, '')
for (const f of ['legal.html', 'panel.html']) pon(f, sinMuestra(lee(webs, f)))
// Sin esta página, Cloudflare enseña la portada en cualquier dirección mal escrita
pon('404.html', `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Esta página no está</title>${icono}
<style>body{margin:0;min-height:100svh;display:grid;place-content:center;justify-items:start;gap:18px;padding:24px;box-sizing:border-box;background:${datos.p};color:${luz(datos.p) > .18 ? '#111' : '#fff'};font:18px/1.5 system-ui,sans-serif}h1{margin:0;font-size:2.4rem;line-height:1.1}p{margin:0}a{display:inline-flex;align-items:center;min-height:54px;padding:0 24px;background:${datos.c};color:${luz(datos.c) > .18 ? '#111' : '#fff'};font-weight:700;text-decoration:none}:focus-visible{outline:3px solid;outline-offset:3px}</style></head>
<body><h1>Esta página no está</h1><p>Puede que el enlace esté mal escrito.</p><a href="/">Ir a la portada</a></body></html>
`)
pon('datos.js', `// Con esto empieza la web. Lo que se cambie desde el panel manda sobre esto.\nconst DATOS = ${JSON.stringify(datos, null, 2)}\n`)
pon('_worker.js', `${base}\nconst CUAL = '${id}', BASE = ${JSON.stringify(datos)}\n${lee(aqui, 'servidor.js')}`)
pon('_routes.json', JSON.stringify({version: 1, include: ['/', '/datos.js', '/robots.txt', '/sitemap.xml', '/api/*'], exclude: []}))
pon('_headers', '/*\n  X-Content-Type-Options: nosniff\n  Strict-Transport-Security: max-age=31536000\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: frame-ancestors \'self\'\n')
const limpio = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
pon('index.html', sinMuestra(lee(webs, id + '.html'))
  .replace('<meta name="robots" content="noindex">', '<!--ficha-->') // la pone el servidor
  .replace(/<title>.*?<\/title>/, () => `<title>${limpio(datos.nombre)}</title>`)
  .replace('<script src="tipos.js"></script>\n', '')
  .replace(`datos/${id}.js`, 'datos.js'))

const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789', clave = Array.from({length: 4}, () => Array.from({length: 4}, () => LETRAS[randomInt(LETRAS.length)]).join('')).join('-')
fs.writeFileSync(path.join(destino, 'LEEME.txt'), `CÓMO SUBIR LA WEB DE ${datos.nombre || 'ESTE CLIENTE'}

Contraseña del panel: ${clave}
No subas este archivo: solo se sube la carpeta «web».

1. Entra en dash.cloudflare.com con tu cuenta.
2. En Storage & Databases, KV: crea un almacén nuevo con el nombre del negocio. Uno por cliente.
3. En Workers & Pages, crea una aplicación de Pages con «Drag and drop your files» y suelta la carpeta «web».
4. En el proyecto, Settings, Bindings: añade el almacén KV con el nombre TIENDA.
5. En Settings, Variables and Secrets: añade CLAVE, de tipo secreto, con la contraseña de arriba.
6. Vuelve a subir la carpeta «web» (Create deployment) para que coja los dos ajustes.
7. Dominio: regístralo a nombre del cliente. En Cloudflare, añade el dominio y pon en el registrador los servidores DNS que te dé. Luego, en el proyecto, Custom domains, añádelo. En el dominio, SSL/TLS, Edge Certificates: activa «Always Use HTTPS».
8. Dale al cliente su dirección, la del panel (tudominio.es/panel) y la contraseña.
9. Que rellene «Datos legales» en su panel: nombre o empresa, NIF y domicilio. La ley pide que se vean.

Para cambiar la contraseña, cambia CLAVE y vuelve a subir la carpeta. Se cierran todas las sesiones.
Si vuelves a subir la carpeta no se pierde lo que haya cambiado el cliente: eso está en el almacén.

PARA QUE SALGA EN GOOGLE

1. Entra en search.google.com/search-console, añade el dominio y, en Sitemaps, envía sitemap.xml.
2. Comprueba la ficha en search.google.com/test/rich-results con la dirección de la web. Lleva el horario, el teléfono y la dirección que haya en el panel, y se actualiza sola.
3. Ayúdale con su ficha de Google Maps en business.google.com: la abre él con su cuenta, con el mismo nombre, teléfono, dirección y horario que la web, y el enlace a la web. En un negocio de barrio es lo que más se ve.
Google tarda de unos días a unas semanas, y nadie puede prometer en qué puesto sale.
`)

console.log(`Lista en ${path.resolve(destino)}. Los pasos y la contraseña están en LEEME.txt.`)
const falta = [['nombre', 'el nombre'], ['lema', 'la frase de la portada'], ['telefono', 'el teléfono'], ['whatsapp', 'el WhatsApp: sin él las reservas llegan al correo'], ['correo', 'el correo'], ['portada', 'la foto de portada: es la que sale al mandar el enlace por WhatsApp'], ['direccion', 'la dirección'], ['titular', 'quién lleva el negocio, para el aviso legal'], ['nif', 'el NIF: lo pone el cliente en su panel, en «Datos legales»']].filter(([k]) => !datos[k])
if (!suyo.tramos) falta.push(['', 'el horario: sale el de la muestra'])
if (!suyo.festivos) falta.push(['', 'qué festivos cierra: salen los de la muestra (' + datos.festivos.join(', ') + ')'])
if (datos.ejemplo.length) falta.push(['', 'NO LA SUBAS sin confirmar esto, que es de ejemplo: ' + datos.ejemplo.join(', ')])
if (datos.carta && Object.values(datos.carta).flat().some(p => !p[4])) falta.push(['', 'los alérgenos de la carta: los marca el dueño, plato a plato'])
if (id === 'gimnasio' && !datos.baja) falta.push(['', 'la matrícula, la permanencia y cómo darse de baja'])
if (id !== 'gimnasio' && !suyo.textos?.cancela) falta.push(['', 'qué pasa si no pueden venir: sale el texto de la muestra'])
if (falta.length) console.log('Falta:\n' + falta.map(f => '- ' + f[1]).join('\n'))
console.log(`Repasa ${({restaurante: 'el menú del día, la carta, los precios y los alérgenos', barberia: 'los servicios, los precios y el equipo', gimnasio: 'las cuotas, las clases y su horario'})[id]}, y pon las fotos. Todo se cambia desde el panel.`)
