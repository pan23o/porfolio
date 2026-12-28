// El porfolio: el móvil con las cinco demostraciones, la acreditación, las comparaciones y Alfred.
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')

  // El móvil: cada aplicación hace una cosa de verdad
  {
    const movil = $('.movil'), isla = $('.isla', movil), abre = $('.abre'), teclas = $$('.llaves button'), pant = $$('.pant'), voz = new Audio()
    const NOMBRES = {kcalculator: 'KCALculator', alfred: 'Alfred', lolbits: 'LOLBITS', onebase: 'OneBase', tiburon: 'Tiburón'}
    let turno = 0
    const espera = ms => new Promise(si => setTimeout(si, quieto.matches ? Math.min(ms, 60) : ms))
    const di = (t, ocupada) => { $('span', isla).textContent = t; isla.classList.toggle('ocupada', !!ocupada) }
    // Sube el número y el anillo a la vez
    const sube = (anillo, hasta, lleno, dec, mio) => {
      const b = $('b', anillo), t0 = performance.now(), dura = quieto.matches ? 1 : 1100
      const paso = t => {
        if (mio !== turno) return
        const k = Math.max(0, Math.min(1, (t - t0) / dura)), e = 1 - (1 - k) ** 3
        b.textContent = (hasta * e).toLocaleString('es-ES', {minimumFractionDigits: dec, maximumFractionDigits: dec})
        anillo.style.setProperty('--m', lleno * e)
        if (k < 1) requestAnimationFrame(paso)
      }
      requestAnimationFrame(paso)
    }
    const elige = id => {
      turno++
      voz.pause()
      pant.forEach(p => p.hidden = p.dataset.p !== id)
      teclas.forEach(b => b.setAttribute('aria-pressed', b.dataset.app === id))
      document.body.dataset.app = id
      movil.classList.remove('entra'); void movil.offsetWidth; movil.classList.add('entra')
      abre.hash = id
      $('span', abre).textContent = `Abrir ${NOMBRES[id]} entera`
      di(NOMBRES[id])
      $('.a.pant').classList.remove('habla', 'oye')
    }
    teclas.forEach(b => b.onclick = () => {
      elige(b.dataset.app)
      if (innerWidth < 861) movil.scrollIntoView({block: 'center', behavior: quieto.matches ? 'auto' : 'smooth'})
    })

    const HAZ = {
      async foto (boton, p) {
        if (p.classList.contains('visto')) { turno++; p.classList.remove('visto'); $('.anillo b', p).textContent = 0; $('.anillo', p).style.setProperty('--m', 0); $('span', boton).textContent = 'Hacer la foto'; return di('KCALculator') }
        const mio = ++turno
        boton.disabled = true
        p.classList.add('mirando'); di('Mirando el plato', true)
        await espera(1500)
        boton.disabled = false
        p.classList.remove('mirando')
        if (mio !== turno) return
        p.classList.add('visto'); di('He visto 3 alimentos')
        $('span', boton).textContent = 'Otra foto'
        sube($('.anillo', p), 364, 26, 0, mio)
      },
      nota (boton, p) {
        const mio = ++turno
        p.classList.remove('visto'); void p.offsetWidth; p.classList.add('visto')
        di('Victoria')
        $('span', boton).textContent = 'Repetir'
        sube($('.anillo', p), 7.4, 74, 1, mio)
      },
      // Tiburón: cada serie hecha supera a la última vez y arranca el descanso
      async serie (boton, p) {
        const li = $$('.series li', p), n = li.filter(x => x.classList.contains('hecha')).length, d = $('.descanso', p), mio = ++turno
        d.classList.remove('corre')
        if (n === 3) { li.forEach(x => x.classList.remove('hecha')); $('span', boton).textContent = 'Serie hecha'; $('b', d).textContent = '1:30'; return di('Tiburón') }
        li[n].classList.add('hecha')
        p.classList.remove('muerde'); void p.offsetWidth; p.classList.add('muerde')
        if (n === 2) { $('span', boton).textContent = 'Otra vez'; $('b', d).textContent = 'Terminado'; return di('Récord: 82,5 kg') }
        di('Una más que la última vez'); d.classList.add('corre')
        for (let s = 90; s > 0 && mio === turno; s--) { $('b', d).textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; await new Promise(si => setTimeout(si, 1000)) }
        if (mio === turno) { d.classList.remove('corre'); $('b', d).textContent = '0:00'; di('A por la siguiente') }
      },
      capitulo () { ve(vistos === 12 ? 0 : vistos + 1) }
    }
    $$('[data-haz]').forEach(b => b.onclick = () => HAZ[b.dataset.haz](b, b.closest('.pant')))

    $('.foto').onclick = () => $('[data-haz=foto]').click()

    // OneBase: tocar un capítulo marca hasta ahí
    let vistos = 7
    const caja = $('.caps-o')
    caja.innerHTML = Array.from({length: 12}, (_, i) => `<button type="button" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')
    const ve = (n, callado) => {
      vistos = n;
      [...caja.children].forEach((b, i) => b.setAttribute('aria-pressed', i < n))
      $('.van b').textContent = n
      $('.tira i').style.width = n / 12 * 100 + '%'
      $('.serie span').textContent = n === 12 ? 'Terminado' : 'Viendo'
      $('[data-haz=capitulo] span').textContent = n === 12 ? 'Empezar otra vez' : 'Marcar el siguiente'
      if (!callado) di(n === 12 ? 'Serie terminada' : n ? `Capítulo ${n} visto` : 'Desde el principio')
    }
    ;[...caja.children].forEach((b, i) => b.onclick = () => ve(i + 1))
    ve(7, true)

    // Alfred contesta con su voz
    $$('.frases button').forEach(b => b.onclick = async () => {
      const mio = ++turno, p = b.closest('.pant'), sigo = () => mio === turno
      voz.pause()
      p.classList.remove('habla'); p.classList.add('oye'); di('Le escucho', true)
      await espera(600)
      if (!sigo()) return
      p.classList.replace('oye', 'habla'); di('Alfred habla', true)
      $('.dicho', p).textContent = b.dataset.dice
      voz.src = `voz/${b.dataset.voz}.mp3`
      const fin = new Promise(si => { voz.onended = voz.onerror = si })
      await voz.play().then(() => fin, () => new Promise(si => setTimeout(si, 3000)))
      if (sigo()) { p.classList.remove('habla'); di('Alfred') }
    })
    elige('kcalculator')

    // El móvil se inclina hacia el ratón
    const mesa = $('.mesa')
    mesa.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || quieto.matches) return
      movil.style.setProperty('--ry', (e.clientX / innerWidth - .7) * 16 + 'deg')
      movil.style.setProperty('--rx', (.5 - e.clientY / innerHeight) * 9 + 'deg')
    })
    mesa.addEventListener('pointerleave', () => { movil.style.removeProperty('--ry'); movil.style.removeProperty('--rx') })
  }

  // La acreditación cuelga de una cinta: se puede coger y soltar
  {
    const sitio = $('.colgador'), chapa = $('.chapa'), svg = $('svg', sitio), N = 9
    const via = c => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const k in c) p.setAttribute(k, c[k]); svg.append(p); return p }
    const cinta = via({fill: 'none', stroke: '#000', 'stroke-width': 17, 'stroke-linejoin': 'round'}), dentro = via({fill: 'none', stroke: '#ffd93b', 'stroke-width': 12, 'stroke-linejoin': 'round'})
    let puntos = [], cogida = null, vista = false, marcha = 0, giro = 0
    const largo = () => (sitio.clientHeight - chapa.offsetHeight - 40) / (N - 1)
    const pinta = () => {
      const d = 'M' + puntos.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L'), f = puntos[N - 1], a = puntos[N - 3]
      cinta.setAttribute('d', d); dentro.setAttribute('d', d)
      giro += (Math.atan2(a.x - f.x, f.y - a.y) - giro) * .25
      chapa.style.transform = `translate(${f.x}px,${f.y - 14}px) rotate(${giro}rad)`
    }
    const coloca = () => { const x = sitio.clientWidth / 2, l = largo(); puntos = Array.from({length: N}, (_, i) => ({x, y: i * l, ax: x, ay: i * l})); pinta() }
    const paso = () => {
      const l = largo()
      let mueve = 0
      puntos.forEach((p, i) => {
        if (!i) return
        const vx = (p.x - p.ax) * .985, vy = (p.y - p.ay) * .985
        p.ax = p.x; p.ay = p.y; p.x += vx; p.y += vy + .7
        mueve += Math.abs(vx) + Math.abs(vy)
      })
      for (let k = 0; k < 14; k++) {
        if (cogida) { puntos[N - 1].x = cogida.x; puntos[N - 1].y = cogida.y }
        for (let i = 1; i < N; i++) {
          const a = puntos[i - 1], b = puntos[i], dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1, e = (m - l) / m
          const q = i === 1 ? 0 : .5
          a.x += dx * e * q; a.y += dy * e * q; b.x -= dx * e * (1 - q); b.y -= dy * e * (1 - q)
        }
      }
      pinta()
      marcha = vista && (cogida || mueve > .05) ? requestAnimationFrame(paso) : 0
    }
    const anda = () => { if (!quieto.matches || cogida) marcha ||= requestAnimationFrame(paso) }
    coloca()
    new ResizeObserver(coloca).observe(sitio)
    new IntersectionObserver(([e]) => {
      vista = e.isIntersecting
      if (vista && !quieto.matches) { puntos.forEach((p, i) => p.ax = p.x - i * 1.1); anda() }
    }, {threshold: .3}).observe(sitio)
    const donde = e => { const r = sitio.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top} }
    chapa.addEventListener('pointerdown', e => {
      const p = donde(e), f = puntos[N - 1]
      cogida = {x: f.x, y: f.y, dx: f.x - p.x, dy: f.y - p.y}
      chapa.setPointerCapture(e.pointerId)
      anda()
    })
    chapa.addEventListener('pointermove', e => {
      if (!cogida) return
      const p = donde(e), max = largo() * (N - 1), x0 = sitio.clientWidth / 2
      let x = p.x + cogida.dx - x0, y = p.y + cogida.dy
      const m = Math.hypot(x, y)
      if (m > max) { x *= max / m; y *= max / m }
      cogida.x = x0 + x; cogida.y = y
    })
    for (const t of ['pointerup', 'pointercancel']) chapa.addEventListener(t, () => { cogida = null; anda() })
  }

  // Antes y ahora
  $('.compara input').oninput = e => $('.compara').style.setProperty('--p', e.target.value + '%')

  // Cien fotos de prueba
  {
    const granos = $('.granos')
    granos.innerHTML = '<i></i>'.repeat(100)
    const pon = n => {
      [...granos.children].forEach((g, i) => { g.classList.toggle('si', i < n); g.classList.toggle('nuevo', n > 62 && i >= 62 && i < n) })
      $('.platos p b').textContent = n
      $$('.cambia button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n))
    }
    $$('.cambia button').forEach(b => b.onclick = () => pon(+b.dataset.n))
    pon(62)
  }

  // Alfred pide permiso
  {
    const charla = $('.charla'), inicio = charla.innerHTML
    const pasos = {
      pide: '<p class="mio">Dile a Marta que llego tarde</p><p>Voy a enviarle a Marta: «Llego tarde». ¿Lo mando?</p><div><button type="button" class="btn" data-paso="si">Sí, mándalo</button><button type="button" class="btn no" data-paso="no">No</button></div>',
      si: '<p class="mio">Sí, mándalo</p><p>Enviado. Aquí es una demostración: no ha salido ningún mensaje.</p><button type="button" class="btn no" data-paso="otra">Repetir</button>',
      no: '<p class="mio">No</p><p>De acuerdo, no se ha enviado nada.</p><button type="button" class="btn no" data-paso="otra">Repetir</button>',
      otra: inicio
    }
    charla.onclick = e => {
      const p = e.target.dataset.paso
      if (!p) return
      charla.innerHTML = pasos[p]
      $('button', charla).focus({preventScroll: true})
    }
  }
}
