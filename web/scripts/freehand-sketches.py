"""Freehand pen versions of the approved value-chain drawings.

    python scripts/freehand-sketches.py

Reads the approved drawings in public/sketches/0*.webp and writes one
pen-only plate per drawing to public/sketches/freehand/<name>.webp. Nothing
is generated: the ink line of each drawing is lifted off its watercolour
(a black-hat filter keeps thin dark strokes and drops the washes), then
redrawn by a slow hand: a smooth displacement field makes every line wander
a little, and a second field swells and thins the line like pen pressure.

The plate is a transparent WebP whose alpha is the ink. The site paints it
through a CSS mask in the colour of the section (navy on paper, light on
navy), so the RGB here only matters if the file is opened on its own.
Run with a fixed seed: the same drawings always give the same plates.
"""

from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "sketches"
OUT = SRC / "freehand"

PLATES = {
    "agroforestry": "01-agroforestry-loop.webp",
    "biochar": "02-biochar-cycle.webp",
    "press": "03-scrimber-press.webp",
    "exchange": "04-afromontane-exchange.webp",
    "pavilion": "05-bamboo-pavilion.webp",
}

SCALE = 2  # work at twice the source size so the line stays smooth
MAX_W = 1400  # widest plate served: a drawing never shows above ~700 css px
NAVY = (0x3E, 0x1A, 0x0A)  # #0a1a3e in BGR


def field(shape, wavelength, amp, rng):
    """A smooth random field: coarse noise, blown up and blurred."""
    h, w = shape
    gh, gw = max(2, h // wavelength + 2), max(2, w // wavelength + 2)
    coarse = rng.standard_normal((gh, gw)).astype(np.float32)
    big = cv2.resize(coarse, (w, h), interpolation=cv2.INTER_CUBIC)
    big = cv2.GaussianBlur(big, (0, 0), wavelength / 4)
    big /= max(1e-6, float(np.abs(big).max()))
    return big * amp


def plate(name, file, seed):
    rng = np.random.default_rng(seed)
    img = cv2.imread(str(SRC / file), cv2.IMREAD_COLOR)
    # Colour is wash, not ink: lift every pixel by its chroma, so a dark
    # coloured fill (jeans, wet soil, a green beam) goes pale and its black
    # outline stands out, while the near-neutral pen line stays dark.
    chroma = img.max(axis=2).astype(np.float32) - img.min(axis=2).astype(np.float32)
    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    grey = np.clip(grey + chroma * 3.0, 0, 255).astype(np.uint8)
    grey = cv2.resize(grey, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_CUBIC)
    h, w = grey.shape

    # The ink: strokes darker than their surroundings and thinner than the
    # kernel. Washes, fills and soft shading fall away.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    ink = cv2.morphologyEx(grey, cv2.MORPH_BLACKHAT, kernel).astype(np.float32)

    # Pen pressure: the threshold drifts across the sheet, so a line swells
    # in one stretch and thins in the next.
    pressure = field((h, w), 90, 1.0, rng)
    lo = 50 + pressure * 12
    alpha = np.clip((ink - lo) / 38.0, 0, 1)

    # Drop the dust: specks too small to be a mark.
    solid = (alpha > 0.35).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(solid, 8)
    keep = np.zeros(n, bool)
    keep[1:] = stats[1:, cv2.CC_STAT_AREA] >= 20
    near = cv2.dilate(np.where(keep[lab], 255, 0).astype(np.uint8), np.ones((3, 3), np.uint8))
    alpha *= near > 0

    # The slow hand: every line wanders off its original course a little.
    dx = field((h, w), 140, 3.2, rng) + field((h, w), 36, 0.9, rng)
    dy = field((h, w), 140, 3.2, rng) + field((h, w), 36, 0.9, rng)
    xs, ys = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    alpha = cv2.remap(alpha, xs + dx, ys + dy, cv2.INTER_LINEAR, borderValue=0)

    # Crop to the drawing with a little air around it.
    ys_, xs_ = np.nonzero(alpha > 0.2)
    pad = 24
    y0, y1 = max(0, ys_.min() - pad), min(h, ys_.max() + pad)
    x0, x1 = max(0, xs_.min() - pad), min(w, xs_.max() + pad)
    alpha = alpha[y0:y1, x0:x1]

    if alpha.shape[1] > MAX_W:
        f = MAX_W / alpha.shape[1]
        alpha = cv2.resize(alpha, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)

    a8 = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    out = np.dstack([np.full_like(a8, c) for c in NAVY] + [a8])
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{name}.webp"
    cv2.imwrite(str(path), out, [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(f"{name}: {out.shape[1]}x{out.shape[0]}  {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    for i, (name, file) in enumerate(PLATES.items()):
        plate(name, file, seed=1309 + i)
