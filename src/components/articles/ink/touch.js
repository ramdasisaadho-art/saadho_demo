/*
  One touch of a large, full brush, as outlines for an <svg>. A touch lies between two edges, the outer and the inner, both going from its foot, where the
  brush is set down, to its tip, where it is lifted. The hairs lie between them, so its outline is as clean as the edges are. It is one even paint
  until the hairs begin to part.

  All of it comes from `seed`: the same seed paints the same touch. Nothing here knows of the page.
*/

const chance = (seed, i) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (x, from = 0, to = 1) => Math.min(to, Math.max(from, x));
const smooth = (t) => t * t * (3 - 2 * t);
const ramp = (x, from, to) => smooth(clamp((x - from) / (to - from)));
/** From one whole number to the next, gently: 0 to 1. */
const drift = (seed, x) => {
  const i = Math.floor(x);
  return chance(seed, i) + (chance(seed, i + 1) - chance(seed, i)) * smooth(x - i);
};

/** (s) => the point there, s from 0 to 1 along a line of curves: where it begins, then for each [towards, from where, to], as SVG's C has them. */
const along = ([from, ...curves]) => (s) => {
  const which = Math.min(curves.length - 1, Math.floor(s * curves.length));
  const t = s * curves.length - which;
  const [b, c, d] = curves[which];
  const a = which ? curves[which - 1][2] : from;
  return [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);
};

const written = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/**
 * outer, inner  its edges: (s) => [x, y], s from 0, the foot, to 1, the tip
 * seed          which touch
 * parts         from where on its hairs part, 0 to 1; 1: never, it is solid to its tip
 * hairs         how many there are
 * gold          where a little gold went in: [[from, to] across, 0 (outer) to 1, [from, to] along]
 * Gives { body, thin, gold }, each the `d` of a path: thin is where the paper is seen between two hairs.
 */
function touch({ outer: outside, inner: inside, seed, parts = 0.6, hairs = 30, gold }) {
  // No hand draws an even curve: each edge gives way a little, but at its two ends
  const byHand = (edge, mine) => (s) => edge(s).map((n, i) => n + 2.6 * Math.sin(Math.PI * s) * (drift(mine + i, s * 7) - 0.5));
  const [outer, inner] = [byHand(outside, seed + 40), byHand(inside, seed + 50)];
  const at = (v, s) => {
    const [[ax, ay], [bx, by]] = [outer(s), inner(s)];
    return [ax + (bx - ax) * v, ay + (by - ay) * v];
  };
  /** One hair from s to s, so thick at each place as a share of the room it has. */
  const hair = (v, from, to, thick, room) => {
    const steps = 22;
    const run = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
    const side = (which) => run.map((s) => at(v + which * room * thick(s), s));
    return written([...side(-1), ...side(1).reverse()]);
  };

  const steps = 72;
  const until = Array.from({ length: steps + 1 }, (_, i) => (Math.min(1, parts + 0.01) * i) / steps);
  const drawn = [written([...until.map(outer), ...until.map(inner).reverse()])];
  if (parts < 1) {
    for (let h = 0; h < hairs; h++) {
      const v = (h + 0.5) / hairs;
      const tuft = drift(seed + 5, h * 0.36);
      // The middle of the brush holds its ink longest
      const middle = 1 - Math.abs(2 * v - 1) ** 2;
      const holds = parts + (1 - parts) * (0.05 + 0.5 * tuft + 0.25 * middle + 0.1 * chance(seed + 1, h));
      const lifts = Math.min(1, holds + (1 - parts) * (0.24 + 0.4 * chance(seed + 2, h)));
      const thick = (s) => (0.74 - 0.5 * ramp(s, holds - 0.1 * (1 - parts), holds + 0.2 * (1 - parts))) * (1 - ramp(s, lifts - 0.3 * (1 - parts), lifts)) + 0.02;
      drawn.push(hair(v, parts, lifts, thick, 1 / hairs));
    }
  }

  const [across, on] = gold || [];
  const many = 7;
  const golden = gold && Array.from({ length: many }, (_, h) => {
    const v = across[0] + ((across[1] - across[0]) * (h + 0.5)) / many;
    const [from, to] = [on[0] + 0.1 * chance(seed + 8, h), on[1] - 0.16 * chance(seed + 9, h)];
    const thick = (s) => (0.3 + 0.35 * chance(seed + 7, h)) * ramp(s, from - 0.01, from + 0.12) * (1 - ramp(s, to - 0.2, to));
    return hair(v, from, to, thick, (across[1] - across[0]) / many);
  });
  // They part first in a few narrow slits, on the way to the tip
  const thin = parts < 1 ? Array.from({ length: 4 }, (_, h) => {
    const [from, to] = [parts - 0.16 * chance(seed + 11, h), parts + 0.3];
    return hair(0.16 + 0.2 * (h + 0.8 * chance(seed + 13, h)), from, to, (s) => 0.5 * ramp(s, from, from + 0.15) * (1 - ramp(s, to - 0.12, to)), 0.016);
  }) : [];
  return { body: drawn.join(''), thin: thin.join(''), gold: golden?.join('') };
}

/** The two edges of a touch, each a line of curves (along). */
export const between = (outer, inner) => ({ outer: along(outer), inner: along(inner) });

/** A touch as GreatMark.jsx takes it, in a room of its own size: { width, height, body, thin, gold }. how: what touch() takes */
export const painted = (width, height, how) => ({ width, height, ...touch(how) });
