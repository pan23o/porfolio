// El porfolio: la cinta de la caja, la acreditación, las comparaciones y Alfred.
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')

  // Cajas: se giran arrastrando. Devuelve cómo darles la vuelta desde fuera.
  const gira = $$('.tren li').map(hueco => {
    const caja = $('.caja', hueco), REPOSO = -24
    let y = REPOSO, x = 0, metaY = REPOSO, metaX = 0, vel = 0, cogida = null, movida = false, marcha = 0
    const pinta = () => { caja.style.setProperty('--ry', y + 'deg'); caja.style.setProperty('--rx', x + 'deg') }
    const paso = () => {
      if (!cogida) {
        vel = (vel + (metaY - y) * .035) * .82
        y += vel
        x += (metaX - x) * .15
      }
      pinta()
      marcha = cogida || Math.abs(vel) > .02 || Math.abs(metaY - y) > .05 || Math.abs(metaX - x) > .05 ? requestAnimationFrame(paso) : 0
    }
    const arranca = () => {
      if (quieto.matches && !cogida) { y = metaY; x = metaX; vel = 0; return pinta() }
      marcha ||= requestAnimationFrame(paso)
    }
    // La cara que queda delante al soltar: frente o etiqueta.
    const cara = g => Math.round((g - REPOSO) / 180) * 180 + REPOSO

    caja.addEventListener('pointerdown', e => {
      if (e.button) return
      cogida = {px: e.clientX, y, antes: e.clientX}
      movida = false
    })
    addEventListener('pointermove', e => {
      if (!cogida) return
      const dx = e.clientX - cogida.px
      if (Math.abs(dx) > 6) movida = true
      if (!movida) return
      vel = (e.clientX - cogida.antes) * .6
      cogida.antes = e.clientX
      y = cogida.y + dx * .75
      arranca()
    })
    const suelta = () => {
      if (!cogida) return
      cogida = null
      if (movida) metaY = cara(y + vel * 9)
      arranca()
    }
    addEventListener('pointerup', suelta)
    addEventListener('pointercancel', suelta)
    caja.addEventListener('click', e => { if (movida) { e.preventDefault(); movida = false } })
    caja.addEventListener('dragstart', e => e.preventDefault())

    // Sigue un poco al ratón
    hueco.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || cogida) return
      const r = hueco.getBoundingClientRect()
      metaY = cara(metaY) + ((e.clientX - r.left) / r.width - .5) * 34 + 8
      metaX = -((e.clientY - r.top) / r.height - .4) * 10
      arranca()
    })
    hueco.addEventListener('pointerleave', () => { metaY = cara(metaY); metaX = 0; arranca() })
    return () => { metaY = cara(metaY) + 180; metaX = 0; arranca() }
  })

  // La cinta: cada caja pasa por el láser y sale apuntada en el tique
  {
    const cinta = $('.cinta'), tren = $('.tren'), goma = $('.goma'), huecos = $$('.tren li'), apuntes = $$('.apunte'), papel = $('.papel'), pie = $('.pie-tique'), sonido = $('.sonido'), pasa = $('#pasa')
    let actual = 0, audio, turno = 0
    const pita = () => {
      if (sonido.getAttribute('aria-pressed') !== 'true') return
      audio ||= new AudioContext()
      const o = audio.createOscillator(), g = audio.createGain()
      o.type = 'square'; o.frequency.value = 1850; g.gain.value = .04
      o.connect(g).connect(audio.destination)
      o.start(); o.stop(audio.currentTime + .09)
    }
    const hechas = () => apuntes.filter(a => !a.hidden).length
    const apunta = i => {
      const a = apuntes[i]
      a.classList.remove('sale')
      void a.offsetWidth
      a.hidden = false
      a.classList.add('sale')
      papel.firstElementChild.prepend(a)
      apuntes.forEach(x => x.classList.toggle('viejo', x !== a))
      const n = hechas()
      papel.classList.toggle('todo', n === apuntes.length)
      $('b', pie).textContent = n === apuntes.length ? 'Las cuatro, hechas por mí' : `${n} de ${apuntes.length}`
      pasa.textContent = n === apuntes.length ? 'Volver a pasarlas' : 'Pasar la siguiente'
      pita()
    }
    const mueve = i => {
      actual = i
      tren.style.setProperty('--va', i)
      goma.style.setProperty('--rueda', -i * huecos[0].offsetWidth + 'px')
      huecos.forEach((h, j) => h.classList.toggle('lejos', Math.abs(j - i) > 1))
      huecos.forEach((h, j) => $('.caja', h).setAttribute('aria-label', (j === i ? 'Abrir ' : 'Pasar por caja ') + $('.frente b', h).textContent))
      const mio = ++turno, luego = (f, ms) => quieto.matches ? f() : setTimeout(() => mio === turno && f(), ms)
      luego(() => {
        cinta.classList.remove('lee')
        void cinta.offsetWidth
        cinta.classList.add('lee')
        luego(() => apunta(i), 480)
      }, 640)
    }
    // Con la caja delante del láser, tocarla abre la aplicación. Las demás, primero pasan.
    huecos.forEach((h, i) => $('.caja', h).addEventListener('click', e => { if (!e.defaultPrevented && i !== actual) { e.preventDefault(); mueve(i) } }))
    pasa.onclick = () => {
      if (hechas() === apuntes.length) { apuntes.forEach(a => a.hidden = true); papel.classList.remove('todo'); return mueve(0) }
      const libre = apuntes.findIndex(a => a.hidden)
      mueve(libre)
    }
    $('#gira').onclick = () => gira[actual]()
    sonido.onclick = () => {
      const si = sonido.getAttribute('aria-pressed') !== 'true'
      sonido.setAttribute('aria-pressed', si)
      sonido.textContent = 'Pitido: ' + (si ? 'sí' : 'no')
      pita()
    }
    // La primera pasa sola; el resto, cuando quieras
    mueve(0)
  }

  // La acreditación cuelga de una cinta: se puede coger y soltar
  {
    const sitio = $('.colgador'), chapa = $('.chapa'), svg = $('svg', sitio), N = 9
    const via = c => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); for (const k in c) p.setAttribute(k, c[k]); svg.append(p); return p }
    const cinta = via({fill: 'none', stroke: '#17141c', 'stroke-width': 17, 'stroke-linejoin': 'round'}), dentro = via({fill: 'none', stroke: '#ffd93b', 'stroke-width': 12, 'stroke-linejoin': 'round'})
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
