// Trabajos entregados y lo que opina cada cliente. La sección de la portada sale sola cuando hay al menos uno.
// El cliente opina en opinion.html#Nombre%20del%20negocio y me llega por WhatsApp. Se copia aquí tal cual, sea buena o mala.
// {negocio: 'Bar Loli', nombre: 'Loli', estrellas: 5, comentario: '', web: 'https://…', foto: 'img/cliente-loli.webp'}
const CLIENTES = []

{
  const estrellas = n => {
    const e = document.createElement('span')
    e.className = 'estrellas'
    e.setAttribute('role', 'img')
    e.setAttribute('aria-label', `${n} de 5 estrellas`)
    e.textContent = '★'.repeat(n)
    const vacias = document.createElement('i')
    vacias.textContent = '★'.repeat(5 - n)
    e.append(vacias)
    return e
  }
  const pon = (padre, tipo, texto) => { const e = document.createElement(tipo); e.textContent = texto; padre.append(e); return e }
  window.pintaClientes = lista => {
    $('#opiniones').hidden = !lista.length
    if (!lista.length) return
    const media = lista.reduce((s, c) => s + c.estrellas, 0) / lista.length
    $('.nota-media').textContent = `${media.toLocaleString('es-ES', {maximumFractionDigits: 1})} de 5, con ${lista.length} ${lista.length === 1 ? 'opinión' : 'opiniones'}`
    $('.resenas').replaceChildren(...lista.map(c => {
      const li = document.createElement('li')
      if (c.foto) { const f = pon(li, 'img', ''); f.src = c.foto; f.alt = `Web de ${c.negocio}`; f.loading = 'lazy' }
      li.append(estrellas(c.estrellas))
      if (c.comentario) pon(li, 'blockquote', c.comentario)
      const pie = pon(li, 'p', `${c.nombre}, `)
      if (c.web) { const a = pon(pie, 'a', c.negocio); a.href = c.web; a.target = '_blank'; a.rel = 'noopener' } else pie.append(c.negocio)
      return li
    }))
  }
  pintaClientes(CLIENTES)

  // El nombre que se escribe en el cartel es el que sale luego dentro de cada web de muestra.
  const caja = $('.tunombre input')
  const marca = () => { try { return JSON.parse(localStorage.getItem('muestra')) || {} } catch { return {} } }
  const cabe = () => caja.style.setProperty('--letra', Math.max(.9, Math.min(2.6, 34 / (caja.value.length || 1))) + 'rem')
  caja.value = marca().nombre || ''
  cabe()
  caja.oninput = () => { cabe(); try { localStorage.setItem('muestra', JSON.stringify({...marca(), nombre: caja.value.trim()})) } catch { /* sin sitio donde guardarlo */ } }
  caja.onkeydown = e => { if (e.key === 'Enter') $('.luna').click() }

  // El local cambia de negocio
  const TIPOS = {restaurante: 'del restaurante', barberia: 'de la barbería', gimnasio: 'del gimnasio'}
  $$('.tipos button').forEach(b => b.onclick = () => {
    const t = b.dataset.tipo, luna = $('.luna')
    $('.local').dataset.tipo = t
    $$('.tipos button').forEach(x => x.setAttribute('aria-pressed', x === b))
    luna.href = `webs/${t}.html`
    luna.setAttribute('aria-label', `Entrar en la web de muestra ${TIPOS[t]}`)
    $('img', luna).src = `img/web-${t}.webp`
  })

  // El tique sale de la caja la primera vez que se ve
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { l[0].target.classList.add('sale'); o.disconnect() } }, {threshold: .35}).observe($('#tique'))
}
