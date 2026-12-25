// Pedidos: pasos, vista previa, precio orientativo, tique en imagen y envío por WhatsApp.
{
  const {correo: CORREO, whatsapp: WHATSAPP} = MIO

  const forma = $('#pedido'), tique = $('#tique'), pasos = $$('fieldset', forma), fin = $('#hecho')
  // Cada opción lleva su dibujo: la clave es el valor de la opción
  const DIBUJOS = {lista: 'rocket', web: 'globe', completa: 'panels-top-left', tienda: 'shopping-cart', movil: 'smartphone', pc: 'monitor', otra: 'lightbulb', hablar: 'message-circle',
    'Conseguir clientes': 'users', Vender: 'shopping-cart', 'Dar citas o reservas': 'calendar-check', 'Enseñar mi trabajo': 'images', 'Organizarme por dentro': 'briefcase', 'Otra cosa': 'lightbulb',
    nose: 'circle-help', propio: 'pen-line',
    cuentas: 'user', panel: 'sliders-horizontal', pagos: 'credit-card', avisos: 'bell', reservas: 'calendar-days', carta: 'book-open', galeria: 'images', mapa: 'map-pin', whatsapp: 'whatsapp', idiomas: 'languages', logo: 'palette', dominio: 'globe',
    Fotos: 'camera', Textos: 'file-text', Dominio: 'globe', 'Una web antigua': 'app-window', calma: 'coffee', mes: 'calendar-days', quincena: 'clock', ya: 'rocket', Bizum: 'smartphone', Transferencia: 'wallet', 'Lo hablamos': 'message-circle'}
  const dibujo = v => DIBUJOS[v] ? `<svg class="ic" aria-hidden="true"><use href="img/iconos.svg#${DIBUJOS[v]}"/></svg>` : ''
  const opcion = (tipo, nombre, valor, titulo, nota, precio) =>
    `<label class="op"><input type="${tipo}" name="${nombre}" value="${valor}"><span>${dibujo(valor)}<b>${titulo}</b>${nota ? `<small>${nota}</small>` : ''}${precio ? `<em>${precio}</em>` : ''}</span></label>`

  $('[data-op=cosa]').innerHTML = ['lista', ...Object.keys(COSAS).filter(k => k !== 'lista' && !YA_NO.includes(k))].map(k => [k, COSAS[k]]).map(([k, [t, n, p]]) => opcion('radio', 'cosa', k, t, n, p ? 'desde ' + euros(p) : p === 0 ? 'a medida' : 'gratis')).join('')
  $('[data-op=plantilla]').innerHTML = A_LA_VENTA.map(k => [k, PLANTILLAS[k]]).map(([k, [t]]) => `<label class="op foto"><input type="radio" name="plantilla" value="${k}"><span><img src="img/web-${k}.webp" alt="" width="720" height="450" loading="lazy"><b>${t}</b></span></label>`).join('')
  $('[data-op=uso]').innerHTML = USOS.map(u => opcion('radio', 'uso', u, u)).join('')
  // Cada estilo se enseña con una web en pequeño, que coge los colores y el nombre que va poniendo
  const MINI = '<span class="m-barra"><b class="m-nombre"></b><i></i><i></i></span><span class="m-portada"><b class="m-titulo"></b><span class="m-boton"></span></span><span class="m-fotos"><i></i><i></i><i></i></span>'
  $('[data-op=estilo]').innerHTML = Object.entries(ESTILOS).map(([k, t]) => `<label class="op est"><input type="radio" name="estilo" value="${k}"><span><span class="mini" aria-hidden="true">${dibujo(k) || `<span class="maqueta" data-estilo="${k}">${MINI}</span>`}</span><b>${t}</b></span></label>`).join('')
  $('[data-op=color]').innerHTML = Object.entries(COLORES).map(([c, t]) => `<label class="bote" style="--b:${c}"><input type="radio" name="color" value="${c}" aria-label="${t}"><span></span></label>`).join('') +
    '<label class="bote otro"><input type="color" id="otro-color" value="#00a3a3" aria-label="Elegir otro color"><span>Otro</span></label>'
  $('[data-op=extra]').innerHTML = Object.entries(EXTRAS).filter(([k]) => !YA_NO.includes(k)).map(([k, [t, p]]) => opcion('checkbox', 'extra', k, t, '', '+' + euros(p))).join('')
  $('[data-op=tengo]').innerHTML = TENGO.map(t => opcion('checkbox', 'tengo', t, t)).join('')
  $('[data-op=plazo]').innerHTML = Object.entries(PLAZOS).map(([k, [t, p]]) => opcion('radio', 'plazo', k, t, '', p ? `+${p} %` : 'sin recargo')).join('')
  $('[data-op=pago]').innerHTML = PAGOS.map(t => opcion('radio', 'pago', t, t)).join('')
  $('[name=estilo][value=nose]').checked = $('[name=color]').checked = true

  const hoy = new Date()
  const numero = `${String(hoy.getFullYear()).slice(2)}${String(hoy.getMonth() + 1).padStart(2, 0)}${String(hoy.getDate()).padStart(2, 0)}-${Math.floor(1000 + Math.random() * 9000)}`
  const fecha = hoy.toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'})
  let paso = 0, vistos = 0, colorSuelto = '', segundo = '', logo = null, foto, enlace = '', presupuesto = 0

  const lee = () => {
    const d = new FormData(forma), v = n => (d.get(n) || '').trim()
    const cosa = v('cosa'), hablar = cosa === 'hablar', extras = hablar ? [] : d.getAll('extra'), plazo = hablar ? '' : v('plazo')
    const base = COSAS[cosa]?.[2] || 0
    const suma = base + extras.reduce((s, e) => s + EXTRAS[e][1], 0)
    const prisa = plazo ? Math.round(suma * PLAZOS[plazo][1] / 100) : 0
    return {
      cosa, hablar, plantilla: cosa === 'lista' ? v('plantilla') : '', extras, plazo, pago: hablar ? '' : v('pago'), primero: PRIMERO, permiso: !hablar && d.has('permiso'), base, prisa, total: suma + prisa,
      uso: hablar ? '' : v('uso'), negocio: hablar ? '' : v('negocio'), sector: hablar ? '' : v('sector'),
      detalle: [hablar ? '' : v('detalle'), !hablar && cosa !== 'lista' && v('estilo') === 'propio' && v('mio') ? 'Mi estilo: ' + v('mio') : '', v('mensaje')].filter(Boolean).join('\n'),
      estilo: hablar || cosa === 'lista' || vistos < 2 ? '' : ESTILOS[v('estilo')], color: colorSuelto || v('color'), logotipo: hablar || vistos < 2 ? '' : v('logotipo'), gusta: hablar ? '' : v('gusta'), tengo: hablar ? [] : d.getAll('tengo'),
      dominio: hablar ? '' : v('dominio'), segundo, nombre: v('nombre'), correo: v('correo'), telefono: v('telefono'), via: v('via'), trampa: v('_honey')
    }
  }
  // Para hablar basta con el primer paso y el último.
  const ruta = () => lee().hablar ? [0, pasos.length - 1] : pasos.map((_, i) => i)
  const fila = (a, b, clase = '') => {
    const li = document.createElement('li'), s = document.createElement('span'), n = document.createElement('b')
    s.textContent = a
    n.textContent = b
    li.className = clase
    li.append(s, n)
    return li
  }

  // Vista previa con su nombre, su color y su estilo
  const maqueta = p => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(p.color.slice(i, i + 2), 16))
    const elegido = new FormData(forma).get('estilo'), m = $('.diseno>.maqueta'), otro = ['nose', 'propio'].includes(elegido)
    m.dataset.estilo = otro ? 'limpio' : elegido
    $('.mio').hidden = elegido !== 'propio'
    m.dataset.forma = p.cosa === 'movil' ? 'movil' : 'web'
    forma.style.setProperty('--col', p.color)
    forma.style.setProperty('--col2', segundo || p.color)
    forma.style.setProperty('--encima', r * .299 + g * .587 + b * .114 > 150 ? '#17141c' : '#fff')
    const pon = (clase, texto) => $$(clase, forma).forEach(e => e.textContent = texto)
    pon('.m-nombre', p.negocio || 'Tu negocio')
    pon('.m-titulo', p.sector || 'Lo que haces, dicho claro')
    pon('.m-boton', p.cosa === 'tienda' || p.uso === 'Vender' ? 'Comprar' : p.extras.includes('reservas') || p.uso === 'Dar citas o reservas' ? 'Pedir cita' : 'Escríbenos')
  }

  const pinta = () => {
    const p = lee(), l = lineas(p)
    $('.t-num').textContent = `Pedido ${numero}`
    $('.t-fecha').textContent = fecha
    $('.t-lineas').replaceChildren(...(l.length ? l.map(([a, b]) => fila(a, b)) : [fila('Elige qué quieres', '', 'vacio')]))
    $('.t-datos').replaceChildren(...datos(p).map(([a, b]) => fila(a, b)))
    $('.t-detalle').textContent = p.detalle
    $('.t-total b').textContent = $('.mini b').textContent = p.cosa ? precio(p) : euros(0)
    $('.t-nota').textContent = p.hablar ? 'Hablar no cuesta nada' : 'Precio orientativo. No compromete a nada.'
    $('.dominio').hidden = !conCuota(p)
    $$('.pagos b').forEach((b, i) => b.textContent = reparto(p)[i])
    maqueta(p)
  }

  const ve = (n, foco = true) => {
    paso = n
    vistos = Math.max(vistos, n)
    const r = ruta(), i = r.indexOf(n)
    pasos.forEach((f, j) => f.hidden = j !== n)
    $('.avance').textContent = `Paso ${i + 1} de ${r.length}`
    $('.barra-paso i').style.width = (i + 1) / r.length * 100 + '%'
    $('#atras').hidden = i === 0
    $('#sigue').textContent = i === r.length - 1 ? 'Enviar el tique' : 'Siguiente'
    $('#fallo').textContent = ''
    $('.permiso').hidden = lee().hablar
    $('#mensaje-nombre').textContent = lee().hablar ? '¿Qué me quieres decir?' : '¿Algo más? (si quieres)'
    pinta()
    if (foco) {
      $('legend', pasos[n]).focus({preventScroll: true})
      const arriba = forma.getBoundingClientRect().top
      if (arriba < 60) scrollBy({top: arriba - 90, behavior: 'smooth'})
    }
  }

  // Devuelve [aviso, campo] si falta algo en el paso actual
  const falta = () => {
    const p = lee(), campo = n => $(`[name=${n}]`, forma)
    if (paso === 0 && !p.cosa) return ['Elige una de las opciones.']
    if (paso === 0 && p.cosa === 'lista' && !p.plantilla) return ['Elige cuál de las tres te gusta.']
    if (paso === 1 && !p.uso) return ['Dime para qué la quieres.']
    if (paso === 1 && p.cosa !== 'lista' && p.detalle.length < 10) return ['Cuéntame en una frase qué necesitas.', campo('detalle')]
    if (paso === 4 && !p.plazo) return ['Dime para cuándo la quieres.']
    if (paso === 4 && !p.pago) return ['Elige cómo prefieres pagar.']
    if (paso === pasos.length - 1) {
      if (!p.nombre) return ['Escribe tu nombre.', campo('nombre')]
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.correo)) return ['Revisa el correo: parece que falta algo.', campo('correo')]
      const cifras = p.telefono.replace(/\D/g, '').length
      if (p.via !== 'Correo' && !p.telefono) return [`Para contestarte por ${p.via === 'WhatsApp' ? 'WhatsApp' : 'teléfono'} necesito tu número.`, campo('telefono')]
      if (p.telefono && (cifras < 9 || cifras > 15)) return ['Revisa el teléfono: tiene que llevar al menos 9 cifras.', campo('telefono')]
      if (!p.hablar && !p.permiso) return ['Marca la casilla del permiso para poder enseñar el trabajo.', campo('permiso')]
      if (p.hablar && !p.detalle) return ['Escríbeme al menos una frase.', campo('mensaje')]
    }
  }

  const texto = p => [
    `*${p.hablar ? 'Mensaje' : 'Pedido'} ${numero}*`, fecha, '',
    ...lineas(p).map(([a, b]) => b ? `${a}: ${b}` : a),
    p.hablar ? '' : `*Total orientativo: ${precio(p)}*`, '',
    ...datos(p).map(([a, b]) => `${a}: ${b}`), '',
    p.detalle && `*${p.hablar ? 'Mensaje' : 'Qué necesita'}*\n${p.detalle}`
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim()


  // El enlace a la web tal como la ha dejado con «Ajustar»: con él se prepara la suya
  const miVersion = id => { try { const {url} = JSON.parse(localStorage.getItem('enlace-' + id)); return /^https?:\/\//.test(url) && 'Así la he dejado: ' + url } catch { return '' } }

  // Lo que me llega al chat: corto y como si me lo escribiera el cliente. Lo demás va en el tique.
  const mensaje = p => [
    `Hola Iván, soy ${p.nombre}${p.negocio ? `, de ${p.negocio}` : ''}${p.sector ? ` (${p.sector})` : ''}.`,
    p.plantilla && `Quiero la web de ${PLANTILLAS[p.plantilla][0].toLowerCase()} que tienes hecha, con mi marca.`,
    p.plantilla && miVersion(p.plantilla),
    presupuesto && `Mi presupuesto: hasta ${euros(presupuesto)}.`,
    p.detalle,
    p.dominio && conCuota(p) && `El dominio que me gustaría: ${p.dominio}`,
    p.gusta && `Me gusta esta: ${p.gusta}`,
    `Mi contacto: ${[p.correo, p.telefono].filter(Boolean).join(', ')}. Mejor por ${p.via === 'Llamada' ? 'llamada' : p.via === 'Correo' ? 'correo' : 'WhatsApp'}.`,
    p.permiso && 'Te doy permiso para enseñar el trabajo en tu porfolio y en tus redes.',
    `*Tiquet:* ${enlace}`
  ].filter(Boolean).join('\n\n')

  // Copia de reserva a mi correo. Si no sale, no estorba: el pedido va por WhatsApp.
  const correo = async (p, t) => {
    if (p.trampa) return
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + CORREO, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          _subject: `${p.hablar ? 'Mensaje' : 'Pedido'} ${numero} de ${p.nombre}: ${COSAS[p.cosa][0]}`,
          _template: 'table', _captcha: 'false', email: p.correo,
          ...Object.fromEntries(datos(p)), Total: precio(p), Tique: t
        })
      })
      const j = await r.json()
      if (r.ok && String(j.success) === 'true') {
        tique.classList.add('sellado')
        $('.copia').textContent = 'También me ha llegado una copia al correo.'
      }
    } catch { /* va por WhatsApp */ }
  }

  const movil = matchMedia('(pointer: coarse)').matches, pregunta = $('#pregunta')
  const copia = () => navigator.clipboard.write([new ClipboardItem({'image/png': foto})])
  const termina = async () => {
    const p = lee(), q = resumen(p, numero, fecha), boton = $('#sigue')
    boton.disabled = true
    enlace = new URL('tique', location.href.split('#')[0]).href + '#' + codigo(p, numero, hoy)
    try {
      foto = await dibujaTique(q, logo)
    } catch { /* sin imagen, el pedido va igual por escrito */ }
    boton.disabled = false
    const t = `${texto(p)}\n\nTiquet: ${enlace}`
    $$('.wa').forEach(a => a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje(p))}`)
    $('#mail').href = `mailto:${CORREO}?subject=${encodeURIComponent('Pedido ' + numero)}&body=${encodeURIComponent(t.replaceAll('*', ''))}`
    $('h3', fin).textContent = `Aquí tienes tu tique, ${p.nombre}`
    $('.estado').textContent = 'Mándamelo por WhatsApp y te contesto yo mismo.'
    $('#guarda').hidden = $('#foto').hidden = !foto
    $('#foto').textContent = movil && navigator.canShare?.({files: [foto]}) ? 'Mandar también la imagen' : 'Copiar la imagen'
    $('.copia').textContent = ''
    forma.hidden = true
    fin.hidden = false
    tique.classList.remove('sale', 'sellado')
    void tique.offsetWidth
    tique.classList.add('sale')
    pregunta.showModal()
    correo(p, t)
  }
  // Al decir que sí se abre mi chat con el pedido escrito, y la imagen queda copiada por si la quiere pegar.
  const enviado = copiada => {
    $('h3', fin).textContent = 'Te espero en WhatsApp'
    $('.estado').textContent = 'Dale a enviar en el chat y ya hablamos por ahí. Si tienes logo o fotos, mándamelos también.' + (copiada && !movil ? ' La imagen del tique está copiada: puedes pegarla con Ctrl + V.' : '')
  }
  $$('.wa').forEach(a => a.addEventListener('click', () => {
    pregunta.close()
    enviado(false)
    if (foto && !movil && navigator.clipboard?.write) copia().then(() => enviado(true), () => {})
  }))
  $('#ahora-no').onclick = () => pregunta.close()
  pregunta.addEventListener('close', () => {
    $('h3', fin).focus({preventScroll: true})
    const alto = fin.getBoundingClientRect().top
    if (alto < 60 || alto > innerHeight * .4) scrollBy({top: alto - 90, behavior: 'smooth'})
  })
  $('#foto').onclick = async () => {
    const ayuda = $('.copia')
    if (movil && navigator.canShare?.({files: [foto]})) {
      try { await navigator.share({files: [foto]}) } catch (e) { if (e.name !== 'AbortError') bajaTique(foto) }
      return
    }
    try { await copia(); ayuda.textContent = 'Imagen copiada. Pégala en el chat con Ctrl + V.' }
    catch { bajaTique(foto); ayuda.textContent = 'Imagen guardada. Adjúntala en el chat.' }
  }

  // Su logo se queda en su navegador: sale en la vista previa y en el tique, y da el color principal.
  const ponColor = c => {
    const otro = $('#otro-color'), bote = otro.parentElement
    otro.value = colorSuelto = c
    bote.style.setProperty('--b', c)
    bote.classList.add('puesto')
    $$('[name=color]', forma).forEach(x => x.checked = false)
  }
  const colorDe = img => {
    const c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: true}), cuenta = {}
    c.width = c.height = 48
    x.drawImage(img, 0, 0, 48, 48)
    const d = x.getImageData(0, 0, 48, 48).data
    for (let i = 0; i < d.length; i += 4) {
      const [r, g, b, a] = d.slice(i, i + 4), viveza = Math.max(r, g, b) - Math.min(r, g, b)
      if (a < 200 || viveza < 50) continue
      const k = [r, g, b].map(v => v >> 5).join()
      const t = cuenta[k] ||= [0, 0, 0, 0]
      t[0]++; t[1] += r; t[2] += g; t[3] += b
    }
    const gana = Object.values(cuenta).sort((a, b) => b[0] - a[0])[0]
    return gana && gana[0] > 20 && '#' + gana.slice(1).map(v => Math.round(v / gana[0]).toString(16).padStart(2, 0)).join('')
  }
  const ponLogo = async src => {
    const img = new Image()
    img.src = src
    await img.decode()
    logo = img
    $('.m-logo').src = img.src
    $('.m-logo').hidden = false
    $('[name=logotipo][value^="Lo tiene"]').checked = true
    $('[name=extra][value=logo]').checked = false
    return colorDe(img)
  }
  $('#logo').onchange = async e => {
    const archivo = e.target.files[0], aviso = $('.logo-aviso')
    if (!archivo) return
    let c
    try { c = await ponLogo(URL.createObjectURL(archivo)) } catch { aviso.textContent = 'No he podido abrir esa imagen. Prueba con un JPG o un PNG.'; return }
    if (c) ponColor(c)
    aviso.textContent = c ? 'He cogido el color de tu logo. Cámbialo si no es ese.' : 'Logo puesto. Elige tú los colores.'
    pinta()
  }
  $('#segundo').oninput = e => { segundo = e.target.value; $('#segundo').parentElement.classList.add('puesto'); $('#segundo').parentElement.style.setProperty('--b', segundo) }

  forma.addEventListener('input', e => {
    if (e.target.id === 'presupuesto') return
    if (e.target.id === 'otro-color') ponColor(e.target.value)
    if (e.target.name === 'logotipo') $('[name=extra][value=logo]').checked = e.target.value.startsWith('Que se lo')
    if (e.target.name === 'extra' && e.target.value === 'logo') $('[name=logotipo]:checked').checked = false, $(`[name=logotipo][value^="${e.target.checked ? 'Que se lo' : 'No necesita'}"]`).checked = true
    if (e.target.name === 'color') { colorSuelto = ''; $('.bote.otro').classList.remove('puesto') }
    $('#fallo').textContent = ''
    pinta()
  })
  // Lo que ya va incluido no se ofrece como añadido, y una web ya hecha trae su propio estilo.
  const ajusta = () => {
    const {cosa} = lee(), incluido = {tienda: ['pagos'], lista: ['carta', 'whatsapp', 'mapa', 'galeria', 'panel', 'dominio'], movil: ['dominio'], pc: ['dominio']}[cosa] || []
    $$('[name=extra]', forma).forEach(x => {
      x.closest('.op').hidden = incluido.includes(x.value)
      if (x.closest('.op').hidden) x.checked = false
    })
    $$('.solo-lista').forEach(e => e.hidden = cosa !== 'lista')
    $$('.solo-medida').forEach(e => e.hidden = cosa === 'lista')
    $('.diseno').classList.toggle('sola', cosa === 'lista')
    $('#detalle-nombre').textContent = cosa === 'lista' ? '¿Qué le cambiarías? (si quieres)' : 'Explícame qué necesitas'
  }
  forma.addEventListener('change', e => {
    if (e.target.name !== 'cosa') return
    ajusta()
    ve(0, false)
  })
  forma.addEventListener('submit', e => {
    e.preventDefault()
    const mal = falta()
    if (mal) { $('#fallo').textContent = mal[0]; mal[1]?.focus(); return }
    const r = ruta(), i = r.indexOf(paso)
    i === r.length - 1 ? termina() : ve(r[i + 1])
  })
  $('#atras').onclick = () => { const r = ruta(); ve(r[r.indexOf(paso) - 1]) }
  $('#corrige').onclick = () => { fin.hidden = true; forma.hidden = false; ve(pasos.length - 1) }
  $('#guarda').onclick = () => bajaTique(foto)

  // «La quiero»: llega con la web elegida y con el nombre, el color y el logo que haya probado en ella.
  const quiere = async id => {
    if (!A_LA_VENTA.includes(id)) return
    fin.hidden = true
    forma.hidden = false
    $('[name=cosa][value=lista]').checked = $(`[name=plantilla][value=${id}]`).checked = true
    let m = {}
    try { m = JSON.parse(localStorage.getItem('muestra')) || {} } catch { /* sin marca probada */ }
    if (m.nombre) $('[name=negocio]').value = m.nombre
    if (/^#[\da-f]{6}$/i.test(m.color)) ponColor(m.color)
    ajusta()
    ve(0, false)
    if (/^data:image\//.test(m.logo)) try { const c = await ponLogo(m.logo); if (c && !m.color) ponColor(c); pinta() } catch { /* se lo pide luego */ }
  }
  // «Pedirla» desde el folleto: llega con el encargo elegido y pasa a contar qué necesita.
  const encarga = cosa => {
    fin.hidden = true
    forma.hidden = false
    const op = cosa && $(`[name=cosa][value=${cosa}]`)
    if (op) op.checked = true
    ajusta()
    ve(op ? 1 : 0, false)
    requestAnimationFrame(() => forma.scrollIntoView({block: 'start', behavior: 'instant'}))
  }
  // Barra de presupuesto: de cada tipo de trabajo, lo más completo que cabe
  const barra = $('#presupuesto')
  const vale = ([cosa, extras]) => COSAS[cosa][2] + extras.reduce((s, e) => s + EXTRAS[e][1], 0)
  const recomienda = () => {
    const tope = +barra.value, mejor = {}
    $('#tope').textContent = euros(tope) + (tope >= +barra.max ? ' o más' : '')
    PACKS.filter(k => vale(k) <= tope).forEach(k => { if (!mejor[k[0]] || vale(k) > vale(mejor[k[0]])) mejor[k[0]] = k })
    const l = Object.values(mejor).sort((a, b) => vale(b) - vale(a)).slice(0, 3)
    $('.consejos').replaceChildren(...l.map(k => {
      const [cosa, extras, para] = k, li = document.createElement('li'), b = document.createElement('button'), pon = (t, x) => { const e = document.createElement(t); e.textContent = x; b.append(e) }
      b.type = 'button'
      pon('b', COSAS[cosa][0]); pon('span', para); pon('em', euros(vale(k)))
      b.onclick = () => {
        presupuesto = tope
        $(`[name=cosa][value=${cosa}]`).checked = true
        ajusta()
        $$('[name=extra]', forma).forEach(x => x.checked = extras.includes(x.value))
        $('[name=logotipo][value^="No necesita"]').checked = $('[name=logotipo]:checked')?.value.startsWith('Que se lo') || !$('[name=logotipo]:checked') || $('[name=logotipo][value^="No necesita"]').checked
        $$('.consejos button').forEach(o => o.setAttribute('aria-pressed', o === b))
        pinta()
        $(cosa === 'lista' ? '.solo-lista' : '[data-op=cosa]').scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})
      }
      b.setAttribute('aria-pressed', false)
      li.append(b)
      return li
    }))
    if (!l.length) { const li = document.createElement('li'); li.textContent = `Lo más barato que hago son ${euros(COSAS.web[2])}. Elige «Solo hablar» y vemos qué se puede hacer.`; $('.consejos').append(li) }
  }
  barra.oninput = () => { presupuesto = +barra.value; recomienda() }
  recomienda()

  $$('[data-encarga]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); if (location.hash !== '#contacto') history.pushState(null, '', '#contacto'); encarga(a.dataset.encarga); $('legend', pasos[paso]).focus({preventScroll: true}) }))
  $$('[data-quiero]').forEach(a => a.addEventListener('click', () => quiere(a.dataset.quiero)))

  ajusta()
  ve(0, false)
  quiere(new URLSearchParams(location.search).get('plantilla'))
}
