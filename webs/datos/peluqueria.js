// Todo lo que cambia de una peluquería a otra está aquí.
const DATOS = {
  id: 'peluqueria', demo: true,
  nombre: 'Carmela', lema: 'Ven con la foto o sin ella. Pruébate el corte aquí y sal como querías.',
  c: '#d6336c', c2: '#ffc9b5', p: '#ffffff', letra: 'curvas', logo: '',
  paletas: [['#d6336c', '#ffc9b5', '#ffffff'], ['#17141c', '#e8d44d', '#ffffff'], ['#6b4fd8', '#c9f0dc', '#fbfaff'], ['#0f6e64', '#f6b8c8', '#ffffff'], ['#e8b04a', '#8a2f4b', '#211a1e'], ['#2563c9', '#ffd6e4', '#ffffff']],
  // Conexiones: lo que se deje vacío no sale en la web
  whatsapp: '600 000 000', direccion: 'Calle Real, 28, La Línea de la Concepción',
  instagram: 'carmela.pelu', facebook: '', tiktok: 'carmela.pelu', resenas: 'https://www.google.com/maps',
  tramos: [['10:00', '14:00'], ['17:00', '20:30']], cerrado: [0, 1],
  fotos: [],
  equipo: ['Carmela', 'Nerea', 'Juanma'],
  // Servicio, minutos, precio
  servicios: {
    Corte: [['Lavar, cortar y peinar', 45, 22], ['Corte de hombre', 30, 13], ['Barba', 20, 9], ['Corte infantil', 25, 11], ['Flequillo', 10, 5]],
    Color: [['Color entero', 90, 35], ['Mechas', 150, 65], ['Puntas claras', 120, 55], ['Raíz', 60, 25], ['Baño de brillo', 30, 18]],
    Ocasiones: [['Recogido de feria', 60, 35], ['Novia, con prueba', 120, 120], ['Peinado con ondas', 40, 20]],
    Cuidado: [['Hidratación profunda', 30, 18], ['Alisado', 150, 90]]
  },
  // Tonos del probador
  tonos: {Negro: '#231b1e', Castaño: '#5b3524', Miel: '#a8693a', Rubio: '#e0b565', Cobrizo: '#bb4a22', Cereza: '#8e1f3f', Rosa: '#ee7fb0', Azul: '#3a6fd1'}
}
