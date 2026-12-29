# Tiburón: paquete para la web

- `app/index.html`: la app de verdad con datos inventados, con los dibujos en `app/ej/` (3,7 MB en total). Sin peticiones a internet, sin pushState y sin guardar nada; al recargar vuelve al principio. Fechas respecto a hoy. Se ve bien desde 340 px.
  Pantallas: `#entreno` (a medias y con el descanso corriendo), `#rutinas`, `#historial` (pestaña Inicio), `#progreso` (pestaña Perfil), `#ejercicios`. El resumen del año se abre desde el botón azul de Inicio (diciembre y enero) o con `A.resumen()`.
- `marca/`: logo, logo pequeño (32 px o menos), marino, icono y la aleta del descanso.
- `letra/`: Archivo variable (woff2) y su licencia, SIL OFL 1.1.
- `capturas/`: PNG. Las de la 3.4 (780 × 1688): `rutinas` (Entrenamiento), `semana`, `semana-pendiente`, `tiburon` y `presa`. De la 3.6: `ejercicios-crossfit`, `ejercicios-boxeo`, `ejercicios-judo`, `ejercicio-jalon` y `ejercicio-press`. De la 3.5: `elige`, `martillo`, `tigre`, `zorro` y `ballena`. La de `fases` y las `fase5` antiguas enseñan el mosasaurio, que ya no existe: no usarlas.

## Colores
fondo #000000, superficie #0a1230, superficie alta #14235c, marino #0b1a4a, acción #2b4bd6 (solo relleno, con texto blanco), gráficas #4c6fff, texto #f1f4ff, texto suave #9aa7d4, enlaces y récords #a9c1ff, error #ff8273.

## La aleta
Cruza la pantalla de izquierda a derecha en lo que dura el descanso (90 s por defecto), a velocidad constante. Sube y baja 3 px: sin(ms / 420) × 3 + 2. Con «reducir movimiento» avanza igual, porque enseña cuánto queda, pero sin el vaivén.

## Qué hace (versión 3.12)
- Entrenos en vivo: kilos, repeticiones, lo que hiciste la última vez, calentamiento, descendentes, al fallo, RPE, superseries, notas.
- Descanso automático por ejercicio, con aviso aunque la pantalla esté apagada (Android).
- Te dice qué peso y repeticiones tocan hoy según tus últimas veces, y avisa si te has estancado en un ejercicio.
- Objetivos de peso corporal o de kilos, con la fecha estimada a tu ritmo. Series de la semana por músculo.
- Marca la serie hecha desde el aviso, sin desbloquear, y recuerda entrenar los días que sueles ir (Android).
- Cuenta opcional, la misma cuenta que en KCALculator, para tener los entrenos en varios móviles (Android). Las fotos no se suben. Sin cuenta, todo se queda en el móvil.
- Ocho temas de color: Tiburón (negro y azul marino), Negro, Grafito, Blanco, KCAL (amarillo y negro, como KCALculator), Orilla, Sangre y Selva.
- Tu foto y tu nombre arriba, con la racha.
- Rutinas en carpetas y ocho programas hechos.
- 401 ejercicios en español con pasos, error que evitar y mapa muscular, todos con su animación en 3D: una figura musculada que hace el movimiento con el músculo que trabaja en rojo. Y los que tú crees, con foto.
- Historial con calendario, récords, 1RM estimado, gráficas, racha y series por músculo.
- Racha semanal, calendario del año, informe de cada mes y resumen del año a pantalla completa, con el tiburón 3D de la web, que sigue el dedo y caza peces.
- Fotos en los entrenos y de progreso. Tarjetas para compartir un entreno o el año a tamaño de historia (1080 x 1920), con la silueta del tiburón, los días o los músculos.
- Mi semana: eliges qué rutina toca cada día. Lo que te saltas te sigue saliendo hasta el domingo, y el lunes se empieza de cero.
- Widget con la racha y aviso fijo con el entreno en marcha.
- Medidas, reparto por zonas del cuerpo y cronómetro para las series por tiempo.
- Copia automática en una carpeta del móvil.
- Se actualiza sola desde la app, con tu permiso.
- Calculadora de discos y de calentamiento. Kilos o libras.
- Kcal de cada entreno, estimadas con el peso, el tiempo y el esfuerzo. Las manda a KCALculator (con KCALculator 6.6 o posterior) y a Health Connect.
- Importa el CSV de Hevy (también en español, y compartiéndolo desde Hevy), recrea las rutinas y exporta en el mismo formato. Copia de seguridad en un archivo.

