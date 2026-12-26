// Todo lo que cambia de un gimnasio a otro está aquí.
const FOTO = 'https://cdn.stocksnap.io/img-thumbs/960w/' // fotos de muestra, de dominio público (CC0)
const DATOS = {
  id: 'gimnasio', demo: true,
  nombre: 'Gimnasio Poniente', lema: 'El gimnasio de tu barrio: sala de pesas, clases todos los días y monitores que te conocen.',
  c: '#d9202e', c2: '#1b1e24', p: '#ffffff', letra: 'ancha', logo: '',
  paletas: [['#d9202e', '#1b1e24', '#ffffff'], ['#1450d2', '#0e1a33', '#ffffff'], ['#0c8a5b', '#14231d', '#ffffff'], ['#ff7a1a', '#1d1d1f', '#ffffff'], ['#ffd400', '#2b2b2b', '#141414'], ['#7a35c9', '#1f1630', '#ffffff']],
  // Conexiones: lo que se deje vacío no sale en la web
  telefono: '956 00 00 00', whatsapp: '600 000 000', correo: 'hola@gimnasioponiente.es', direccion: 'Avenida de España, 40, La Línea de la Concepción',
  instagram: 'gimnasioponiente', facebook: 'gimnasioponiente', tiktok: '', resenas: 'https://www.google.com/maps',
  // Quién lleva el negocio: sale en el aviso legal
  titular: '', nif: '', domicilio: '', registro: '',
  tramos: [['07:30', '22:30']], cerrado: [0],
  // Festivos en que cierra (claves de FESTIVOS, en base.js; se repiten solos cada año) y a qué hora cierra Nochebuena y Nochevieja
  festivos: ['ano', 'reyes', 'viernes', 'trabajo', 'agosto', 'navidad'], visperas: '14:00',
  // Vacaciones, puentes u horarios sueltos: motivo, desde, hasta y tramos (sin tramos, cerrado)
  especiales: [],
  // Adornos y felicitación por épocas: cuál, desde, hasta (mes-día) y qué dice
  epocas: [['navidad', '12-01', '01-06', 'Felices fiestas'], ['amor', '02-07', '02-14', 'Feliz San Valentín'], ['halloween', '10-24', '10-31', 'Feliz Halloween']],
  cartel: ['', ''], // aviso arriba del todo, y hasta qué día sale
  forma: 'tecla', tenemos: ['ducha', 'taquilla', 'aire', 'coche', 'tarjeta', 'acceso'], vales: [22, 30, 60], orden: [], ocultas: [],
  dudas: [['¿Puedo probar antes?', 'Sí. La primera clase es gratis: elige una en el horario.'], ['¿Qué tengo que llevar?', 'Ropa cómoda, zapatillas limpias y una toalla.'], ['¿Y si nunca he entrenado?', 'Un monitor te enseña las máquinas el primer día.']],
  portada: FOTO + 'gym-interior_LNCLN1NE6K.jpg',
  fotos: [FOTO + 'weights-dumbbells_QP7WI19WFG.jpg', FOTO + 'girl-gym_00RNNUWGLM.jpg', FOTO + 'gym-weights_SRWV8BAHE6.jpg', FOTO + 'girl-kickboxing_CBZ63WHPRO.jpg', FOTO + 'girl-woman_XBU0JECP7E.jpg'],
  // Cuota, precio, cada cuánto y qué entra. La marcada con true sale destacada.
  cuotas: [['Mañanas', 22, 'al mes', ['Sala de pesas hasta las 15:00', 'Una clase a la semana']], ['Completa', 30, 'al mes', ['Sala de pesas a cualquier hora', 'Todas las clases', 'Tabla hecha por un monitor'], true], ['Bono de 10 días', 35, 'sin cuota', ['Entras 10 días cuando quieras', 'Caduca a los 3 meses']]],
  aviso: 'IVA incluido.',
  // Lo que hay que saber antes de apuntarse. Lo vacío no sale
  matricula: '15 €, una sola vez.', permanencia: 'No hay. Te quedas los meses que quieras.', baja: 'Avísanos antes del día 25 y no pagas el mes siguiente. Vale por WhatsApp o en recepción.',
  // Clase: qué es, quién la da, minutos, foto y sus horas (1 es lunes)
  clases: [
    ['Fuerza', 'Pesas en grupo, para empezar o para apretar', 'Marta', 60, FOTO + 'weights-fitness_3H89EH3WIJ.jpg', [[1, '19:00'], [3, '19:00'], [5, '19:00']]],
    ['Boxeo', 'Técnica, saco y mucho sudor. Sin golpes si no quieres', 'Dani', 60, FOTO + 'people-men_M5791YB6J9.jpg', [[2, '20:15'], [4, '20:15']]],
    ['Espalda y estiramientos', 'Suave, para estirar y moverse mejor', 'Luis', 45, FOTO + 'woman-stretch_SA9AYQ75FW.jpg', [[1, '10:00'], [3, '10:00'], [5, '10:00']]],
    ['Mayores activos', 'Moverse sin prisa y en compañía', 'Luis', 45, FOTO + 'male-fitness_MB4AFLSZDT.jpg', [[2, '11:00'], [4, '11:00']]],
    ['Entrenamiento funcional', 'Circuito con cuerdas, gomas y peso', 'Sara', 45, FOTO + 'man-workout_KZROPA98J8.jpg', [[1, '20:15'], [2, '18:00'], [4, '18:00'], [6, '10:30']]]
  ],
  // Títulos y botones
  textos: {regalo: 'Regala un vale', regalotexto: 'Eliges el importe y para quién es. Lo preparamos con su nombre.', dudas: 'Preguntas', alta: 'Apuntarme', verprecios: 'Ver precios', verhorario: 'Ver horario de clases', precios: 'Precios', clases: 'Clases', horario: 'Monta tu semana', horariotexto: 'Toca las que te vengan bien y monta tu semana. La primera es gratis.', galeria: 'El gimnasio', donde: 'Dónde estamos'}
}
