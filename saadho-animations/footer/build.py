# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy", "scipy", "pillow", "opencv-python-headless", "vtracer>=1.0", "realesrgan-ncnn-py"]
# ///
"""Builds the footer's painting: the watercolour concept as one still SVG.

Run:  uv run footer/build.py          (uv fetches the packages above; nothing is uploaded)
Writes footer/footer-painting.svg, footer-painting-meadow.svg and footer-painting-paper.svg, the same
painting running out into three different footers, from footer/concept/golden-mountain-ashram.png.

  1  enlarge   on this machine, so the twigs and tiles are still crisp on a large screen
  2  ground    the field in front of the hall is washed on, in dry strokes along the painting's own
               diagonal, until it is one solid colour: the footer's
  3  washes    the painting becomes a palette of flat washes, laid light to dark as a watercolour is,
               each tucked a little under the next so no seam shows
  4  tooth     flecks of the sheet showing through the pigment, in the paper's own colour, under
               the darkest washes (the shade inside the hall, the trunks), which fill the grain

So the painting is the passage from the page to the footer. At its top the paper itself is never
drawn: wherever the sheet is bare the SVG is transparent and the page shows through (it should be
PAPER, or close to it, by then). Its bottom edge is one solid colour, and the footer carries on in it.
The paper one skips step 2: it is the concept as painted, running out into bare sheet at the foot too.
saadho-footer.css holds the same colours.
"""
import gzip, os, re
import cv2
import numpy as np
import vtracer
from PIL import Image
from realesrgan_ncnn_py import Realesrgan
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "concept", "golden-mountain-ashram.png")

PAPER = "#FEF2DC"              # the concept's sheet; the same value as --foot-paper in saadho-footer.css
SAND, MOSS = "#F1D6A6", "#5E6A48"   # the field, and the grass that can grow over it (the site's --moss)
FOOTERS = {                    # each file's coats, one over the other; the last is the footer's colour (--foot-ground)
    "footer-painting.svg": [SAND],
    "footer-painting-meadow.svg": [SAND, MOSS],
    "footer-painting-paper.svg": [],             # no coats: the concept as painted
}
WIDTH = 3600                   # the drawing's width, in SVG units
HALL = (.59, .52, .76, .74)    # where the hall is (left, top, right, bottom, as shares of the concept)
ANGLE = np.radians(29)         # the diagonal the concept's strokes run along
BELOW = 170                    # room added under the concept for the ground to become solid, in SVG units

COLOURS = 56                   # washes in the palette
BARE = 3.9                     # how close to PAPER (Lab distance) still counts as bare sheet: its own grain varies this much
WORTH = 84                     # how much a mark must show (area x contrast) to be kept
DARK = 84                      # washes darker than this (luma, 0 to 255) go over the tooth
SIMPLIFY = 1.8                 # how freely the curves are drawn, in SVG units (about half a pixel on a laptop)

bgr = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


# ── 1 · Enlarge ─────────────────────────────────────────────────────────────
def enlarge():
    """The concept at the drawing's size, twice: sharpened, for the shapes, and as it is, for the colours."""
    art = Image.open(SRC).convert("RGB")
    size = (WIDTH, round(WIDTH * art.height / art.width))
    sharp = Realesrgan(gpuid=0, model=4).process_pil(art)
    return [cv2.cvtColor(np.asarray(i.resize(size, Image.LANCZOS)), cv2.COLOR_RGB2BGR) for i in (sharp, art)]


