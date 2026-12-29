"""
Makes still-alone.webp and still-inside.webp, the two pictures that lie on `sadhana-still` (Inside.jsx), at its own size and place.

    python3 -m venv v && v/bin/pip install numpy pillow opencv-python-headless pymatting && v/bin/python make.py       (from anywhere; about half a minute)

still-alone    the one who sits, without the garden. Their shape (assets/marks/seva-sadhana/still.webp) says where hair may be; how much of each point is hair is found
               there from the photograph itself (closed-form matting), and the garden's colour is taken out of the finest hairs.
still-inside   the serving, `sadhana-serving`, as light in their dark hair and in the shawl, as when a film is exposed twice: the hand, the ladle and the leaf. Not the pots, nor the foot.
               The face, and the neck, stay free of it. Where there is none of it, the picture is empty.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_alpha_cf, estimate_foreground_ml

HERE = Path(__file__).resolve().parent
ASSETS = next(p for p in HERE.parents if (p / 'package.json').exists()) / 'assets'
LIGHT = np.array([0.3, 0.59, 0.11], np.float32)

# Where the serving lies: its leaf's middle on this point of the photograph, so large, and turned by so many degrees, so that the hand comes down through the hair
AT, SIZE, TURN = (500, 852), 0.75, 14
LEAF = (430, 710)

load = lambda name: np.asarray(Image.open(ASSETS / name).convert('RGB')).astype(np.float32) / 255
still, serving = load('photos/seva/sadhana-still.jpg'), load('photos/seva/sadhana-serving.jpg')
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


def within(a, colours):
    """The one who sits with the serving in them, and how much of the serving is at each point."""
    lit, vivid = serving @ LIGHT, serving.max(-1) - serving.min(-1)
    food = area([[290, 690], [330, 640], [450, 620], [530, 660], [610, 720], [600, 790], [540, 800], [380, 780], [300, 730]], 6)
    spoon = area([[575, 800], [575, 745], [720, 725], [725, 785], [640, 820]], 7)
    pots = area([[590, 460], [640, 400], [790, 395], [850, 250], [1040, 160], [1140, 460], [1140, 640], [1000, 720], [980, 840], [800, 870], [700, 800], [590, 640]], 36)
    mat = area([[0, 0], [640, 0], [640, 130], [560, 250], [500, 300], [420, 400], [330, 480], [280, 560], [200, 620], [180, 760], [0, 1033]], 14)
    cloth = cv2.GaussianBlur(rise(lit, 0.45, 0.66) * (1 - rise(vivid, 0.13, 0.26)) * (1 - food), (0, 0), 1.6)
    # The sleeve goes before it begins
    down = np.mgrid[0:H, 0:W][0].astype(np.float32)
    seen = oval(505, 560, 255, 360, 80, 24) * (1 - pots) * (1 - 0.85 * mat) * (1 - 0.9 * spoon) * rise(down, 140, 290)
    # A lamp's light: the white cloth is honey
    warm = (serving * 0.8 + lit[..., None] * 0.2) * np.array([1.05, 0.84, 0.64], np.float32) * 1.1
    honey = lit[..., None] * np.array([1, 0.74, 0.42], np.float32) * 1.25 * 0.6
    warm = np.clip(warm * (1 - cloth[..., None]) + honey * cloth[..., None], 0, 1) ** 1.08

    lay = cv2.getRotationMatrix2D(LEAF, TURN, SIZE)
    lay[:, 2] += np.array(AT) - LEAF
    warm, seen, cloth = (cv2.warpAffine(x, lay, (W, H), flags=cv2.INTER_AREA) for x in (warm, seen, cloth))

    dark = cv2.GaussianBlur(1 - rise(colours @ LIGHT, 0.10, 0.30), (0, 0), 14)
    warm = warm * (1 - 0.7 * cloth * dark)[..., None]  # the hair stays hair: only the hand is bright in it
    face = np.clip(oval(752, 395, 112, 185, 34) * 1.15, 0, 1)
    neck = 0.9 * area([[680, 480], [840, 500], [780, 690], [700, 700]], 22)
    edge = rise(cv2.GaussianBlur(cv2.erode((a > 0.98).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 9), 0.45, 1)
    much = np.clip(seen * (1 - face) * (1 - neck) * edge * (0.85 + 0.05 * dark), 0, 1)[..., None]
    # The shawl's pattern is a little quieter under it
    quiet = (colours @ LIGHT)[..., None] * np.array([0.95, 0.80, 0.72], np.float32)
    under = (colours * (1 - 0.45 * much) + quiet * 0.45 * much) * (1 - 0.4 * much)
    return 1 - (1 - under) * (1 - warm * much), much[..., 0]


def save(name, colours, a):
    im = (np.dstack([colours.clip(0, 1), a.clip(0, 1)]) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(im, 'RGBA').save(HERE / name, quality=84, alpha_quality=92, method=6)


a, colours = alone()
both, much = within(a, colours)
save('still-inside.webp', both, rise(much, 0, 0.22))
# The squares a jpeg leaves are evened out in the faintest of the edge
firm = rise(a, 0.35, 0.7)
save('still-alone.webp', colours, a * firm + cv2.GaussianBlur(a, (0, 0), 2) * (1 - firm))
