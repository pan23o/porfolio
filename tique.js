// El tique: se dibuja como imagen y se guarda entero dentro de un enlace, para poder mandarlo por WhatsApp.
// Un tique es {k: tipo, n: número, f: fecha, l: [[línea, precio]], t: total, o: nota, d: [[dato, valor]], x: explicación}
const MIO = {correo: 'ivanledesmamartinez2007@gmail.com', whatsapp: '34627000784', telefono: '627 00 07 84'}

const dibujaTique = async (q, logo) => {
  const tipo = '"Segoe UI", system-ui, sans-serif'
  try { await Promise.all([500, 700, 900].map(p => document.fonts.load(`${p} 24px Archivo`))) } catch { /* con la letra del sistema */ }
  const W = 720, M = 48, c = document.createElement('canvas'), x = c.getContext('2d')
  const F = (peso, t) => `${peso} ${t}px Archivo, ${tipo}`
  const parte = (t, f, ancho) => {
    x.font = f
    return t.split('\n').flatMap(renglon => {
      const sale = ['']
      for (let palabra of renglon.split(' ')) {
        while (x.measureText(palabra).width > ancho) {
          let n = palabra.length - 1
          while (n > 1 && x.measureText(palabra.slice(0, n)).width > ancho) n--
          sale.push(palabra.slice(0, n))
          palabra = palabra.slice(n)
        }
        const junto = sale.at(-1) ? sale.at(-1) + ' ' + palabra : palabra
        if (x.measureText(junto).width > ancho) sale.push(palabra)
        else sale[sale.length - 1] = junto
      }
      return sale.filter((s, i) => s || i)
    })
  }
  // Se recorre dos veces: la primera mide el alto y la segunda dibuja.
  const recorre = pinta => {
    let y = 80
    const centro = (t, f, salto) => { if (pinta) { x.font = f; x.textAlign = 'center'; x.fillText(t, W / 2, y, W - M * 2) } y += salto }
    const raya = () => { if (pinta) { x.setLineDash([10, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(M, y - 22); x.lineTo(W - M, y - 22); x.stroke() } y += 26 }
    const par = (a, b, f = F(500, 25), g = F(700, 25), salto = 36) => {
      x.font = f
      const trozos = parte(b, g, W - M * 2 - x.measureText(a).width - 28)
      if (pinta) {
        x.font = f; x.textAlign = 'left'; x.fillText(a, M, y)
        x.font = g; x.textAlign = 'right'; trozos.forEach((t, i) => x.fillText(t, W - M, y + i * 32))
      }
      y += salto + Math.max(0, trozos.length - 1) * 32
    }
    centro('Iván Ledesma', F(900, 46), 44)
    centro(`${q.k} ${q.n}`, F(700, 26), 34)
    centro(q.f, F(500, 24), 54)
    if (logo?.naturalWidth) {
      const e = Math.min(260 / logo.naturalWidth, 130 / logo.naturalHeight), w = logo.naturalWidth * e, h = logo.naturalHeight * e
      if (pinta) x.drawImage(logo, (W - w) / 2, y - 26, w, h)
      y += h + 24
    }
    raya(); q.l.forEach(([a, b]) => par(a, b)); y += 14
    if (q.t) { raya(); y += 12; par('Total', q.t, F(700, 30), F(900, 44), 40); centro(q.o, F(500, 21), 50) }
    if (q.d.length) { raya(); q.d.forEach(([a, b]) => par(a, b)); y += 14 }
    if (q.x) {
      raya()
      const trozos = parte(q.x, F(500, 25), W - M * 2)
      if (pinta) { x.textAlign = 'left'; x.font = F(700, 25); x.fillText('Qué me cuenta', M, y); x.font = F(500, 25); trozos.forEach((t, i) => x.fillText(t, M, y + 36 + i * 33)) }
      y += 36 + trozos.length * 33 + 22
    }
    raya()
    centro(`WhatsApp ${MIO.telefono}`, F(700, 25), 34)
    centro(MIO.correo, F(500, 24), 34)
    return y + 10
  }
  const alto = recorre(false)
  c.width = W
  c.height = alto
  x.fillStyle = '#fff'
  x.fillRect(0, 0, W, alto)
  x.fillStyle = x.strokeStyle = '#17141c'
  recorre(true)
  return new Promise(r => c.toBlob(b => r(new File([b], `tique-${String(q.n).replace(/[^\w-]/g, '')}.png`, {type: 'image/png'})), 'image/png'))
}

const bajaTique = foto => {
  const a = document.createElement('a')
  a.download = foto.name
  a.href = URL.createObjectURL(foto)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

// Los datos van detrás de la almohadilla: el navegador no los manda a ningún servidor.
const pasa = (datos, via) => new Response(new Blob([datos]).stream().pipeThrough(via)).arrayBuffer()
const guardaTique = async q => {
  const b = new Uint8Array(await pasa(JSON.stringify(q), new CompressionStream('deflate-raw')))
  return btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
const abreTique = async t => {
  const b = Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), l => l.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(await pasa(b, new DecompressionStream('deflate-raw'))))
}
