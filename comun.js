// Navegación entre pantallas, pestañas, visor y utilidades que usan las cuatro demos.
const $ = (s, d = document) => d.querySelector(s)
const $$ = (s, d = document) => [...d.querySelectorAll(s)]
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const num = (x, d = 0) => Number(x).toLocaleString('es-ES', {maximumFractionDigits: d})
const espera = ms => new Promise(r => setTimeout(r, ms))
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

  $$('.ver').forEach(b => b.onclick = () => {
    const i = $('#visor img')
    i.src = b.dataset.img
    i.alt = b.dataset.alt
    $('#visor').showModal()
  })
  $('#visor').onclick = e => { if (e.target.id === 'visor') e.target.close() }

  $('#copiar').onclick = async e => {
    const b = e.target
    try { await navigator.clipboard.writeText('ivanledesmamartinez2007@gmail.com'); b.textContent = 'Correo copiado' }
    catch { b.textContent = 'Cópialo a mano' }
    setTimeout(() => b.textContent = 'Copiar correo', 2500)
  }

  addEventListener('DOMContentLoaded', () => ruta(true))
}

// En el móvil la demo queda debajo de los botones: al pulsar uno, se baja hasta ella.
const mira = id => {
  if (innerWidth <= 860) $(id).scrollIntoView({behavior: 'smooth', block: 'center'})
}
