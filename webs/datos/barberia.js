// Todo lo que cambia de una barbería a otra está aquí.
const FOTO = 'https://cdn.stocksnap.io/img-thumbs/960w/' // fotos de muestra, de dominio público (CC0)
const DATOS = {
  id: 'barberia', demo: true,
  nombre: 'Barbería Levante', lema: 'Corte, degradado y barba en La Línea. Pide tu cita y no esperes.',
  c: '#ffd400', c2: '#262626', p: '#0f0f0f', letra: 'fuerza', logo: '',
  paletas: [['#ffd400', '#262626', '#0f0f0f'], ['#ffd400', '#0f0f0f', '#ffffff'], ['#c8202f', '#1f3b73', '#ffffff'], ['#d9a441', '#3a2417', '#17120e'], ['#2fb5a5', '#22303a', '#10181d'], ['#f2f2f2', '#333333', '#0f0f0f']],
  // Conexiones: lo que se deje vacío no sale en la web
  telefono: '956 00 00 00', whatsapp: '600 000 000', correo: 'hola@barberialevante.es', direccion: 'Calle Clavel, 15, La Línea de la Concepción',
  instagram: 'barberialevante', facebook: '', tiktok: 'barberialevante', resenas: 'https://www.google.com/maps',
  // Quién lleva el negocio: sale en el aviso legal
  titular: '', nif: '', domicilio: '', registro: '',
  tramos: [['10:00', '14:00'], ['17:00', '21:00']], cerrado: [0, 1],
  portada: FOTO + 'barber-cutting_O6KYUCUFY4.jpg',
  fotos: [FOTO + 'barber-razor_06HGN8LMUX.jpg', FOTO + 'people-man_W5T564U6YN.jpg', FOTO + 'barbershop-brush_GZP9ZEQPFL.jpg', FOTO + 'man-guy_JNNTXSXGOO.jpg', FOTO + 'hairdresser-cut_S7UEWWIRTD.jpg'],
  equipo: ['Kiko', 'Adri'],
  // Servicio, explicación, minutos y precio
  servicios: [['Corte de pelo', 'Clásico o a tijera', 30, 10], ['Degradado', 'Bajo, medio o alto', 40, 12], ['Corte y barba', 'Lo que más se pide', 50, 17], ['Barba', 'Perfilado con navaja y toalla caliente', 25, 8], ['Corte de niño', 'Hasta 12 años', 25, 8], ['Jubilados', 'De martes a jueves', 25, 7], ['Cejas', 'Con navaja o hilo', 10, 3]],
  // Títulos y botones
  textos: {cita: 'Pedir cita', verprecios: 'Ver precios', precios: 'Precios', pide: 'Pide tu cita', pidetexto: 'Elige qué te haces, el día y la hora. Te lo confirmamos por WhatsApp.', cancela: 'Si no puedes venir, avísanos y te cambiamos la cita. No se cobra nada.', galeria: 'Trabajos', donde: 'Dónde estamos'}
}
