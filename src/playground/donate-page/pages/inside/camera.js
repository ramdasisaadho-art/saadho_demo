/*
  The camera that goes into a thing and through it. A layer is a photograph; where it lies is told by a point of it (in its own pixels), where in the
  window that point is (in shares of it), and how large a pixel of it is drawn there. From two such places the page's own scrolling moves it (inside.css).
*/

/** at: a point of the photograph;  to: its place in the window [0…1, 0…1];  k: how many px one of its pixels is wide. */
export const place = (at, to, k) => ({ at, to, k });

/** The same, kept over the whole window: no edge of the photograph comes into it. */
export function covering([w, h], { at, to, k }, [W, H]) {
  const x = Math.min(0, Math.max(W - w * k, to[0] * W - at[0] * k));
  const y = Math.min(0, Math.max(H - h * k, to[1] * H - at[1] * k));
  return { x, y, k };
}

const laid = ({ at, to, k, x, y }, [W, H]) => (x === undefined ? { x: to[0] * W - at[0] * k, y: to[1] * H - at[1] * k, k } : { x, y, k });

// How far it has grown after t of the way
const grown = (from, to, soft) => {
  const r = to / from;
  return (t) => (Math.abs(r - 1) < 0.01 ? t : (r ** (t ** soft) - 1) / (r - 1));
};

/** Going nearer at one pace is growing by the same share in the same time: this is that growth, as a CSS curve. soft: over 1, it sets out slowly. */
export function grows(from, to, soft = 1) {
  const at = grown(from, to, soft);
  const steps = 24;
  return `linear(${Array.from({ length: steps + 1 }, (_, i) => at(i / steps).toFixed(4)).join(', ')})`;
}

/**
 * Where what is inside a hole has to begin, and how soon it grows, so that at no moment one sees past its edges.
 * hole: its box [left, top, right, bottom] in the outer photograph, and that one's way: { from, to, soft }
 * inner: { size, round, at, k, to }: its photograph, and how far it goes on round that [left, top, right, bottom]; the point of it that begins at `seen` (a point of
 * the outer one), as small as it may be there; and where it ends
 */
export function fills(hole, outer, { size: [w, h], round: [left, top, right, foot], at, seen, k, to }, view) {
  const [W, H] = view;
  const [a, b, d] = [laid(outer.from, view), laid(outer.to, view), laid(to, view)];
  const go = grown(a.k, b.k, outer.soft);
  const mix = (p, q, t) => p + (q - p) * t;
  // The part of the window that the hole takes up, on its way
  const open = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const u = go(t);
    const [x, y, s] = [mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.k, b.k, u)];
    return { t, l: Math.max(0, x + hole[0] * s), t0: Math.max(0, y + hole[1] * s), r: Math.min(W, x + hole[2] * s), b: Math.min(H, y + hole[3] * s) };
  });
  const [first] = open;
  for (let more = 1; more < 3; more += 0.03) {
    const s = k * more;
    const x = Math.min(first.l + left * s, Math.max(first.r - (w + right) * s, a.x + seen[0] * a.k - at[0] * s));
    const y = Math.min(first.t0 + top * s, Math.max(first.b - (h + foot) * s, a.y + seen[1] * a.k - at[1] * s));
    for (const soft of [1.15, 1, 0.85, 0.7]) {
      const grow = grown(s, d.k, soft);
      const isFull = open.every(({ t, l, t0, r, b: end }) => {
        const u = grow(t);
        const [ix, iy, is] = [mix(x, d.x, u), mix(y, d.y, u), mix(s, d.k, u)];
        return ix - left * is <= l + 1 && iy - top * is <= t0 + 1 && ix + (w + right) * is >= r - 1 && iy + (h + foot) * is >= end - 1;
      });
      if (isFull) return { from: { x, y, k: s }, soft };
    }
  }
  return { from: d, soft: 1 };
}

/** Of several rectangles inside a hole [left, top, right, bottom], the one that covers the window soonest: how large it has to be, and its middle. */
export function through(rects, [W, H], more = 1.04) {
  return rects
    .map(([l, t, r, b]) => ({ k: Math.max(W / (r - l), H / (b - t)) * more, at: [(l + r) / 2, (t + b) / 2] }))
    .sort((a, b) => a.k - b.k)[0];
}

const isIn = (points, x, y) => points.reduce((is, [ax, ay], i) => {
  const [bx, by] = points.at(i - 1);
  return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !is : is;
}, false);
const EDGE = Array.from({ length: 21 }, (_, i) => i / 20).flatMap((t) => [[t, 0], [t, 1], [0, t], [1, t]]);

/**
 * An outline that opens round a point of its own, `middle`: how often larger (`k`) it has to be until it is all round [W, H], and what it is then (`open`). What
 * is drawn round the outline grows by the same k round the same point, and so stays on it.
 */
export function opens(outline, middle, [W, H]) {
  const larger = (k) => outline.map((p) => p.map((v, side) => middle[side] + (v - middle[side]) * k));
  let k = 1;
  while (k < 24 && !EDGE.every(([x, y]) => isIn(larger(k), x * W, y * H))) k *= 1.05;
  return { k, open: larger(k) };
}

/** A picture that goes on round the photograph (cuts/make.mjs, wider), as it stands in that one's layer. */
export const goesRound = ([w, h], [left, top, right, bottom]) => ({
  left: `${(-left / w) * 100}%`, top: `${(-top / h) * 100}%`, width: `${((w + left + right) / w) * 100}%`, height: `${((h + top + bottom) / h) * 100}%`,
});

/**
 * Lays a layer: its box as large as it is drawn at `size` (`'from'` or `'to'`: where it is to be sharpest), and its two places.
 * [w, h]: the photograph;  from, to: place() or covering();  soft: grows()
 */
export function lay(el, [w, h], from, to, view, { size = 'to', soft } = {}) {
  const [a, b] = [laid(from, view), laid(to, view)];
  const own = (size === 'to' ? b : a).k;
  const values = { x0: `${a.x}px`, y0: `${a.y}px`, s0: a.k / own, x1: `${b.x}px`, y1: `${b.y}px`, s1: b.k / own, wide: `${w * own}px`, high: `${h * own}px`, grows: grows(a.k, b.k, soft) };
  for (const [name, value] of Object.entries(values)) el.style.setProperty(`--${name}`, value);
}
