// Panel de administración. En la muestra (?web=...) los cambios se quedan en el navegador; en la web de un cliente se guardan en su servidor, con contraseña.
const PEDIDA = new URLSearchParams(location.search).get('web')
let DEMO, ID, ORIGEN, d, sucio = false, antes

const estado = (t, aviso) => { $('#estado').textContent = t; $('#estado').classList.toggle('aviso', !!aviso) }
const claves = () => [...Object.keys(COMUN), ...Object.keys(PROPIO[ID])]
const PARTES = {}

// --- Cambios, vista previa y guardado ---
const marco = $('iframe')
let espera, ancho = 390
const encaja = () => {
  const h = $('.hueco'), e = Math.min(1, h.clientWidth / ancho)
  marco.style.width = ancho + 'px'; marco.style.height = h.clientHeight / e + 'px'
  marco.style.transform = `scale(${e}) translateX(-50%)`
}
const previa = () => {
  if (!pon('borrador-' + ID, d, sessionStorage)) return
  const w = marco.contentWindow, y = marco.dataset.va ? w.scrollY : 0
  marco.onload = () => { marco.dataset.va = 1; w.document.documentElement.style.scrollBehavior = 'auto'; w.scrollTo(0, y); encaja() }
  marco.dataset.va ? w.location.reload() : marco.src = (DEMO ? ID + '.html' : './') + '?marco'
}
const faltan = () => !d.titular || !d.nif || !(d.domicilio || d.direccion)
const fallos = () => {
  const mal = revisa(ID, d).mal
  $$('nav button').forEach(b => b.classList.toggle('ojo', PARTES[b.textContent].de.some(k => mal.includes(k))))
  $$('nav button').forEach(b => b.classList.toggle('vacia', !DEMO && b.textContent === 'Datos legales' && faltan()))
  return mal.map(k => Object.keys(PARTES).find(p => PARTES[p].de.includes(k))).filter((p, i, l) => p && l.indexOf(p) === i)
}
// Las fotos pesan demasiado para ir en un enlace: el cliente las manda por WhatsApp
const sinFotos = v => typeof v === 'string' ? (v.startsWith('data:') ? '' : v) : Array.isArray(v) ? v.map(sinFotos) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sinFotos(x)])) : v
const guardaMuestra = async () => {
  const suyo = Object.fromEntries(claves().filter(k => JSON.stringify(d[k]) !== JSON.stringify(ORIGEN[k])).map(k => [k, d[k]]))
  const cabe = pon('tienda-' + ID, suyo)
  pon('muestra', {nombre: suyo.nombre || '', color: suyo.c || '', logo: d.logo.startsWith('data:') ? d.logo : ''})
  // El NIF no viaja en el enlace del pedido: se pone luego en el panel de verdad
  const {logo, nif, ...resto} = sinFotos(suyo)
  pon('enlace-' + ID, {url: Object.keys(resto).length ? new URL(ID, location.href).href + '#a=' + await comprime(resto) : ''})
  estado(cabe ? 'Guardado en tu navegador' : 'En la muestra no caben más fotos. En tu web sí cabrán.', !cabe)
}
const cambia = () => {
  sucio = true
  const mal = fallos()
  if (mal.length) estado('Revisa: ' + mal.join(', '), true)
  else estado(DEMO ? 'Guardando…' : 'Tienes cambios sin guardar', !DEMO)
  $('#guarda').disabled = !!mal.length
  $('#quien').textContent = d.nombre
  clearTimeout(espera)
  espera = setTimeout(() => { previa(); if (DEMO && !mal.length) guardaMuestra() }, 450)
}
const api = async (ruta, o = {}) => {
  const r = await fetch('api/' + ruta, {...o, signal: AbortSignal.timeout(30000)}), j = await r.json().catch(() => ({}))
  if (r.status === 401 && ruta !== 'entrar') pideClave()
  if (!r.ok) throw Error(j.error || 'No se ha podido guardar. Prueba otra vez.')
  return j
}
const dice = e => e.name === 'TypeError' || e.name === 'TimeoutError' ? 'No hay conexión. Tus cambios siguen aquí: prueba otra vez.' : e.message
const guarda = async () => {
  const b = $('#guarda')
  b.disabled = true; estado('Guardando…')
  const va = JSON.stringify(Object.fromEntries(claves().filter(k => d[k] !== undefined).map(k => [k, d[k]])))
  try {
    const {v} = await api('datos', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: `{"v":${d.v || 0},"datos":${va}}`})
    d.v = v
    // El servidor tarda hasta un minuto en repartir los cambios: mientras, esta copia manda en el panel
    pon('guardado-' + ID, {v, datos: JSON.parse(va)})
    sucio = JSON.stringify(Object.fromEntries(claves().filter(k => d[k] !== undefined).map(k => [k, d[k]]))) !== va
    estado(sucio ? 'Tienes cambios sin guardar' : 'Guardado. En un minuto lo ven tus clientes.', sucio)
  } catch (e) { estado(dice(e), true) }
  b.disabled = false
}

