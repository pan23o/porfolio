// Demo de KCALculator: diario, foto con platos preparados, código de barras y agua.
{
  const caja = $('#kcal')
  const META = 2200
  const MOMENTOS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena']
  // Por 100 g: kcal, proteína, carbohidratos, grasas
  const F = {
    pollo: ['Pollo a la plancha', 165, 31, 0, 3.6], arroz: ['Arroz cocido', 130, 2.7, 28, .3], brocoli: ['Brócoli', 34, 2.8, 7, .4],
    huevo: ['Huevo frito', 196, 13.6, .8, 14.8], pan: ['Pan tostado', 290, 9, 52, 4], aguacate: ['Aguacate', 160, 2, 8.5, 14.7],
    pasta: ['Pasta cocida', 158, 5.8, 31, .9], tomate: ['Salsa de tomate', 45, 1.4, 7, 1.3], queso: ['Queso rallado', 400, 32, 3, 29]
  }
  const varios = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('')
  const plato = s => `<svg viewBox="0 0 300 220" aria-hidden="true"><ellipse cx="150" cy="118" rx="112" ry="100" fill="#0003"/><circle cx="150" cy="110" r="100" fill="#f7f3ea"/><circle cx="150" cy="110" r="78" fill="#fffdf8"/>${s}</svg>`
  const PLATOS = [
    {n: 'Pollo, arroz y brócoli', d: [['pollo', 150, 38, 40], ['arroz', 180, 62, 38], ['brocoli', 90, 52, 72]],
      s: plato(`<path d="M84 100q-6-40 34-42 34 0 30 34-4 34-34 36-26 0-30-28Z" fill="#d99a4e"/><path d="M96 78l34 34M108 68l32 32M92 94l24 24" stroke="#8a5122" stroke-width="5" stroke-linecap="round"/><ellipse cx="190" cy="88" rx="36" ry="32" fill="#fff" stroke="#e6dfcf" stroke-width="2"/>${varios(34, i => `<ellipse cx="${164 + i * 37 % 54}" cy="${66 + i * 23 % 46}" rx="5" ry="2.300" fill="#f1ead9" stroke="#d8ceb6" transform="rotate(${i * 47} ${164 + i * 37 % 54} ${66 + i * 23 % 46})"/>`)}${[[128, 154], [156, 162], [182, 150]].map(([x, y]) => `<path d="M${x} ${y}v18" stroke="#9cc46a" stroke-width="9" stroke-linecap="round"/><circle cx="${x - 9}" cy="${y}" r="11" fill="#3f8f3a"/><circle cx="${x + 9}" cy="${y}" r="11" fill="#357d32"/><circle cx="${x}" cy="${y - 9}" r="12" fill="#4da446"/>`).join('')}`)},
    {n: 'Huevos, tostada y aguacate', d: [['huevo', 110, 38, 38], ['pan', 60, 64, 44], ['aguacate', 70, 50, 74]],
      s: plato(`<path d="M76 88q0-34 34-32 40-6 40 26 6 36-32 36-42 6-42-30Z" fill="#fff" stroke="#eadfca" stroke-width="3"/><circle cx="100" cy="86" r="14" fill="#ffb400"/><circle cx="130" cy="92" r="14" fill="#ffb400"/><circle cx="96" cy="81" r="4" fill="#ffe08a"/><circle cx="126" cy="87" r="4" fill="#ffe08a"/><rect x="164" y="62" width="58" height="60" rx="14" fill="#a5642a"/><rect x="169" y="67" width="48" height="50" rx="10" fill="#e8b46c"/>${varios(9, i => `<circle cx="${178 + i * 17 % 34}" cy="${76 + i * 11 % 34}" r="2.500" fill="#c98b43"/>`)}${varios(5, i => `<path d="M${108 + i * 18} 178q-12-30 12-38" fill="none" stroke="#4f8a34" stroke-width="13" stroke-linecap="round"/><path d="M${111 + i * 18} 175q-9-26 9-32" fill="none" stroke="#c9dd7a" stroke-width="7" stroke-linecap="round"/>`)}`)},
    {n: 'Macarrones con tomate', d: [['pasta', 220, 36, 54], ['tomate', 90, 62, 38], ['queso', 20, 58, 72]],
      s: plato(`<circle cx="150" cy="112" r="66" fill="#d8402a"/>${varios(34, i => { const a = i * 2.4, r = 10.5 * Math.sqrt(i), x = 150 + r * Math.cos(a), y = 112 + r * Math.sin(a) * .95; return `<g transform="rotate(${i * 53} ${x} ${y})"><rect x="${x - 14}" y="${y - 6}" width="28" height="12" rx="6" fill="#f2c25c" stroke="#d39a35" stroke-width="1.500"/><ellipse cx="${x + 12}" cy="${y}" rx="2.500" ry="4" fill="#a86f1e"/></g>` })}${varios(26, i => `<path d="M${112 + i * 31 % 80} ${78 + i * 19 % 68}l8 5" stroke="#fff6d5" stroke-width="3.500" stroke-linecap="round"/>`)}<path d="M150 98q-18-16-4-26 16 6 4 26Z" fill="#3f8f3a"/>`)}
  ]
  const PRODUCTOS = [
    ['Coca-Cola Original', '5449000000996', 330, [44, 0, 10.9, 0]],
    ['Crema de cacahuete 100 %', '8480000168832', 20, [606.67, 30, 12, 46.67]]
  ]

  let agua = 3
  let turno = 0
  const f = (m, k, g) => ({m, g, n: F[k][0], v: F[k].slice(1)})
  const diario = [{m: 0, g: 200, n: 'Yogur griego', v: [97, 9, 4, 5]}, {m: 0, g: 50, n: 'Avena', v: [379, 13, 67, 7]}, {m: 0, g: 120, n: 'Plátano', v: [89, 1.1, 23, .3]}]
  const total = l => l.reduce((a, e) => a.map((x, i) => x + e.v[i] * e.g / 100), [0, 0, 0, 0])
  const ahora = () => { const h = new Date().getHours(); return h < 12 ? 0 : h < 16 ? 1 : h < 20 ? 2 : 3 }

  const inicio = aviso => {
    turno++
    const t = total(diario), queda = META - t[0], C = 2 * Math.PI * 54
    caja.innerHTML = `<div class="kp"><p class="klogo"><b>KCAL</b>culator</p>
     <div class="kc"><div class="karo"><div><b>${num(t[0])}</b><small>Consumidas</small></div>
      <div><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="54"/><circle cx="66" cy="66" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><p><b>${num(Math.abs(queda))}</b><small>${queda < 0 ? 'De más' : 'Restantes'}</small></p></div>
      <div><b>${num(META)}</b><small>Objetivo</small></div></div>
      <div class="kmac">${[['Proteína', t[1], 140, '#b5f36d'], ['Carbos', t[2], 250, '#83c9ff'], ['Grasas', t[3], 70, '#ff8fc5']].map(([n, v, m, c]) => `<div><i style="--m:${c};--w:${Math.min(100, v / m * 100)}%"></i><small>${n}</small><br><b>${num(v)} g</b></div>`).join('')}</div></div>
     <button class="kbtn" data-k="foto">Hacer foto</button><button class="kbtn g" data-k="codigo">Escanear código</button>
     <div class="kc">${MOMENTOS.map((m, i) => { const l = diario.filter(e => e.m === i); return `<div class="kcom"><div><b>${m}</b> <strong>${num(total(l)[0])} kcal</strong><small>${l.map(e => esc(e.n)).join(', ') || 'Vacío'}</small></div>${l.length ? `<button class="kq x" data-borra="${i}" aria-label="Vaciar ${m}">×</button>` : ''}</div>` }).join('')}</div>
     <div class="kc kagua"><span><b>Agua</b><br>${num(agua * .25, 2)} litros</span>${varios(8, i => `<i class="${i < agua ? 'si' : ''}"></i>`)}<button class="kq" data-k="agua" aria-label="Sumar un vaso">+</button></div></div>
     ${aviso ? `<p class="kav" role="status">${esc(aviso)}</p>` : ''}`
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const c = $('.karo circle+circle', caja)
      if (c) c.style.strokeDashoffset = C * (1 - Math.min(1, t[0] / META))
    }))
    if (aviso) setTimeout(() => $('.kav', caja)?.remove(), 2600)
  }

  const ajusta = lista => {
    const hueco = $('.khueco', caja), m = ahora()
    hueco.innerHTML = `<div class="kc">${lista.map((e, i) => `<label class="kfila"><b>${esc(e.n)}</b><span></span><input type="range" min="0" max="${Math.max(300, e.g * 2)}" step="5" value="${e.g}" data-i="${i}" aria-label="Gramos de ${esc(e.n)}"></label>`).join('')}</div><button class="kbtn" data-guarda></button>`
    const cuenta = () => {
      $$('.kfila span', hueco).forEach((s, i) => s.textContent = `${lista[i].g} g, ${num(lista[i].v[0] * lista[i].g / 100)} kcal`)
      $('[data-guarda]', hueco).textContent = `Añadir ${num(total(lista)[0])} kcal a ${MOMENTOS[m].toLowerCase()}`
    }
    hueco.oninput = e => { lista[e.target.dataset.i].g = +e.target.value; cuenta() }
    $('[data-guarda]', hueco).onclick = () => { diario.push(...lista.filter(e => e.g).map(e => ({...e, m}))); inicio('Añadido a tu diario') }
    cuenta()
  }

  const foto = async (i = 0) => {
    const mio = ++turno, p = PLATOS[i]
    caja.innerHTML = `<div class="kp"><p class="klogo">Elige un plato</p><div class="kpl">${PLATOS.map((q, j) => `<button data-plato="${j}" aria-pressed="${i === j}" aria-label="${q.n}">${q.s}</button>`).join('')}</div>
     <div class="kcam lee">${p.s}</div><div class="khueco"><p class="kc" role="status">Mirando el plato…</p></div><button class="kbtn g" data-k="inicio">Volver al diario</button></div>`
    await espera(1700)
    if (mio !== turno) return
    const cam = $('.kcam', caja)
    cam.classList.remove('lee')
    p.d.forEach(([k, , x, y], n) => cam.insertAdjacentHTML('beforeend', `<em style="left:${x}%;top:${y}%;animation-delay:${n * 180}ms">${F[k][0].split(' ')[0]}</em>`))
    ajusta(p.d.map(([k, g]) => f(0, k, g)))
  }

  const codigo = async (i = 0) => {
    const mio = ++turno, [n, ean, g, v] = PRODUCTOS[i]
    let x = 0
    const barras = [...ean].map(d => { const a = 2 + d % 4, r = `<rect x="${x}" width="${a}" height="60"/><rect x="${x + a + 2}" width="2" height="60"/>`; x += a + 7; return r }).join('')
    caja.innerHTML = `<div class="kp"><p class="klogo">Apunta al código</p><div class="kbar lee"><svg viewBox="0 0 ${x} 60" preserveAspectRatio="none" aria-hidden="true">${barras}</svg><p>${ean}</p></div>
     <div class="khueco"><p class="kc" role="status">Buscando en el móvil, sin conexión…</p></div><button class="kbtn g" data-producto="${1 - i}">Escanear otro producto</button><button class="kbtn g" data-k="inicio">Volver al diario</button></div>`
    await espera(1300)
    if (mio !== turno) return
    $('.kbar', caja).classList.remove('lee')
    ajusta([{m: 0, g, n, v}])
  }

  const hace = {foto: () => foto(), codigo: () => codigo(), inicio: () => inicio(), agua: () => { agua = agua >= 8 ? 1 : agua + 1; inicio(agua === 8 ? 'Dos litros. Objetivo de agua cumplido' : 'Un vaso más') }}
  caja.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b) return
    const d = b.dataset
    if (d.k) hace[d.k]()
    else if (d.plato) foto(+d.plato)
    else if (d.producto) codigo(+d.producto)
    else if (d.borra) { for (let i = diario.length; i--;) if (diario[i].m === +d.borra) diario.splice(i, 1); inicio('Comida vaciada') }
  })
  $$('[data-reto]').forEach(b => b.onclick = () => { hace[b.dataset.reto](); mira('#kcal') })
  inicio()
}
