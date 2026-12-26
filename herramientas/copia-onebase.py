"""Refresca onebase/index.html con la última versión de OneBase, sin servidor y con datos de ejemplo.
Uso: python herramientas/copia-onebase.py <carpeta dist de OneBase>"""
import base64, hashlib, pathlib, re, sys

dist, destino = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'onebase/index.html'
lee = lambda p: p.read_text(encoding='utf8')
muestra = re.search(r'<script>\n// Copia de muestra.*?</script>', lee(destino), re.S).group(0)
t = lee(dist / 'index.html')

def sin_torrents(c):
    """La copia pública no lleva los buscadores de EXT.to ni Nyaa. La aplicación de verdad no cambia."""
    c = re.sub(r"[ \t]*\{name:'(?:EXT\.to|Nyaa)',[^\n]*\n", '', c)
    c = re.sub(r"    if \(name === '(?:ext\.to|nyaa\.si)'\) \{\n.*?\n    \}\n", '', c, flags=re.S)
    return c.replace("site === 'ext' ? 'sub' : site === 'nyaa' ? '' : ", '')

def pieza(m):
    c = lee(dist / m.group(1))
    c, n = re.subn(r"Object\.freeze\(\[\{id:'ob-ref-ext'.*?\}\]\)", 'Object.freeze([])', c, flags=re.S)
    c = c.replace('Ej.: AnimeFLV', 'Ej.: Mi web').replace('https://animeflv.or.at', 'https://ejemplo.com')
    c = re.sub(r'(["\'`(])/favicon\.svg', r'\1favicon.svg', c).replace("'/backup/index.html", "'index.html")
    return sin_torrents(c).replace('</script', '<\\/script')

t = re.sub(r'<link rel="preload"[^>]*>\n?', '', t)
t = re.sub(r'<script src="https://cdn\.jsdelivr[^>]*></script>\n?', '', t)
t = re.sub(r'<link id="onebaseCurrentStyles"[^>]*href="/(assets/[^"]+)">', lambda m: '<style id="onebaseCurrentStyles">' + pieza(m) + '</style>', t)
t = re.sub(r'<script src="/(assets/[^"]+)"></script>', lambda m: '<script>' + pieza(m) + '</script>', t)
t = t.replace('"/favicon.svg', '"favicon.svg')
t = re.sub(r'<head>', lambda _: '<head>\n<meta name="robots" content="noindex">\n' + muestra, t, count=1)
assert not re.search(r'nyaa|ext\.to', t, re.I), 'Han vuelto los buscadores de torrents'
assert 'ob-ref-' not in t and '/assets/' not in t, 'Ha quedado algo que no debe ir en la copia'

# La protección de la web se conserva: solo se permiten los guiones que van dentro del archivo.
firmas = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(g.encode()).digest()).decode() + "'"
                  for g in re.findall(r'<script>(.*?)</script>', t, re.S))
t, n = re.subn(r"script-src 'self'[^;]*;", lambda _: f"script-src 'self' {firmas};", t, count=1)
assert n == 1
destino.write_text(t, encoding='utf8', newline='\n')
print('OneBase actualizada:', len(t), 'letras')