// --- Piezas del formulario. Cada una escribe en o[k] ---
const campo = (o, k, titulo, {tipo = 'text', max = 60, ayuda, clase = '', hueco = ''} = {}) => {
  const l = crea('label', titulo, 'campo ' + clase), i = document.createElement(tipo === 'largo' || tipo === 'lineas' ? 'textarea' : 'input'), num = tipo === 'precio' || tipo === 'numero'
  if (i.type !== 'textarea') i.type = num ? 'text' : tipo
  if (num) i.inputMode = 'decimal'
  if (tipo === 'largo') i.rows = 2
  i.maxLength = tipo === 'lineas' ? 2000 : num ? 7 : max
  i.placeholder = hueco
  i.value = tipo === 'lineas' ? o[k].join('\n') : num ? String(o[k] ?? '').replace('.', ',') : o[k] ?? ''
  i.oninput = () => {
    const t = i.value.trim()
    o[k] = tipo === 'lineas' ? t.split('\n').map(x => x.trim().slice(0, 90)).filter(Boolean) : num ? (/^\d+([.,]\d{1,2})?$/.test(t) ? +t.replace(',', '.') : NaN) : t
    l.classList.toggle('no', num && Number.isNaN(o[k]))
    cambia()
  }
  l.append(i)
  if (ayuda) l.append(crea('small', ayuda))
  return l
}
const encoge = async (archivo, lado, tipo, calidad) => {
  const img = new Image(); img.src = URL.createObjectURL(archivo)
  try { await img.decode() } finally { URL.revokeObjectURL(img.src) }
  const c = document.createElement('canvas'), e = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight))
  c.width = Math.max(1, img.naturalWidth * e); c.height = Math.max(1, img.naturalHeight * e)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return DEMO ? c.toDataURL(tipo, calidad) : new Promise(r => c.toBlob(r, tipo, calidad))
}
const sube = async (archivo, logo) => {
  let f
  try { f = await encoge(archivo, logo ? 400 : DEMO ? 900 : 1600, logo ? 'image/png' : 'image/jpeg', DEMO ? .7 : .82) } catch { throw Error('Esa imagen no se puede abrir. Prueba con un JPG o un PNG.') }
  return DEMO ? f : (await api('foto', {method: 'POST', body: f})).foto
}
const foto = (o, k, titulo, {logo, quita} = {}) => {
  const c = crea('div', '', 'foto' + (logo ? ' logo' : '')), l = crea('label'), x = document.createElement('input'), fuera = crea('button', 'Quitar', 'li')
  const pinta = () => {
    const ve = o[k] ? new Image() : crea('i')
    if (o[k]) { ve.src = o[k]; ve.alt = '' }
    l.replaceChildren(o[k] ? 'Cambiar' : titulo, x); fuera.hidden = !o[k] && !quita
    c.replaceChildren(ve, l, fuera)
  }
  x.type = 'file'; x.accept = 'image/*'; x.setAttribute('aria-label', titulo)
  x.onchange = async () => {
    if (!x.files[0]) return
    estado('Subiendo la foto…')
    try { o[k] = await sube(x.files[0], logo); cambia() } catch (e) { estado(dice(e), true) }
    x.value = ''; pinta()
  }
  fuera.onclick = () => { if (quita) return quita(); o[k] = ''; pinta(); cambia() }
  pinta()
  return c
}
const mueveEn = (l, i, a) => { [l[i], l[a]] = [l[a], l[i]] }
// Lista de filas: columnas es [título, tipo, máximo, ¿ocupa todo el ancho?]
const lista = (l, columnas, nuevo, boton, repinta, {min = 0, max = 60} = {}) => {
  const g = crea('div', '', 'grupo')
  l.forEach((f, i) => {
    const c = crea('div', '', 'fila'), pie = crea('div', '', 'pie')
    columnas.forEach(([t, tipo, m, ancha], k) => {
      const clase = ancha ? 'ancha' : ''
      if (tipo === 'foto') { const e = foto(f, k, 'Poner foto'); e.classList.add('ancha'); c.append(e) }
      else if (tipo === 'marcas') {
        const e = crea('div', '', 'marcas ancha')
        for (const [m, n] of [['g', 'Sin gluten'], ['l', 'Sin lactosa'], ['v', 'Vegetariano']]) { const b = crea('label'), x = document.createElement('input'); x.type = 'checkbox'; x.checked = f[k].includes(m); x.onchange = () => { if (m === 'g' && x.checked && (f[4] || '').includes('a')) { x.checked = false; return estado('Has marcado que lleva gluten.', true) } f[k] = [...'glv'].filter(y => y === m ? x.checked : f[k].includes(y)).join(''); cambia() }; b.append(x, n); e.append(b) }
        c.append(e)
      } else if (tipo === 'alergenos') {
        const e = crea('fieldset', '', 'marcas ancha'), casillas = {}
        const marca = (m, n) => { const b = crea('label'), x = document.createElement('input'); x.type = 'checkbox'; x.checked = (f[k] || '').includes(m); casillas[m] = x; x.onchange = () => {
          f[k] = m === '-' ? (x.checked ? '-' : '') : Object.keys(ALERGENOS).filter(y => casillas[y].checked).join('')
          Object.entries(casillas).forEach(([y, z]) => { z.checked = f[k].includes(y) })
          // Si lleva gluten no puede ir como «Sin gluten»
          if (f[k].includes('a') && f[3].includes('g')) { f[3] = f[3].replace('g', ''); $('input', e.previousSibling).checked = false }
          cambia()
        }; b.append(x, n); return b }
        e.append(crea('legend', t), ...Object.entries(ALERGENOS).map(([m, n]) => marca(m, n)), marca('-', 'No lleva ninguno'))
        c.append(e)
      } else if (tipo === 'si') { const b = crea('label', '', 'si ancha'), x = document.createElement('input'); x.type = 'checkbox'; x.checked = !!f[k]; x.onchange = () => { f[k] = x.checked; cambia() }; b.append(x, t); c.append(b) }
      else if (tipo === 'horas') {
        const e = crea('div', '', 'grupo ancha'); e.style.marginTop = 0
        e.append(crea('b', t), ...f[k].map((h, j) => {
          const u = crea('div', '', 'hora'), s = document.createElement('select'), x = document.createElement('input'), q = crea('button', 'Quitar', 'li')
          s.append(...[1, 2, 3, 4, 5, 6, 0].map(n => new Option(DIAS[n], n, false, n === h[0]))); s.setAttribute('aria-label', 'Día'); s.onchange = () => { h[0] = +s.value; cambia() }
          x.type = 'time'; x.value = h[1]; x.setAttribute('aria-label', 'Hora'); x.oninput = () => { h[1] = x.value; cambia() }
          q.onclick = () => { quitando(); f[k].splice(j, 1); repinta(); cambia() }
          u.append(s, x, q); return u
        }))
        const mas = crea('button', 'Añadir día y hora', 'mas'); mas.disabled = f[k].length >= 30; mas.onclick = () => { f[k].push([1, '18:00']); repinta(); cambia() }
        e.append(mas); c.append(e)
      } else c.append(campo(f, k, t, {tipo, max: m, clase}))
    })
    if (i) { const s = crea('button', 'Subir'); s.onclick = () => { mueveEn(l, i, i - 1); repinta(); cambia() }; pie.append(s) }
    if (i < l.length - 1) { const s = crea('button', 'Bajar'); s.onclick = () => { mueveEn(l, i, i + 1); repinta(); cambia() }; pie.append(s) }
    if (l.length > min) { const q = crea('button', 'Quitar'); q.setAttribute('aria-label', 'Quitar ' + (f[0] || 'esto')); q.onclick = () => { quitando(); l.splice(i, 1); repinta(); cambia() }; pie.append(q) }
    c.append(pie); g.append(c)
  })
  if (l.length < max) { const b = crea('button', boton, 'mas'); b.onclick = () => { l.push(structuredClone(nuevo)); repinta(); cambia(); const c = [...$$('.fila', $('main'))].find(x => !$('input', x)?.value); $('input', c || g)?.focus() }; g.append(b) }
  return g
}
// Una lista de textos sueltos se edita como filas de una columna
const sueltos = (o, k, titulo, max) => campo(o, k, titulo, {tipo: 'lineas', max, ayuda: 'Uno en cada línea.'})
let reloj
const quitando = () => {
  antes = structuredClone(d)
  $('#deshace').hidden = false
  clearTimeout(reloj); reloj = setTimeout(() => $('#deshace').hidden = true, 8000)
}
$('#deshace button').onclick = () => { d = antes; $('#deshace').hidden = true; abre(actual); cambia() }

