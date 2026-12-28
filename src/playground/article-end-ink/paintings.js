import { clamp, noiseOf, ramp, strokeOf } from '#components/articles/ink/pigment.js';

/* What is painted where an article ends, each by one movement of the hand (Painting.jsx). Sizes are those of the box, px. */

const NONE = [0, 0];
const TURN = 2 * Math.PI;

/** A long stroke: set down full, a little lighter as it goes, and at the end its hairs spread and leave the paper one by one. */
export const closing = {
  fine: 2,
  pigment: ['--clay-500', '--clay-600'],
  draw(width, height) {
    const noise = noiseOf(31);
    const ink = strokeOf(37, { dry: (u) => -0.16 + 0.3 * ramp(u, 0.04, 0.5) + 0.62 * ramp(u, 0.46, 1.02), hair: 1 });
    return (x, y) => {
      const u = x / width;
      const half = height * 0.31 * (1 - 0.3 * ramp(u, 0.02, 0.4) + 0.34 * ramp(u, 0.5, 1)) + 1.6 * (noise(x / 46, 3) - 0.5);
      // It sinks a little and rises again, as the arm does
      const middle = height * (0.5 + 0.1 * Math.sin(u * Math.PI) - 0.12 * u);
      const v = (y - middle) / half;
      const lies = ink(u, x, v, half);
      // (its middle is solid: only what is almost dry is thin)
      return [clamp(1.4 * lies), clamp(0.3 + 0.7 * lies)];
    };
  },
};

/** From where the sun is painted, clockwise from three o'clock: low on the left. CSS uncovers it from there (ink-end.css). */
const SETS_OUT = 0.36 * TURN;

/** A sun: a brush as broad as half of it goes round once. Its middle stays whole; outside, the hairs run dry before they are round. */
export const sun = {
  pigment: ['--ochre-soft', '--pigment-gold'],
  draw(width) {
    const noise = noiseOf(52);
    const size = width / 2 - 8;
    return (x, y) => {
      const [a, b] = [x - width / 2, y - width / 2];
      const far = Math.hypot(a, b);
      if (far > size + 8) return NONE;
      // Where it was set down is a curve, as the brush's own tip is, and the hairs at its middle only turn on their place
      const bent = 0.075 * Math.sin((Math.min(1, far / size) * Math.PI) / 2) ** 2 - 0.05 * ramp(far / size, 0.72, 1.02);
      const u = (((Math.atan2(b, a) - SETS_OUT) / TURN - bent + 0.009 * (noise(far / 9, 9) - 0.5) + 0.003 * (noise(far / 1.2, 10) - 0.5)) % 1 + 1) % 1;
      const along = u * TURN * size * 0.7;
      const reach = size * (1 - 0.035 * u) + 5 * (noise(along / 70, 5) - 0.5) + 1.4 * (noise(along / 9, 6) - 0.5);
      const inside = reach - far;
      const holds = 0.3 * noise(far / 13 + 40, along / 330) + 0.4 * noise(far / 3.4 + 90, along / 260) + 0.3 * noise(far / 1.1 + 160, along / 170);
      const out = ramp(far / size, 0.4, 0.9);
      const calm = 0.25 + 0.75 * out;
      const tooth = 0.6 * noise(x / 1.6 + 300, y / 1.6) + 0.4 * noise(x / 4 + 400, y / 4) - 0.5;
      const dry = 0.02 + 0.14 * ramp(far / size, 0.7, 1) + out * (0.2 * ramp(u, 0.45, 0.75) + 0.5 * ramp(u, 0.7, 1.01));
      const lies = ramp(holds + 0.22 * tooth - dry, -0.03, 0.12) * ramp(inside + tooth, -0.6, 0.9);
      const rim = 0.3 * Math.exp(-Math.max(0, inside) / 5) * (1 - u);
      return [lies * (0.72 + 0.16 * calm * (holds - 0.5)), clamp(0.26 + 0.12 * out * (1 - u) + 0.36 * calm * (holds - 0.5) + rim)];
    };
  },
};

/** How far within a leaf a point is, px: long, broad, its stalk at the origin, pointing up. Its vein is not within. */
function withinLeaf(x, y, long, broad) {
  const s = -y / long;
  if (s < 0 || s > 1) return -Math.min(Math.hypot(x, y), Math.hypot(x, y + long));
  const half = (broad / 2) * Math.sin(Math.PI * s ** 0.82) ** 0.8;
  return Math.min(half - Math.abs(x), Math.abs(x) - 0.75 * (1 - s) - 0.15 + 4 * ramp(s, 0.72, 0.8));
}

