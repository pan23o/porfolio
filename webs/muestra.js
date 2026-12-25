// Común a las ocho webs de muestra. El nombre, el color y el logo se guardan solo en el navegador de quien prueba.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const euros = n => n.toLocaleString('es-ES', {minimumFractionDigits: n % 1 ? 2 : 0}) + '\u00a0€'
const crea = (tipo, texto = '', clase = '') => { const e = document.createElement(tipo); e.textContent = texto; e.className = clase; return e }

const raiz = document.documentElement, {id: ID, nombre: NOMBRE, color: COLOR} = raiz.dataset
const marca = (() => { try { return JSON.parse(localStorage.getItem('muestra')) || {} } catch { return {} } })()
const guarda = () => { try { localStorage.setItem('muestra', JSON.stringify(marca)) } catch { /* sin sitio: vale solo en esta página */ } }

const viste = () => {
  const nombre = marca.nombre || NOMBRE, color = /^#[\da-f]{6}$/i.test(marca.color) ? marca.color : COLOR
  const [r, g, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
  raiz.style.setProperty('--c', color)
  raiz.style.setProperty('--s', r * .299 + g * .587 + b * .114 > 150 ? '#17141c' : '#fff')
  raiz.style.setProperty('--n', Math.max(.42, Math.min(1, 9 / nombre.length)))
  $$('[data-n]').forEach(e => e.textContent = nombre)
  $$('[data-logo]').forEach(e => { e.hidden = !marca.logo; if (marca.logo) e.src = marca.logo })
  document.title = nombre
}

// Lo que de verdad le llegaría al dueño cuando un cliente reserva, pide o pregunta.
const pide = lineas => {
  $('.mu-aviso p').textContent = lineas.filter(Boolean).join('\n')
  $('.mu-aviso').showModal()
}

// Días y horas para elegir. Devuelve una función que dice lo elegido, o nada si falta algo.
const citas = (caja, horas, cerrado = [0]) => {
  let dia = '', hora = ''
  const dias = crea('div', '', 'dias'), rejilla = crea('div', '', 'horas'), hoy = new Date()
  dias.setAttribute('role', 'group'); dias.setAttribute('aria-label', 'Día')
  rejilla.setAttribute('role', 'group'); rejilla.setAttribute('aria-label', 'Hora')
  const pulsa = (grupo, b) => [...grupo.children].forEach(x => x.setAttribute('aria-pressed', x === b))
  const pinta = n => {
    hora = ''
    rejilla.replaceChildren(...horas.map((h, i) => {
      const b = crea('button', h)
      b.type = 'button'
      b.disabled = (i * 7 + n * 3) % 5 === 0
      b.setAttribute('aria-pressed', false)
      b.onclick = () => { hora = h; pulsa(rejilla, b) }
      return b
    }))
  }
  for (let i = 1, n = 0; n < 5; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i)
    if (cerrado.includes(d.getDay())) continue
    const b = crea('button'), cual = n++
    b.type = 'button'
    b.append(crea('span', d.toLocaleDateString('es-ES', {weekday: 'short'})), crea('small', d.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'})))
    b.setAttribute('aria-pressed', false)
    b.onclick = () => { dia = d.toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'}); pulsa(dias, b); pinta(cual) }
    dias.append(b)
  }
  caja.append(dias, rejilla)
  dias.firstChild.click()
  return () => hora && `${dia}, a las ${hora}`
}

{
  const barra = crea('div', '', 'mu')
  barra.setAttribute('role', 'region')
  barra.setAttribute('aria-label', 'Probar este ejemplo con tu marca')
  barra.innerHTML = `<a href="../#webs">Volver</a><button type="button" class="mu-abre" aria-expanded="false">Ponle tu nombre</button>
   <div class="mu-tuyo"><input type="text" maxlength="40" placeholder="Pon aquí tu nombre" aria-label="El nombre de tu negocio"><label><i></i>Color<input type="color" aria-label="Tu color"></label><label><span>Logo</span><input type="file" accept="image/*" aria-label="Tu logo"></label><button type="button" class="mu-quita">Quitar</button></div>
   <a class="mu-si" href="../?plantilla=${ID}#contacto">La quiero<span>, desde&nbsp;90&nbsp;€</span></a>`
  const aviso = crea('dialog', '', 'mu-aviso')
  aviso.innerHTML = '<h2>Así te llegaría a tu WhatsApp</h2><div><p></p></div><button type="button">Entendido</button>'
  $('button', aviso).onclick = () => aviso.close()
  document.body.append(barra, aviso)
  const [nombre, color, logo] = $$('input', barra), abre = $('.mu-abre', barra), quita = $('.mu-quita', barra)
  const cambia = () => { quita.hidden = !marca.nombre && !marca.color && !marca.logo; viste() }
  nombre.value = marca.nombre || ''
  color.value = marca.color || COLOR
  nombre.oninput = () => { marca.nombre = nombre.value.trim(); guarda(); cambia() }
  color.oninput = () => { marca.color = color.value; guarda(); cambia() }
  logo.onchange = async () => {
    const img = new Image()
    if (!logo.files[0]) return
    img.src = URL.createObjectURL(logo.files[0])
    try { await img.decode() } catch { $('span', logo.parentElement).textContent = 'Prueba con JPG o PNG'; return }
    const c = document.createElement('canvas'), e = Math.min(1, 260 / Math.max(img.naturalWidth, img.naturalHeight))
    c.width = Math.max(1, img.naturalWidth * e); c.height = Math.max(1, img.naturalHeight * e)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    marca.logo = c.toDataURL('image/png')
    $('span', logo.parentElement).textContent = 'Logo'
    guarda(); cambia()
  }
  quita.onclick = () => { marca.nombre = marca.color = marca.logo = ''; nombre.value = logo.value = ''; color.value = COLOR; guarda(); cambia() }
  abre.onclick = () => abre.setAttribute('aria-expanded', barra.classList.toggle('abierta'))
  cambia()
}
