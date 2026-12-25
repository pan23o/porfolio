// Navegación entre pantallas, pestañas y marcos con las webs reales.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const alEntrar = {}

{
  const vistas = $$('.vista').map(v => v.id.slice(2))
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')

  const partes = $$('#v-inicio>div').map(d => d.id)

  const pinta = v => {
    vistas.forEach(x => $('#v-' + x).hidden = x !== v)
    document.body.dataset.v = v
    $$('.apps a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
    scrollTo({top: 0, behavior: 'instant'})
    alEntrar[v]?.()
  }
  // Las secciones viven en la portada; cada aplicación tiene su propia pantalla.
  const ruta = primera => {
    const pedido = location.hash.slice(1)
    const parte = partes.includes(pedido) ? pedido : ''
    const v = !parte && vistas.includes(pedido) ? pedido : 'inicio'
    const va = suave => parte && parte !== partes[0] ? $('#' + parte).scrollIntoView({behavior: suave && !quieto.matches ? 'smooth' : 'instant'}) : scrollTo({top: 0, behavior: suave && !quieto.matches ? 'smooth' : 'instant'})
    const foco = () => $(parte ? '#' + parte + ' :is(h1,h2)' : '#v-' + v + ' :is(h1,h2)').focus({preventScroll: true})
    if (primera === true) { pinta(v); if (parte) va(); return }
    if (v === 'inicio' && document.body.dataset.v === 'inicio') { va(true); foco(); return }
    // Al volver atrás desde una aplicación se sigue en la estantería
    const vuelve = !pedido && document.body.dataset.v !== 'inicio'
    const cambia = () => { pinta(v); if (parte) va(); else if (vuelve) $('#proyectos').scrollIntoView({behavior: 'instant'}) }
    if (!document.startViewTransition || quieto.matches) { cambia(); foco(); return }
    document.startViewTransition(cambia).updateCallbackDone.then(foco)
  }
  addEventListener('pointerdown', e => {
    document.documentElement.style.setProperty('--x', e.clientX + 'px')
    document.documentElement.style.setProperty('--y', e.clientY + 'px')
  })
  addEventListener('hashchange', ruta)

  // Pestañas de cada app
  $$('.fichas').forEach((caja, n) => {
    const hojas = [...caja.children]
    const tabs = document.createElement('div')
    tabs.className = 'tabs'
    tabs.setAttribute('role', 'tablist')
    const elige = i => hojas.forEach((h, j) => {
      h.hidden = i !== j
      tabs.children[j].setAttribute('aria-selected', i === j)
      tabs.children[j].tabIndex = i === j ? 0 : -1
    })
    hojas.forEach((h, i) => {
      h.id = `hoja${n}${i}`
      h.setAttribute('role', 'tabpanel')
      const b = document.createElement('button')
      b.textContent = h.dataset.f
      b.setAttribute('role', 'tab')
      b.setAttribute('aria-controls', h.id)
      b.onclick = () => elige(i)
      tabs.append(b)
    })
    tabs.onkeydown = e => {
      const paso = {ArrowRight: 1, ArrowLeft: -1}[e.key]
      if (!paso) return
      const i = ([...tabs.children].indexOf(document.activeElement) + paso + hojas.length) % hojas.length
      elige(i)
      tabs.children[i].focus()
    }
    caja.before(tabs)
    elige(0)
  })

  // Cada marco carga la web real al entrar, y la reduce para que se vea como en un ordenador.
  $$('.marco').forEach(marco => {
    const escena = $('.escena', marco), caps = $('.caps', marco), soloMovil = marco.classList.contains('solo-movil')
    let modo = soloMovil ? 'movil' : 'pc', web
    const ajusta = () => {
      const W = escena.clientWidth, H = escena.clientHeight
      if (!web || !W) return
      const ancho = modo === 'movil' ? Math.min(W, 390) : W < 600 ? W : Math.max(W, 1280)
      const escala = modo === 'movil' ? 1 : W / ancho
      Object.assign(web.style, {width: ancho + 'px', height: H / escala + 'px', transform: `scale(${escala})`, left: modo === 'movil' ? (W - ancho) / 2 + 'px' : 0})
    }
    new ResizeObserver(ajusta).observe(escena)
    alEntrar[marco.closest('.vista').id.slice(2)] = () => {
      if (web) return
      web = document.createElement('iframe')
      web.title = marco.dataset.titulo
      web.allow = 'autoplay; fullscreen'
      web.onload = () => $('p', escena)?.remove()
      web.src = marco.dataset.src
      escena.append(web)
      ajusta()
    }
    const pulsa = (a, b) => [a, b].forEach((x, i) => $(`[data-m=${x}]`, marco)?.setAttribute('aria-pressed', !i))
    $('.util', marco).onclick = e => {
      const m = e.target.dataset.m
      if (m === 'toda') return document.fullscreenElement ? document.exitFullscreen() : marco.requestFullscreen()
      if (m === 'web' || m === 'app') {
        escena.hidden = m === 'app'
        caps.hidden = m === 'web'
        $$('[data-m=pc],[data-m=movil]', marco).forEach(b => b.hidden = m === 'app')
        pulsa(m, m === 'web' ? 'app' : 'web')
      }
      if (m === 'pc' || m === 'movil') { modo = m; pulsa(m, m === 'pc' ? 'movil' : 'pc') }
      ajusta()
    }
    if (!document.fullscreenEnabled) $('[data-m=toda]', marco).remove()
    marco.addEventListener('fullscreenchange', () => $('[data-m=toda]', marco).textContent = document.fullscreenElement ? 'Salir' : 'Pantalla completa')
  })

  $('#copiar').onclick = async e => {
    const b = e.target
    try { await navigator.clipboard.writeText('ivanledesmamartinez2007@gmail.com'); b.textContent = 'Correo copiado' }
    catch { b.textContent = 'No se ha podido copiar' }
    setTimeout(() => b.textContent = 'Copiar mi correo', 2500)
  }

  // En la portada, el menú marca la sección que se está viendo.
  const ojo = new IntersectionObserver(l => l.forEach(e => {
    if (e.isIntersecting) $$('.partes a').forEach(a => a.classList.toggle('aqui', a.hash === '#' + e.target.id))
  }), {rootMargin: '-45% 0px -50%'})
  partes.forEach(p => ojo.observe($('#' + p)))

  addEventListener('DOMContentLoaded', () => ruta(true))
}