No tiene: publicaciones ni seguidores, vídeos de los ejercicios, versión para iPhone ni para reloj.

## Datos
Android 9 o posterior. APK de unos 16 MB. Funciona sin internet: solo lo usa para buscar y bajar versiones nuevas y, si inicias sesión, para sincronizar. Sin cuenta, todo se guarda en el móvil. Permisos: internet, instalar actualizaciones, notificaciones, vibración, alarmas exactas y, si se conecta, escribir en Health Connect. Descarga pública: https://raw.githubusercontent.com/pan23o/porfolio/tiburon-avisos/avisos.json da siempre la última versión (`latest.url`, `label`, `size`, `sha`). No enlaces un APK fijo: léelo de ahí.
Los textos son propios. Las imágenes de los ejercicios (3.6) son propias, hechas con un cuerpo en 3D: **la web tiene que llevar visible «Cuerpo de los ejercicios: Humain Ecorche Anatomie, de HEPL3D, CC BY 4.0, modificado» con enlace a https://sketchfab.com/3d-models/2675f44ae7bf4467b4a6c8fd180004b8**. RepDB ya no se usa: hay que quitar su crédito y sus dibujos. El mapa muscular es de react-native-body-highlighter (MIT).

## Novedades de la 1.9
- Peso compartido con KCALculator, en los dos sentidos y sin pasar por la nube (hace falta KCALculator 7.0).
- Bienvenida para quien estrena la app, con una página que presenta KCALculator (`capturas/bienvenida-0.png`, `capturas/bienvenida-3.png`).

## Novedades de la 2.0
- **Tu tiburón** (2.5): animales en 3D hechos por artistas y un escaneo de un tiburón real, animados por nosotros. Los modelos van aparte en `app/animales/` y **los créditos son obligatorios** donde se enseñen: Great White Shark, de LasquetiSpice; Cretoxyrhina, de Julian Johnson-Mortimer; Tiger Shark, de cebraVFX; Thresher Shark, de ALHipwell; Whale Shark 3D Model, de CanYuTsai (todos CC BY 4.0, modificados); escaneos (el pequeño y el martillo) de ffish.asia / floraZia.com (CC0). Enlaces en `modelo/CREDITOS.md`. El animal crece con los kilos, las series y los récords. Cinco fases: bebé (40 cm), cría (1,2 m), joven (2,4 m), gran blanco (3,8 m) y megalodón (10 m). **Desde la 3.5 se elige especie**: blanco, martillo, tigre, zorro o ballena; todas crecen igual y se cambia cuando se quiera. El mosasaurio ya no existe. El tamaño no se pierde nunca; la fuerza baja un poco cada día que fallas, y los días de descanso no cuentan. Se ve en `capturas/fases.png`.
- **Fuerza**: baja un poco cada día que se falla y sube al entrenar. Los días de descanso marcados no cuentan.
- El aviso de fin de descanso dice qué toca, con kilos y repeticiones. Las pulseras y relojes que reflejan los avisos del móvil lo enseñan.
- Comida y entreno: resumen semanal con KCALculator. No anunciar hasta que salga KCALculator 7.1.
- Capturas: `capturas/fase0.png` a `fase5.png`, y `capturas/fases.png` con todas en grande. La animación está en `app/index.html`.

