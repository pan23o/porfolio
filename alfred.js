// Demo de Alfred: entiende unas cuantas órdenes escritas y responde con su voz grabada.
{
  const caja = $('#alfred')
  caja.innerHTML = `<div class="isla"><img src="img/icono-alfred.svg" alt=""><p role="status">¿Sí, señor?</p></div>
   <div class="mesa"></div>
   <form class="orden"><input id="orden" autocomplete="off" maxlength="160" placeholder="Escribe una orden: ¿cuánto es 12 por 8?" aria-label="Orden para Alfred"><button type="button" class="son" aria-pressed="true">Voz sí</button><button>Pedir</button></form>`
  const isla = $('.isla', caja), dice = $('.isla p', caja), mesa = $('.mesa', caja), campo = $('#orden')
  const audio = new Audio()
  let voz = true, turno = 0, volumen = 40, cuenta = 0
  const compra = []
  const PISTA = '<p class="pista">El escritorio está libre.<br>Pídale algo a Alfred.</p>'
  mesa.innerHTML = PISTA

  const abre = (id, titulo, html, clase = '') => {
    $('.pista', mesa)?.remove()
    $(`[data-w="${id}"]`, mesa)?.remove()
    mesa.insertAdjacentHTML('afterbegin', `<section class="win ${clase}" data-w="${id}"><header>${esc(titulo)}<button aria-label="Cerrar ${esc(titulo)}">×</button></header><div>${html}</div></section>`)
    return mesa.firstElementChild
  }
  const cierra = w => {
    if (w.dataset.w === 'crono') clearInterval(cuenta)
    w.remove()
    if (!mesa.children.length) mesa.innerHTML = PISTA
  }
  const responde = async (texto, archivo, modo = 'habla') => {
    const mio = ++turno
    dice.textContent = texto
    isla.className = 'isla ' + modo
    audio.pause()
    let fin = espera(Math.max(2200, texto.length * 55))
    if (voz && archivo) {
      audio.src = `voz/${archivo}.mp3`
      const sonado = new Promise(r => { audio.onended = r; audio.onerror = r })
      try { await audio.play(); fin = Promise.race([sonado, espera(15000)]) } catch { /* sin sonido: se lee */ }
    }
    await fin
    if (mio === turno && modo !== 'permiso') isla.className = 'isla'
  }

  const verCompra = () => {
    const w = abre('compra', 'Lista de la compra', compra.map((c, i) => `<label><input type="checkbox" data-c="${i}" ${c.ok ? 'checked' : ''}><span>${esc(c.n)}</span></label>`).join('') || 'No falta nada.', 'comp')
    w.oninput = e => compra[e.target.dataset.c].ok = e.target.checked
  }
  const mensaje = (quien, texto) => {
    const w = abre('wa', 'Necesito su permiso', `<p>WhatsApp para <b>${esc(quien)}</b></p><p style="margin-top:8px;background:#ffffff14;padding:10px 12px;border-radius:12px">${esc(texto)}</p><button class="btn" data-si>Autorizar</button><button class="btn no" data-no>Rechazar</button>`, 'pide')
    $('[data-si]', w).onclick = () => { cierra(w); abre('enviado', 'WhatsApp', `<p>Para ${esc(quien)}: «${esc(texto)}»</p><p style="color:#5fe39a;margin-top:6px">Enviado (de mentira)</p>`); responde('Enviado, señor.') }
    $('[data-no]', w).onclick = () => { cierra(w); responde('Entendido. No envío nada.') }
    return responde('Necesito su autorización, señor. Revísela en pantalla.', 'whatsapp', 'permiso')
  }
  const crono = seg => {
    clearInterval(cuenta)
    const fin = Date.now() + seg * 1000
    const w = abre('crono', 'Temporizador', '<p class="gr"></p>')
    const pinta = () => {
      const q = Math.max(0, Math.ceil((fin - Date.now()) / 1000))
      $('.gr', w).textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`
      if (!q) { clearInterval(cuenta); responde('Señor, ha terminado el tiempo.') }
    }
    pinta()
    cuenta = setInterval(pinta, 250)
  }
  const calcula = t => {
    const n = '(\\d+(?:[.,]\\d+)?)', v = x => +x.replace(',', '.')
    let m = t.match(new RegExp(n + '\\s*(?:por ciento|%)\\s*de\\s*' + n))
    if (m) return v(m[1]) * v(m[2]) / 100
    m = t.match(new RegExp(n + '\\s*(por|x|\\*|mas|\\+|menos|-|entre|/)\\s*' + n))
    if (!m) return null
    const a = v(m[1]), b = v(m[3])
    return /por|x|\*/.test(m[2]) ? a * b : /mas|\+/.test(m[2]) ? a + b : /menos|-/.test(m[2]) ? a - b : a / b
  }

  const una = async frase => {
    const t = frase.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!]/g, '').trim().replace(/^alfred,?\s*/, '').trim()
    let m
    if (!t || /^(hola|buenas|oye)/.test(t)) return responde('¿Sí, señor?', 'saludo')
    if (/(cierra|para|deten).*(todo|temporizador)/.test(t)) { $$('.win', mesa).forEach(cierra); return responde('Todo detenido, señor.') }
    if (/hora/.test(t)) return responde(`Son las ${new Date().toLocaleTimeString('es-ES', {hour: 'numeric', minute: '2-digit'})}, señor.`)
    if (/que dia|fecha/.test(t)) return responde(`Hoy es ${new Date().toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'})}, señor.`)
    if ((m = t.match(/(?:temporizador|avisame|cuenta atras).*?(\d+)\s*(seg|min|h)/))) {
      const s = Math.min(m[1] * {seg: 1, min: 60, h: 3600}[m[2]], 86400)
      crono(s)
      return responde(`Hecho, señor. Le aviso en ${m[1]} ${{seg: 'segundo', min: 'minuto', h: 'hora'}[m[2]]}${+m[1] === 1 ? '' : 's'}.`)
    }
    const r = calcula(t)
    if (r !== null) return responde(Number.isFinite(r) ? `Son ${num(r, 4)}, señor.` : 'Entre cero no se puede dividir, señor.')
    if ((m = frase.match(/whats?app\s+a\s+([^\s:,]+)[:,]?\s*(.*)/i)) || (m = frase.match(/(?:dile|escribele)\s+a\s+(\S+)\s+(?:que\s+)?(.+)/i))) return mensaje(m[1], m[2] || 'Ya voy')
    if (/compra|apunta|falta/.test(t) && !/^(que|cuanto)/.test(t)) {
      const c = frase.replace(/^.*?apunta(?:me)?\s+/i, '').replace(/\s+(?:en|a)\s+la\s+(?:lista(?:\s+de\s+la\s+compra)?|compra).*$/i, '')
      const nuevas = c.split(/\s*,\s*|\s+y\s+/).map(x => x.trim()).filter(Boolean).slice(0, 12)
      compra.push(...nuevas.map(x => ({n: x[0].toUpperCase() + x.slice(1)})))
      verCompra()
      return responde('Apuntado en la compra, señor.')
    }
    if (/falta|compra/.test(t)) { verCompra(); const q = compra.filter(c => !c.ok).length; return responde(q ? `Le ${q === 1 ? 'falta una cosa' : `faltan ${q} cosas`}, señor.` : 'No le falta nada, señor.') }
    if (/tiempo|llover|llueve/.test(t)) {
      abre('tiempo', 'Sevilla', '<p class="gr">17°</p><p>Despejado. Máxima 17, mínima 7.</p><small>Dato de ejemplo</small>')
      return responde('En Sevilla hay 17 grados y está despejado, señor. Hoy, máxima de 17 y mínima de 7.', 'tiempo')
    }
    if ((m = t.match(/(sube|baja).*(volumen|musica|sonido)/))) {
      volumen = Math.max(0, Math.min(100, volumen + (m[1] === 'sube' ? 20 : -20)))
      abre('vol', 'Volumen', `<p class="gr">${volumen} %</p><div class="vol"><i style="width:${volumen}%"></i></div>`)
      return responde(`Volumen al ${volumen} por ciento, señor.`)
    }
    if (/spotify|musica/.test(t)) {
      abre('spotify', 'Spotify', `<b>Tu música</b><div class="eq">${'<i></i>'.repeat(18)}</div>`)
      return responde('Abriendo Spotify, señor.', 'spotify')
    }
    if ((m = frase.match(/^(?:alfred,?\s*)?abre(?:me)?\s+(?:el\s+|la\s+)?(.{1,30})/i))) { abre('app', m[1], '<p>Programa abierto.</p>'); return responde(`Abriendo ${m[1]}, señor.`) }
    if (/escribe|nota/.test(t)) {
      const w = abre('nota', 'Bloc de notas', '<p style="white-space:pre-line;min-height:5em"></p>'), p = $('p', w)
      const fin = responde('Ya está escrito en el bloc de notas, señor.', 'nota')
      for (const l of 'Tareas de hoy\n1. Llamar al taller\n2. Enviar el currículum\n3. Comprar leche') { p.textContent += l; await espera(22) }
      return fin
    }
    if (/recuerda|recuerdame/.test(t)) { abre('rec', 'Recordatorio', `<p>${esc(frase.replace(/^.*?recu[eé]rda(?:me)?\s*/i, '') || 'Sacar la pizza')}</p>`); return responde('Apuntado, señor. Se lo recordaré.') }
    if (/gracias/.test(t)) return responde('Un placer, señor.')
    return responde('Eso lo pienso con la IA completa, señor. Aquí pruebe con la hora, una cuenta o la compra.')
  }

  const pide = async frase => {
    const VERBO = '(?=abre|sube|baja|pon|apunta|dile|manda|escribe|recuerda|cierra)'
    const partes = frase.trim().split(new RegExp(`\\s*,\\s*${VERBO}|\\s+y\\s+${VERBO}`, 'i'))
    for (const p of partes.slice(0, 5)) {
      const v = una(p)
      const mio = turno
      if (partes.length > 1) { await Promise.race([v, espera(2600)]); if (mio !== turno) return }
    }
  }
  mesa.addEventListener('click', e => { const b = e.target.closest('header button'); if (b) cierra(b.closest('.win')) })
  $('.orden', caja).onsubmit = e => { e.preventDefault(); if (campo.value.trim()) pide(campo.value); campo.value = '' }
  $('.son', caja).onclick = e => { voz = !voz; e.target.textContent = voz ? 'Voz sí' : 'Voz no'; e.target.setAttribute('aria-pressed', voz); if (!voz) audio.pause() }
  $$('[data-orden]').forEach(b => b.onclick = () => { pide(b.dataset.orden); mira('#alfred') })
  addEventListener('hashchange', () => { if (location.hash !== '#alfred') audio.pause() })
}
