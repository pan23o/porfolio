# Porfolio de Iván Ledesma

https://pan23o.github.io/porfolio/

Una estantería con cuatro aplicaciones: KCALculator, Alfred, LOLBITS y OneBase. Las cajas se giran y, al abrirlas, se usa la web real de cada una.

- `index.html`, `estilo.css`: la página.
- `comun.js`: cambio de pantalla, pestañas y marcos con las webs.
- `tienda.js`: cajas, PDA y comparaciones de la portada.
- `pedido.js`: pedidos por pasos, vista previa, tique en PNG y envío por WhatsApp (con copia al correo por FormSubmit). Los precios están arriba de `tique.js`.
- `webs/`: tres webs de muestra (restaurante, barbería y gimnasio). `motor.js` y `motor.css` son lo común: conexiones, citas y horario. `panel.html` es la administración que tendrá cada cliente; en la muestra guarda en el navegador. `base.js` lo comparten la web, el panel y el servidor. Lo propio de cada negocio está en `webs/datos/`.
  Las fotos son de StockSnap, de dominio público (CC0).
- `herramientas/preparar.mjs`: saca la web de un cliente con el enlace que manda en el pedido: `node herramientas/preparar.mjs "<enlace>" <carpeta> [logo]`.
- `clientes.js`: trabajos entregados con sus estrellas. Cada cliente opina en `opinion.html#Nombre%20del%20negocio`.
- `kcalculator/` y `onebase/`: copias con datos de ejemplo, sin cuenta ni servidor.
- `herramientas/copia-onebase.py`: refresca la copia de OneBase a partir de su carpeta `dist`.
