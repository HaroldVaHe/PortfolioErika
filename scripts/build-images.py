#!/usr/bin/env python3
"""Genera las versiones optimizadas del portafolio.

Uso:  python3 scripts/build-images.py

Lee los originales de img/ y escribe en public/assets/img/:
  <slug>-<ancho>.webp  (640, 960, 1280 y hasta 1600 px)
  <slug>-<ancho>.jpg   (fallback, el mayor <= 1280 px)

Además escribe src/data/manifest.json, que Astro usa para construir
el HTML y los srcset de la galería.

Requiere Pillow (`pip install Pillow`).
"""

from pathlib import Path
from PIL import Image
import json

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "img"
OUT = ROOT / "public" / "assets" / "img"
MANIFEST = ROOT / "src" / "data" / "manifest.json"

# nombre original -> slug público (orden del portafolio)
FILES = {
    "arcoiris.jpg": "arcoiris",
    "hojas+de+loto.jpg": "hojas-de-loto",
    "iceland.jpg": "iceland",
    "puente.jpg": "puente",
    "luna.jpg": "luna",
    "flores.jpg": "flores",
    "monis.png": "monis",
    "pollos.png": "pollos",
    "barbosa.jpg": "barbosa",
    "nubes.jpg": "nubes",
    "otono.png": "otono",
    "animal-amazonas.jpg": "animal-amazonas",
    "atardecer.jpg": "atardecer",
    "AboutMePhoto.jpeg": "retrato",
}

MAX_WIDTH = 1600
# presupuesto en KB por ancho para bajar la calidad de forma adaptativa
BUDGET_KB = {640: 130, 960: 260, 990: 270, 1280: 380, 1452: 440, 1600: 520}
QUALITY = [82, 78, 74, 70, 66]


def save_budget(resized, path, fmt, width, **kwargs):
    """Guarda probando calidades hasta cumplir el presupuesto aproximado."""
    budget = BUDGET_KB.get(width, 400) * 1024
    for q in QUALITY:
        resized.save(path, fmt, quality=q, **kwargs)
        if path.stat().st_size <= budget:
            return q
    return QUALITY[-1]


OUT.mkdir(parents=True, exist_ok=True)
manifest = {}

for original, slug in FILES.items():
    im = Image.open(SRC / original).convert("RGB")
    w, h = im.size

    widths = [x for x in (640, 960, 1280, 1600) if x < w]
    widths.append(min(w, MAX_WIDTH))
    widths = sorted(set(widths))
    # evita variantes casi idénticas (p. ej. 960 y 990)
    if len(widths) > 1 and widths[-1] - widths[-2] < 100:
        widths.pop(-2)

    variants = []
    for width in widths:
        height = round(h * width / w)
        resized = im if width == w else im.resize((width, height), Image.LANCZOS)

        webp = OUT / f"{slug}-{width}.webp"
        q = save_budget(resized, webp, "WEBP", width, method=6)

        variant = {
            "width": width,
            "height": height,
            "webp": webp.name,
            "quality": q,
        }

        if width <= 1280 and width == max(x for x in widths if x <= 1280):
            jpg = OUT / f"{slug}-{width}.jpg"
            resized.save(
                jpg,
                "JPEG",
                quality=82,
                optimize=True,
                progressive=True,
                subsampling="4:2:0",
            )
            variant["jpg"] = jpg.name
            variant["jpg_kb"] = round(jpg.stat().st_size / 1024)

        variant["webp_kb"] = round(webp.stat().st_size / 1024)
        variants.append(variant)

    manifest[slug] = {"width": w, "height": h, "variants": variants}

MANIFEST.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

print(f"{'slug':22} {'original':>11}  {'ancho':>5} {'alto':>5} {'webp':>6} {'jpg':>5} q")
for slug, data in manifest.items():
    for v in data["variants"]:
        print(
            f"{slug:22} {data['width']}x{data['height']:<6} "
            f"{v['width']:>5} {v['height']:>5} {v['webp_kb']:>5}KB "
            f"{str(v.get('jpg_kb', '-')):>4} {v['quality']:>2}"
        )

total = sum(f.stat().st_size for f in OUT.glob("*") if f.is_file())
print(f"\nTotal: {total / 1024 / 1024:.1f} MB en {len(list(OUT.glob('*')))} archivos")
