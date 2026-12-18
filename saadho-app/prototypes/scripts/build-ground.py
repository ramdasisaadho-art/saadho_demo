"""
Makes the teal ground a section may be laid on (Section's `ground`, assets.js GROUNDS) from the
client's texture, ../assests/grounds/teal-clouds.png (2048x768, teal clouded like wet paper),
and the two edges any ground dissolves through into the page (section.css):

  src/paintings/teal-clouds.webp        the texture, its two ends cross-faded into each other
                                        so it repeats across a wide screen without a seam
  src/paintings/teal-ink.webp           the same, deepened to the ink teal of the client's
                                        mockup of the section and quieted to half its contrast,
                                        so it reads as one still dark under the words
  src/components/program/ground/edge-top.webp
                                        a mask (its alpha) for a ground's top: clear above,
                                        solid below, the line between wandering in soft clouds
                                        that lean as the texture's do; it repeats across
  src/components/program/ground/edge-foot.webp
                                        the same for a ground's foot, the other way up, on
                                        clouds of its own so the two never mirror

The masks are made from noise, periodic across so they repeat without a seam, its features
drawn out along the clouds' lean; the masks' alpha is kept lossless, so their soft fades do not
band. Re-run this when the texture changes; never edit the WebP files by hand.

Run from prototypes/:  python3 scripts/build-ground.py   (needs Pillow and numpy)
"""

import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../assests/grounds/teal-clouds.png'))
TEXTURE = os.path.normpath(os.path.join(HERE, '../src/paintings/teal-clouds.webp'))
INK = os.path.normpath(os.path.join(HERE, '../src/paintings/teal-ink.webp'))
EDGES = os.path.normpath(os.path.join(HERE, '../src/components/program/ground'))

# --- the texture, seamless across ------------------------------------------------------------
tex = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
SEAM = 360  # px cross-faded at the ends
# wrap: the last SEAM px fade into the first SEAM px, so the right end runs into the left
t = np.linspace(0, 1, SEAM, dtype=np.float32)[None, :, None]
t = t * t * (3 - 2 * t)
left, right = tex[:, :SEAM], tex[:, -SEAM:]
blend = right * (1 - t) + left * t
seamless = np.concatenate([tex[:, SEAM:-SEAM], blend], 1)
Image.fromarray(seamless.round().clip(0, 255).astype(np.uint8)).save(TEXTURE, quality=84, method=6)

# --- the ink teal: the texture moved to the mockup's dark, its variation about it scaled down -
INK_RGB = np.array([18, 39, 48], np.float32)  # the mockup's ground, sampled away from the words
INK_CONTRAST = 0.65
ink = INK_RGB + (seamless - seamless.reshape(-1, 3).mean(0)) * INK_CONTRAST
Image.fromarray(ink.round().clip(0, 255).astype(np.uint8)).save(INK, quality=84, method=6)


# --- the edges -------------------------------------------------------------------------------
def noise(W, H, seed, scale, lean_deg, stretch, power=2.2):
    """Fractal noise, periodic across, its features stretched along a line leaning lean_deg."""
    rng = np.random.default_rng(seed)
    white = rng.standard_normal((H, W))
    fy = np.fft.fftfreq(H)[:, None]
    fx = np.fft.fftfreq(W)[None, :]
    a = np.deg2rad(lean_deg)
    # rotate the frequencies so the long axis lies along the lean
    u = fx * np.cos(a) + fy * np.sin(a)
    v = -fx * np.sin(a) + fy * np.cos(a)
    f = np.hypot(u * stretch, v) * scale
    amp = 1 / np.maximum(f, 1 / max(W, H)) ** (power / 2)
    amp[0, 0] = 0
    n = np.real(np.fft.ifft2(np.fft.fft2(white) * amp))
    return (n - n.mean()) / n.std()


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def edge(seed):
    W, H = 1200, 240
    y = (np.arange(H, dtype=np.float32) + 0.5)[:, None] / H
    # broad meanders, and finer streaks over them, both leaning with the texture's clouds
    n = 0.85 * noise(W, H, seed, 1.0, -14, 3.0, 3.6) + 0.15 * noise(W, H, seed + 1, 1.0, -14, 4.0, 2.8)
    n /= n.std()
    # the line between clear and solid sits a little above mid-band and wanders either way
    s = y - 0.45 + 0.13 * n
    soft = 0.3
    a = smooth(s / soft * 0.5 + 0.5)
    # clear at the top and wholly solid over the last tenth, whatever the noise says, so the
    # band meets the clear page above it and the solid middle below it without a line
    a = np.minimum(a, smooth(y / 0.25))
    a = np.maximum(a, smooth((y - 0.62) / 0.28))
    return a


def save_mask(a, name):
    alpha = (a * 255).round().astype(np.uint8)
    zero = np.zeros_like(alpha)
    im = Image.fromarray(np.stack([zero, zero, zero, alpha], -1), 'RGBA')
    im.save(os.path.join(EDGES, name), quality=80, alpha_quality=100, method=6)


top = edge(7)
foot = edge(19)[::-1]
os.makedirs(EDGES, exist_ok=True)
save_mask(top, 'edge-top.webp')
save_mask(foot, 'edge-foot.webp')
for f in (TEXTURE, INK, os.path.join(EDGES, 'edge-top.webp'), os.path.join(EDGES, 'edge-foot.webp')):
    print(os.path.relpath(f), os.path.getsize(f) // 1024, 'KB')
