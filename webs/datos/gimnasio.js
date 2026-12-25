// Todo lo que cambia de un gimnasio a otro está aquí.
const DATOS = {
  id: 'gimnasio', demo: true,
  nombre: 'Hierro', lema: 'Pesas de verdad, clases con nombre y gente que te saluda al entrar.',
  c: '#ffce1f', c2: '#d8332a', p: '#2a3038', letra: 'cartel', logo: '',
  paletas: [['#ffce1f', '#d8332a', '#2a3038'], ['#36b37e', '#f4f1ea', '#16302a'], ['#ff7a3d', '#2f6fd0', '#1f2430'], ['#2f6fd0', '#ffce1f', '#ffffff'], ['#d8332a', '#17141c', '#f4f5f6'], ['#c06bf0', '#ffb84d', '#241d33']],
  // Conexiones: lo que se deje vacío no sale en la web
  whatsapp: '600 000 000', direccion: 'Avenida de España, 40, La Línea de la Concepción',
  instagram: 'hierro.gym', facebook: '', tiktok: 'hierro.gym', resenas: 'https://www.google.com/maps',
  tramos: [['06:30', '23:00']], cerrado: [0],
  fotos: [],
  // Clase, tipo, quién la da, minutos y sus horas: día (1 es lunes) y hora
  clases: [['Fuerza', 'Fuerza', 'Marta', 60, [[1, '07:00'], [3, '07:00'], [5, '07:00'], [2, '19:00'], [4, '19:00']]], ['Ciclo Levante', 'Cardio', 'Sara', 45, [[1, '18:00'], [3, '18:00'], [5, '18:00'], [6, '10:00']]], ['Boxeo', 'Cardio', 'Dani', 60, [[1, '20:15'], [2, '20:15'], [4, '20:15']]], ['Espalda sana', 'Suave', 'Luis', 45, [[1, '10:00'], [2, '10:00'], [4, '10:00']]], ['Estirar', 'Suave', 'Luis', 30, [[3, '20:15'], [5, '20:15'], [6, '11:30']]]],
  // Cuota, qué entra, precio al mes
  cuotas: [['Mañanas', ['Sala hasta las 15:00', 'Plan de inicio'], 24], ['Todo', ['Sala a cualquier hora', 'Todas las clases', 'Plan cada dos meses'], 36], ['Dos al mes', ['Dos personas', 'Sala y clases'], 60]],
  rutinas: {
    Fuerza: [['Sentadilla', '4 × 5'], ['Press de banca', '4 × 5'], ['Peso muerto', '3 × 5'], ['Remo con barra', '4 × 8'], ['Dominadas', '3 al límite'], ['Press militar', '3 × 8'], ['Plancha', '3 × 45 s']],
    'Coger fondo': [['Remo', '8 min'], ['Zancadas', '3 × 12'], ['Bici', '10 min'], ['Kettlebell', '4 × 15'], ['Cinta con cuesta', '10 min'], ['Comba', '5 × 1 min'], ['Escaladores', '3 × 30 s']],
    Empezar: [['Prensa', '3 × 12'], ['Jalón al pecho', '3 × 12'], ['Press con mancuernas', '3 × 10'], ['Curl de pierna', '3 × 12'], ['Remo en polea', '3 × 12'], ['Bici suave', '8 min'], ['Plancha', '3 × 20 s']]
  }
}
