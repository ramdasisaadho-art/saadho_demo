"""
Traces the bottom bar's brush icons, and the enso that rings the current tab, for the painted
looks of the bar under study (tabbar-looks.css: ?tabbar=brush-teal, brush-cream, brush-rust),
from the two paintings in ../assests/tab-brush:
  icons.png  the five icons brushed in gold on brown paper, in a row (2172x724): the home under
             its arch, the sun rising over the water, the lotus, the joined palms, and Menu's
             three strokes
  enso.png   the enso, a ring brushed in copper on white (1268x1241)

Into src/components/nav/tabbar/brush/, one SVG each. Each is one colour (currentColor) with the
paint's strength in its opacity, so CSS can paint it in any colour: the bar uses them as masks
over its own. Each is traced (potrace) as
  wash:     translucent, softened layers for the faint dry-brush wisps at the strokes' edges
  body:     the outline of the paint, cut a little under half its strength
  streaks:  the stronger paint inside the body, softened and clipped to it, in bands, each a
            step more opaque, so the brush's streaks show in whatever colour the bar gives it
The five icons share one artboard (ICON_W x ICON_H, a unit a pixel of the painting), each centred
across it at the height it was painted, so a row keeps the painter's sizes and line. The top one
of Menu's three strokes is traced again on its own (stroke.svg, its own tight artboard): the stroke
the current tab's words rest on. Each is
checked against its painting as it is written (how much of the paint it covers, and how far its
opacity is from the paint's strength).

Re-run this when a painting changes; never edit the SVG files by hand.
Run from prototypes/:  python3 scripts/trace-tab-brush.py   (needs Pillow, numpy, scipy,
resvg_py, and potrace on the PATH; e.g. uv run --no-project --with pillow --with numpy
--with scipy --with resvg_py python scripts/trace-tab-brush.py)
"""

import io
import os
import re
import subprocess
import tempfile

import numpy as np
import resvg_py
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/tab-brush'))
OUT = os.path.normpath(os.path.join(HERE, '../src/components/nav/tabbar/brush'))

S = 2                                   # traced at S x the painting's resolution
P = 16                                  # room round each drawing, painting px
OPT = '2'                               # potrace's curve tolerance: fewer nodes for a small icon
BODY_F = 0.42                           # the outline: this share of the paint's strength
WASH = (0.12, 0.24)                     # the wisps: from these shares of it up to the outline
# The streaks: (quantile of the strength inside the body, the opacity from there up). The
# weakest paint stays a little translucent, so the stroke's grain shows on any ground
STREAKS = [(0, 0.74), (0.4, 0.88), (0.78, 1)]
SIGMA = 0.5                             # the strength's smoothing before it is cut, painting px
SOFT = 0.6                              # the streaks' softening in the SVG, units
WASH_SOFT = 0.7                         # the wisps', units
HOLE = 40                               # gaps in a stroke up to this many painting px are paint

# The icons: their row of the painting (the labels under them left out), and the artboard
ROW = (196, 462)
ICON_W, ICON_H = 340, ROW[1] - ROW[0]
# name: the stretch of the painting it's in (x0, x1, px)
ICONS = {
    'home': (40, 405),
    'sun': (465, 835),
    'lotus': (915, 1250),
    'palms': (1350, 1695),
    'strokes': (1810, 2115),
}
STROKE = (1838, 2092, 254, 306)         # the top one of Menu's strokes: x0, x1, y0, y1, painting px
ENSO_SCALE = 0.4                        # the enso brought down to this, ample for a ring ~50px across

TOK = re.compile(r'[MmLlCcZz]|-?\d*\.?\d+(?:e-?\d+)?')


def num(v):
    t = f'{v:.1f}'.rstrip('0').rstrip('.')
    t = '0' if t in ('-0', '') else t
    if t.startswith('0.'):
        return t[1:]
    if t.startswith('-0.'):
        return '-' + t[2:]
    return t


def pair(dx, dy):
    a, b = num(dx), num(dy)
    return a + ('' if b.startswith('-') else ' ') + b