## Novedades de la 3.0
- **Modo presa**: cada semana, un animal que cazar. Cada entreno le quita vida según las series, los kilos y los récords, y su vida se ajusta a una semana normal tuya. El primer lunes de cada mes sale un jefe (orca, calamar gigante, ictiosaurio o ballena). Las cazadas se quedan en una colección de 11 especies en 3D. Si se escapa no se pierde nada. Demo: `app/index.html`, pestaña Entrenamiento. Retratos con fondo transparente en `app/animales/foto/`.
- **Amigos y duelos** (opcional, con cuenta): se agregan con un código o buscando en los contactos del móvil (3.1; los nombres y teléfonos no salen del móvil) y el otro tiene que aceptar. Se ve el tiburón del amigo y cada semana hay un duelo: el daño se mide contra la semana normal de cada uno. Se pueden mandar frases hechas para picar. Los amigos ven nombre, tiburón y daño por semana; nunca entrenos, pesos, medidas ni correo.
- **Créditos nuevos, obligatorios** donde se enseñen las presas: Flatback Sea Turtle, de DigitalLife3D; Anglerfish 3D, de Vipin Bhonde; ORCA, de Cenker Turhan; Humpback Whale, de Allie2k; ichthyosaurus, de Julian Johnson-Mortimer; Giant Squid, de mvick13497 (CC BY 4.0, modificados). Los demás son escaneos de ffish.asia / floraZia.com (CC0). Enlaces en `modelo/CREDITOS.md`.

## Novedades de la 3.6
- **Imágenes nuevas en todos los ejercicios**: una figura musculada en 3D que hace el movimiento completo, con el músculo principal en rojo fuerte y los secundarios en rojo apagado. Van en `app/ej/`: `<id>.webp` es una tira con los momentos en fila (560×420 cada uno) y `<id>-m.webp` la miniatura; cuántos momentos tiene cada una está en `modelo/dibujos.txt` (`id número modo`: v va y vuelve, c da vueltas, u solo va).
- **96 ejercicios nuevos**, 326 en total: CrossFit, HYROX, boxeo, MMA y judo, con un filtro por deporte en el buscador.

## Novedades de la 3.7
- **75 ejercicios más de gimnasio**, 401 en total, todos con su animación: máquinas, poleas, multipower, trabajo a una mano o a una pierna, abdomen y gomas.
- **Imágenes mejoradas**: las máquinas se ven completas y en peso muerto, buenos días y tríceps se ve bien el músculo que trabaja.
- Al importar de Hevy reconoce muchos más nombres en español.

## Novedades de la 3.8
- **Tarjetas para compartir más limpias**: el tiburón pasa a ser una silueta blanca, plana y minimalista (`src/silueta.js`), en vez del modelo 3D.
- El azul se funde con el negro poco a poco, y las letras «TIBURÓN» del fondo aparecen en el mismo degradado.

## Novedades de la 3.9
- **El tiburón de las tarjetas, a lo bestia**: enorme, cortado por el borde, sube desde lo hondo con la boca abierta a morder la cifra. Sigue siendo una silueta plana (`src/silueta.js`).

## Novedades de la 3.10
- **El tiburón de las tarjetas, con anatomía de gran blanco**: morro cónico, mandíbula corta, dientes triangulares y aletas del lomo y del pecho a la vista. Sigue siendo una silueta plana que sube a morder la cifra.

## Novedades de la 3.11
- **Tiburón nuevo en las tarjetas**: dibujo de líneas blancas, enorme, que se lanza desde abajo a morder la cifra. Trazo en `marca/bestia.txt`.

## Novedades de la 3.12
- **El tiburón de la marca, en seis posturas**: ataque, salto, acecho, rugido, picado y cabeza. SVG en blanco y en marino en `marca/posturas/`.
- En las tarjetas de entreno cambia de postura según el día, y sale en la bienvenida.
- **Cuándo usar cada uno**: el tiburón 3D es la mascota (web y evolución en la app). El dibujo plano es para la marca: redes, tarjetas, carteles y ropa. El logo sigue siendo la T.
