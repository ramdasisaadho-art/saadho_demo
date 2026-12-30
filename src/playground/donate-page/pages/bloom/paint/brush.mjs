/*
  A brush that paints as the footer's valley is painted: flat washes on the site's paper, each a little darker where it dries at its edge, with the paper's grain
  in it. A sheet is `{ w, h, c, a }`: its colour (over the paper) and how much of it is covered.
*/
import sharp from 'sharp';

export const PAPER = [254, 242, 220].map((v) => v / 255);

/** Chance that is the same each time. */
export function chance(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.in = (from, to) => from + (to - from) * next();
  next.about = (v, by) => v + by * (next() * 2 - 1);
  return next;
}

const hash = (x, y, s) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const ease = (t) => t * t * (3 - 2 * t);
export function noise(x, y, s = 0) {
  const [xi, yi] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [ease(x - xi), ease(y - yi)];
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function clouds(x, y, s = 0, deep = 4) {
  let [sum, amp, all] = [0, 1, 0];
  for (let i = 0; i < deep; i++) {
    sum += amp * noise(x * 2 ** i, y * 2 ** i, s + i * 17);
    all += amp;
    amp *= 0.5;
  }
  return sum / all;
}
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const step = (a, b, v) => ease(clamp((v - a) / (b - a)));
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
/** Colour out of a row of [where, colour] at t. */
export function along(stops, t) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [at, colour] = stops[i];
    const [from, before] = stops[i - 1];
    if (t <= at) {
      const k = (t - from) / (at - from);
      return before.map((v, j) => mix(v, colour[j], k));
    }
  }
  return stops.at(-1)[1];
}

export function sheet(w, h) {
  const c = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) c.set(PAPER, i * 3);
  return { w, h, c, a: new Float32Array(w * h) };
}

/** A hand is never quite steady: points along a line, moved a little across it. */
export function unsteady(points, by, long, seed) {
  let way = 0;
  return points.map(([x, y], i) => {
    const [px, py] = points[(i - 1 + points.length) % points.length];
    const [nx, ny] = points[(i + 1) % points.length];
    way += Math.hypot(x - px, y - py);
    const len = Math.hypot(nx - px, ny - py) || 1;
    const off = by * (clouds(way / long, seed * 7.3, seed, 3) - 0.5) * 2;
    return [x - ((ny - py) / len) * off, y + ((nx - px) / len) * off];
  });
}

function blur(from, w, h, r) {
  if (r < 1) return from;
  let a = Float32Array.from(from);
  let b = new Float32Array(a.length);
  const n = Math.round(r);
  for (let pass = 0; pass < 3; pass++) {
    for (const across of [true, false]) {
      const [len, lines, one, next] = across ? [w, h, 1, w] : [h, w, w, 1];
      for (let l = 0; l < lines; l++) {
        const o = l * next;
        let sum = 0;
        for (let i = -n; i <= n; i++) if (i >= 0 && i < len) sum += a[o + i * one];
        for (let i = 0; i < len; i++) {
          b[o + i * one] = sum / (2 * n + 1);
          if (i + n + 1 < len) sum += a[o + (i + n + 1) * one];
          if (i - n >= 0) sum -= a[o + (i - n) * one];
        }
      }
      [a, b] = [b, a];
    }
  }
  return a;
}

/**
 * One wash.
 *   points   the shape, closed
 *   colour(x, y, inside): what pigment lies there, [r, g, b] as it looks on the paper; `inside` 0 at the edge to 1 a little way in
 *   depth(x, y, inside): how much of it (1: as `colour` says; more: darker)
 *   edge     how much darker it dries at its edge, over how many px (`edgeWide`)
 *   covers   1: the paper was left bare for it, or it lies over what is under it; 0: a glaze, what is under it shows through
 *   soft     px its edge runs out over
 *   grain    how much the paper shows in it
 */
export async function wash(on, { points, colour, depth = () => 1, edge = 0.35, edgeWide = 5, covers = 1, soft = 0, grain = 0.12, seed = 1, within = null }) {
  const pad = Math.ceil(edgeWide * 2 + soft * 3 + 3);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)) - pad);
  const y0 = Math.max(0, Math.floor(Math.min(...ys)) - pad);
  const w = Math.min(on.w, Math.ceil(Math.max(...xs)) + pad) - x0;
  const h = Math.min(on.h, Math.ceil(Math.max(...ys)) + pad) - y0;
  if (w <= 2 || h <= 2) return;
  const d = points.map(([x, y]) => `${(x - x0).toFixed(2)} ${(y - y0).toFixed(2)}`).join('L');
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path d="M${d}Z" fill="#fff"/></svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = data[i * info.channels + 3] / 255;
  if (soft) mask = blur(mask, w, h, soft);
  const near = blur(mask, w, h, edgeWide * 0.6);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      let m = mask[k];
      if (m < 0.004) continue;
      const [x, y] = [i + x0, j + y0];
      const o = y * on.w + x;
      if (within) m *= within[o];
      const inside = clamp((near[k] - 0.5) * 2);
      const rim = (1 - inside) ** 2;
      const tooth = clouds(x / 2.6, y / 2.6, 91, 2) - 0.5;
      const pool = clouds(x / 46, y / 46, seed, 3) - 0.5;
      const much = Math.max(0, depth(x, y, inside)) * (1 + edge * rim) * (1 + grain * 2 * tooth) * (1 + 0.34 * pool);
      const pigment = colour(x, y, inside);
      for (let q = 0; q < 3; q++) {
        const was = on.c[o * 3 + q];
        const ground = mix(was, PAPER[q], covers);
        const laid = ground * Math.max(0.02, pigment[q] / PAPER[q]) ** much;
        on.c[o * 3 + q] = mix(was, laid, m);
      }
      on.a[o] = covers >= 0.5 ? on.a[o] * (1 - m) + m : Math.max(on.a[o], 0);
    }
  }
}

/** What a sheet has at `o`, without the paper that shows through at its edges. */
const bare = ({ c, a }, o, q) => clamp((c[o * 3 + q] - PAPER[q] * (1 - a[o])) / a[o]);

/** Its picture, as sharp takes it further: what is covered, and nothing else. shade: a sheet of glazes that lies under it, seen through. */
export function picture(on, shade) {
  const { w, h, a } = on;
  const out = Buffer.alloc(w * h * 4);
  for (let o = 0; o < w * h; o++) {
    // How dark the shade is: the least of it that makes this colour of the paper
    const under = shade ? 1 - Math.min(...PAPER.map((p, q) => shade.c[o * 3 + q] / p)) : 0;
    const dim = clamp(under * 1.9);
    const all = a[o] + (1 - a[o]) * dim;
    if (all < 0.002) continue;
    for (let q = 0; q < 3; q++) {
      const own = a[o] ? bare(on, o, q) : 0;
      const dark = dim ? clamp((shade.c[o * 3 + q] - PAPER[q] * (1 - dim)) / dim) : 0;
      out[o * 4 + q] = Math.round((clamp((own * a[o] + dark * (1 - a[o]) * dim) / all)) * 255);
    }
    out[o * 4 + 3] = Math.round(all * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } });
}
