// El trozo de panel de la portada: cambia de verdad la web del restaurante que hay al lado.
{
  const caja = $('.vivo'), marco = $('iframe', caja), precio = $('#v-precio'), plato = $('#v-plato')
  const COLORES = [['#9b1c31', '#f4d58d', 'Granate'], ['#1d4e89', '#ffd166', 'Azul'], ['#2f5d3a', '#f2e3bc', 'Verde'], ['#c4501b', '#ffe0b8', 'Naranja']]
  let color = 0, tocado = false, lista = false
  const dentro = s => marco.contentDocument?.querySelector(s)
  const encaja = () => { marco.style.transform = `scale(${marco.parentElement.clientWidth / 390})` }
  const pinta = () => {
    if (!lista) return
    const n = precio.value.trim(), vale = /^\d{1,3}([.,]\d{1,2})?$/.test(n)
    precio.setAttribute('aria-invalid', !vale)
    if (vale) { const v = +n.replace(',', '.'); dentro('.menu strong').textContent = v.toLocaleString('es-ES', {minimumFractionDigits: v % 1 ? 2 : 0}) + '\u00a0€' }
    if (plato.value.trim()) dentro('.menu .hoja li').textContent = plato.value.trim()
  }
  const tine = () => {
    $$('.v-colores button').forEach((b, i) => b.setAttribute('aria-pressed', i === color))
    if (lista) marco.contentWindow.eval(`DATOS.c = '${COLORES[color][0]}'; DATOS.c2 = '${COLORES[color][1]}'; aplica()`)
  }
  $('.v-colores').append(...COLORES.map(([a, b, n], i) => {
    const x = document.createElement('button')
    x.type = 'button'; x.setAttribute('aria-label', n); x.style.background = `linear-gradient(90deg, ${a} 50%, ${b} 50%)`
    x.onclick = () => { tocado = true; color = i; tine() }
    return x
  }))
  const empieza = () => {
    const menu = dentro('#menu')
    if (lista || !dentro('.menu .hoja li')) return
    lista = true
    marco.contentDocument.documentElement.style.scrollBehavior = 'auto'
    const sube = () => marco.contentWindow.scrollTo(0, menu.offsetTop - 66)
    sube(); marco.contentDocument.fonts.ready.then(sube); setTimeout(sube, 1500)
    pinta(); tine()
  }
  marco.addEventListener('load', empieza)
  if (marco.contentDocument?.readyState === 'complete') empieza()
  $('form', caja).onsubmit = e => e.preventDefault()
  $('form', caja).addEventListener('input', () => { tocado = true; pinta() })
  $('form', caja).addEventListener('focusin', () => { tocado = true })
  new ResizeObserver(encaja).observe(marco.parentElement)
  // La primera vez que se ve, se cambia solo el precio para que se entienda. Si ya lo has tocado tú, no.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) new IntersectionObserver((l, o) => {
    if (!l[0].isIntersecting) return
    o.disconnect()
    ;['1', '13', '13,', '13,5', '13,50'].forEach((t, i) => setTimeout(() => { if (!tocado) { precio.value = t; pinta() } }, 1600 + i * 260))
  }, {threshold: .6}).observe($('.telefono'))
}

// Por qué cuesta lo que cuesta: lo que valdría cada parte a medida, con los precios de tique.js, y el descuento por tener la base hecha.
{
  const partes = [['Una web para tu negocio', COSAS.web[2]], ...[['panel', 'Panel para cambiarla tú'], ['carta', 'Carta, precios o clases'], ['galeria', 'Galería de fotos'], ['mapa', 'Mapa y horario'], ['whatsapp', 'Reservas a tu WhatsApp'], ['dominio', 'Dominio y alojamiento, un año']].map(([k, n]) => [n, EXTRAS[k][1]])]
  const total = COSAS.lista[2], resta = partes.reduce((s, x) => s + x[1], 0) - total, caja = $('.cuenta')
  $('ul', caja).append(...[...partes, ['La base ya está hecha', -resta]].map(([n, v]) => {
    const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b')
    a.textContent = n; b.textContent = euros(v).replace('-', '−'); li.className = v < 0 ? 'menos' : ''
    li.append(a, b)
    return li
  }))
  $('.suma strong', caja).textContent = euros(total)
  $('.cuota', caja).textContent = euros(CUOTA)
}

// El vídeo de cada web hecha. Sin JavaScript, el enlace abre el archivo.
{
  const caja = document.querySelector('#video'), v = caja.querySelector('video')
  document.querySelectorAll('[data-video]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    v.poster = `video/${a.dataset.video}.webp`; v.src = a.getAttribute('href')
    caja.querySelector('a').href = `webs/${a.dataset.video}.html`
    caja.showModal(); v.play().catch(() => {})
  }))
  caja.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load() })
  caja.addEventListener('click', e => { if (e.target === caja || e.target.closest('button')) caja.close() })
}
