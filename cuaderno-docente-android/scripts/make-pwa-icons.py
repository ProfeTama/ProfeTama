"""Íconos de la versión iPhone a partir de assets/icono-original.png."""
import os, sys
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(__file__), '..')
out = os.path.join(sys.argv[1], 'icons'); os.makedirs(out, exist_ok=True)
CREAM = (253, 247, 232)
src = Image.open(os.path.join(ROOT, 'assets/icono-original.png')).convert('RGB')
W = src.width
for xy in [(0, 0), (W - 1, 0), (0, W - 1), (W - 1, W - 1)]:
    ImageDraw.floodfill(src, xy, CREAM, thresh=60)
art = src.crop((150, 150, W - 150, W - 150))
def canvas(frac, size):
    c = Image.new('RGB', (size, size), CREAM); s = int(size * frac)
    c.paste(art.resize((s, s), Image.LANCZOS), ((size - s) // 2, (size - s) // 2)); return c
canvas(0.80, 180).save(os.path.join(out, 'apple-touch-icon.png'))
canvas(0.80, 192).save(os.path.join(out, 'icon-192.png'))
canvas(0.80, 512).save(os.path.join(out, 'icon-512.png'))
canvas(0.62, 512).save(os.path.join(out, 'icon-maskable-512.png'))
