// Demo de LOLBITS: las builds reales de la app (datos/lol.json) con los iconos públicos de Riot.
{
  const caja = $('#lol')
  const CDN = 'https://ddragon.leagueoflegends.com/cdn/'
  let D, carga, pagina = 'campeones', actual, build = 0
  caja.innerHTML = `<div class="ltop"><button data-p="campeones">Campeones</button><input id="lbusca" type="search" autocomplete="off" placeholder="Buscar campeón" aria-label="Buscar campeón"><button data-p="nota">Nota</button></div><div class="lcuerpo" style="display:contents"><p style="padding:20px">Cargando campeones…</p></div>`
  const cuerpo = $('.lcuerpo', caja), busca = $('#lbusca')
  const plano = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
  const cara = id => `${CDN}${D.v}/img/champion/${id}.png`

  const trae = () => carga ??= fetch('datos/lol.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(d => D = d)
    .catch(() => { carga = null; cuerpo.innerHTML = '<p style="padding:20px">No se han podido cargar los campeones. Recarga la página.</p>' })
  const marca = () => $$('.ltop button', caja).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === pagina))

  const lista = () => {
    pagina = 'campeones'
    marca()
    const q = plano(busca.value)
    const l = D.campeones.filter(c => plano(c[0]).includes(q))
    cuerpo.innerHTML = l.length ? `<div class="lgrid">${l.map(c => `<button data-c="${c[1]}"><img src="${cara(c[1])}" alt="" loading="lazy">${esc(c[0])}</button>`).join('')}</div>` : '<p style="padding:20px">Ningún campeón se llama así.</p>'
  }
  const ficha = () => {
    pagina = 'ficha'
    marca()
    const [n, id, bs] = actual, [, texto, obj, extra, ini, runas, orden, hech] = bs[build]
    let k = 0
    const fig = (src, nombre, pie) => `<figure style="--n:${k++}"><img src="${src}" alt="" loading="lazy">${esc(nombre)}${pie ? `<br><small>${pie}</small>` : ''}</figure>`
    const items = l => `<div class="lfila">${l.filter(i => D.objetos[i]).map(i => fig(`${CDN}${D.v}/img/item/${i}.png`, D.objetos[i][0], num(D.objetos[i][1]) + ' oro')).join('')}</div>`
    const oro = obj.reduce((s, i) => s + (D.objetos[i]?.[1] || 0), 0)
    const h = [['Destello', 'SummonerFlash']].concat(D.hechizos[hech] && hech !== 4 ? [D.hechizos[hech]] : [])
    cuerpo.innerHTML = `<div class="lch"><div class="lcab" style="--sp:url(${CDN}img/champion/splash/${id}_0.jpg)"><b>${esc(n)}</b><button class="leq">Equipar</button></div>
     <div class="lbs">${bs.map((b, i) => `<button data-b="${i}" aria-pressed="${i === build}">${esc(b[0])}</button>`).join('')}</div><p>${esc(texto)}</p>
     <h3>Objetos, en este orden (${num(oro)} de oro)</h3>${items(obj)}
     <h3>Runas</h3><div class="lfila">${runas.map(r => fig(`${CDN}img/${D.runas[r][1]}`, D.runas[r][0])).join('')}</div>
     <h3>Hechizos</h3><div class="lfila">${h.map(x => fig(`${CDN}${D.v}/img/spell/${x[1]}.png`, x[0])).join('')}</div>
     <h3>Habilidades: mejora antes ${[...orden].join(', luego ')}</h3>
     <h3>Solo si hace falta</h3>${items(extra)}<footer></footer></div>`
  }
  const elige = id => { actual = D.campeones.find(c => c[1] === id); build = 0; busca.value = ''; ficha() }

  const v = {Asesinatos: [9, 30], Muertes: [6, 20], Asistencias: [8, 40], 'Súbditos por minuto': [6, 12], 'Puntos de visión': [9, 80]}
  const nota = () => {
    pagina = 'nota'
    marca()
    cuerpo.innerHTML = `<div class="lnota"><div>${Object.entries(v).map(([n, [x, m]]) => `<label>${n}<b>${x}</b><input type="range" min="0" max="${m}" value="${x}" data-n="${n}"></label>`).join('')}<p class="aviso">Cuenta simplificada de una partida de 30 minutos. La app mira ocho datos.</p></div><div class="lres" role="status"><div></div><p></p></div></div>`
    const pinta = () => {
      const [k, d, a, c, w] = Object.values(v).map(x => x[0]), t = x => Math.max(0, Math.min(10, x))
      const partes = {'Bajas': t(k), 'Supervivencia': t(10 - d * .85), 'Asistencias': t(a * .9), 'Farmeo': t(c * 1.15), 'Visión': t(w / 3)}
      const o = Object.entries(partes).sort((x, y) => y[1] - x[1]), n = o.reduce((s, x) => s + x[1], 0) / 5
      const r = $('.lres div', caja)
      r.textContent = num(n, 1)
      r.style.setProperty('--p', n * 10)
      r.style.setProperty('--g', n < 3 ? '#ff5a6b' : n < 5 ? '#ff9b3d' : n < 7 ? '#ffd93b' : '#5fe39a')
      $('.lres p', caja).innerHTML = `Tu punto fuerte: <b>${o[0][0]}</b><br>Para la próxima: <b>${o[4][0]}</b>`
    }
    cuerpo.firstChild.oninput = e => { v[e.target.dataset.n][0] = +e.target.value; $('b', e.target.parentNode).textContent = e.target.value; pinta() }
    pinta()
  }

  caja.addEventListener('click', async e => {
    const b = e.target.closest('button')
    if (!b || !D) return
    if (b.dataset.p === 'nota') nota()
    else if (b.dataset.p) { busca.value = ''; lista() }
    else if (b.dataset.c) elige(b.dataset.c)
    else if (b.dataset.b) { build = +b.dataset.b; ficha() }
    else if (b.classList.contains('leq') && !b.disabled) {
      b.disabled = true
      b.textContent = 'Poniendo runas…'
      await espera(650)
      b.textContent = 'Poniendo objetos…'
      await espera(650)
      b.textContent = '¡Equipado!'
      b.classList.add('ok')
      b.closest('.lch').classList.add('equipado')
    }
  })
  busca.oninput = () => D && lista()
  $$('[data-campeon]').forEach(b => b.onclick = async () => {
    await trae()
    if (!D) return
    const c = b.dataset.campeon
    elige(c === '?' ? D.campeones[Math.floor(Math.random() * D.campeones.length)][1] : c)
    mira('#lol')
  })
  $('[data-nota]').onclick = async () => { await trae(); if (D) nota(); mira('#lol') }
  alEntrar.lolbits = async () => { if (!D) { await trae(); if (D && !actual && pagina === 'campeones') lista() } }
}
