// Saca la web de un cliente, lista para subir, a partir del enlace que manda en su pedido («Así la he dejado: …»).
//   node herramientas/preparar.mjs "<enlace>" <carpeta nueva> [logo.png]
// Lo que el cliente no haya puesto se queda vacío (no se cuela ningún dato de la muestra) y sale avisado al final.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {inflateRawSync} from 'node:zlib'

const [enlace, destino, logo] = process.argv.slice(2)
const sale = t => { console.error(t); process.exit(1) }
if (!enlace || !destino) sale('Uso: node herramientas/preparar.mjs "<enlace>" <carpeta> [logo.png]')
const id = enlace.match(/\/webs\/(restaurante|barberia|gimnasio)(?:\.html)?(?:[?#]|$)/)?.[1]
if (!id) sale('Ese enlace no es de una de las webs hechas.')
if (fs.existsSync(destino) && fs.readdirSync(destino).length) sale(`La carpeta ${destino} ya tiene cosas. Elige otra.`)
if (logo && !/\.(png|jpe?g|webp|svg)$/i.test(logo)) sale('El logo tiene que ser PNG, JPG, WebP o SVG.')

let suyo = {}
const codigo = enlace.split('#a=')[1]
if (codigo) try { suyo = JSON.parse(inflateRawSync(Buffer.from(codigo, 'base64url'), {maxOutputLength: 20000})) } catch { sale('El enlace está cortado. Pídele que lo copie entero.') }
const DEJA = ['nombre', 'lema', 'c', 'c2', 'p', 'letra', 'whatsapp', 'direccion', 'instagram', 'facebook', 'tiktok', 'resenas', 'tramos', 'cerrado']
const VACIO = {nombre: '', lema: '', whatsapp: '', direccion: '', instagram: '', facebook: '', tiktok: '', resenas: ''}
// Las fotos de la muestra no son del cliente: fuera
const SIN_FOTOS = {portada: '', fotos: [], ...(id === 'restaurante' && {destacados: []})}
const datos = {demo: false, ...VACIO, ...SIN_FOTOS, ...Object.fromEntries(Object.entries(suyo).filter(([k]) => DEJA.includes(k)))}

const webs = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'webs')
fs.mkdirSync(destino, {recursive: true})
if (logo) { datos.logo = 'logo' + path.extname(logo).toLowerCase(); fs.copyFileSync(logo, path.join(destino, datos.logo)) }
for (const f of ['motor.css', 'motor.js']) fs.copyFileSync(path.join(webs, f), path.join(destino, f))
fs.writeFileSync(path.join(destino, 'datos.js'), fs.readFileSync(path.join(webs, 'datos', id + '.js'), 'utf8') + `\n// Lo de esta tienda, que manda sobre lo de arriba\nObject.assign(DATOS, ${JSON.stringify(datos, null, 2)})\n${id === 'gimnasio' ? 'DATOS.clases.forEach(c => c[4] = \'\') // foto de cada clase\n' : ''}`)
const limpio = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
fs.writeFileSync(path.join(destino, 'index.html'), fs.readFileSync(path.join(webs, id + '.html'), 'utf8')
  .replace('<meta name="robots" content="noindex">', () => datos.lema ? `<meta name="description" content="${limpio(datos.lema)}">` : '')
  .replace(/<title>.*?<\/title>/, () => `<title>${limpio(datos.nombre)}</title>`)
  .replace('<link rel="icon" href="../img/icono.svg">', () => datos.logo ? `<link rel="icon" href="${datos.logo}">` : '')
  .replace(`datos/${id}.js`, 'datos.js'))

console.log(`Lista en ${path.resolve(destino)}`)
const falta = [['nombre', 'el nombre'], ['lema', 'la frase de la portada'], ['whatsapp', 'el WhatsApp: sin él no funcionan las citas ni los pedidos'], ['direccion', 'la dirección'], ['tramos', 'el horario: sale el de la muestra']].filter(([k]) => !datos[k]?.length)
if (falta.length) console.log('Falta:\n' + falta.map(f => '- ' + f[1]).join('\n'))
console.log(`Repasa en datos.js: ${({restaurante: 'menú del día, carta, precios y alérgenos', barberia: 'servicios, precios y equipo', gimnasio: 'cuotas, clases y su horario'})[id]}, y pon las fotos: portada y fotos${id === 'restaurante' ? ', y los platos en destacados' : ''}.`)
