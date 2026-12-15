"""
Makes the watercolour edges (components/watercolor/) from the paintings in
../assests/watercolor: bands of hills, mist or cloud where one surface of the page turns into
another (the paper into the sand, the night back into paper…). Two kinds:

The mountains (EDGES) are paintings used whole. They begin and end on flat colour, but on their
own creams, browns and terracottas, not the page's, and where a flat end meets the paint there
is often a hard, ruled line. So:
  - where a flat end meets the paint along a line, the paint comes out of the flat colour
    gradually instead (dissolved), as a wash does;
  - then each is graded to the two surfaces it joins, as tokens.css has them: the difference at
    its top and at its foot is taken out, eased from one to the other down the painting, so its
    ends are the page's own colours and the painting between is barely touched.

The washes (WASHES) are made anew from the paint of the two gentle paintings, the mist and the
wisps. Their paint is lifted off their paper (PAINTS: how much light it takes out, point by
point, against the clean paper of its row), then laid again on the page's own surfaces, in
the pigment each change calls for, as watercolour layers do (the light each layer leaves is
multiplied in):
  - between two pale surfaces (paper, sand, the pale gold), the paper changes colour softly
    across the band and the paint lies over it, as it did in the gentle paintings;
  - into a deep one (the night, the clay), the deep colour comes in as a graded wash whose
    front bleeds up into the paint, with a warm haze ahead of it, and the paint lies in the
    pale paper before it.
So every change of colour on the page can have its own gentle edge, all in one hand.

Each is saved as WebP, a fraction of a PNG's weight. Re-run this when a painting changes, or one
of the colours in tokens.css it reads (the surfaces --paper, --paper-2, --ochre-soft,
--clay-600, --bark; the pigments --ochre, --clay-300, --clay-500, --bark-2). Never edit the
WebP files by hand.

Run from prototypes/:  python3 scripts/build-watercolor.py   (needs Pillow and numpy)
"""

import os
import re

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/watercolor'))
OUT = os.path.normpath(os.path.join(HERE, '../src/components/watercolor/paintings'))
TOKENS = os.path.normpath(os.path.join(HERE, '../src/styles/tokens.css'))

# The mountains. name: (the painting, the surface at its top, the surface at its foot)
EDGES = {
    'clay-peaks': ('Terracotta watercolor mountain divider.png', '--paper', '--clay-600'),
    'clay-foothills': ('Warm watercolor foothill bottom divider.png', '--clay-600', '--paper'),
    'dusk-ridges': ('Golden Mountain Ridges at Dusk.png', '--paper', '--bark'),
    'sky-mist': ('Watercolor Sky Mist Divider.png', '--bark', '--paper'),
}

# The gentle paintings whose paint the washes are made of
PAINTS = {
    'mist': 'Ivory-to-sand watercolor fade.png',
    'wisps': 'Delicate sand-to-ivory watercolor divider.png',
}

# The washes. name: (the paint, upside down, the surface at its top, the surface at its foot,
# its pigment (one token, or several mixed), how strongly it is laid). Into the night or the
# clay, the deep surface's own wash comes in under the paint (see deep()).
WASHES = {
    # The sand: an ochre mist settling into it, faint wisps lifting out of it, and the same two
    # the other way up, for a second sand on the page (and so for each colour after it)
    'sand-in': ('mist', False, '--paper', '--paper-2', ['--ochre'], 1.0),
    'sand-out': ('wisps', False, '--paper-2', '--paper', ['--ochre'], 1.0),
    'sand-in-2': ('wisps', True, '--paper', '--paper-2', ['--ochre'], 1.0),
    'sand-out-2': ('mist', True, '--paper-2', '--paper', ['--ochre'], 1.0),
    # The pale gold: the same, a little stronger, so the ochre reads on the gold
    'gold-in': ('mist', False, '--paper', '--ochre-soft', ['--ochre'], 1.2),
    'gold-out': ('wisps', False, '--ochre-soft', '--paper', ['--ochre'], 1.2),
    'gold-in-2': ('wisps', True, '--paper', '--ochre-soft', ['--ochre'], 1.2),
    'gold-out-2': ('mist', True, '--ochre-soft', '--paper', ['--ochre'], 1.2),
    # The night: umber wisps (ochre and the night's brown) at dusk, the dark rising into them;
    # and back out, the dark thinning into wisps at dawn. A second pair in the mist
    'night-in': ('wisps', False, '--paper', '--bark', ['--ochre', '--bark-2'], 1.4),
    'night-out': ('wisps', True, '--bark', '--paper', ['--ochre', '--bark-2'], 1.4),
    'night-in-2': ('mist', False, '--paper', '--bark', ['--ochre', '--bark-2'], 1.0),
    'night-out-2': ('mist', True, '--bark', '--paper', ['--ochre', '--bark-2'], 1.0),
    # The clay: terracotta wisps, the clay rising into them and thinning out of them; and a
    # second pair in the mist
    'clay-in': ('wisps', False, '--paper', '--clay-600', ['--clay-500'], 1.4),
    'clay-out': ('wisps', True, '--clay-600', '--paper', ['--clay-500'], 1.4),
    'clay-in-2': ('mist', False, '--paper', '--clay-600', ['--clay-500'], 1.0),
    'clay-out-2': ('mist', True, '--clay-600', '--paper', ['--clay-500'], 1.0),
}
# The pale surfaces, which a wash only tints; any other is deep
PALE = ('--paper', '--paper-2', '--ochre-soft')
# The warm haze ahead of a deep wash, by the deep surface
HAZE = {'--bark': '--ochre', '--clay-600': '--clay-300'}

