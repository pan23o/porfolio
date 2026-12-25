// Todo lo que cambia de un bar a otro está aquí.
const DATOS = {
  id: 'bar', demo: true,
  nombre: 'La Marea', lema: 'Pescaíto recién frito, tapas de toda la vida y la terraza mirando al Peñón.',
  c: '#1457b8', c2: '#ffdc3a', p: '#ffffff', letra: 'rotulo', logo: '',
  paletas: [['#1457b8', '#ffdc3a', '#ffffff'], ['#0a7a4a', '#ffc93c', '#fbfff8'], ['#b3202c', '#f8cf57', '#ffffff'], ['#17686b', '#ff9b71', '#f4fbfa'], ['#f2b134', '#d9482b', '#1d2126'], ['#d6457f', '#8fd6c4', '#ffffff']],
  // Conexiones: lo que se deje vacío no sale en la web
  whatsapp: '600 000 000', direccion: 'Paseo Marítimo de Poniente, 12, La Línea de la Concepción',
  instagram: 'lamarea.lalinea', facebook: '', tiktok: '', resenas: 'https://www.google.com/maps',
  // Horario: uno o dos tramos, y los días que cierra (0 es domingo)
  tramos: [['12:30', '16:30'], ['20:00', '00:00']], cerrado: [1],
  fotos: [],
  // Plato, explicación, precio y marcas: g sin gluten, l sin lactosa, v vegetariano
  carta: {
    Tapas: [['Tortillitas de camarones', 'Dos, finas y crujientes', 4, 'l'], ['Japuta en adobo', 'Con su comino y su vinagre', 3.8, 'l'], ['Volaores', 'Secados al sol, como siempre aquí', 4.5, 'gl'], ['Papas aliñás', 'Con melva y cebolleta', 3.5, 'gl'], ['Ensaladilla de gambas', 'Con regañás', 3.8, 'l'], ['Croquetas de puchero', 'Cuatro, caseras', 4.5, '']],
    Raciones: [['Fritura del día', 'Para dos o tres', 16, 'l'], ['Pez espada a la plancha', 'Con ajo y perejil', 14, 'gl'], ['Coquinas', 'Al vino blanco', 13, 'gl'], ['Atún encebollado', 'De la almadraba en temporada', 15, 'gl'], ['Berenjenas con miel de caña', 'Bien secas', 8, 'lv']],
    Dulces: [['Japonesas', 'El dulce linense, relleno de crema', 2.5, 'v'], ['Tarta de queso', 'Al horno', 4.5, 'gv'], ['Tocino de cielo', 'De la casa', 4, 'glv']],
    Bebidas: [['Tinto de verano', 'Con mucho hielo', 2.5, 'glv'], ['Jarra de cerveza', 'Helada', 3.5, 'lv'], ['Manzanilla', 'Media botella', 8, 'glv'], ['Refresco', 'El que quieras', 2.2, 'glv']]
  },
  // Mesas: zona, plazas y sitio en el plano (izquierda y arriba, en %)
  mesas: [['Terraza', 2, 11, 49], ['Terraza', 4, 31, 62], ['Terraza', 4, 50, 51], ['Terraza', 6, 69, 62], ['Terraza', 2, 89, 53], ['Dentro', 4, 14, 87], ['Dentro', 6, 37, 87], ['Dentro', 2, 58, 87], ['Barra', 2, 82, 87]]
}
