"""Pone la demo de Tiburón (web-tiburon/app) a partir de la página de la rama tiburon-web.

  git show origin/tiburon-web:app/index.html > demo.html
  python -X utf8 herramientas/copia-tiburon.py demo.html

Solo cambia una cosa: en la demo, «Comida y entreno» enseña días inventados, como el resto de entrenos.
"""
import sys
from pathlib import Path

s = Path(sys.argv[1]).read_bytes().decode('utf8').replace('\r\n', '\n')
antes = "const comidas = () => { try { return DEMO || !N ? []"
assert s.count(antes) == 1, 'ha cambiado la línea de las comidas'
ejemplo = """const comidasDemo = Array.from({ length: 95 }, (_, i) => {   // días inventados, solo para la web
  const n = (i * 7919 % 101) / 101, p = Math.round(118 + n * 44), c = Math.round(228 + (i * 31 % 17) * 5), g = Math.round(62 + (i * 13 % 11) * 2)
  return { d: Logica.masDias(Logica.dia(Date.now()), -1 - i), kcal: p * 4 + c * 4 + g * 9, p, c, g, obj: 2350 }
})
"""
s = s.replace(antes, ejemplo + "const comidas = () => { try { return DEMO ? comidasDemo : !N ? []")
app = Path(__file__).resolve().parent.parent / 'web-tiburon' / 'app' / 'index.html'
app.write_text(s, encoding='utf8', newline='\n')
print('Demo de Tiburón puesta')