# How much of the paint's height a wash keeps, around the paint: between two pale surfaces a
# low band; into a deep one, room for the dark to come in. paintings.js gives each wash the
# same as its depth, so its band shows it whole
LOW = 0.55
TALL = 0.8
# How far in from each end of a wash, as a share of its height, its paint thins to nothing, so
# its ends are the surfaces' own flat colour wherever a band cuts it
FADE = 0.15

# How much of each end is measured as its flat colour
END = 0.03
# A flat end: rows without the paper's texture (their colour's spread across the row, out of
# 255), close to the end's colour
FLAT_GRAIN = 1.2
FLAT_NEAR = 4
# A ruled line where the flat end meets the paint: a change in a row's mean colour this much
# larger than the painting's usual from row to row
LINE = 3.0
# How far into the paint, as a share of the height, the paint comes out of the flat colour
DISSOLVE = 0.07
# Lifting the paint: the clean paper of a row is this bright a share of it, smoothed over this
# much of the height; paint fainter than FAINT is the paper's own grain, not paint
PAPER = 92
PAPER_SMOOTH = 0.02
FAINT = 0.008
QUALITY = 82


def token(name, css):
    m = re.search(re.escape(name) + r':\s*#([0-9a-fA-F]{6})\b', css)
    if not m:
        raise SystemExit(f'{name} is not a hex colour in tokens.css')
    return np.array([int(m.group(1)[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def rgb(name, css):
    return token(name, css) / 255.0


def absorbs(names, css):
    """How a pigment (the tokens' colours, mixed) takes out each of red, green and blue, the
    most taken out as 1."""
    k = np.mean([-np.log(np.clip(rgb(n, css), 1e-3, 1)) for n in names], axis=0)
    return k / k.max()


def blurred(a, r):
    """A soft blur (two box blurs, each way), so the dark's front follows the paint loosely."""
    for _ in range(2):
        c = np.cumsum(np.pad(a, ((r + 1, r), (0, 0)), mode='edge'), axis=0)
        a = (c[2 * r + 1 :] - c[: -2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(a, ((0, 0), (r + 1, r)), mode='edge'), axis=1)
        a = (c[:, 2 * r + 1 :] - c[:, : -2 * r - 1]) / (2 * r + 1)
    return a


def lifted(painting):
    """A painting's paint without its paper: how much light it takes out at each point (its
    density), measured against the clean paper of its row, in its own pigment's terms."""
    px = np.array(Image.open(os.path.join(SRC, painting)).convert('RGB'), dtype=np.float32) / 255
    h = px.shape[0]
    paper = np.percentile(px, PAPER, axis=1)
    paper = blurred(paper, max(1, round(h * PAPER_SMOOTH / 2)))
    taken = np.clip(-np.log(np.clip(px, 1e-4, 1) / np.clip(paper[:, None, :], 1e-4, 1)), 0, None)
    # Its pigment: what its strongest marks take out
    flat = taken.reshape(-1, 3)
    strength = flat.sum(axis=1)
    k = flat[strength > np.percentile(strength, 99)].mean(axis=0)
    k /= k.max()
    density = (taken * k).sum(axis=-1) / (k * k).sum()
    return np.clip(density - FAINT, 0, None)


def ease(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def dissolved(px, name):
    """The paint coming out of each flat end gradually, where the two meet along a line."""
    h = px.shape[0]
    rows = px.mean(axis=1)
    grain = px.std(axis=1).mean(axis=1)
    step = np.abs(np.diff(rows, axis=0)).sum(axis=1)
    usual = float(np.median(step))
    n = max(1, round(h * END))
    reach = max(1, round(h * DISSOLVE))
    for order in (np.arange(h), np.arange(h - 1, -1, -1)):
        end = rows[order[:n]].mean(axis=0)
        flat = 0
        while flat < h and grain[order[flat]] < FLAT_GRAIN and np.abs(rows[order[flat]] - end).max() < FLAT_NEAR:
            flat += 1
        near = order[max(0, flat - 3) : flat + 3]
        jump = step[np.clip(near, 0, h - 2)].max() / max(usual, 0.1)
        if jump < LINE:
            continue
        # From the line inward, the flat colour giving way to the paint
        for k in range(flat + reach):
            y = order[k]
            px[y] = end + (px[y] - end) * ease((k - flat) / reach)
        print(f'  {name}: dissolved the line {flat / h:.0%} from the {"top" if order[0] == 0 else "foot"}')
    return px


def graded(px, top, foot):
    h = px.shape[0]
    n = max(1, round(h * END))
    lift_top = top - px[:n].reshape(-1, 3).mean(axis=0)
    lift_foot = foot - px[-n:].reshape(-1, 3).mean(axis=0)
    # Eased, so each end is corrected whole and the change happens across the painting's middle
    t = ease(np.linspace(0.0, 1.0, h, dtype=np.float32))
    lift = lift_top[None, :] * (1 - t)[:, None] + lift_foot[None, :] * t[:, None]
    px += lift[:, None, :]
    return Image.fromarray(np.clip(px + 0.5, 0, 255).astype(np.uint8), 'RGB')


def kept(d, share):
    """The rows of a paint a wash keeps: `share` of its height, centred on the paint."""
    h = d.shape[0]
    weight = d.mean(axis=1)
    weight = weight - weight.min()
    centre = float((weight * np.arange(h)).sum() / weight.sum())
    n = round(h * share)
    start = int(np.clip(round(centre - n / 2), 0, h - n))
    return d[start : start + n]


def washed(density, flip, top, foot, pigment, strength, css):
    """A wash: the paint laid again on the page's own surfaces, in `pigment`."""
    pale_only = top in PALE and foot in PALE
    d = kept(density[::-1] if flip else density, LOW if pale_only else TALL)
    h, w = d.shape
    y = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    d = d * ease(y / FADE) * ease((1 - y) / FADE)
    k = absorbs(pigment, css)[None, None, :]
    if pale_only:
        # The paper changes colour softly across the band's middle, the paint over it
        t = ease((y - 0.2) / 0.6)[..., None]
        ground = rgb(top, css) * (1 - t) + rgb(foot, css) * t
        return ground * np.exp(-strength * d[..., None] * k)
    # Into a deep surface: from the pale one, the deep one's own wash comes in, graded, its front
    # bleeding up into the paint, a warm haze ahead of it, and the paint in the pale before it
    pale, deep = (top, foot) if top in PALE else (foot, top)
    toward = y if top in PALE else 1 - y
    paint = np.clip(blurred(d / np.percentile(d, 99.5), 6), 0, 1)
    dark = ease((toward - 0.55) / 0.45 + 0.5 + 0.25 * paint)[..., None]
    haze = (0.35 * np.exp(-(((toward - 0.39) / 0.2) ** 2)))[..., None]
    paper = rgb(pale, css)
    deep_density = -np.log(np.clip(rgb(deep, css) / paper, 1e-3, 1))
    taken = dark * deep_density + haze * absorbs([HAZE[deep]], css) + strength * d[..., None] * k * (1 - dark)
    return paper * np.exp(-taken)


def save(img, name):
    path = os.path.join(OUT, f'{name}.webp')
    img.save(path, 'WEBP', quality=QUALITY, method=6)
    print(f'Wrote {os.path.relpath(path)} ({os.path.getsize(path) // 1024} KB)')


def main():
    css = open(TOKENS, encoding='utf-8').read()
    os.makedirs(OUT, exist_ok=True)
    for name, (painting, top, foot) in EDGES.items():
        px = np.array(Image.open(os.path.join(SRC, painting)).convert('RGB'), dtype=np.float32)
        save(graded(dissolved(px, name), token(top, css), token(foot, css)), name)
    paints = {name: lifted(painting) for name, painting in PAINTS.items()}
    for name, (paint, flip, top, foot, pigment, strength) in WASHES.items():
        px = washed(paints[paint], flip, top, foot, pigment, strength, css)
        save(graded(px * 255, token(top, css), token(foot, css)), name)


if __name__ == '__main__':
    main()
