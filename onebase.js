// Demo de OneBase: búsqueda en directo en AniList y biblioteca guardada en este navegador.
{
  const caja = $('#onebase')
  const CLAVE = 'porfolio_onebase_1'
  caja.innerHTML = `<div class="otop"><b>ONEBASE</b><input id="obusca" type="search" autocomplete="off" placeholder="Buscar un anime" aria-label="Buscar un anime"><div class="ores" hidden></div></div><div class="ost"></div><div class="olist"></div>`
  const busca = $('#obusca'), res = $('.ores', caja), cartas = $('.olist', caja)
  let lista = null, hallados = [], turno = 0, reloj, resaltada = 0
  try { const g = JSON.parse(localStorage[CLAVE] || 'null'); if (Array.isArray(g)) lista = g } catch { /* sin guardado */ }
  const guarda = () => { try { localStorage[CLAVE] = JSON.stringify(lista) } catch { /* modo privado */ } }

  const pide = async (args, vars, tipos) => {
    const r = await fetch('https://graphql.anilist.co', {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: AbortSignal.timeout(9000),
      body: JSON.stringify({query: `query(${tipos}){Page(perPage:8){media(${args},type:ANIME,isAdult:false){id title{romaji english} episodes nextAiringEpisode{episode} seasonYear coverImage{large}}}}`, variables: vars})})
    if (!r.ok) throw Error(r.status)
    return (await r.json()).data.Page.media.map(m => ({id: m.id, n: m.title.english || m.title.romaji, t: m.episodes || (m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : 0), a: m.seasonYear, c: /^https:\/\/[a-z0-9]+\.anilist\.co\//.test(m.coverImage.large) ? m.coverImage.large : ''}))
  }
  const portada = x => x.c ? `<img src="${esc(x.c)}" alt="" loading="lazy">` : '<i></i>'

  const pinta = () => {
    const vistos = lista.reduce((s, x) => s + x.v, 0), queda = lista.reduce((s, x) => s + Math.max(0, x.t - x.v), 0)
    $('.ost', caja).innerHTML = [[lista.length, 'Animes'], [lista.filter(x => x.t && x.v >= x.t).length, 'Completados'], [vistos, 'Capítulos vistos'], [queda, 'Por ver']].map(([v, n]) => `<div><b>${num(v)}</b>${n}</div>`).join('')
    const arriba = cartas.scrollTop
    cartas.innerHTML = lista.map(x => {
      const fin = x.t && x.v >= x.t
      return `<article class="ocard ${fin ? 'fin' : ''} ${resaltada === x.id ? 'nuevo' : ''}" data-id="${+x.id}">${portada(x)}<div><h3>${esc(x.n)}</h3><small>${fin ? 'Completado' : `Vas por el ${x.v}${x.t ? ` de ${x.t}` : ''}`}</small><div class="opro"><i style="width:${x.t ? Math.min(100, x.v / x.t * 100) : 0}%"></i></div>
       <div class="obt"><button data-h="menos" aria-label="Restar un capítulo a ${esc(x.n)}">−</button><button class="mas" data-h="mas" ${fin ? 'disabled' : ''}>${fin ? 'Terminado' : 'Visto otro'}</button><button data-h="quita" aria-label="Quitar ${esc(x.n)}">×</button></div></div></article>`
    }).join('') || '<p class="vacio">Tu biblioteca está vacía.<br>Busca un anime arriba y añádelo.</p>'
    cartas.scrollTop = arriba
    $$('.ocard', cartas).forEach(c => c.style.animation = 'none')
  }

  const encuentra = async q => {
    const mio = ++turno
    res.hidden = !q
    if (!q) return
    res.innerHTML = '<p role="status">Buscando…</p>'
    try {
      const l = await pide('search:$q', {q}, '$q:String')
      if (mio !== turno) return
      hallados = l
      res.innerHTML = l.map((x, i) => `<button data-i="${i}">${portada(x)}<span><b>${esc(x.n)}</b><small>${[x.a, x.t ? x.t + ' capítulos' : ''].filter(Boolean).join(', ')}</small></span></button>`).join('') || '<p>No hay ningún anime con ese nombre.</p>'
    } catch { if (mio === turno) res.innerHTML = '<p>AniList no responde ahora mismo. Prueba en un minuto.</p>' }
  }
  busca.oninput = () => { clearTimeout(reloj); reloj = setTimeout(() => encuentra(busca.value.trim()), 400) }
  const cierra = () => { turno++; clearTimeout(reloj); res.hidden = true }
  busca.onkeydown = e => { if (e.key === 'Escape') cierra() }
  addEventListener('pointerdown', e => { if (!e.target.closest('.otop,[data-buscar]')) res.hidden = true })

  res.onclick = e => {
    const x = hallados[e.target.closest('button')?.dataset.i]
    if (!x) return
    if (!lista.some(y => y.id === x.id)) lista.unshift({...x, v: 0})
    resaltada = x.id
    busca.value = ''
    cierra()
    guarda()
    pinta()
    cartas.scrollTop = 0
  }
  cartas.onclick = e => {
    const h = e.target.closest('button')?.dataset.h
    if (!h) return
    const id = +e.target.closest('article').dataset.id, x = lista.find(y => y.id === id)
    if (h === 'mas') x.v++
    if (h === 'menos') x.v = Math.max(0, x.v - 1)
    if (h === 'quita') lista = lista.filter(y => y !== x)
    resaltada = 0
    guarda()
    pinta()
    $(`[data-id="${id}"] [data-h="${h}"]`, cartas)?.focus({preventScroll: true})
  }

  const aviso = () => {
    const x = lista?.find(y => y.t) || lista?.[0]
    $('.onoti', caja)?.remove()
    if (!x) { busca.focus(); return }
    x.t = Math.max(x.t, x.v) + 1
    guarda()
    pinta()
    caja.insertAdjacentHTML('beforeend', `<button class="onoti">${portada(x)}<span role="status"><b>Nuevo capítulo</b><br>${esc(x.n)}: ya está el ${x.t}</span></button>`)
    const n = $('.onoti', caja)
    n.onclick = () => { n.remove(); resaltada = x.id; pinta(); $(`[data-id="${x.id}"]`, cartas).scrollIntoView({block: 'nearest', behavior: 'smooth'}) }
    setTimeout(() => n.remove(), 9000)
  }

  const BASE = [[154587, 'Frieren: Beyond Journey’s End', 28, 18], [5114, 'Fullmetal Alchemist: Brotherhood', 64, 64], [21507, 'Mob Psycho 100', 12, 7], [1, 'Cowboy Bebop', 26, 0]]
  const arranca = async () => {
    if (lista) return pinta()
    lista = BASE.map(([id, n, t, v]) => ({id, n, t, v, c: ''}))
    pinta()
    try {
      const l = await pide('id_in:$ids', {ids: BASE.map(b => b[0])}, '$ids:[Int]')
      lista.forEach(x => x.c ||= l.find(y => y.id === x.id)?.c || '')
      pinta()
    } catch { /* se queda sin portadas */ }
  }
  let listo
  alEntrar.onebase = () => listo ??= arranca()
  $$('[data-buscar]').forEach(b => b.onclick = () => { busca.value = b.dataset.buscar; encuentra(b.dataset.buscar); mira('#onebase') })
  $('[data-aviso]').onclick = () => { aviso(); mira('#onebase') }
  $('[data-vaciar]').onclick = () => { lista = []; resaltada = 0; guarda(); pinta(); $('.onoti', caja)?.remove(); mira('#onebase') }
}
