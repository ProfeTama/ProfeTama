"""Genera los íconos de Android y la pantalla de inicio a partir de assets/icono-original.png."""
import glob, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..')
RES = os.path.join(ROOT, 'android/app/src/main/res')
CREAM = (253, 247, 232)

src = Image.open(os.path.join(ROOT, 'assets/icono-original.png')).convert('RGB')
W = src.width
# Esquinas negras fuera del cuadrado redondeado -> color crema
for xy in [(0, 0), (W - 1, 0), (0, W - 1), (W - 1, W - 1)]:
    ImageDraw.floodfill(src, xy, CREAM, thresh=60)
# Ícono "plano": cuaderno sobre fondo crema (sin las esquinas redondeadas del original)
box = (150, 150, W - 150, W - 150)            # zona que contiene al cuaderno
art = src.crop(box)

def on_canvas(scale_of_canvas, size):
    """Cuaderno centrado ocupando scale_of_canvas del lado del lienzo."""
    c = Image.new('RGB', (size, size), CREAM)
    s = int(size * scale_of_canvas)
    c.paste(art.resize((s, s), Image.LANCZOS), ((size - s) // 2, (size - s) // 2))
    return c

def round_mask(size, radius_frac):
    m = Image.new('L', (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size - 1, size - 1), int(size * radius_frac), fill=255)
    return m

dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for d, k in dens.items():
    folder = os.path.join(RES, f'mipmap-{d}')
    n = int(48 * k)
    big = on_canvas(0.80, n * 4)
    sq = Image.new('RGBA', big.size, (0, 0, 0, 0)); sq.paste(big, mask=round_mask(big.width, 0.22))
    sq.resize((n, n), Image.LANCZOS).save(os.path.join(folder, 'ic_launcher.png'))
    rd = Image.new('RGBA', big.size, (0, 0, 0, 0)); cm = Image.new('L', big.size, 0)
    ImageDraw.Draw(cm).ellipse((0, 0, big.width - 1, big.height - 1), fill=255)
    rd.paste(on_canvas(0.72, big.width), mask=cm)
    rd.resize((n, n), Image.LANCZOS).save(os.path.join(folder, 'ic_launcher_round.png'))
    # Adaptativo: 108dp, zona segura 66dp -> cuaderno al ~58 %
    f = int(108 * k)
    on_canvas(0.58, f).save(os.path.join(folder, 'ic_launcher_foreground.png'))

with open(os.path.join(RES, 'values/ic_launcher_background.xml'), 'w') as fh:
    fh.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
             '    <color name="ic_launcher_background">#FDF7E8</color>\n</resources>\n')

# Pantallas de inicio: fondo crema con el cuaderno al centro
for p in glob.glob(os.path.join(RES, 'drawable*/splash.png')):
    im = Image.open(p); w, h = im.size
    c = Image.new('RGB', (w, h), CREAM)
    s = int(min(w, h) * 0.38)
    c.paste(art.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
    c.save(p)
# Ícono para la tienda / README
on_canvas(0.80, 512).save(os.path.join(ROOT, 'assets/icono-512.png'))
print('íconos listos')
