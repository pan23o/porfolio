// Navegación entre pantallas, pestañas y marcos con las webs reales.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const alEntrar = {}

{
  const vistas = $$('.vista').map(v => v.id.slice(2))
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')

  const pinta = v => {
    vistas.forEach(x => $('#v-' + x).hidden = x !== v)
    document.body.dataset.v = v
    $$('.barra a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))
    scrollTo(0, 0)
    alEntrar[v]?.()
  }
  const ruta = primera => {
    const pedido = location.hash.slice(1)
    const v = vistas.includes(pedido) ? pedido : 'inicio'
    if (primera === true) return pinta(v)
    const foco = () => $('#v-' + v + ' :is(h1,h2)').focus({preventScroll: true})
    if (!document.startViewTransition || quieto.matches) { pinta(v); foco(); return }
    document.startViewTransition(() => pinta(v)).updateCallbackDone.then(foco)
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
    catch { b.textContent = 'Cópialo a mano' }
    setTimeout(() => b.textContent = 'Copiar correo', 2500)
  }

  addEventListener('DOMContentLoaded', () => ruta(true))
}
