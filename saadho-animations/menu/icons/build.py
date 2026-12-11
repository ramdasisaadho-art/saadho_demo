#!/usr/bin/env python3
"""Builds the Saadho bottom-bar icons as brush strokes.

Each icon is a few centre lines with a weight profile (fuller in the middle, round
ends, a touch heavier where the brush lands), turned into filled outlines, plus
the drop from the logo's mark. The waves and the drop come from the logo, so the
set reads as the same hand as the wordmark.

Run:  python3 menu/icons/build.py
Writes menu/icons/<name>.svg and refreshes the inline copies between
<!--icon:name--> and <!--/icon:name--> markers in the menu pages.
"""
import math, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
import brush
from brush import fmt, cubic, chain, wave, arc, drop

HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = [os.path.join(HERE, "..", p) for p in ("demo.html", "index.html")]
W = 2.15          # main stroke weight, in the 28 × 28 grid

def stroke(pts, w=W, **kw): return brush.stroke(pts, w, **kw)
def ring(cx, cy, r, w=W, **kw): return brush.ring(cx, cy, r, w, **kw)

# ── Icons (28 × 28) ─────────────────────────────────────────────────────────
def mirror(pts): return [(28 - x, y) for x, y in pts]

def area(pts):
    # A filled shape inside the strokes: what the ink soaks into when the tab is pressed.
    # It sits in the same group as its strokes, so it moves with the icon's animation.
    return ("i-fill", "M" + "L".join(fmt(x) + " " + fmt(y) for x, y in pts) + "Z")

def satsang():
    # The sun rising over the water, with three rays.
    cy = 17.2
    rays = []
    for a, r0, r1 in ((-90, 7.7, 9.9), (-143, 7.6, 9.6), (-37, 7.6, 9.6)):
        rays.append(stroke([(14 + r*math.cos(math.radians(a)), cy + r*math.sin(math.radians(a))) for r in (r0, (r0+r1)/2, r1)],
                           w=1.85, ends=.8, lean=-.1))
    return [("i-rays", rays),
            ("i-sun", [area(arc(14, cy, 5.3, 180, 360)), stroke(arc(14, cy, 5.3, 180, 360), ends=.55, lean=0)]),
            ("i-base", [stroke(wave(14, 21.6, 20.5, 1.5))])]

def wisdom():
    # An open book whose top edge is the logo's wave, with the drop above it as a flame.
    left = chain(((14, 13.4), (12.4, 11.7), (9.8, 10.9), (7.6, 10.9)),
                 ((7.6, 10.9), (6.4, 10.9), (5.7, 11.5), (5.7, 12.8)),
                 ((5.7, 12.8), (5.7, 15.2), (5.7, 17.4), (5.7, 19.3)),
                 ((5.7, 19.3), (5.7, 20.3), (6.3, 20.7), (7.5, 20.7)),
                 ((7.5, 20.7), (9.9, 20.7), (12.3, 21.3), (14, 22.6)))
    page = left + [(14, 18)]
    return [("i-flame", [drop(14, 6.9, 4.6, 8)]),
            ("i-book", [area(page), area(mirror(page)), stroke(left, w=2.05, ends=.62), stroke(mirror(left), w=2.05, ends=.62),
                        stroke([(14, 14.6), (14, 18), (14, 21.4)], w=1.6, ends=.75, lean=0)])]

def sadhana():
    # A lotus drawn in pairs of strokes that meet at the petal tips, on a small wave.
    c_left = cubic((14, 19.6), (10.4, 17.2), (10.2, 10.4), (14, 5.6))
    s_out = cubic((12.6, 20.4), (8.2, 20.3), (5.2, 16.6), (4.6, 11.4))
    s_in = cubic((4.6, 11.4), (7.5, 12.2), (9.7, 13.5), (11.1, 15.1))
    petal_c = c_left + list(reversed(mirror(c_left)))
    petal_l = s_out + s_in[1:] + [(12.4, 18.2)]
    return [("i-petal-c", [area(petal_c), stroke(c_left, ends=.5, lean=.25), stroke(mirror(c_left), ends=.5, lean=.25)]),
            ("i-petal-l", [area(petal_l), stroke(s_out, ends=.5, lean=.25), stroke(s_in, w=1.85, ends=.55, lean=-.2)]),
            ("i-petal-r", [area(mirror(petal_l)), stroke(mirror(s_out), ends=.5, lean=.25), stroke(mirror(s_in), w=1.85, ends=.55, lean=-.2)]),
            ("i-base", [stroke(wave(14, 23.1, 13, .9), w=1.95)])]

def you():
    # Head and shoulders.
    body = chain(((6.2, 22.9), (6.2, 18.6), (9.6, 16), (14, 16)),
                 ((14, 16), (18.4, 16), (21.8, 18.6), (21.8, 22.9)))
    return [("i-head", [area(arc(14, 9.4, 3.75, 0, 360, n=48)), ring(14, 9.4, 3.75)]),
            ("i-body", [area(body), stroke(body, ends=.62)])]

def menu():
    # The two waves of the mark; saadho-menu.js redraws these when it animates them.
    return [("i-waves", [stroke(wave(14, 10.2, 15.5, 1.4), w=2.15), stroke(wave(14, 17.3, 22, 1.75), w=2.35)])]

ICONS = {"satsang": satsang, "wisdom": wisdom, "sadhana": sadhana, "you": you, "menu": menu}

def svg(name, inline=False, filled=False):
    # Inline copies carry the fill group, which the CSS shows when the tab is pressed.
    # The files: <name>.svg is the line icon, <name>-filled.svg the pressed one.
    def path(d):
        if isinstance(d, tuple):   # a fill
            return f'<path class="{d[0]}" d="{d[1]}"/>' if inline else f'<path d="{d[1]}"/>' if filled else ""
        return f'<path d="{d}"/>'
    groups = "".join(f'<g class="{cls}">' + "".join(path(d) for d in paths) + "</g>" for cls, paths in ICONS[name]())
    head = '<svg class="tab-icon" viewBox="0 0 28 28" aria-hidden="true" focusable="false">' if inline else \
           '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" width="28" height="28" fill="currentColor">'
    return head + groups + "</svg>"

if __name__ == "__main__":
    for name in ICONS:
        with open(os.path.join(HERE, name + ".svg"), "w") as fh: fh.write(svg(name) + "\n")
        if any(isinstance(d, tuple) for _, paths in ICONS[name]() for d in paths):
            with open(os.path.join(HERE, name + "-filled.svg"), "w") as fh: fh.write(svg(name, filled=True) + "\n")
    for page in PAGES:
        if not os.path.exists(page): continue
        src = open(page).read()
        out = re.sub(r"<!--icon:(\w+)-->.*?<!--/icon:\1-->",
                     lambda m: f"<!--icon:{m.group(1)}-->{svg(m.group(1), inline=True)}<!--/icon:{m.group(1)}-->", src, flags=re.S)
        if out != src:
            with open(page, "w") as fh: fh.write(out)
    print("built:", ", ".join(ICONS))