// --- Las partes del panel ---
let actual
const abre = p => {
  actual = p
  $$('nav button').forEach(b => b.setAttribute('aria-current', b.textContent === p))
  const m = $('main'), y = m.scrollTop, misma = m.dataset.p === p, abiertos = misma ? $$('details', m).map(x => x.open) : []
  m.dataset.p = p
  m.replaceChildren(crea('h2', p), ...(PARTES[p].nota ? [crea('p', PARTES[p].nota)] : []), ...PARTES[p].pinta(() => abre(p)))
  $$('details', m).forEach((x, i) => { if (abiertos[i]) x.open = true })
  m.scrollTop = misma ? y : 0
}
const grupo = (...c) => { const g = crea('div', '', 'grupo'); g.append(...c); return g }
const monta = () => {
  const P = (n, de, pinta, nota) => PARTES[n] = {de, pinta, nota}
  P('Mi negocio', ['nombre', 'lema', 'telefono', 'whatsapp', 'correo', 'direccion'], () => [grupo(
    campo(d, 'nombre', 'Nombre', {max: 40}), campo(d, 'lema', 'Una frase que diga qué haces', {tipo: 'largo', max: 160}),
    campo(d, 'telefono', 'Teléfono para que te llamen', {tipo: 'tel', max: 20, ayuda: 'Si lo dejas vacío se usa el de WhatsApp.'}), campo(d, 'whatsapp', 'WhatsApp', {tipo: 'tel', max: 20, ayuda: 'Aquí te llegan las reservas. Sin WhatsApp, te llegan al correo.'}),
    campo(d, 'correo', 'Correo', {tipo: 'email', max: 100}), campo(d, 'direccion', 'Dirección', {max: 110, ayuda: 'Con la calle, el número y el pueblo: de ahí sale el mapa.'}))])
  P('Horario', ['tramos', 'cerrado'], () => {
    const v = [d.tramos[0]?.[0], d.tramos[0]?.[1], d.tramos[1]?.[0] || '', d.tramos[1]?.[1] || ''], horas = crea('div', '', 'dos'), dias = crea('div', '', 'dias')
    ;['Abre', 'Cierra', 'Abre otra vez', 'Cierra otra vez'].forEach((t, i) => { const l = crea('label', t, 'campo'), x = document.createElement('input'); x.type = 'time'; x.value = v[i]; x.oninput = () => { v[i] = x.value; d.tramos = [[v[0], v[1]], [v[2], v[3]]].filter(t => t[0] || t[1]); cambia() }; l.append(x); horas.append(l) })
    dias.append(...[1, 2, 3, 4, 5, 6, 0].map(n => { const b = crea('button', DIAS[n]); b.setAttribute('aria-pressed', d.cerrado.includes(n)); b.onclick = () => { d.cerrado = d.cerrado.includes(n) ? d.cerrado.filter(x => x !== n) : [...d.cerrado, n]; b.setAttribute('aria-pressed', d.cerrado.includes(n)); cambia() }; return b }))
    return [grupo(horas, crea('h3', 'Días que cierras'), dias)]
  }, 'Si no cierras a mediodía, deja vacías las dos últimas horas.')
  if (ID === 'restaurante') {
    P('Menú del día', ['menu'], re => {
      if (!d.menu) { const b = crea('button', 'Poner menú del día', 'mas'); b.onclick = () => { d.menu = structuredClone(ORIGEN.menu) || {precio: 12, dias: 'De lunes a viernes', incluye: 'Pan y bebida', platos: {'De primero': [], 'De segundo': []}}; re(); cambia() }; return [grupo(b)] }
      const m = d.menu, quita = crea('button', 'No tengo menú del día', 'li'); quita.onclick = () => { quitando(); d.menu = null; re(); cambia() }
      return [grupo(campo(m, 'precio', 'Precio en euros', {tipo: 'precio'}), campo(m, 'dias', 'Cuándo se sirve', {max: 80}), campo(m, 'incluye', 'Qué incluye', {max: 120}), ...Object.keys(m.platos).map(t => sueltos(m.platos, t, t, 90)), quita)]
    }, 'Cámbialo cada mañana en un momento.')
    P('Carta', ['carta'], re => {
      const l = Object.entries(d.carta), junta = () => { d.carta = Object.fromEntries(l) }
      return [grupo(...l.map((s, i) => {
        const c = crea('details'), g = crea('div', '', 'grupo'), n = campo(s, 0, 'Nombre del apartado', {max: 60}), pie = crea('div', '', 'pie'), x = $('input', n)
        x.oninput = null
        x.onchange = () => { const t = x.value.trim(), si = t && !/^\d+$/.test(t) && !l.some((o, j) => j !== i && o[0] === t); if (si) { s[0] = t; junta(); re(); cambia() } else { x.value = s[0]; estado('Ese apartado necesita un nombre distinto.', true) } }
        if (i) { const b = crea('button', 'Subir el apartado'); b.onclick = () => { mueveEn(l, i, i - 1); junta(); re(); cambia() }; pie.append(b) }
        if (l.length > 1) { const b = crea('button', 'Quitar el apartado'); b.onclick = () => { quitando(); l.splice(i, 1); junta(); re(); cambia() }; pie.append(b) }
        g.append(n, lista(s[1], [['Plato', 'text', 70, 1], ['Explicación', 'text', 140], ['Precio', 'precio'], ['', 'marcas'], ['Alérgenos que lleva', 'alergenos']], ['', '', NaN, '', ''], 'Añadir un plato', re, {min: 1}), pie)
        c.append(crea('summary', `${s[0]} (${s[1].length})`), g)
        return c
      }), ...(l.length < 15 ? [(() => { const b = crea('button', 'Añadir un apartado', 'mas'); b.onclick = () => { let n = 'Apartado nuevo', k = 2; while (d.carta[n]) n = `Apartado nuevo ${k++}`; d.carta[n] = [['Plato nuevo', '', 1, '']]; re(); $$('main details').at(-1).open = true; cambia() }; return b })()] : []))]
    }, 'Marca los alérgenos de cada plato: es obligatorio informar de ellos, y hay clientes que se fían de esto. Lo que dejes sin marcar sale como «pregúntanos».')
    P('Platos con foto', ['destacados'], re => [lista(d.destacados, [['Plato', 'text', 60], ['Precio', 'precio'], ['', 'foto']], ['', NaN, ''], 'Añadir un plato', re, {max: 6})], 'Lo que más se pide. Tres quedan muy bien.')
    P('Mesas', ['zonas', 'maximo'], () => [grupo(campo(d, 'maximo', 'Personas como mucho en una mesa', {tipo: 'numero'}), sueltos(d, 'zonas', 'Sitios que se pueden pedir', 40))])
  }
  if (ID === 'barberia') {
    P('Precios', ['servicios'], re => [lista(d.servicios, [['Servicio', 'text', 50, 1], ['Explicación', 'text', 120, 1], ['Minutos', 'numero'], ['Precio', 'precio']], ['', '', 30, NaN], 'Añadir un servicio', re, {min: 1, max: 40})])
    P('Equipo', ['equipo'], () => [grupo(sueltos(d, 'equipo', 'Quién corta', 40))], 'Con dos o más, el cliente puede elegir con quién.')
  }
  if (ID === 'gimnasio') {
    P('Precios', ['cuotas', 'aviso', 'matricula', 'permanencia', 'baja'], re => [lista(d.cuotas, [['Tarifa', 'text', 50], ['Precio', 'precio'], ['Cada cuánto', 'text', 30, 1], ['Qué entra, uno en cada línea', 'lineas', 90, 1], ['Destacarla', 'si']], ['', NaN, 'al mes', [], false], 'Añadir una tarifa', re, {min: 1, max: 8}), grupo(campo(d, 'aviso', 'Nota debajo de los precios', {tipo: 'largo', max: 200}), campo(d, 'matricula', 'Matrícula', {max: 200}), campo(d, 'permanencia', 'Permanencia', {tipo: 'largo', max: 200}), campo(d, 'baja', 'Cómo darse de baja', {tipo: 'largo', max: 200}))])
    P('Clases', ['clases'], re => [lista(d.clases, [['Clase', 'text', 50, 1], ['Qué es', 'text', 140, 1], ['Quién la da', 'text', 40], ['Minutos', 'numero'], ['', 'foto'], ['Días y horas', 'horas']], ['', '', '', 60, '', [[1, '18:00']]], 'Añadir una clase', re, {min: 1, max: 25})])
  }
  P('Fotos', ['portada', 'fotos'], re => {
    const g = crea('div', '', 'galeria')
    g.append(...d.fotos.map((_, i) => foto(d.fotos, i, 'Poner foto', {quita: () => { quitando(); d.fotos.splice(i, 1); re(); cambia() }})))
    if (d.fotos.length < 12) { const nueva = ['']; const f = foto(nueva, 0, 'Añadir una foto'), x = $('input', f), sigue = x.onchange; x.onchange = async () => { await sigue(); if (nueva[0]) { d.fotos.push(nueva[0]); re(); cambia() } }; g.append(f) }
    return [grupo(crea('h3', 'Portada'), foto(d, 'portada', 'Poner foto'), crea('h3', 'Galería'), g)]
  }, 'Hechas con el móvil valen, si son de día y sin flash. La primera de la galería sale más grande. Si sale gente, pídele permiso, y a sus padres si tiene menos de 14 años.')
  P('Logo, colores y letra', ['logo', 'c', 'c2', 'p', 'letra'], re => {
    const pal = crea('div', '', 'pal'), tres = crea('div', '', 'tres'), letras = crea('div', '', 'letras')
    pal.append(...ORIGEN.paletas.map((v, i) => { const b = crea('button'); b.setAttribute('aria-label', `Colores ${i + 1}`); b.setAttribute('aria-pressed', [d.c, d.c2, d.p].join() === v.join()); v.forEach(x => { const s = crea('i'); s.style.background = x; b.append(s) }); b.onclick = () => { [d.c, d.c2, d.p] = v; re(); cambia() }; return b }))
    ;[['c', 'Principal'], ['c2', 'Segundo'], ['p', 'Fondo']].forEach(([k, t]) => { const l = crea('label', t, 'campo'), i = document.createElement('input'); i.type = 'color'; i.value = d[k]; i.oninput = () => { d[k] = i.value; cambia() }; l.append(i); tres.append(l) })
    letras.append(...Object.entries(LETRAS).map(([k, l]) => { cargaLetra(k); const b = crea('button', d.nombre.slice(0, 16) || 'Mi negocio'); b.style.fontFamily = `"${l[0]}"`; b.style.fontWeight = l[2]; b.setAttribute('aria-label', `Letra ${l[0]}`); b.setAttribute('aria-pressed', d.letra === k); b.onclick = () => { d.letra = k; re(); cambia() }; return b }))
    return [grupo(crea('h3', 'Logo'), foto(d, 'logo', 'Poner mi logo', {logo: true}), crea('h3', 'Colores'), pal, tres, crea('h3', 'Tipo de letra'), letras)]
  }, 'El texto se pone claro u oscuro solo, para que siempre se lea.')
  P('Textos', ['textos'], () => [grupo(...Object.entries(ORIGEN.textos).map(([k, t]) => {
    const l = campo({[k]: d.textos[k] ?? t}, k, `Donde pone «${t.length > 40 ? t.slice(0, 40) + '…' : t}»`, {tipo: t.length > 40 ? 'largo' : 'text', max: t.length > 40 ? 300 : 60, hueco: t}), i = $('input,textarea', l)
    i.oninput = () => { const v = i.value.trim(); if (v) d.textos[k] = v; else delete d.textos[k]; cambia() }
    return l
  }))], 'Títulos y botones. Si dejas uno vacío, vuelve el de antes.')
  P('Redes', ['instagram', 'facebook', 'tiktok', 'resenas'], () => [grupo(campo(d, 'instagram', 'Instagram'), campo(d, 'facebook', 'Facebook'), campo(d, 'tiktok', 'TikTok'), campo(d, 'resenas', 'Enlace a tus opiniones de Google', {tipo: 'url', max: 300, ayuda: 'Tiene que empezar por https://'}))], 'Pon solo el nombre de usuario. Lo que dejes vacío no sale.')
  P('Datos legales', ['titular', 'nif', 'domicilio', 'registro'], () => [grupo(
    campo(d, 'titular', 'Quién lleva el negocio', {max: 90, ayuda: 'Tu nombre y apellidos, o el de la empresa.'}), campo(d, 'nif', 'NIF', {max: 20}),
    campo(d, 'domicilio', 'Domicilio, si no es el del local', {max: 110}), campo(d, 'registro', 'Registro mercantil, solo si es una empresa', {max: 160}))], 'La ley pide que se vea en la web. Sale en «Aviso legal y privacidad», al final de la página.')
  $('nav').append(...Object.keys(PARTES).map(p => { const b = crea('button', p); b.onclick = () => abre(p); return b }))
}

