"""
Makes the pictures that lie on `sadhana-still` (Inside.jsx), at its own size and place: still-alone.webp, still-ember.webp and still-lit.webp.

    python3 -m venv v && v/bin/pip install numpy pillow opencv-python-headless pymatting && v/bin/python make.py       (from anywhere; about half a minute)

still-alone    the one who sits, without the garden. Their shape (assets/marks/seva-sadhana/still.webp) says where hair may be; how much of each point is hair is found
               there from the photograph itself (closed-form matting), and the garden's colour is taken out of the finest hairs.
still-ember    a warm light in them, small, at the heart; still-lit, the same light grown, over the shawl and up into the hair. Only the light is in these pictures, the
               rest is empty. The face and the neck stay free of it.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_alpha_cf, estimate_foreground_ml

HERE = Path(__file__).resolve().parent
ASSETS = next(p for p in HERE.parents if (p / 'package.json').exists()) / 'assets'
LIGHT = np.array([0.3, 0.59, 0.11], np.float32)

# Where the light begins, and its colours, from the darkest to the brightest
HEART = (590, 770)
GOLD_AT = [0, 0.28, 0.6, 0.85, 1]
GOLD = np.array([[0.05, 0.02, 0.02], [0.42, 0.18, 0.08], [0.86, 0.50, 0.21], [1, 0.77, 0.43], [1, 0.92, 0.70]])

load = lambda name: np.asarray(Image.open(ASSETS / name).convert('RGB')).astype(np.float32) / 255
still = load('photos/seva/sadhana-still.jpg')
shape = (np.asarray(Image.open(ASSETS / 'marks/seva-sadhana/still.webp').convert('RGBA'))[..., 3] > 127).astype(np.uint8)
H, W = shape.shape


def area(points, soft=0.0):
    m = np.zeros((H, W), np.float32)
    cv2.fillPoly(m, [np.array(points)], 1)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m


def oval(x, y, rx, ry, soft, turn=0):
    m = np.zeros((H, W), np.float32)
    cv2.ellipse(m, (x, y), (rx, ry), turn, 0, 360, 1, -1)
    return cv2.GaussianBlur(m, (0, 0), soft)


def rise(x, low, high):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


round_ = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def alone():
    """How much of each point is the one who sits (0 to 1), and their colours without the garden's."""
    hair = area([[300, 120], [900, 120], [960, 560], [900, 690], [800, 690], [700, 560], [600, 600], [480, 600], [380, 730], [300, 740]]) == 1
    sure = np.where(hair, cv2.erode(shape, round_(26)), cv2.erode(shape, round_(5)))
    maybe = np.where(hair, cv2.dilate(shape, round_(38)), cv2.dilate(shape, round_(6)))
    known = np.full((H, W), 0.5)
    known[sure == 1] = 1
    known[maybe == 0] = 0
    # The curls before the face, with the steps seen through them: only the dark is surely hair, only the bright orange surely stone
    curls = area([[806, 300], [900, 330], [930, 660], [850, 668], [800, 640], [745, 575], [728, 535], [770, 522], [800, 500]]) == 1
    calm = cv2.GaussianBlur(still, (0, 0), 0.8)
    lit, warm = calm @ LIGHT, calm[..., 0] - calm[..., 2]
    known[curls] = 0.5
    known[curls & (lit < 0.10)] = 1
    known[curls & (lit > 0.40) & (warm > 0.34)] = 0
    # The flower pot behind the crown is as dark as the hair
    known[area([[600, 100], [730, 100], [724, 178], [700, 180], [640, 180], [600, 182]]) == 1] = 0
    a = estimate_alpha_cf(still.astype(np.float64), known)
    # Shadows among the leaves go, the finest hairs stay
    far = cv2.distanceTransform(1 - shape, cv2.DIST_L2, 5)
    low = 0.07 + 0.26 * np.clip((far - 8) / 24, 0, 1)
    a = np.where(hair, np.clip((a - low) / (0.97 - low), 0, 1), a)
    a[known == 1] = 1
    return a.astype(np.float32), estimate_foreground_ml(still.astype(np.float64), a).astype(np.float32)


def glow(at, wide, high, soft):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return np.exp(-(np.hypot((x - at[0]) / wide, (y - at[1]) / high) ** soft))


def lit(a, colours, reach, core):
    """
    The one who sits, as if a lamp stood in them: reach is how far its light goes, core where it is brightest (0 to 1 each). Light and dark of the
    cloth stay, so its weave and its pattern are seen in the light; its blue doesn't, for blue in a yellow light is green. Gives the colours, and how much is lit.
    """
    lights = colours @ LIGHT
    # The shoulder is not to be brighter than the heart only because its wool is
    even = np.clip(cv2.GaussianBlur(lights, (0, 0), 0.6) * (0.30 / (cv2.GaussianBlur(lights, (0, 0), 60) + 0.12)) ** 0.4, 0, 1)
    tone = np.clip((0.2 + even * 1.5) * (0.3 + 0.8 * reach) + core * 0.46 * (0.5 + even), 0, 1)
    gold = np.dstack([np.interp(tone, GOLD_AT, GOLD[:, i]) for i in range(3)]).astype(np.float32)
    face = np.clip(oval(752, 395, 112, 185, 34) * 1.15, 0, 1)
    neck = 0.95 * area([[660, 470], [840, 500], [790, 690], [725, 730], [680, 700]], 20)
    edge = rise(cv2.GaussianBlur(cv2.erode((a > 0.98).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 9), 0.45, 1)
    return gold, rise(reach + core * 0.5, 0.02, 0.75) * (1 - face) * (1 - neck) * edge


def save(name, colours, a):
    im = (np.dstack([colours.clip(0, 1), a.clip(0, 1)]) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(HERE / name, quality=84, alpha_quality=92, method=6)


a, colours = alone()
save('still-ember.webp', *lit(a, colours, 0.75 * glow(HEART, 145, 140, 1.5), 0.85 * glow(HEART, 80, 80, 1.5)))
save('still-lit.webp', *lit(a, colours, 0.9 * glow((570, 705), 335, 380, 2.3), 1.15 * glow(HEART, 150, 140, 1.4)))
# The squares a jpeg leaves are evened out in the faintest of the edge
firm = rise(a, 0.35, 0.7)
save('still-alone.webp', colours, a * firm + cv2.GaussianBlur(a, (0, 0), 2) * (1 - firm))
