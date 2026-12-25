// La portada: cajas que se giran, PDA, comparaciones y tique.
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)')

  // Cajas
  $$('.hueco').forEach(hueco => {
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
    $('button', hueco).onclick = () => { metaY = cara(metaY) + 180; metaX = 0; arranca() }
  })

  // PDA
  {
    const pda = $('.pda'), etiquetas = $$('.etiquetas button'), sonido = $('.sonido')
    let audio, turno = 0, espera
    const pita = () => {
      if (sonido.getAttribute('aria-pressed') !== 'true') return
      audio ||= new AudioContext()
      const o = audio.createOscillator(), g = audio.createGain()
      o.type = 'square'
      o.frequency.value = 1850
      g.gain.value = .04
      o.connect(g).connect(audio.destination)
      o.start()
      o.stop(audio.currentTime + .09)
    }
    const lee = i => {
      const b = etiquetas[i]
      turno = i + 1
      clearTimeout(espera)
      etiquetas.forEach(e => e.classList.remove('leyendo'))
      void b.offsetWidth
      b.classList.add('leyendo')
      pda.classList.add('lee')
      espera = setTimeout(() => {
        b.classList.remove('leyendo')
        b.classList.add('vista-ya')
        pda.classList.remove('lee')
        $('.pantalla small').textContent = b.textContent
        $('.pantalla b').textContent = b.dataset.t
        $('.pantalla p').textContent = b.dataset.d
        const vistas = $$('.etiquetas .vista-ya').length
        $$('.puntos i').forEach((p, n) => p.classList.toggle('si', n < vistas))
        $('.gatillo').textContent = vistas === etiquetas.length ? 'Volver a empezar' : 'Escanear la siguiente'
        pita()
      }, quieto.matches ? 0 : 420)
    }
    etiquetas.forEach((b, i) => b.onclick = () => lee(i))
    $('.gatillo').onclick = () => {
      const libre = etiquetas.findIndex((b, i) => i >= turno % etiquetas.length && !b.classList.contains('vista-ya'))
      const otra = etiquetas.findIndex(b => !b.classList.contains('vista-ya'))
      if (otra < 0) etiquetas.forEach(b => b.classList.remove('vista-ya'))
      lee(libre >= 0 ? libre : Math.max(otra, 0))
    }
    sonido.onclick = () => {
      const si = sonido.getAttribute('aria-pressed') !== 'true'
      sonido.setAttribute('aria-pressed', si)
      sonido.textContent = 'Pitido: ' + (si ? 'sí' : 'no')
      pita()
    }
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

  // Tique: apunta las aplicaciones que se han abierto en esta visita
  {
    const apps = $$('.apps a[class]:not(.vuelta)').map(a => [a.hash.slice(1), a.textContent.slice(1)])
    let abiertas = []
    try { abiertas = JSON.parse(sessionStorage.abiertas || '[]') } catch { /* sin memoria */ }
    const pinta = () => {
      $('.tique ul').innerHTML = apps.map(([id, n]) => `<li class="${abiertas.includes(id) ? 'si' : ''}"><a href="#${id}"><span>${n}</span><b>${abiertas.includes(id) ? 'Vista' : 'Sin abrir'}</b></a></li>`).join('')
      $('.total b').textContent = `${apps.filter(([id]) => abiertas.includes(id)).length} de ${apps.length}`
    }
    const apunta = () => {
      const id = location.hash.slice(1)
      if (apps.some(a => a[0] === id) && !abiertas.includes(id)) {
        abiertas.push(id)
        try { sessionStorage.abiertas = JSON.stringify(abiertas) } catch { /* sin memoria */ }
      }
      pinta()
    }
    addEventListener('hashchange', apunta)
    apunta()
    new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { l[0].target.classList.add('sale'); o.disconnect() } }, {threshold: .35}).observe($('.tique'))
  }
}
