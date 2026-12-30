"""
How the five photographs were given their lens. Each was cut into who and what is in it (mattes/, one part each: how much of a point belongs to it), each part
told how far off it is (scenes.py), and every step of the sharpness's way drawn from that: each part blurred by a round disc, in light, not in screen values, as a
lens does it, the farther from where the lens stands the more. What lies behind someone goes on a little under them, so that a soft edge shows no light of its own.

  photos/   put here, by hand: boy.jpg (sevaMoments 8520), girl.jpg (8509, its brand letters gone as in the site's winter picture), food.jpg (seva-serving),
            tilak.jpg (sangha-tilak), pour.jpg (pouring); each in its full size, for the mattes and the places in scenes.py are told in its px

  uv run --with numpy --with scipy --with opencv-python-headless --with pymatting --with numba lens.py 1 boy girl food tilak    → out/<picture>-<step>.png, 16 bit
  … lens.py .75 pour
  ./keep.sh boy girl food tilak pour                                                                                             → ../steps/*.avif

  python lens.py <scale> <picture>[:step,step…] …   only some of its steps
"""
import sys, os, numpy as np, cv2
from pymatting import estimate_foreground_ml
from scipy.signal import fftconvolve
os.makedirs('out', exist_ok=True)

def light(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def screen(c):
    c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def ease(a, b, t):
    u = np.clip((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def disc(r):
    n = int(np.ceil(r)) + 2
    j, i = np.mgrid[-n:n + 1, -n:n + 1]; d = np.hypot(i, j)
    q = np.clip(r + 0.5 - d, 0, 1)
    q = cv2.GaussianBlur(q, (0, 0), max(0.5, r * 0.12)); return q / q.sum()
def blur(c, r):
    if r <= 0: return c
    p, q = int(np.ceil(r)) + 6, disc(r)
    one = lambda a: fftconvolve(np.pad(a, p, mode='edge'), q, mode='same')[p:-p, p:-p]
    return np.float32(np.clip(one(c) if c.ndim == 2 else np.dstack([one(c[..., i]) for i in range(c.shape[2])]), 0, None))
def gauss(a, sx, sy): return cv2.GaussianBlur(a, (0, 0), sigmaX=sx, sigmaY=sy, borderType=cv2.BORDER_REPLICATE)
def grown(m, r): return cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(r) + 1,) * 2)).astype(np.float32)

RADII = [0, 2.5, 5, 8, 12, 18, 26, 36, 48]
# Where the lens stands on its way from the one who receives (0) to the one who gives (1)
STEPS = [0, .14, .3, .46, .62, .8, 1]