def trace(mask, ox, oy):
    """potrace a boolean mask (at S x, y down) -> compact path data on the artboard, whole units
    offset by (ox, oy)."""
    h, w = mask.shape
    if not mask.any():
        return ''
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'm.pbm')
        Image.fromarray((~mask).astype(np.uint8) * 255).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '12', '-a', '1.1',
                              '-O', OPT, '--flat'], capture_output=True, text=True, check=True).stdout
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', svg).groups())
    k = w / float(re.search(r'width="([\d.]+)pt"', svg).group(1)) / S
    X = lambda x: round((tx + sx * x) * k + ox)
    Y = lambda y: round((ty + sy * y) * k + oy)

    parts = []
    for d in re.findall(r' d="([^"]+)"', svg):
        toks = TOK.findall(d); i = 0; cmd = None; cx = cy = 0.0
        px = py = None; start = None
        while i < len(toks):
            t = toks[i]
            if t in 'MmLlCcZz':
                cmd = t; i += 1
                if t in 'Zz':
                    parts.append('z'); px, py = start
                continue
            if cmd in 'Mm':
                x = float(toks[i]) + (cx if cmd == 'm' else 0); y = float(toks[i + 1]) + (cy if cmd == 'm' else 0); i += 2
                cx, cy = x, y
                ax, ay = X(x), Y(y)
                parts.append('M' + pair(ax, ay) if px is None else 'm' + pair(ax - px, ay - py))
                px, py = ax, ay; start = (ax, ay); cmd = 'l' if cmd == 'm' else 'L'
            elif cmd in 'Ll':
                x = float(toks[i]) + (cx if cmd == 'l' else 0); y = float(toks[i + 1]) + (cy if cmd == 'l' else 0); i += 2
                cx, cy = x, y
                ax, ay = X(x), Y(y)
                parts.append('l' + pair(ax - px, ay - py)); px, py = ax, ay
            else:
                pts = [(float(toks[i + 2 * j]), float(toks[i + 2 * j + 1])) for j in range(3)]; i += 6
                if cmd == 'c':
                    pts = [(a_ + cx, b_ + cy) for a_, b_ in pts]
                cx, cy = pts[-1]
                ab = [(X(x), Y(y)) for x, y in pts]
                parts.append('c' + ' '.join(pair(ax - px, ay - py) for ax, ay in ab))
                px, py = ab[-1]
    return ''.join(parts)


zoom = lambda a: ndi.zoom(a, S, order=3, grid_mode=True, mode='nearest')


def keep_big(m, min_px):
    lab, n = ndi.label(m)
    if not n:
        return m
    sizes = ndi.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.nonzero(sizes >= min_px)[0])


def layers(d, ox, oy):
    """A drawing's layers from its paint strength `d` (painting px, 0 = bare ground), traced onto
    the artboard with the crop's corner at (ox, oy)."""
    paint0 = keep_big(d > BODY_F * np.percentile(d, 99.5), 6)
    core = float(np.percentile(d[paint0], 90))
    dU = ndi.gaussian_filter(zoom(d), SIGMA * S)
    body = keep_big(dU > BODY_F * core, 10 * S * S)
    # thin paint inside a stroke is still the stroke: fill its small gaps, not the figure's
    holes = ndi.binary_fill_holes(body) & ~body
    body |= holes & ~keep_big(holes, HOLE * S * S)
    # wisps: the faint paint round the strokes, translucent, kept to near the strokes
    washes = []
    a_prev = 0.0
    levels = [WASH[0], WASH[1], BODY_F]
    reach = ndi.binary_dilation(body, iterations=3 * S)
    for lo, hi in zip(levels[:-1], levels[1:]):
        m = keep_big(reach & (dU > lo * core), 3 * S * S)
        a_tot = (lo + hi) / 2
        washes.append(dict(opacity=round(1 - (1 - a_tot) / (1 - a_prev), 3), d=trace(m, ox, oy)))
        a_prev = a_tot
    # streaks: the body at its weakest opacity, stronger paint laid over it a step at a time
    inside = dU[body]
    streaks = []
    a_prev = 0.0
    for k, (q, a_tot) in enumerate(STREAKS):
        if k == 0:
            a_prev = a_tot
            continue
        m = body & (dU >= np.quantile(inside, q))
        m = keep_big(ndi.binary_opening(m, iterations=1), 6 * S * S)
        streaks.append(dict(opacity=round(1 - (1 - a_tot) / (1 - a_prev), 3), d=trace(m, ox, oy)))
        a_prev = a_tot
    return dict(body=dict(opacity=STREAKS[0][1], d=trace(body, ox, oy)),
                washes=[w for w in washes if w['d']], streaks=[s for s in streaks if s['d']])


