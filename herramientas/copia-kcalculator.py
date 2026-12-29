"""Rehace la demo de KCALculator (web-kcalculator/app) a partir del APK.

  python -X utf8 herramientas/copia-kcalculator.py C:/ruta/KCALculator-6.8.apk

Quita los modelos de IA, la conexión con el servidor y cualquier salida a internet, y pone un diario de ejemplo.
"""
import re
import sys
import zipfile
from pathlib import Path

app = Path(__file__).resolve().parent.parent / 'web-kcalculator' / 'app' / 'index.html'
if sys.argv[1].endswith('.html'):  # también vale la página suelta de assets
    s = Path(sys.argv[1]).read_bytes().decode('utf8')
else:
    with zipfile.ZipFile(sys.argv[1]) as z:
        s = z.read('assets/index.html').decode('utf8')
s = s.replace('\r\n', '\n')

MODELOS = r'const (?:trained|model|head|visual|deep|ensemble)\d+='
numeros = re.compile(r'\[(?:-?[\d.]+(?:e-?\d+)?,\s*){11,}-?[\d.]+(?:e-?\d+)?\]')
lineas = s.split('\n')
for i, l in enumerate(lineas):
    if len(l) > 1000 and re.match(MODELOS, l):
        lineas[i] = numeros.sub('[]', re.sub(r'"[A-Za-z0-9+/=]{200,}"', '""', l))
s = '\n'.join(lineas)


def cambia(patron, nuevo):
    global s
    s, n = re.subn(patron, lambda m: nuevo, s)
    assert n == 1, f'{patron}: {n} veces'


cambia(r"const project15=\{[^}]*\}", "const project15={url:'https://servidor.invalid',key:'demo'}")
cambia(r"connect-src [^\";]*", "connect-src 'none'")
cambia(r'<title>KCALculator</title>', '<title>KCALculator</title><meta name="robots" content="noindex">')
assert s.rstrip().endswith('</script></html>')
muestra = app.read_text(encoding='utf8')
muestra = muestra[muestra.index('<script>\n// Copia de muestra'):]
s = s.rstrip()[:-len('</html>')] + muestra
assert not re.search(r'supabase\.co\b(?!["\'])|sb_publishable', s.replace('*.supabase.co', '')), 'queda la dirección del servidor'
app.write_text(s, encoding='utf8', newline='\n')
print(f'Demo de KCALculator rehecha: {len(s.encode()) / 1e6:.1f} MB')