# ── 2 · Ground ──────────────────────────────────────────────────────────────
def strokes(shape, length, width, seed):
    """Noise drawn out along the diagonal: the streaks a dry brush leaves."""
    h, w = shape
    n = np.random.default_rng(seed).standard_normal((h // 2 + 1, w // 2 + 1)).astype(np.float32)
    k = int(length * 3) | 1
    ker, c = np.zeros((k, k), np.float32), k // 2
    for t in range(-c, c + 1):
        ker[int(round(c - t * np.sin(ANGLE))), int(round(c + t * np.cos(ANGLE)))] = np.exp(-(t / length) ** 2 / 2)
    n = cv2.GaussianBlur(cv2.filter2D(n, -1, ker / ker.sum()), (0, 0), width)
    n = cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)
    return (n - n.mean()) / n.std()


def lay_ground(imgs, coats):
    """Glaze the field over the foot of the picture, a coat for each colour. Transparent paint multiplies
    what is under it, so bare paper takes the coat's colour and the concept's own strokes stay, a tone
    deeper. Each coat goes on twice: thinly first, then fully, a little lower. With two colours the first
    starts higher, so the second never lands on bare paper."""
    paper = bgr(PAPER)
    h0, w = imgs[0].shape[:2]
    h = h0 + BELOW
    y = np.mgrid[0:h, 0:w][0].astype(np.float32)

    def brush(line, reach, seed):
        s = .7 * strokes((h, w), 75, 3.2, seed) + .55 * strokes((h, w), 115, 10, seed + 1) + .3 * strokes((h, w), 45, 1.3, seed + 2)
        return smooth(-.11, .11, (y - line) / reach + .3 * s)

    out = []
    for img in imgs:
        img = cv2.copyMakeBorder(img, 0, BELOW, 0, 0, cv2.BORDER_CONSTANT, value=paper.tolist()).astype(np.float32)
        near = 1 - smooth(4, 12, cv2.GaussianBlur(np.abs(img - paper).max(2), (0, 0), 2))[..., None]
        out.append(img + (paper - img) * near)           # the sheet's own grain would show in the solid colour
    under = paper
    for n, c in enumerate(coats):
        line, over = h0 * (.9 - .075 * (len(coats) - 1) + .13 * n), bgr(c)
        k = .42 * brush(line, 230, 1 + 10 * n) + .58 * brush(line + h0 * .085, 190, 4 + 10 * n)
        k = np.maximum(k, smooth(h - 60, h - 24, y)) * smooth(h0 * .76, h0 * .84, y)
        out = [img * (over / under) ** k[..., None] for img in out]
        under = over
    return [np.clip(img, 0, 255).round().astype(np.uint8) for img in out]


# ── 3 · Washes ──────────────────────────────────────────────────────────────
def to_washes(art, true, ground=None):
    """Each pixel's wash (0 is bare paper, then light to dark, then the solid ground) and the washes' colours."""
    h, w = art.shape[:2]
    h0 = h - BELOW if ground else h

    # The hall and its marigolds are small but are what the eye goes to: less smoothing, more samples, finer marks
    hall = np.zeros((h, w), bool)
    hall[int(HALL[1] * h0):int(HALL[3] * h0), int(HALL[0] * w):int(HALL[2] * w)] = True
    fine = cv2.bilateralFilter(art, 5, 18, 3)
    for _ in range(2):
        art = cv2.bilateralFilter(art, 9, 26, 6)
    art[hall] = fine[hall]
    lab = cv2.cvtColor(art.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    paper, floor = (cv2.cvtColor(bgr(c)[None, None] / 255, cv2.COLOR_BGR2LAB)[0, 0] for c in (PAPER, ground or PAPER))
    flat = lab.reshape(-1, 3)
    bare = np.linalg.norm(flat - paper, axis=1) < BARE

    solid = (np.linalg.norm(flat - floor, axis=1) < 2.5) & (np.arange(h * w) // w > h0 * .84) & bool(ground)
    idx = np.flatnonzero(~bare & ~solid)
    weight = 1 + 1.5 * (np.hypot(flat[idx, 1], flat[idx, 2]) > 52) + 2 * (flat[idx, 0] < 42) + 1.2 * (flat[idx, 0] > 82) + 2.5 * hall.ravel()[idx]
    pick = np.random.default_rng(3).choice(idx, 160000, p=weight / weight.sum())
    cv2.setRNGSeed(5)
    _, _, mix = cv2.kmeans(flat[pick].astype(np.float32), COLOURS, None, (3, 60, .05), 3, cv2.KMEANS_PP_CENTERS)
    mix = mix[np.argsort(-mix[:, 0])]
    wash = cKDTree(mix).query(flat, workers=-1)[1].astype(np.int32) + 1
    wash[bare] = 0
    wash[solid] = COLOURS + 1
    wash = wash.reshape(h, w)
    palette = np.vstack([paper[None], mix, floor[None]]).astype(np.float32)
    for lim in (.4, .7, 1, 1):
        wash = drop_specks(wash, palette, hall, WORTH * lim)

    def colour(c):
        m = wash == c
        rgb = np.median(true[m], axis=0)[::-1] if m.any() else bgr(PAPER)[::-1]
        return "#%02X%02X%02X" % tuple(int(round(v)) for v in rgb)
    return wash, [colour(c) for c in range(COLOURS + 1)] + [ground or PAPER]


def drop_specks(wash, palette, hall, lim):
    """A mark stays if it is worth its ink: its area times how far its colour stands from its surroundings.
    Finer marks stay in the hall, and among the palest washes, where the strokes trail off into the paper.
    The rest takes the colour of what is nearest."""
    ids, n = np.zeros(wash.shape, np.int64), 0
    for c in range(len(palette)):
        lab, k = ndi.label(wash == c, np.ones((3, 3)))
        ids = np.where(lab > 0, lab + n, ids)
        n += k
    count = lambda i, v=None: np.bincount(i, v, minlength=n + 1)
    area = count(ids.ravel())
    fine = count(ids.ravel(), hall.ravel().astype(float)) / np.maximum(area, 1) > .5
    col, contrast, edge = palette[wash], np.zeros(n + 1), np.zeros(n + 1)
    for axis, shift in ((0, 1), (0, -1), (1, 1), (1, -1)):
        e = np.roll(wash, shift, axis) != wash
        contrast += count(ids[e], np.linalg.norm(np.roll(col, shift, axis)[e] - col[e], axis=1))
        edge += count(ids[e])
    worth = area * np.clip(contrast / np.maximum(edge, 1), 1, 40) / 14
    pale = count(ids.ravel(), (col[..., 0] > 80).ravel().astype(float)) / np.maximum(area, 1) > .5
    small = worth < lim * np.where(fine, .25, np.where(pale, .4, 1))
    small[0] = False
    nearest = ndi.distance_transform_edt(small[ids], return_distances=False, return_indices=True)
    return wash[tuple(nearest)]


def trace(mask, simplify=None, **kw):
    """A mask's shapes as compact path data, one string per shape (its holes included)."""
    h, w = mask.shape
    px = np.full((h, w, 4), 255, np.uint8)
    px[mask, :3] = 0
    cfg = vtracer.Config(clustering="binary", mode="spline", path_precision=0, optimize=2, simplify=simplify, **kw)
    return re.findall(r'<path[^>]*?\sd="([^"]+)"', vtracer.convert_pixels(px.tobytes(), w, h, cfg))


def draw(wash, colours, grain):
    """The washes light to dark, with the grain laid in before the first of the DARK ones. The solid ground
    comes last, over the grain: it has to meet the footer's flat colour."""
    h, w = wash.shape
    luma = [np.dot(bgr(c), (.114, .587, .299)) for c in colours]
    first_dark = next((c for c in range(1, len(colours) - 1) if max(luma[c:-1]) < DARK), len(colours) - 1)
    tuck = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    out = []
    for c in range(1, len(colours)):
        if c == first_dark:
            out.append(grain)
        m = wash == c
        m |= (cv2.dilate(m.astype(np.uint8), tuck) > 0) & (wash > c)
        # One path per patch of the picture, not per colour, so a browser can skip the patches off screen
        patches = {}
        for d in trace(m, SIMPLIFY, filter_speckle=1, corner_threshold=75, length_threshold=4.5, splice_threshold=60):
            x, y = map(int, re.match(r"M(-?\d+)[ ,]?(-?\d+)", d).groups())
            patches.setdefault((x * 5 // w, y * 3 // h), []).append(d)
        if patches:
            out.append(f'<g fill="{colours[c]}">' + "".join(f'<path d="{"".join(p)}"/>' for p in patches.values()) + "</g>")
    return out


# ── 4 · Tooth ───────────────────────────────────────────────────────────────
def tooth(x, y, w, h):
    tw, th = 360, 300
    r = np.random.default_rng(11)

    def grain(lo, hi):
        n = r.standard_normal((th, tw))
        g = ndi.gaussian_filter(n, lo, mode="wrap") - ndi.gaussian_filter(n, hi, mode="wrap")
        return g / g.std()
    g = grain(1.3, 3) + .4 * grain(4, 11)
    d = "".join(trace(g > np.quantile(g, .88), filter_speckle=2, corner_threshold=90, length_threshold=5))
    return (f'<defs><pattern id="tooth" width="{tw}" height="{th}" patternUnits="userSpaceOnUse">'
            f'<path fill="{PAPER}" fill-opacity=".13" d="{d}"/></pattern></defs>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#tooth)"/>')


def main():
    concept = enlarge()
    for name, coats in FOOTERS.items():
        wash, colours = to_washes(*lay_ground(concept, coats), coats[-1]) if coats else to_washes(*concept)
        w = wash.shape[1]
        top, last = np.flatnonzero((wash > 0).any(1))[[0, -1]].tolist()
        h = last + 1 - top                               # from the first stroke to the last
        svg = "\n".join([f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {top} {w} {h}" width="{w}" height="{h}">',
                         *draw(wash, colours, tooth(0, top, w, h)), "</svg>"]) + "\n"
        with open(os.path.join(HERE, name), "w") as f:
            f.write(svg)
        print(f"footer/{name}: {w} x {h}, {len(svg) // 1024} KB, {len(gzip.compress(svg.encode(), 9)) // 1024} KB gzipped")


if __name__ == "__main__":
    main()
