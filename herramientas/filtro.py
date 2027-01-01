"""Filtro antiguo de las portadas: el mismo para todas, sin recortar.

Uso: python3 herramientas/filtro.py CARPETA_CON_FOTOS portadas
Por cada foto deja dos WebP: nombre.webp (lienzo) y nombre-g.webp (ficha).
Necesita Pillow y numpy.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps

TUMBADAS = {"tu-fertilidad", "apologia-de-socrates"}  # fotos hechas de lado
W, H = 900, 1200


def ruido(semilla, escala, desenfoque):
    r = np.random.default_rng(semilla).normal(0, 1, (H // escala + 1, W // escala + 1))
    im = Image.fromarray(r.astype("float32")).resize((W, H), Image.BICUBIC)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(desenfoque)) if desenfoque else im)
    return a / a.std()


GRANO = ruido(1, 1, 0) * .6 + ruido(2, 2, 0) * .6
MANCHA = ruido(3, 60, 0)  # desgaste suave del papel
yy, xx = np.mgrid[0:H, 0:W]
VINETA = np.clip(np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)) - .55, 0, 1) ** 1.6


def filtro(im):
    a = np.asarray(im).astype("float32") / 255
    a = a ** .84                                                # un poco de luz
    luz = (a @ np.array([.299, .587, .114], "float32"))[..., None]
    a = luz + (a - luz) * .72                                   # colores gastados
    a = a + (a * a * (3 - 2 * a) - a) * .35                     # algo de contraste
    a = a * np.array([1.0, .945, .82]) + np.array([.015, .008, 0])  # papel amarillento
    a = np.array([.095, .07, .06]) + a * np.array([.885, .885, .86])  # negros lavados
    a = a * (1 - .20 * VINETA[..., None])
    a = a + (MANCHA * .012 + GRANO * .034)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8"))


if __name__ == "__main__":
    origen, destino = Path(sys.argv[1]), Path(sys.argv[2])
    destino.mkdir(exist_ok=True)
    for f in sorted(origen.glob("*.jpg")):
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        if f.stem in TUMBADAS:
            im = im.rotate(90, expand=True)
        assert abs(im.width / im.height - W / H) < .002, f"{f.name}: proporción distinta de 3:4"
        g = filtro(im.resize((W, H), Image.LANCZOS))
        g.save(destino / f"{f.stem}-g.webp", quality=80, method=6)
        g.resize((560, 747), Image.LANCZOS).save(destino / f"{f.stem}.webp", quality=76, method=6)
