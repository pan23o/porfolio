# Porfolio de Iván Ledesma

https://pan23o.github.io/porfolio/

Webs para negocios locales y una estantería con cuatro aplicaciones: KCALculator, Alfred, LOLBITS y OneBase. Las cajas se giran y, al abrirlas, se usa la web real de cada una.

- `index.html`: la página que vende las webs. `ivan.html`: mi presentación, la estantería y mi trabajo. Comparten `estilo.css` y `comun.js`.
- `prueba.js`: el trozo de panel de la portada y las cuentas del precio (salen de `tique.js`). `condiciones.html`: lo que se acuerda en un encargo.
- `comun.js`: cambio de pantalla, pestañas y marcos con las webs.
- `tienda.js`: cajas, PDA y comparaciones de la portada.
- `pedido.js`: pedidos por pasos, vista previa, tique en PNG y envío por WhatsApp (con copia al correo por FormSubmit). Los precios están arriba de `tique.js`.
- `webs/`: tres webs de muestra (restaurante, barbería y gimnasio). `motor.js` y `motor.css` son lo común: conexiones, citas y horario. `panel.html` es la administración que tendrá cada cliente; en la muestra guarda en el navegador. `base.js` lo comparten la web, el panel y el servidor. Lo propio de cada negocio está en `webs/datos/`, y `tipos.js` tiene los otros doce oficios que valen con las mismas tres webs (`?tipo=unas`). Los festivos, las vacaciones y las épocas se calculan en `base.js` (`elDia`, `proximos`, `epocaDe`), así que la web, el panel y la ficha de Google dicen siempre lo mismo. Letras y dibujos van dentro (`webs/letras/`, `iconos.js`): no se pide nada a Google.
  Las fotos son de StockSnap, de dominio público (CC0).
- `herramientas/preparar.mjs`: saca la web de un cliente con el enlace que manda en el pedido: `node herramientas/preparar.mjs "<enlace>" <carpeta> [logo]`.
- `legal.html` y `webs/legal.html`: aviso legal y privacidad, el mío y el de cada cliente (con lo que ponga en «Datos legales» de su panel).
- La portada de cada cliente la completa `herramientas/servidor.js` con su ficha para Google y lo que se ve al compartirla.
- `clientes.js`: el cartel de la portada y trabajos entregados con sus estrellas. Cada cliente opina en `opinion.html#Nombre%20del%20negocio`.
- `kcalculator/` y `onebase/`: copias con datos de ejemplo, sin cuenta ni servidor.
- `herramientas/copia-onebase.py`: refresca la copia de OneBase a partir de su carpeta `dist`.
