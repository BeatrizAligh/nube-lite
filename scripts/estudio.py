"""Convierte las fotos de estudio (PNG de Codex) a WebP de 1000 px para la app."""
import os, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    out = os.path.join(dst, f[:-4] + '.webp')
    im = Image.open(os.path.join(src, f)).convert('RGB').resize((1000, 1000), Image.LANCZOS)
    im.save(out, 'WEBP', quality=80, method=6)
    print(f, '->', os.path.getsize(out) // 1024, 'KB')
