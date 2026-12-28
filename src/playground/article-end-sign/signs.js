import { clamp, noiseOf, ramp } from '#components/articles/ink/pigment.js';

/* The small signs that close an article, each one touch or one movement of a brush full of ink (Painting.jsx). Sizes are those of the box, px. */

const NONE = [0, 0];
const TURN = 2 * Math.PI;
const PIGMENT = ['--clay-500', '--clay-700'];
/** They are small, and looked at closely: so many points to a px. */
const FINE = 3;

/** Where ink lies, by how far within its edge a point is: whole, with one clean outline. deep: how dark it dried there. */
const ink = (inside, deep) => [0.96 * ramp(inside, -0.4, 0.5), clamp(deep + 0.22 * Math.exp(-Math.max(0, inside) / 1.3))];

/** One round touch: the brush comes down from the upper left, its tip first, and its belly is pressed out into a round. */
export const fullStop = {
  fine: FINE,
  pigment: PIGMENT,
  draw(width, height) {
    const noise = noiseOf(17);
    const size = Math.min(width, height) / 2 - 3;
    return (x, y) => {
      const [a, b] = [x - width / 2 - 0.6, y - height / 2 - 0.6];
      const far = Math.hypot(a, b);
      if (far > size + 5) return NONE;
      const angle = Math.atan2(b, a);
      // From where its tip came down
      const off = Math.atan2(Math.sin(angle + 0.7 * Math.PI), Math.cos(angle + 0.7 * Math.PI));
      const reach = size * (1 + 0.04 * Math.cos(2 * (angle - 0.6)) + 0.012 * Math.cos(3 * angle + 1)) + 1.5 * Math.exp(-((off / 0.34) ** 2)) - 0.4 * Math.exp(-(((off - 0.8) / 0.45) ** 2));
      // What is wet gathers at the lower right, where the brush was lifted
      const gathers = ramp((a + b) / size, -1.1, 1.3);
      return ink(reach - far, 0.12 + 0.58 * gathers + 0.24 * (noise(x / 7, y / 7) - 0.5));
    };
  },
};

/** From where the circle is drawn, clockwise from three o'clock: low, a little to the left. CSS uncovers it from there (open-turn.css). */
const SETS_OUT = 0.31 * TURN;
/** How far round it goes. */
const GOES = 0.95;

/** A small circle left open, in one turn: pressed as it is set down, lighter as it goes, and its last hairs part. */
export const openTurn = {
  fine: FINE,
  pigment: PIGMENT,
  draw(width) {
    const noise = noiseOf(31);
    const size = width / 2 - 5.5;
    const middleAt = (u) => size * (1.02 - 0.09 * u + 0.05 * Math.sin(u * 5.2));
    const halfAt = (u) => 3.7 - 1.9 * ramp(u, 0.01, 0.26) + 1.3 * ramp(u, 0.35, 0.62) - 1.3 * ramp(u, 0.7, GOES);
    const start = [Math.cos(SETS_OUT) * middleAt(0), Math.sin(SETS_OUT) * middleAt(0)];
    return (x, y) => {
      const [a, b] = [x - width / 2, y - width / 2];
      const far = Math.hypot(a, b);
      const u = (((Math.atan2(b, a) - SETS_OUT) / TURN) % 1 + 1) % 1;
      const half = halfAt(u);
      const v = (far - middleAt(u)) / half;
      // Set down round, and a little slanting, as a brush held in the right hand is
      const [p, q] = [a - start[0], b - start[1]];
      const [back, out] = [p * Math.sin(SETS_OUT) - q * Math.cos(SETS_OUT), p * Math.cos(SETS_OUT) + q * Math.sin(SETS_OUT)];
      const cap = halfAt(0) - Math.sqrt(back ** 2 - 0.4 * back * out + out ** 2);
      let inside = -1;
      if (Math.abs(v) < 1.4) {
        const lock = noise(v * 2.6 + 20, 3);
        const ends = GOES - 0.17 * lock - 0.05 * v ** 2;
        const along = (ends - u) * TURN * size;
        // The last hairs part: between them the paper shows
        const parts = 1.5 * ramp(u, 0.72, 0.9) * ramp(noise(v * 3.4 + 50, u * 3), 0.5, 0.72);
        inside = Math.min(half * (1 - Math.abs(v)) + 0.5 * (noise(u * 11, v < 0 ? 5 : 8) - 0.5), along * 0.4) - parts;
      }
      return ink(Math.max(inside, cap), 0.62 - 0.42 * ramp(u, 0.1, 0.9) * (1 - ramp(u, GOES, 1)) + 0.2 * (noise(x / 6, y / 6) - 0.5));
    };
  },
};

/**
 * One upright stroke, from above down: a slanting head, an even body, and a foot that leaves the paper little by little.
 * from, to: where it begins and ends, px;  bends: to which side, px
 */
const upright = (seed, { from, to, bends }) => ({
  fine: FINE,
  pigment: PIGMENT,
  draw(width, height) {
    const noise = noiseOf(seed);
    const end = height - to;
    return (x, y) => {
      const u = clamp((y - from) / (end - from));
      const half = (2.5 - 0.6 * ramp(u, 0, 0.3)) * (1 - 0.95 * ramp(u, 0.45, 1.04));
      const off = x - width / 2 - bends * Math.sin(u * Math.PI) - 0.35 * (noise(y / 17, 2) - 0.5);
      const [side, head] = [half - Math.abs(off), (y - from + 0.6 * off) * 0.86];
      // (its corners are round, as wet ink's are)
      const corner = side < 1.3 && head < 1.3 ? 1.3 - Math.hypot(1.3 - side, 1.3 - head) : Math.min(side, head);
      return ink(Math.min(corner, end - y), 0.6 - 0.35 * u + 0.2 * (noise(x / 4, y / 9) - 0.5));
    };
  },
});

/** The two strokes an old manuscript closes a verse with (॥), no two alike: the last is the longer. */
export const danda = [upright(5, { from: 4, to: 5, bends: 0.6 }), upright(12, { from: 2.5, to: 0.5, bends: -0.5 })];