/** A seal cut in stone and pressed in clay: a bilva leaf, three on one stalk, is left out of it, and is the paper. */
export const leaf = {
  fine: 3,
  pigment: ['--clay-500', '--clay-600'],
  draw(width) {
    const noise = noiseOf(64);
    const half = width / 2 - 3;
    const round = width * 0.13;
    const three = [[0, 0.46, 0.29], [-1.12, 0.38, 0.25], [1.12, 0.38, 0.25]].map(([turn, long, broad]) => ({ cos: Math.cos(turn), sin: Math.sin(turn), long: long * width, broad: broad * width }));
    return (x, y) => {
      const [a, b] = [x - width / 2, y - width / 2];
      const uneven = 1.5 * (noise(x / 9, y / 9) - 0.5) + 0.9 * (noise(x / 2 + 50, y / 2) - 0.5);
      const [p, q] = [Math.abs(a) - half + round, Math.abs(b) - half + round];
      const edge = round - Math.hypot(Math.max(p, 0), Math.max(q, 0)) - Math.min(Math.max(p, q), 0) + uneven;
      if (edge < -1) return NONE;
      // From where the three meet
      const foot = b - width * 0.12;
      const cut = Math.max(
        ...three.map(({ cos, sin, long, broad }) => withinLeaf(a * cos + foot * sin, foot * cos - a * sin, long, broad)),
        foot > -1 && foot < width * 0.2 ? 1 - Math.abs(a - 0.06 * foot) : -9,
      );
      // Pressed by hand: fuller at one side, and here and there the clay didn't take
      const pressed = 0.9 + 0.1 * noise(x / 16 + 90, y / 16) - 0.1 * ramp(a + b, 0, width);
      const [c, d] = [0.8 * x + 0.6 * y, 0.8 * y - 0.6 * x];
      const missed = ramp(0.3 * noise(c / 0.9 + 140, d / 0.9) + 0.3 * noise(c / 2.3 + 60, d / 2.3) + 0.4 * noise(x / 8 + 190, y / 8), 0.2, 0.32);
      return [ramp(edge, -0.4, 0.6) * (1 - ramp(cut + 0.4 * uneven, -0.35, 0.45)) * pressed * missed, 0.35 + 0.6 * noise(x / 6 + 240, y / 6)];
    };
  },
};

/** The mountain's outline: how far along, and how high, each 0 to 1. */
const RIDGE = [[0, 0.02], [0.14, 0.1], [0.27, 0.32], [0.36, 0.42], [0.44, 0.62], [0.54, 0.97], [0.585, 0.98], [0.66, 0.7], [0.74, 0.6], [0.86, 0.26], [1, 0.03]];

/** How high the outline is there: softly from each of its points to the next. */
function heightAt(u) {
  const i = clamp(RIDGE.findIndex(([at]) => at > u), 1, RIDGE.length - 1);
  const [before, from, to, after] = [i - 2, i - 1, i, i + 1].map((n) => RIDGE[clamp(n, 0, RIDGE.length - 1)]);
  const wide = to[0] - from[0];
  const t = clamp((u - from[0]) / wide);
  const [leaves, comes] = [[before, to], [from, after]].map(([a, b]) => ((b[1] - a[1]) / (b[0] - a[0])) * wide);
  return (2 * t ** 3 - 3 * t ** 2 + 1) * from[1] + (t ** 3 - 2 * t ** 2 + t) * leaves + (3 * t ** 2 - 2 * t ** 3) * to[1] + (t ** 3 - t ** 2) * comes;
}

/** A mountain: a brush lying on its side goes up and down again. Its tip draws the ridge, and under that its hairs part; the mountain itself is left to the paper. */
export const mountain = {
  pigment: ['--pigment-umber', '--ink-2'],
  draw(width, height) {
    const noise = noiseOf(77);
    const [foot, most] = [height - 10, height - 26];
    const columns = new Map();
    const columnAt = (x) => {
      if (!columns.has(x)) {
        const u = x / width;
        const high = most * heightAt(u);
        const slope = (most * (heightAt(u + 0.004) - heightAt(u - 0.004))) / (0.008 * width);
        columns.set(x, { u, top: foot - high + 3 * (noise(x / 17, 2) - 0.5) + 1.2 * (noise(x / 4, 3) - 0.5), lean: 1 / Math.hypot(1, slope), broad: (9 + high * 0.27) * (0.3 + 0.7 * ramp(u, 0.015, 0.12)) });
      }
      return columns.get(x);
    };
    return (x, y) => {
      const { u, top, lean, broad } = columnAt(x);
      const under = (y - top) * lean;
      if (under < -1.5 || under > broad * 1.4) return NONE;
      const along = x / lean;
      const holds = 0.3 * noise(under / 9 + 40, along / 120) + 0.42 * noise(under / 2.6 + 90, along / 90) + 0.28 * noise(under / 1 + 160, along / 60);
      const tooth = 0.6 * noise(x / 1.8 + 300, y / 1.4) + 0.4 * noise(x / 5 + 400, y / 4) - 0.5;
      const dry = 0.02 + 0.66 * ramp(under / broad, 0.1, 1.25) + 0.2 * ramp(u, 0.55, 0.9) + 0.5 * ramp(u, 0.86, 0.985) + 0.9 * (1 - ramp(u, 0.004 + 0.02 * noise(under / 1.4, 8), 0.05));
      const lies = ramp(holds + 0.3 * tooth - dry, -0.04, 0.13) * ramp(under + 0.8 * tooth, -0.6, 0.8);
      return [lies * (0.62 + 0.22 * Math.exp(-under / 9)), clamp(0.35 + 0.5 * Math.exp(-under / 12) + 0.4 * (holds - 0.5))];
    };
  },
};
