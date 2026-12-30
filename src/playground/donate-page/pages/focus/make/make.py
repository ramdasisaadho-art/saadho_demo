"""
The photograph as a lens sees it: makes the sharp picture (sangha-tilak-near of assets/images.yaml) and the soft layers in soft/ (picture.js says what each is).

    uv run --with numpy --with scipy --with opencv-python-headless --with pillow --with pymatting make/make.py <the photograph, 1707 x 2560>

matte.webp is the two people cut out of it (white), down to single hairs: from the masks a Mac finds by itself, drawn finer by hand at the fingers.
Each layer is what a wide open lens would make of it: the people and the leaves behind them are blurred apart from each other, in the light's own measure
(not the screen's), by a disc, so a bright leaf opens into a round one and no edge has a halo. The leaves are soft in all of them.
Her arm goes out of focus little by little, from her hand, which stays, to her sleeve.
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_foreground_ml
from scipy.signal import fftconvolve

HERE = Path(__file__).resolve().parent
SOFT = HERE.parent / 'soft'
SHARP = HERE.parents[5] / 'assets/photos/sangha/tilak-near.jpg'

# How far out of focus the people go, in px of the picture, and how large each layer is kept; and the leaves
BLURS = {5: 0.8, 12: 0.7, 26: 0.62}
MOST = 26
LEAVES = 36

picture = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float64) / 255
matte = np.asarray(Image.open(HERE / 'matte.webp').convert('L')).astype(np.float64) / 255
H, W = matte.shape
# All places below are told on a picture 1200 wide
K = W / 1200
rows, columns = np.mgrid[0:H, 0:W]
x, y = columns / K, rows / K


def light(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def screen(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def ease(a, b, t):
    u = np.clip((t - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def disc(r):
    n = int(np.ceil(r)) + 2
    j, i = np.mgrid[-n:n + 1, -n:n + 1]
    d = np.hypot(i, j)
    q = np.clip(r + 0.5 - d, 0, 1) * (0.82 + 0.18 * (d / max(r, 1)) ** 2)
    q = cv2.GaussianBlur(q, (0, 0), max(0.6, r * 0.09))
    return q / q.sum()


def blur(c, r):
    p, q = int(np.ceil(r)) + 4, disc(r)
    one = lambda a: fftconvolve(np.pad(a, p, mode='edge'), q, mode='same')[p:-p, p:-p]
    return np.clip(one(c) if c.ndim == 2 else np.dstack([one(c[..., i]) for i in range(3)]), 0, None)


def area(points):
    return cv2.fillPoly(np.zeros((H, W), np.uint8), [np.int32(np.array(points) * K)], 1).astype(bool)


# ---------- Who is who: he is left of the line between his brow and her finger ----------
at_brow = lambda i, j: ((840 + i / 4) / K, (930 + j / 4) / K)
is_his = area([(0, 0), (720, 0), (720, 640), (660, 655), at_brow(262, 0), at_brow(214, 176), at_brow(176, 184), at_brow(161, 258), at_brow(176, 300),
               at_brow(178, 345), at_brow(120, 420), at_brow(125, 700), at_brow(100, 900), (596, 840), (560, 1000), (560, 1800), (0, 1800)])
his, hers = matte * is_his, matte * ~is_his
people = np.clip(estimate_foreground_ml(picture, matte), 0, 1)
lit = light(people)

# ---------- The leaves without the people, soft ----------
free = np.where(1 - matte < 0.98, 0, 1 - matte)
free = cv2.erode(free.astype(np.float32), np.ones((5, 5), np.uint8)).astype(np.float64)
seen = light(picture)
seen = seen * (1 + 0.35 * ease(0.6, 1, seen.mean(2, keepdims=True)))
fill = None
for r in (260, 130, 64):
    n = blur(free, r)
    c = blur(seen * free[..., None], r) / np.maximum(n, 1e-4)[..., None]
    w = ease(0.02, 0.25, n)[..., None]
    fill = c if fill is None else fill * (1 - w) + c * w
leaves = blur(seen * free[..., None] + fill * (1 - free[..., None]), LEAVES)
# They lie in the shade of the trees where the words stand, and at the top
leaves *= (1 - 0.60 * np.exp(-((x - 985) / 390) ** 2 - ((y - 610) / 470) ** 2))[..., None]
leaves *= (1 - 0.35 * np.exp(-((y - 150) / 260) ** 2))[..., None]
grey = (leaves @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
leaves = np.clip(grey + (leaves - grey) * 1.28, 0, None) * np.array([1.03, 1.0, 0.92])

# ---------- The people, at each blur ----------
him, her = ({0: (lit * a[..., None], a), **{r: (blur(lit * a[..., None], r), blur(a, r)) for r in BLURS}} for a in (his, hers))
# Along her arm: 0 at the wrist, 1 where the sleeve begins; the plate in her other hand is as near as she is
along = ((x - 672) * 178 + (y - 850) * 200) / (178 ** 2 + 200 ** 2)
arm = np.maximum(ease(0.12, 1, along), ease(1200, 1330, y))


def her_at(most):
    """Each point at its own blur, out of the two nearest."""
    if not most:
        return her[0]
    steps = [0] + [r for r in BLURS if r <= most]
    own = arm * most
    colour, a = np.zeros((H, W, 3)), np.zeros((H, W))
    for i, r in enumerate(steps):
        w = np.ones((H, W))
        if i:
            w = np.minimum(w, np.clip((own - steps[i - 1]) / (r - steps[i - 1]), 0, 1))
        if i + 1 < len(steps):
            w = np.minimum(w, np.clip((steps[i + 1] - own) / (steps[i + 1] - r), 0, 1))
        colour += her[r][0] * w[..., None]
        a += her[r][1] * w
    return colour, a


def seen_with(his_blur, her_blur):
    out = leaves
    for colour, a in (him[his_blur], her_at(her_blur)):
        out = colour + out * (1 - a[..., None])
    return screen(out)


# ---------- What is kept ----------
def kept(name, colour, a, box, scale, quality=88):
    left, top, right, foot = (round(v * K) for v in box)
    cut = np.dstack([colour, np.clip(a, 0, 1)])[top:foot, left:right].astype(np.float32)
    h, w = cut.shape[:2]
    cut = cv2.resize(cut, (round(w * scale), round(h * scale)), interpolation=cv2.INTER_AREA)
    Image.fromarray(np.uint8(np.clip(cut, 0, 1) * 255 + 0.5), 'RGBA').save(SOFT / f'{name}.webp', quality=quality, method=6, alpha_quality=90)
    print(name, 'place:', [round(100 * v, 3) for v in (left / W, top / H, w / W, h / H)])


def reach(a, r):
    """As far as the soft figure goes, and then out."""
    grown = cv2.dilate((a > 0.02).astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    return cv2.GaussianBlur(cv2.dilate(grown, np.ones((2 * r + 1, 2 * r + 1), np.uint8)), (0, 0), r / 2.4)


SOFT.mkdir(exist_ok=True)
Image.fromarray(np.uint8(seen_with(0, 0) * 255 + 0.5)).save(SHARP, quality=88, subsampling=0, optimize=True)
for r, scale in BLURS.items():
    a = reach(hers * (x > 560), r + 4) * np.maximum(ease(0.10, 0.26, along), ease(1180, 1300, y))
    kept(f'her-{r}', seen_with(0, r), a * ease(520, 546, x) * ease(560, 586, y), (520, 560, 1200, 1800), scale)
    kept(f'him-{r}', seen_with(r, 0), reach(his, r + 4) * ease(760, 734, x) * ease(380, 406, y), (0, 380, 760, 1800), scale)
kept('hand', people, hers * (1 - ease(0.10, 0.24, along)) * (x > 598), (590, 660, 740, 960), 1, 90)
small = cv2.resize(seen_with(MOST, MOST).astype(np.float32), (480, 720), interpolation=cv2.INTER_AREA)
Image.fromarray(np.uint8(small * 255 + 0.5)).save(SOFT / 'all.webp', quality=90, method=6)
