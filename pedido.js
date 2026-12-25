// Pedidos: pasos, precio orientativo, tique y envío a mi correo.
{
  const CORREO = 'ivanledesmamartinez2007@gmail.com'

  // PRECIOS en euros. Para cambiarlos, toca solo estos números.
  const COSAS = {
    web: ['Web sencilla', 'Una página para presentarte', 180],
    completa: ['Web completa', 'Varias páginas y formulario', 380],
    tienda: ['Tienda online', 'Catálogo, carrito y pagos', 650],
    movil: ['App de Android', 'Para el móvil', 750],
    pc: ['Programa de Windows', 'Para el ordenador', 550],
    ia: ['Asistente o automatismo', 'Que haga tareas solo', 450],
    otra: ['Otra cosa', 'Me la cuentas y te digo', 0],
    hablar: ['Solo hablar', 'Una duda, un trabajo, un café', null]
  }
  const EXTRAS = {
    cuentas: ['Cuentas de usuario', 120],
    panel: ['Panel para cambiarlo tú', 150],
    pagos: ['Cobros con tarjeta', 150],
    ia: ['Inteligencia artificial', 200],
    avisos: ['Avisos o correos automáticos', 60],
    reservas: ['Reservas o citas', 120],
    idiomas: ['Otro idioma', 60],
    logo: ['Logo y colores', 80]
  }
  const PLAZOS = {
    calma: ['Sin prisa', 0],
    mes: ['En un mes', 0],
    quincena: ['En dos semanas', 25],
    ya: ['Lo antes posible', 40]
  }
  const USOS = ['Mi negocio', 'Un proyecto personal', 'Un evento', 'Estudios', 'Mi empresa, para dentro', 'Otro']

  const euros = n => n.toLocaleString('es-ES') + ' €'
  const forma = $('#pedido'), tique = $('#tique'), pasos = $$('fieldset', forma)
  const opcion = (tipo, nombre, valor, titulo, nota, precio) =>
    `<label class="op"><input type="${tipo}" name="${nombre}" value="${valor}"><span><b>${titulo}</b>${nota ? `<small>${nota}</small>` : ''}${precio ? `<em>${precio}</em>` : ''}</span></label>`

  $('[data-op=cosa]').innerHTML = Object.entries(COSAS).map(([k, [t, n, p]]) => opcion('radio', 'cosa', k, t, n, p ? 'desde ' + euros(p) : p === 0 ? 'a medida' : 'gratis')).join('')
  $('[data-op=uso]').innerHTML = USOS.map(u => opcion('radio', 'uso', u, u)).join('')
  $('[data-op=extra]').innerHTML = Object.entries(EXTRAS).map(([k, [t, p]]) => opcion('checkbox', 'extra', k, t, '', '+' + euros(p))).join('')
  $('[data-op=plazo]').innerHTML = Object.entries(PLAZOS).map(([k, [t, p]]) => opcion('radio', 'plazo', k, t, '', p ? `+${p} %` : 'sin recargo')).join('')

  const hoy = new Date()
  const numero = `${String(hoy.getFullYear()).slice(2)}${String(hoy.getMonth() + 1).padStart(2, 0)}${String(hoy.getDate()).padStart(2, 0)}-${Math.floor(1000 + Math.random() * 9000)}`
  const fecha = hoy.toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'})
  let paso = 0

  const lee = () => {
    const d = new FormData(forma), v = n => (d.get(n) || '').trim()
    const cosa = v('cosa'), hablar = cosa === 'hablar', extras = hablar ? [] : d.getAll('extra'), plazo = hablar ? '' : v('plazo')
    const base = COSAS[cosa]?.[2] || 0
    const suma = base + extras.reduce((s, e) => s + EXTRAS[e][1], 0)
    const prisa = plazo ? Math.round(suma * PLAZOS[plazo][1] / 100) : 0
    return {cosa, hablar, extras, plazo, base, prisa, total: suma + prisa, uso: hablar ? '' : v('uso'), detalle: v('detalle'), nombre: v('nombre'), contacto: v('contacto'), via: v('via'), trampa: v('_honey')}
  }
  // Los pasos que tocan: para hablar basta con el primero y el último.
  const ruta = () => lee().hablar ? [0, pasos.length - 1] : pasos.map((_, i) => i)
  const precio = p => p.hablar ? 'Gratis' : p.cosa === 'otra' ? (p.total ? 'Desde ' + euros(p.total) : 'A medida') : euros(p.total)

  const fila = (a, b, clase = '') => {
    const li = document.createElement('li'), s = document.createElement('span'), n = document.createElement('b')
    s.textContent = a
    n.textContent = b
    li.className = clase
    li.append(s, n)
    return li
  }
  const lineas = p => [
    p.cosa && [COSAS[p.cosa][0], p.hablar ? '' : p.base ? euros(p.base) : 'a medida'],
    ...p.extras.map(e => [EXTRAS[e][0], euros(EXTRAS[e][1])]),
    p.prisa && [`Prisa (${PLAZOS[p.plazo][0].toLowerCase()})`, euros(p.prisa)]
  ].filter(Boolean)
  const datos = p => [
    p.uso && ['Para', p.uso],
    p.plazo && ['Plazo', PLAZOS[p.plazo][0]],
    p.nombre && ['Cliente', p.nombre],
    p.contacto && [p.via || 'Contacto', p.contacto]
  ].filter(Boolean)

  const pinta = () => {
    const p = lee(), l = lineas(p)
    $('.t-num').textContent = `Pedido ${numero}`
    $('.t-fecha').textContent = fecha
    $('.t-lineas').replaceChildren(...(l.length ? l.map(([a, b]) => fila(a, b)) : [fila('Elige qué quieres', '', 'vacio')]))
    $('.t-datos').replaceChildren(...datos(p).map(([a, b]) => fila(a, b)))
    $('.t-total b').textContent = p.cosa ? precio(p) : euros(0)
    $('.t-nota').textContent = p.hablar ? 'Hablar no cuesta nada' : 'Precio orientativo. No compromete a nada.'
    $('.mini b').textContent = p.cosa ? precio(p) : euros(0)
  }

  const ve = (n, foco = true) => {
    paso = n
    const r = ruta(), i = r.indexOf(n)
    pasos.forEach((f, j) => f.hidden = j !== n)
    $('.avance').textContent = `Paso ${i + 1} de ${r.length}`
    $('.barra-paso i').style.width = (i + 1) / r.length * 100 + '%'
    $('#atras').hidden = i === 0
    $('#sigue').textContent = i === r.length - 1 ? (lee().hablar ? 'Enviar mensaje' : 'Enviar pedido') : 'Siguiente'
    $('#fallo').textContent = ''
    if (foco) $('legend', pasos[n]).focus({preventScroll: true})
    const arriba = forma.getBoundingClientRect().top
    if (foco && arriba < 60) scrollBy({top: arriba - 90, behavior: 'smooth'})
  }

  const falta = () => {
    const p = lee()
    if (paso === 0 && !p.cosa) return 'Elige una de las opciones.'
    if (paso === 1 && !p.uso) return 'Dime para qué es.'
    if (paso === 3 && !p.plazo) return 'Dime para cuándo lo quieres.'
    if (paso === pasos.length - 1) {
      if (!p.nombre) return 'Escribe tu nombre.'
      const correo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.contacto), tel = /^\+?[\d\s().-]{9,20}$/.test(p.contacto) && p.contacto.replace(/\D/g, '').length >= 9
      if (p.via === 'Correo' ? !correo : !tel) return p.via === 'Correo' ? 'Revisa el correo: parece que falta algo.' : 'Revisa el teléfono: tiene que llevar al menos 9 cifras.'
      if ((p.hablar || p.cosa === 'otra') && !p.detalle && !$('#detalle2').value.trim()) return 'Cuéntame en una frase qué necesitas.'
      if (!$('#vale').checked) return 'Marca la casilla para poder enviármelo.'
    }
  }

  const texto = p => [`${p.hablar ? 'Mensaje' : 'Pedido'} ${numero} (${fecha})`, '', ...lineas(p).map(([a, b]) => b ? `${a}: ${b}` : a), `Total orientativo: ${precio(p)}`, '', ...datos(p).map(([a, b]) => `${a}: ${b}`), p.detalle && `Detalles: ${p.detalle}`].filter(x => typeof x === 'string').join('\n')

  const envia = async () => {
    const p = lee()
    p.detalle = [p.detalle, $('#detalle2').value.trim()].filter(Boolean).join('\n')
    const boton = $('#sigue')
    boton.disabled = true
    boton.textContent = 'Enviando…'
    let bien = false
    if (!p.trampa) try {
      const r = await fetch('https://formsubmit.co/ajax/' + CORREO, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          _subject: `${p.hablar ? 'Mensaje' : 'Pedido'} ${numero} de ${p.nombre}: ${COSAS[p.cosa][0]}`,
          _template: 'table',
          _captcha: 'false',
          ...(p.via === 'Correo' ? {email: p.contacto} : {}),
          Pedido: numero,
          Cliente: p.nombre,
          [p.via]: p.contacto,
          Quiere: COSAS[p.cosa][0],
          ...(p.hablar ? {} : {Para: p.uso, Extras: p.extras.map(e => EXTRAS[e][0]).join(', ') || 'Ninguno', Plazo: PLAZOS[p.plazo][0], 'Total orientativo': precio(p)}),
          Detalles: p.detalle || 'Sin detalles',
          Tique: texto(p)
        })
      })
      const j = await r.json()
      bien = r.ok && String(j.success) === 'true'
    } catch { /* se ofrece mandarlo a mano */ }
    boton.disabled = false
    const carta = `mailto:${CORREO}?subject=${encodeURIComponent((p.hablar ? 'Mensaje ' : 'Pedido ') + numero)}&body=${encodeURIComponent(texto(p))}`
    forma.hidden = true
    const fin = $('#hecho')
    fin.hidden = false
    $('h3', fin).textContent = bien ? `Recibido, ${p.nombre}` : 'Falta un toque tuyo'
    $('p', fin).textContent = bien ? `Me ha llegado tu ${p.hablar ? 'mensaje' : 'pedido'} al correo. Te contesto por ${p.via === 'Correo' ? 'correo' : p.via === 'WhatsApp' ? 'WhatsApp' : 'teléfono'}. Si quieres hablarme tú antes, aquí tienes mi contacto.` : 'No se ha podido enviar solo. Pulsa el botón y se abrirá tu correo con todo escrito.'
    $('#escribe').href = carta
    $('#escribe').textContent = bien ? 'Escribirme' : 'Enviarlo desde mi correo'
    tique.classList.toggle('sellado', bien)
    tique.classList.remove('sale')
    void tique.offsetWidth
    tique.classList.add('sale')
    $('h3', fin).focus({preventScroll: true})
    const alto = fin.getBoundingClientRect().top
    if (alto < 60 || alto > innerHeight * .6) fin.scrollIntoView({block: 'center', behavior: 'smooth'})
  }

  forma.addEventListener('input', () => { $('#fallo').textContent = ''; pinta() })
  forma.addEventListener('change', e => {
    if (e.target.name === 'cosa') {
      // Lo que ya va incluido no se ofrece como añadido.
      const incluido = {tienda: 'pagos', ia: 'ia'}[e.target.value]
      $$('[name=extra]', forma).forEach(x => {
        x.closest('.op').hidden = x.value === incluido
        if (x.value === incluido) x.checked = false
      })
      ve(0, false)
      pinta()
    }
    if (e.target.name === 'via') {
      const correo = e.target.value === 'Correo', c = $('#contacto-dato')
      c.type = correo ? 'email' : 'tel'
      c.autocomplete = correo ? 'email' : 'tel'
      $('#contacto-nombre').textContent = correo ? 'Tu correo' : 'Tu teléfono'
    }
  })
  forma.addEventListener('submit', e => {
    e.preventDefault()
    const mal = falta()
    if (mal) { $('#fallo').textContent = mal; return }
    const r = ruta(), i = r.indexOf(paso)
    i === r.length - 1 ? envia() : ve(r[i + 1])
  })
  $('#atras').onclick = () => { const r = ruta(); ve(r[r.indexOf(paso) - 1]) }
  $('#otro').onclick = () => location.reload()

  // Guardar el tique como imagen
  $('#guarda').onclick = async () => {
    await document.fonts.ready
    const p = lee(), l = lineas(p), d = datos(p), W = 640, H = 470 + (l.length + d.length) * 44
    const c = document.createElement('canvas'), x = c.getContext('2d')
    c.width = W
    c.height = H
    x.fillStyle = '#fff'
    x.fillRect(0, 0, W, H)
    x.fillStyle = '#17141c'
    let y = 70
    const letra = (t, f = '500 24px Archivo, sans-serif') => { x.font = f; x.textAlign = 'center'; x.fillText(t, W / 2, y) }
    const raya = () => { x.setLineDash([10, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(44, y); x.lineTo(W - 44, y); x.stroke(); y += 46 }
    const par = (a, b, f = '600 25px Archivo, sans-serif') => {
      x.font = f
      x.textAlign = 'right'
      x.fillText(b, W - 44, y, 330)
      x.textAlign = 'left'
      x.fillText(a, 44, y, W - 110 - Math.min(330, x.measureText(b).width))
      y += 44
    }
    letra('Iván Ledesma', '900 40px Archivo, sans-serif'); y += 40
    letra(`Pedido ${numero}, ${fecha}`); y += 34
    raya(); l.forEach(([a, b]) => par(a, b)); y -= 12; raya()
    par('Total', p.cosa ? precio(p) : euros(0), '900 36px Archivo, sans-serif')
    letra($('.t-nota').textContent, '500 20px Archivo, sans-serif'); y += 30
    raya(); d.forEach(([a, b]) => par(a, b)); y -= d.length ? 12 : 46; if (d.length) raya()
    letra('Mi contacto: ' + CORREO, '650 21px Archivo, sans-serif')
    const a = document.createElement('a')
    a.download = `pedido-${numero}.png`
    a.href = c.toDataURL('image/png')
    a.click()
  }

  ve(0, false)
  pinta()
}
