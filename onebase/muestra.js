// Copia de muestra de OneBase para el porfolio: biblioteca de ejemplo, sin cuenta ni base de datos.
{
  const ahora = Date.now(), dia = 864e5
  const lista = [
 {
  "anime": "Frieren: Beyond Journey’s End",
  "apiTitle": "Sousou no Frieren",
  "watched": "18",
  "total": "28",
  "knownTotal": "28",
  "airedEpisodes": "28",
  "duration": "24 min",
  "durationMin": 24,
  "state": "viendo",
  "score": 9.5,
  "favorite": true,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx154587-qQTzQnEJJ3oB.jpg",
  "aniId": "154587",
  "genres": [
   "Adventure",
   "Drama",
   "Fantasy"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 9.0
 },
 {
  "anime": "Fullmetal Alchemist: Brotherhood",
  "apiTitle": "Hagane no Renkinjutsushi: FULLMETAL ALCHEMIST",
  "watched": "64",
  "total": "64",
  "knownTotal": "64",
  "airedEpisodes": "64",
  "duration": "25 min",
  "durationMin": 25,
  "state": "terminado",
  "score": 10,
  "favorite": true,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx5114-nSWCgQlmOMtj.jpg",
  "aniId": "5114",
  "genres": [
   "Action",
   "Adventure",
   "Drama",
   "Fantasy"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 9.0
 },
 {
  "anime": "Mob Psycho 100",
  "apiTitle": "Mob Psycho 100",
  "watched": "7",
  "total": "12",
  "knownTotal": "12",
  "airedEpisodes": "12",
  "duration": "24 min",
  "durationMin": 24,
  "state": "viendo",
  "score": 8.5,
  "favorite": false,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21507-6YUSbh2m0N1p.jpg",
  "aniId": "21507",
  "genres": [
   "Action",
   "Comedy",
   "Drama",
   "Psychological",
   "Slice of Life",
   "Supernatural"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 8.4
 },
 {
  "anime": "Vinland Saga",
  "apiTitle": "VINLAND SAGA",
  "watched": "24",
  "total": "24",
  "knownTotal": "24",
  "airedEpisodes": "24",
  "duration": "24 min",
  "durationMin": 24,
  "state": "terminado",
  "score": 9,
  "favorite": false,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101348-2fhDFPCuMNiz.jpg",
  "aniId": "101348",
  "genres": [
   "Action",
   "Adventure",
   "Drama"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 8.7
 },
 {
  "anime": "Cowboy Bebop",
  "apiTitle": "Cowboy Bebop",
  "watched": "0",
  "total": "26",
  "knownTotal": "26",
  "airedEpisodes": "26",
  "duration": "24 min",
  "durationMin": 24,
  "state": "pendiente",
  "score": "",
  "favorite": false,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-GCsPm7waJ4kS.png",
  "aniId": "1",
  "genres": [
   "Action",
   "Adventure",
   "Drama",
   "Sci-Fi"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 8.6
 },
 {
  "anime": "JUJUTSU KAISEN",
  "apiTitle": "Jujutsu Kaisen",
  "watched": "24",
  "total": "24",
  "knownTotal": "24",
  "airedEpisodes": "24",
  "duration": "24 min",
  "durationMin": 24,
  "state": "terminado",
  "score": 8.5,
  "favorite": false,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-LHBAeoZDIsnF.jpg",
  "aniId": "113415",
  "genres": [
   "Action",
   "Drama",
   "Supernatural"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 8.4
 },
 {
  "anime": "Attack on Titan",
  "apiTitle": "Shingeki no Kyojin",
  "watched": "25",
  "total": "25",
  "knownTotal": "25",
  "airedEpisodes": "25",
  "duration": "24 min",
  "durationMin": 24,
  "state": "terminado",
  "score": 9.5,
  "favorite": true,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-buvcRTBx4NSm.jpg",
  "aniId": "16498",
  "genres": [
   "Action",
   "Drama",
   "Fantasy",
   "Mystery"
  ],
  "format": "TV",
  "apiStatus": "FINISHED",
  "apiScore": 8.5
 },
 {
  "anime": "Your Name.",
  "apiTitle": "Kimi no Na wa.",
  "watched": "1",
  "total": "1",
  "knownTotal": "1",
  "airedEpisodes": "1",
  "duration": "107 min",
  "durationMin": 107,
  "state": "terminado",
  "score": 9,
  "favorite": false,
  "cover": "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21519-SUo3ZQuCbYhJ.png",
  "aniId": "21519",
  "genres": [
   "Drama",
   "Romance",
   "Supernatural"
  ],
  "format": "MOVIE",
  "apiStatus": "FINISHED",
  "apiScore": 8.6
 }
]
  localStorage.setItem('anime_tracker_v6', JSON.stringify(lista.map((x, i) => ({...x, newEpisodes: 0, addedAt: ahora - (i + 3) * 9 * dia, updatedAt: ahora - i * dia * 2}))))
  // Lo que necesita el servidor de OneBase no se pide desde esta copia.
  const original = window.fetch
  window.fetch = (u, o) => {
    const url = new URL(typeof u === 'string' ? u : u.url || u, location.href)
    if (url.origin === location.origin && url.pathname.includes('/api/') || url.hostname.endsWith('supabase.co'))
      return Promise.resolve(new Response('{"ok":false,"error":"Solo en OneBase"}', {status: 503, headers: {'Content-Type': 'application/json'}}))
    return original(u, o)
  }
  try { Object.defineProperty(navigator, 'serviceWorker', {value: undefined}) } catch { /* igual */ }
  // Se abre por la biblioteca, que es donde se ven las portadas.
  addEventListener('load', () => {
    let n = 0
    const reloj = setInterval(() => {
      const b = [...document.querySelectorAll('[title=Biblioteca],[aria-label=Biblioteca]')].find(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed')
      if (b) b.click()
      if (b || ++n > 20) clearInterval(reloj)
    }, 250)
  })
}