class Scene:
    def __init__(s, name, file, box, k, R=30, far=34):
        s.k, s.name, s.R, s.far = k, name, R * k, far * k
        im = cv2.cvtColor(cv2.imread(file), cv2.COLOR_BGR2RGB)
        s.H0, s.W0 = im.shape[:2]
        im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_LANCZOS4) if k != 1 else im
        s.im = im.astype(np.float64) / 255
        s.h, s.w = im.shape[:2]
        s.l, s.t, s.r, s.b = (int(round(v * k)) for v in box)
        s.shape = (s.b - s.t, s.r - s.l)
        rows, cols = np.mgrid[s.t:s.b, s.l:s.r]
        s.x, s.y = np.float32(cols / k), np.float32(rows / k)
        s.layers = []          # back to front
        s.gone = np.zeros((s.h, s.w), np.float32)
    def alpha(s, part, path=None):
        a = cv2.imread(path or f'mattes/{s.name}-{part}.webp', 0).astype(np.float32) / 255
        return cv2.resize(a, (s.w, s.h), interpolation=cv2.INTER_AREA if s.k < 1 else cv2.INTER_CUBIC).clip(0, 1)
    def on(s, a, fill='zero'):
        """From the photograph's own place onto the canvas."""
        t, b, l, r = max(0, -s.t), max(0, s.b - s.h), max(0, -s.l), max(0, s.r - s.w)
        a = cv2.copyMakeBorder(a, t, b, l, r, cv2.BORDER_REPLICATE if fill == 'edge' else cv2.BORDER_CONSTANT, value=[0, 0, 0, 0])
        y, x = s.t + t, s.l + l
        return a[y:y + s.shape[0], x:x + s.shape[1]]
    def layer(s, a, depth, gain=1.0, under=70, colour=None, grow=None, hides=None, over=True):
        c = light(estimate_foreground_ml(s.im, a.astype(np.float64)).clip(0, 1)).astype(np.float32) if colour is None else colour
        # drawn larger than it is on most screens: a little crisper
        inner = cv2.erode(a, np.ones((2 * round(3 * s.k) + 1,) * 2, np.uint8)); inner = gauss(inner, 1.5 * s.k, 1.5 * s.k)[..., None]
        c = np.clip(c + .45 * inner * (c - gauss(c, 1.1 * s.k, 1.1 * s.k)), 0, None)
        s.layers.append(dict(a=s.on(a), c=s.on(c, 'edge') * np.float32(gain), d=np.broadcast_to(np.float32(depth), s.shape), under=under * s.k, grow=grow, hides=s.on(a if hides is None else hides), over=over))
    def drop(s, a): s.gone = np.maximum(s.gone, a)
    def ground(s, stretch=(1, 1), gain=1.0, sat=1.0, patches=(), depth=None, grow=16, keep=None):
        """What is behind them all, without them, carried on past the photograph's edges."""
        k = s.k
        whole = s.on(np.ones((s.h, s.w), np.float32))
        inside = np.maximum.reduce([grown(s.on(s.gone) > .03, grow * k)] + [grown(L['hides'] > .03, (grow if L['grow'] is None else L['grow']) * k) for L in s.layers])
        free = whole * (1 - inside)
        c = s.on(np.float32(light(s.im)), 'edge') * free[..., None]
        for (x0, y0, x1, y1), (tx, ty), flip, feather in patches:
            # a piece of the same ground, turned over, laid where there is none
            box = [int(round(v * k)) for v in (x0, y0, x1, y1)]
            sl = (slice(box[1] - s.t, box[3] - s.t), slice(box[0] - s.l, box[2] - s.l))
            sl = tuple(slice(max(0, q.start), min(m, q.stop)) for q, m in zip(sl, s.shape))
            pc, pf = c[sl].copy(), free[sl].copy()
            if flip: pc, pf = pc[:, ::-1], pf[:, ::-1]
            ph, pw = pf.shape
            e = np.minimum(np.minimum(np.arange(pw)[None] + 1., np.arange(pw)[None, ::-1] + 1.), np.arange(ph)[::-1, None] + 1.)
            w = np.float32(ease(0, feather * k, e)) * (pf > 0)
            py, px = int(round(ty * k)) - s.t, int(round(tx * k)) - s.l
            y0c, x0c = max(0, py), max(0, px); y1c, x1c = min(s.shape[0], py + ph), min(s.shape[1], px + pw)
            q = (slice(y0c, y1c), slice(x0c, x1c)); p = (slice(y0c - py, y1c - py), slice(x0c - px, x1c - px))
            room = w[p] * (1 - free[q])
            c[q] += pc[p] * room[..., None]; free[q] += room
        fill = None
        for r in (420, 220, 110, 56, 28):
            sx, sy = r * k * stretch[0], r * k * stretch[1]
            n = gauss(free, sx, sy); v = gauss(c, sx, sy) / np.maximum(n, 1e-5)[..., None]
            w = ease(0.01, 0.2, n)[..., None]
            fill = v if fill is None else fill * (1 - w) + v * w
        full = c + fill * (1 - free[..., None])
        g = (full @ np.float32([0.2126, 0.7152, 0.0722]))[..., None]
        s.back = np.float32(np.clip(g + (full - g) * sat, 0, None) * gain)
        s.back_d = depth
    def finish_layers(s):
        front = np.zeros(s.shape, np.float32)
        for L in reversed(s.layers):
            a, own = L['a'], L['a'].copy()
            if front.max() > 0 and L['under'] and L['over']:
                # it goes on a little under what lies over it, so that no light comes through where that one's edge is soft, and dies away there
                near = cv2.distanceTransform(np.uint8(own < 0.5), cv2.DIST_L2, 5)
                over = grown(front > 0.02, 14 * s.k)
                hid = over * (1 - ease(.3 * L['under'], L['under'], near)) * np.where(front > 0.02, 1, near < 15 * s.k)
                hid = np.maximum(gauss(np.float32(hid), 2 * s.k, 2 * s.k) * over, hid * (front > .3))
                # (at the seam its own colour has some of the other's in it)
                seam = grown(front > 0.02, 4 * s.k)
                solid = ((own > 0.97) & (seam == 0)).astype(np.float32); fill = None
                for r in (60, 28, 12, 5):
                    n = gauss(solid, r * s.k, r * s.k); v = gauss(L['c'] * solid[..., None], r * s.k, r * s.k) / np.maximum(n, 1e-5)[..., None]
                    w = ease(0.01, 0.2, n)[..., None]; fill = v if fill is None else fill * (1 - w) + v * w
                L['c'] = np.float32(np.where((solid > 0)[..., None], L['c'], np.where(((over > 0) & ((own < 0.97) | (seam > 0)))[..., None], fill, L['c'])))
                L['a'] = np.float32(np.maximum(own, hid))
            if L['over']: front = np.maximum(front, own)
        for L in s.layers: L['p'] = np.dstack([L['c'] * L['a'][..., None], L['a']]); L['at'] = {}
    def soft(s, L, r):
        if r not in L['at']: L['at'][r] = blur(L['p'], r * s.k)
        return L['at'][r]
    def by(s, L, own):
        """Each point at its own blur (px of the photograph), between the two nearest."""
        out = np.zeros_like(L['p'])
        top = own[L['p'][..., 3] > 0.01].max() if (L['p'][..., 3] > 0.01).any() else 0
        for i, r in enumerate(RADII):
            lo, hi = RADII[i - 1] if i else -1, RADII[i + 1] if i + 1 < len(RADII) else 1e9
            w = np.where(own >= r, np.clip((hi - own) / (hi - r), 0, 1), np.clip((own - lo) / (r - lo), 0, 1)) if i else np.clip((hi - own) / hi, 0, 1)
            if w.max() <= 0: continue
            out += s.soft(L, r) * np.float32(w)[..., None]
        return out
    def seen(s, f, extra=0.0):
        """f: where the lens stands;  extra: out of focus altogether, px"""
        R = s.R / s.k
        g = lambda d: np.hypot(R * np.abs(d - f) ** 1.15, extra)
        if s.back_d is None:
            key = round(float(np.hypot(s.far / s.k, extra)), 1)
            if key not in s.backs: s.backs[key] = blur(s.back, key * s.k)
            out = s.backs[key]
        else:
            B = dict(p=np.dstack([s.back, np.ones(s.shape, np.float32)]), at=s.back_at)
            out = s.by(B, g(s.back_d))[..., :3]
        for L in s.layers:
            q = s.by(L, g(L['d'])); out = q[..., :3] + out * (1 - q[..., 3:].clip(0, 1))
        return out
    def ready(s): s.backs, s.back_at = {}, {}; s.finish_layers()

def tone(c, warm=(1.0, 1.0, 1.0), sat=1.0, knee=0.72):
    c = c * np.array(warm, np.float32)
    g = (c @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    c = np.clip(g + (c - g) * sat, 0, None)
    # what is brighter than the knee goes softly towards white
    return np.where(c > knee, knee + (1 - knee) * (1 - np.exp(-(c - knee) / (1 - knee))), c)

from scenes import SCENES
if __name__ == '__main__':
    k = float(sys.argv[1])
    for arg in sys.argv[2:]:
        name, _, which = arg.partition(':')
        s, look = SCENES[name](Scene, ease, k)
        s.ready()
        which = which.split(',') if which else [str(i) for i in range(len(STEPS))] + ['mid', 'all']
        for one in which:
            c = s.seen(0, 10) if one == 'mid' else s.seen(0, 40) if one == 'all' else s.seen(STEPS[int(one)])
            c = screen(tone(c, **look))
            cv2.imwrite(f'out/{name}-{one}.png', np.uint16(c[..., ::-1] * 65535 + .5))
            print(name, one, c.shape, flush=True)
