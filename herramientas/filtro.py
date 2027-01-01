"""Filtro de las portadas, igual para todas y sin recortar: foto antigua descolorida, limpia
(sin grano, manchas, viñeta ni amarillo: a Inés le parecía sucio).

Uso: python3 herramientas/filtro.py CARPETA_CON_FOTOS fotos
Por cada foto deja dos WebP: nombre.webp (lienzo) y nombre-g.webp (ficha).
Necesita Pillow y numpy.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps

TUMBADAS = {"tu-fertilidad", "apologia-de-socrates"}  # fotos hechas de lado
W, H = 900, 1200


def limpiar(a):
    """Iguala la luz: el blanco de la mesa (borde de la foto) pasa a ser el mismo en todas."""
    borde = np.concatenate([a[:60].reshape(-1, 3), a[-40:].reshape(-1, 3), a[:, -50:].reshape(-1, 3)])
    gris = borde[(borde.max(1) - borde.min(1)) < .16]
    if len(gris) < 500:
        gris = borde
    luz = gris.mean(1)
    mesa = gris[luz >= np.quantile(luz, .75)].mean(0)
    return a * np.clip(np.array([.925, .90, .86]) / mesa, .9, 1.45)


def filtro(im):
    a = limpiar(np.asarray(im).astype("float32") / 255)
    a = np.where(a > .8, .8 + .2 * np.tanh((a - .8) / .2), a)   # los blancos no se queman
    a = np.clip(a, 0, 1) ** .88                                 # sombras abiertas
    luz = (a @ np.array([.299, .587, .114], "float32"))[..., None]
    a = luz + (a - luz) * .80                                   # colores algo gastados
    a = np.array([.13, .115, .12]) + a * np.array([.855, .86, .835])  # negros suaves, blanco crema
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