def svg_of(name, j, w, h):
    p = name
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="currentColor">',
           '<defs>',
           f'<filter id="{p}-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{SOFT}"/></filter>',
           f'<filter id="{p}-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="{WASH_SOFT}"/></filter>',
           f'<clipPath id="{p}-clip"><use href="#{p}-body"/></clipPath>',
           '</defs>']
    if j['washes']:
        out.append(f'<g filter="url(#{p}-wash)">')
        out += [f'<path fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['washes']]
        out.append('</g>')
    out.append(f'<path id="{p}-body" fill-opacity="{j["body"]["opacity"]}" d="{j["body"]["d"]}"/>')
    if j['streaks']:
        out.append(f'<g clip-path="url(#{p}-clip)"><g filter="url(#{p}-soft)">')
        out += [f'<path fill-opacity="{x["opacity"]}" d="{x["d"]}"/>' for x in j['streaks']]
        out.append('</g></g>')
    out += ['</svg>', '']
    return '\n'.join(out)


def alpha_of(svg, w, h):
    png = resvg_py.svg_to_bytes(svg_string=svg, width=w, height=h)
    return np.asarray(Image.open(io.BytesIO(bytes(png))).convert('RGBA'))[..., 3].astype(np.float32) / 255


def write(name, j, w, h, d, ox, oy):
    """Write the SVG, and check it against the paint it was traced from (on the artboard)."""
    svg = svg_of(name, j, w, h)
    open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
    a = alpha_of(svg, w, h)
    # the paint's strength on the artboard, as the opacity it should have
    core = float(np.percentile(d[d > BODY_F * np.percentile(d, 99.5)], 90))
    ref = np.zeros((h, w), np.float32)
    ys, xs = slice(max(0, -oy), min(d.shape[0], h - oy)), slice(max(0, -ox), min(d.shape[1], w - ox))
    ref[ys.start + oy:ys.stop + oy, xs.start + ox:xs.stop + ox] = np.clip(d[ys, xs] / core, 0, 1)
    paint = ref > 0.5
    print(f'{name:8s} {len(svg) / 1024:5.1f} KB  covers {(a[paint] > 0.5).mean():.0%} of the paint, '
          f'{((a > 0.5) & ~(ref > 0.2)).sum() / max(1, paint.sum()):.0%} outside it, '
          f'opacity off by {np.abs(a - ref)[ref > 0.1].mean():.2f}', flush=True)


os.makedirs(OUT, exist_ok=True)

# The icons: gold on brown paper. Strength is lightness over the bare paper's
im = np.asarray(Image.open(os.path.join(SRC, 'icons.png')).convert('RGB')).astype(np.float32)
L = im.mean(-1)
ground = float(np.median(L[ROW[0]:ROW[1]]))
for name, (x0, x1) in ICONS.items():
    d = np.clip(L[ROW[0]:ROW[1], x0:x1] - ground, 0, None)
    # centred across the artboard on its paint
    cols = np.nonzero((d > BODY_F * np.percentile(d, 99.5)).any(0))[0]
    ox = round(ICON_W / 2 - (cols[0] + cols[-1] + 1) / 2)
    j = layers(d, ox, 0)
    write(name, j, ICON_W, ICON_H, d, ox, 0)

x0, x1, y0, y1 = STROKE
d = np.clip(L[y0:y1, x0:x1] - ground, 0, None)
write('stroke', layers(d, 0, 0), x1 - x0, y1 - y0, d, 0, 0)

# The enso: copper, cut out (transparent round it). Strength is its cover, deepened by how much
# blue the copper takes from white, so the darker streaks are the stronger paint
im = Image.open(os.path.join(SRC, 'enso.png')).convert('RGBA')
im = im.resize((round(im.width * ENSO_SCALE), round(im.height * ENSO_SCALE)), Image.LANCZOS)
px = np.asarray(im).astype(np.float32)
d = px[..., 3] / 255 * (255 - px[..., 2])
rows = np.nonzero((d > 40).any(1))[0]; cols = np.nonzero((d > 40).any(0))[0]
side = max(rows[-1] - rows[0], cols[-1] - cols[0]) + 1 + 2 * P
ox = round(side / 2 - (cols[0] + cols[-1] + 1) / 2)
oy = round(side / 2 - (rows[0] + rows[-1] + 1) / 2)
write('enso', layers(d, ox, oy), side, side, d, ox, oy)