// --- Arranque ---
const empieza = () => {
  $('#entra').hidden = true
  if (!$('#todo').hidden) return
  $('#todo').hidden = false
  $('#quien').textContent = d.nombre
  document.title = 'Editar ' + d.nombre
  $('#sal').textContent = DEMO ? 'Volver' : 'Ver mi web'; $('#sal').href = DEMO ? ID + '.html' : './'
  $('#guarda').hidden = DEMO; $('#quiero').hidden = !DEMO; $('#quiero').href = `../?plantilla=${ID}#contacto`
  estado(DEMO ? 'Pruébalo: solo lo ves tú. En tu web se entra con contraseña.' : 'Cambia lo que quieras y dale a Guardar.')
  monta(); abre('Mi negocio'); fallos(); previa()
  if (!DEMO && faltan()) estado('Rellena «Datos legales»: la ley pide que se vea quién lleva el negocio.', true)
}
const pideClave = () => { $('#entra').hidden = false; $('#todo').hidden = true; $('#entra input').focus() }
$('#entra').onsubmit = async e => {
  e.preventDefault()
  const i = $('#entra input'), m = $('#entra .mal'), b = $('#entra button')
  b.disabled = true; m.textContent = ''
  try { await api('entrar', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({clave: i.value})}); i.value = ''; $('nav').childElementCount ? ($('#entra').hidden = true, $('#todo').hidden = false) : empieza() } catch (x) { m.textContent = x.name === 'TypeError' ? 'No hay conexión.' : x.message }
  b.disabled = false
}
$('#guarda').onclick = guarda
$('#mira').onclick = () => { const si = $('#todo').classList.toggle('mirando'); $('#mira').textContent = si ? 'Seguir editando' : 'Ver cómo queda'; encaja() }
$$('.modos button').forEach((b, i) => b.onclick = () => { ancho = i ? 1280 : 390; $$('.modos button').forEach(x => x.setAttribute('aria-pressed', x === b)); encaja() })
addEventListener('resize', encaja)
addEventListener('beforeunload', e => { if (sucio && !DEMO) e.preventDefault() })

const s = document.createElement('script')
s.src = Object.hasOwn(PROPIO, PEDIDA || '') ? `datos/${PEDIDA}.js` : 'datos.js'
s.onerror = () => { document.body.replaceChildren(crea('p', 'No encuentro la web que quieres editar. Ábrela desde su página.')) }
s.onload = async () => {
  ID = DATOS.id; DEMO = DATOS.demo; ORIGEN = structuredClone(DATOS)
  d = structuredClone(DATOS)
  if (DEMO) { Object.assign(d, borrador(ID)); return empieza() }
  const mio = lee('guardado-' + ID)
  if (mio.v > (d.v || 0)) Object.assign(d, revisa(ID, mio.datos).bien, {v: mio.v})
  try { await api('yo'); empieza() } catch (e) { if ($('#entra').hidden) document.body.replaceChildren(crea('p', dice(e))) }
}
document.body.append(s)
