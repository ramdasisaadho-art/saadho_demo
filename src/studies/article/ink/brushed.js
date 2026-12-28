import { clamp, noiseOf, ramp } from '#components/articles/ink/pigment.js';

/*
  A full brush by its outline: what lies inside is one even paint, and only where the brush leaves the paper does it part into a few broad
  tufts. The outline is a closed line of points, so any shape a hand can make will do (shapes.js). The size of the grain is always the same.
*/

const NONE = [0, 0];
const PIECES = 26;
/** About how broad a tuft is, px. */
const TUFT = 30;

/** A closed line through curves: where it begins, then for each [towards, from where, to], as SVG's C has them. Gives its points. */
export function lineOf(from, ...curves) {
  const points = [];
  let [x, y] = from;
  for (const [[ax, ay], [bx, by], [toX, toY]] of curves) {
    for (let k = 0; k < PIECES; k++) {
      const s = k / PIECES;
      const [p, q, r, t] = [(1 - s) ** 3, 3 * (1 - s) ** 2 * s, 3 * (1 - s) * s * s, s ** 3];
      points.push([p * x + q * ax + r * bx + t * toX, p * y + q * ay + r * by + t * toY]);
    }
    [x, y] = [toX, toY];
  }
  return points;
}

/** (x, y) => how far within the outline a point is, px; under 0 outside it. Worked out only where it is asked for. */
function withinOf(outline, net, [left, top, across]) {
  const toEdge = (x, y) => {
    let [least, isIn] = [Infinity, false];
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [ax, ay] = outline[i];
      const [bx, by] = outline[j];
      const [ex, ey] = [bx - ax, by - ay];
      const s = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
      const [dx, dy] = [x - ax - s * ex, y - ay - s * ey];
      least = Math.min(least, dx * dx + dy * dy);
      if (ay > y !== by > y && x < ax + ((y - ay) * ex) / ey) isIn = !isIn;
    }
    return (isIn ? 1 : -1) * Math.sqrt(least);
  };
  const wide = Math.ceil(across / net) + 2;
  const known = new Map();
  const at = (i, j) => {
    const key = j * wide + i;
    if (!known.has(key)) known.set(key, toEdge(left + i * net, top + j * net));
    return known.get(key);
  };
  return (x, y) => {
    const [i, j] = [Math.floor((x - left) / net), Math.floor((y - top) / net)];
    const [s, t] = [(x - left) / net - i, (y - top) / net - j];
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
  };
}

/** Where the brush leaves the paper (leaves, below): (x, y) => [how much of the paint is there, how far it has gone], each 0 to 1. */
function partsOf({ from, to, broad, slants = 0, keeps = 0 }, noise) {
  const [way, off] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(way, off);
  return (x, y) => {
    const [dx, dy] = [x - from[0], y - from[1]];
    const side = (dy * way - dx * off) / long;
    const along = (dx * way + dy * off) / long + slants * side;
    const far = clamp(along / long);
    // A tuft keeps its place in the brush, however narrow that has become
    const v = side / (broad[0] + (broad[1] - broad[0]) * far);
    // (what is beside the brush's end is still its body)
    const gone = far * (1 - ramp(Math.abs(v), 1.05, 1.6)) * (1 + Math.min(0, keeps) * v ** 4);
    if (gone === 0) return [1, 0];
    const hair = v * broad[0];
    const tuft = 0.74 * ramp(noise(hair / TUFT + 300, gone * 0.5), 0.12, 0.88) + 0.2 * noise(hair / 10 + 400, gone * 0.8) + 0.06 * noise(hair / 2.2 + 500, gone * 2);
    const longer = 0.7 * gone * Math.max(0, keeps) * Math.max(0, 1 - Math.abs(v));
    // Between two tufts it opens early, in a narrow slit
    const slit = 0.55 * ramp(1 - Math.abs(2 * noise(hair / 15 + 600, gone * 0.6) - 1), 0.8, 1) * ramp(gone, 0.08, 0.6);
    const tooth = noise(along / 9 + 700, side / 1.3) * 0.6 + noise(along / 2 + 800, side / 1.2) * 0.4 - 0.5;
    return [ramp(tuft + longer - slit + 0.26 * gone * tooth - 0.04 - 0.9 * gone, -0.02, 0.04), gone];
  };
}

/**
 * outline  the shape, a closed line of points, px
 * leaves   where the brush leaves the paper: { from, to, broad, slants, keeps }. Between those two points it parts into tufts; broad is half its breadth
 *          at the one and at the other, px (they draw together with it); slants, how much sooner it leaves below than above, as a share of
 *          that; keeps, how much longer its middle holds on, up to 1 for a tip that
 *          stays sharp; under 0, down to -1, its two sides stay whole
 *          (without it, it is solid to its very tip)
 * loose    how much its edge gives way to the hand: 1, or less for something small
 * net      how far apart the points are at which the way to the edge is worked out, px: between them it is even enough
 * seed     which stroke
 * box      [left, top, width] of the picture, px
 * Gives (x, y) => [how much paint lies there, how much of that is its dried rim], each 0 to 1.
 */
export function brushed({ outline, leaves, loose = 1, net = 5, seed, box }) {
  const noise = noiseOf(seed);
  const within = withinOf(outline, net, box);
  const parts = leaves && partsOf(leaves, noise);
  return (x, y) => {
    const near = within(x, y);
    if (near < -4) return NONE;
    // The edge gives way a little to the hand, and to the paper
    const inside = near + loose * (3.2 * (noise(x / 64, y / 64) - 0.5) + 1.1 * (noise(x / 13 + 40, y / 13) - 0.5)) + 0.7 * (noise(x / 1.6 + 80, y / 1.6) - 0.5);
    const lies = ramp(inside, -0.7, 0.8);
    if (lies < 0.01) return NONE;
    const [holds, gone] = parts ? parts(x, y) : [1, 0];
    const rim = 0.62 * Math.exp(-(((inside - 1.4) / 1.6) ** 2)) * ramp(noise(x / 60 + 900, y / 40), 0.25, 0.8) + 0.3 * Math.exp(-Math.max(0, inside) / 5);
    return [lies * holds, rim * (1 - ramp(gone, 0, 0.4))];
  };
}
