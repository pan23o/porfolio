"""Pone en web-tiburon los animales de la app: el dibujo (tiburon.js) y sus modelos, a partir de la rama tiburon-web.

  git archive origin/tiburon-web app/animales | tar -x -C web-tiburon
  git show origin/tiburon-web:modelo/tiburon3d.js > modelo.js
  python -X utf8 herramientas/modelo-tiburon.py modelo.js

La web y la demo comparten app/animales. Los créditos de modelo/CREDITOS.md son obligatorios: van en el pie de la web.
"""
import sys
from pathlib import Path

s = Path(sys.argv[1]).read_bytes().decode('utf8').replace('\r\n', '\n')
s = s[s.index('const Tiburon=(()=>{'):s.index('/* Mando del tiburón')].rstrip()


def cambia(a, b):
    global s
    assert s.count(a) == 1, 'ha cambiado el modelo: ' + a[:50]
    s = s.replace(a, b)


cambia("s.src='animales/'", "s.src='app/animales/'")
# si uno no llega, avisa y espera antes de volver a pedirlo: sin esto lo pediría en cada fotograma
cambia("s.onerror=()=>{pedidos[n]=0;s.remove()}", "s.onerror=()=>{s.remove();setTimeout(()=>{pedidos[n]=0},8000);dispatchEvent(new Event('sinanimal'))}")
cab = """'use strict';
/* Los animales de Tiburón, dibujados con WebGL sin librerías. Es el mismo motor que lleva la app: lo pone herramientas/modelo-tiburon.py.
   Los modelos son de otros autores, modificados; los créditos están en el pie de la web. Ejes: morro en +x, lomo en +y */
"""
web = Path(__file__).resolve().parent.parent / 'web-tiburon' / 'tiburon.js'
web.write_text(cab + s + '\n', encoding='utf8', newline='\n')
print('Animales puestos')
