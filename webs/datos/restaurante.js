// Todo lo que cambia de un restaurante a otro está aquí.
const FOTO = 'https://cdn.stocksnap.io/img-thumbs/960w/' // fotos de muestra, de dominio público (CC0)
const DATOS = {
  id: 'restaurante', demo: true,
  nombre: 'Casa Merche', lema: 'Pescado del día, guisos de cuchara y menú casero a mediodía.',
  c: '#9b1c31', c2: '#f4d58d', p: '#ffffff', letra: 'clasica', logo: '',
  paletas: [['#9b1c31', '#f4d58d', '#ffffff'], ['#1d4e89', '#ffd166', '#ffffff'], ['#2f5d3a', '#f2e3bc', '#ffffff'], ['#17191c', '#e0a43a', '#ffffff'], ['#e0a43a', '#7d2a2a', '#1b1a19'], ['#c4501b', '#ffe0b8', '#ffffff']],
  // Conexiones: lo que se deje vacío no sale en la web
  telefono: '956 00 00 00', whatsapp: '600 000 000', correo: 'hola@casamerche.es', direccion: 'Calle Real, 28, La Línea de la Concepción',
  instagram: 'casamerche', facebook: 'casamerche', tiktok: '', resenas: 'https://www.google.com/maps',
  // Quién lleva el negocio: sale en el aviso legal
  titular: '', nif: '', domicilio: '', registro: '',
  // Horario: uno o dos tramos, y los días que cierra (0 es domingo)
  tramos: [['13:00', '16:30'], ['20:00', '23:30']], cerrado: [1],
  // Festivos en que cierra (claves de FESTIVOS, en base.js; se repiten solos cada año) y a qué hora cierra Nochebuena y Nochevieja
  festivos: ['ano', 'navidad'], visperas: '17:00',
  // Vacaciones, puentes u horarios sueltos: motivo, desde, hasta y tramos (sin tramos, cerrado)
  especiales: [],
  // Adornos y felicitación por épocas: cuál, desde, hasta (mes-día) y qué dice
  epocas: [['navidad', '12-01', '01-06', 'Felices fiestas'], ['amor', '02-07', '02-14', 'Feliz San Valentín'], ['halloween', '10-24', '10-31', 'Feliz Halloween']],
  cartel: ['', ''], // aviso arriba del todo, y hasta qué día sale
  forma: 'tecla', tenemos: ['terraza', 'tarjeta', 'llevar', 'grupos', 'ninos', 'acceso'], vales: [20, 30, 50, 100], orden: [], ocultas: [],
  dudas: [['¿Se puede ir con perro?', 'En la terraza, sí.'], ['¿Hacéis comidas de grupo?', 'Sí. Dinos cuántos sois y preparamos un menú cerrado.'], ['¿Hay platos para llevar?', 'Toda la carta. Pulsa el botón de más en cada plato y te lo tenemos a tu hora.']],
  citas: [30, 1, 30], llevar: true, // mesas cada 30 minutos, con 1 hora de antelación y hasta 30 días vista
  portada: FOTO + 'wine-beer_C2988083A4.jpg',
  fotos: [FOTO + 'restaurant-food_47E77904CB.jpg', FOTO + 'platter-food_DQ8XPSSTCB.jpg', FOTO + 'seafood-octopus_43523WB3KI.jpg', FOTO + 'table-restaurant_Y1ER9G6WJJ.jpg', FOTO + 'bread-food_16661D4C1C.jpg'],
  // Lo que más se pide: plato, precio y foto
  destacados: [['Merluza a la plancha', 13, FOTO + 'gourmet-food_AW3QDDIGZP.jpg'], ['Solomillo con salsa de la casa', 17, FOTO + 'steak-asparagus_JMJZKYXUWD.jpg'], ['Tarta de queso', 4.5, FOTO + 'cheesecake-cake_BTS87FY8YX.jpg']],
  // Menú del día. Sin menú: menu: null
  menu: {precio: 12, dias: 'De martes a viernes, a mediodía', incluye: 'Pan, bebida y postre o café', platos: {'De primero': ['Potaje de garbanzos con espinacas', 'Ensaladilla rusa', 'Gazpacho'], 'De segundo': ['Boquerones fritos', 'Carrillada en salsa', 'Pollo a la plancha con papas']}},
  // Plato, explicación, precio y marcas: g sin gluten, l sin lactosa, v vegetariano. Al final, los alérgenos (letras de ALERGENOS, en base.js)
  carta: {
    'Para picar': [['Ensaladilla de gambas', 'Con regañás', 6, 'l', 'abcl'], ['Croquetas de puchero', '8 unidades', 8, '', 'acg'], ['Papas aliñás', 'Con melva', 6.5, 'gl', 'dl'], ['Queso curado', 'Con picos', 10, 'v', 'ag'], ['Ensalada de tomate y queso', 'Tomate de temporada', 8, 'gv', 'gl']],
    Pescado: [['Fritura variada', 'Para dos', 18, 'l', 'abdn'], ['Merluza a la plancha', 'Con verduras', 13, 'gl', 'd'], ['Pulpo a la brasa', 'Con puré de papas', 17, 'g', 'gn'], ['Chocos fritos', 'Ración', 11, 'l', 'an'], ['Atún encebollado', 'Ración', 15, 'gl', 'dl']],
    Carne: [['Solomillo con salsa de la casa', 'Con verduras a la plancha', 17, 'g', 'gl'], ['Carrillada en salsa', 'Con papas fritas', 13, 'l', 'ail'], ['Secreto ibérico', 'Con papas y pimientos', 15, 'gl', '-'], ['Pollo empanado', 'Plato para niños', 7, 'l', 'ac']],
    Postres: [['Tarta de queso', 'Hecha en casa', 4.5, 'v', 'acg'], ['Flan de huevo', 'Hecho en casa', 3.5, 'gv', 'cg'], ['Arroz con leche', 'Con canela', 3.5, 'gv', 'g'], ['Fruta del tiempo', '', 3, 'glv', '-']],
    Bebidas: [['Cerveza', 'Caña', 1.6, 'lv', 'a'], ['Tinto de verano', '', 2.5, 'glv', 'l'], ['Copa de vino', 'Rioja, Ribera o blanco de Cádiz', 2.8, 'glv', 'l'], ['Refresco', '', 2, 'glv', '-'], ['Agua', '', 1.3, 'glv', '-']]
  },
  zonas: ['Me da igual', 'Dentro', 'Terraza'], maximo: 12,
  // Títulos y botones
  textos: {regalo: 'Regala un vale', regalotexto: 'Eliges el importe y para quién es. Lo preparamos con su nombre.', dudas: 'Preguntas', mesa: 'Pedir mesa', vercarta: 'Ver la carta', menu: 'Menú del día', carta: 'La carta', alergia: '¿Tienes alergia o intolerancia? Dínoslo siempre al pedir: en la cocina puede haber trazas. IVA incluido.', pide: 'Pide tu mesa', pidetexto: 'Dinos cuántos sois y cuándo. Te lo confirmamos por WhatsApp.', cancela: 'Si no podéis venir, avisadnos y le damos la mesa a otro. No se cobra nada.', galeria: 'La casa', donde: 'Dónde estamos'}
}
