// La portada: escribes el nombre, eliges el oficio y la portada cambia. Cada portada es una página de muestras/.
{
  const caja = $('.tunombre input'), local = $('.local'), luna = $('.luna'), pc = $('.vista-pc'), movil = $('.vista-movil'), entera = $('#entera')
  const botones = $$('.rotulos button'), quieto = matchMedia('(prefers-reduced-motion: reduce)'), ancha = matchMedia('(min-width: 861px)')
  const marca = () => { try { return JSON.parse(localStorage.getItem('muestra')) || {} } catch { return {} } }
  const guarda = d => { try { localStorage.setItem('muestra', JSON.stringify({...marca(), ...d})) } catch { /* sin sitio donde guardarlo */ } }
  const isla = $('.local .isla'), aviso = (t, ocupada) => { $('span', isla).textContent = t; isla.classList.toggle('ocupada', !!ocupada) }
  let estilo = '', turno = 0

  const nombre = () => caja.value.trim()
  const direccion = () => `muestras/${estilo}.html${nombre() ? '#' + encodeURIComponent(nombre()) : ''}`
  // El rótulo encoge para que quepan los nombres largos
  const cabe = () => caja.style.setProperty('--k', Math.min(1, 12 / Math.max(caja.value.length, 1)))

  // El ordenador se dibuja a 1280 y el móvil a 390, y se reducen hasta su hueco
  const encaja = () => [[pc, ancha.matches ? 1280 : 0], [movil, 390]].forEach(([d, base]) => {
    const w = d.clientWidth, h = d.clientHeight, e = base && w ? w / base : 1
    $$('iframe', d).forEach(f => Object.assign(f.style, {width: (base || w) + 'px', height: h / e + 'px', transform: `scale(${e})`}))
  })
  const marco = d => {
    const f = document.createElement('iframe')
    f.title = d === pc ? 'Muestra de la portada' : ''
    f.src = direccion()
    d.replaceChildren(f)
    return new Promise(si => { f.onload = si; setTimeout(si, 2500) })
  }
  const abre = async (id, primera) => {
    if (id === estilo) return
    estilo = id
    const mio = ++turno, espera = ms => new Promise(si => setTimeout(si, quieto.matches ? 0 : ms))
    botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.e === id))
    const oficio = botones.find(b => b.dataset.e === id).textContent.toLowerCase()
    aviso('Montando tu ' + oficio, true)
    luna.classList.add('cerrada')
    if (!primera) await espera(420)
    if (mio !== turno) return
    local.className = 'local r-' + id
    // El color elegido tiñe también los botones y los dibujos de más abajo
    const v = getComputedStyle(local)
    for (const c of ['--marca', '--sobre', '--p', '--t']) document.documentElement.style.setProperty(c === '--p' ? '--papel' : c === '--t' ? '--letra' : c, v.getPropertyValue(c))
    // Y las luces del fondo: delante, el más claro de sus dos colores
    const claro = c => { const n = parseInt(c.trim().slice(1), 16); return (n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114 }
    const [luz, luz2] = ['--marca', '--p'].map(c => v.getPropertyValue(c).trim()).sort((a, b) => claro(b) - claro(a))
    document.documentElement.style.setProperty('--luz', luz)
    document.documentElement.style.setProperty('--luz2', luz2)
    entera.href = direccion()
    const listas = [marco(pc)]
    if (ancha.matches) listas.push(marco(movil))
    encaja()
    await Promise.all(listas)
    await espera(180)
    if (mio !== turno) return
    luna.classList.remove('cerrada')
    aviso(nombre() ? nombre() + ', lista' : 'Lista. Ponle tu nombre')
  }

  botones.forEach(b => b.onclick = () => {
    guarda({oficio: b.dataset.e})
    abre(b.dataset.e)
    b.scrollIntoView({inline: 'center', block: 'nearest', behavior: quieto.matches ? 'auto' : 'smooth'})
  })
  caja.value = marca().nombre || ''
  cabe()
  caja.oninput = () => {
    cabe()
    guarda({nombre: nombre()})
    entera.href = direccion()
    aviso(nombre() ? nombre() + ', lista' : 'Lista. Ponle tu nombre')
    $$('iframe', local).forEach(f => f.contentWindow.postMessage({nombre: nombre()}, '*'))
  }
  caja.onkeydown = e => { if (e.key === 'Enter') caja.blur() }
  new ResizeObserver(encaja).observe(local)
  ancha.addEventListener('change', () => { const e = estilo; estilo = ''; movil.replaceChildren(); abre(e, true) })
  // En los precios y en el pedido se sabe de qué muestra viene
  $('#una-asi').onclick = () => {
    $('[data-encarga=web]').click()
    $('#pedido [name=negocio]').value = nombre()
    $('#pedido [name=gusta]').value = `La muestra de ${botones.find(b => b.dataset.e === estilo).textContent.toLowerCase()} de tu web`
    $('#pedido').dispatchEvent(new Event('input', {bubbles: true}))
  }
  const inicial = botones.some(b => b.dataset.e === marca().oficio) ? marca().oficio : 'navaja'
  luna.classList.add('cerrada')
  abre(inicial, true)
}
