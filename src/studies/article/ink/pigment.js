/*
  Ink as it lies on paper, worked out grain by grain: for each point of a small picture, how much pigment is there and when it came. A brush
  is a row of hairs that run dry one by one, and the paper's tooth keeps the last of the ink; what is wet spreads, and dries darkest at its
  edge. All of it comes from a seed: the same seed gives the same mark. Nothing here knows of the page; InkMark.jsx puts it there.
*/

const smooth = (t) => t * t * (3 - 2 * t);
export const clamp = (x, from = 0, to = 1) => Math.min(to, Math.max(from, x));
/** From 0 to 1 while x goes from one place to another, softly at both. */
export const ramp = (x, from, to) => smooth(clamp((x - from) / (to - from)));

/** Unevenness: a number from 0 to 1 for a place, gently from one whole number to the next. */
export function noiseOf(seed) {
  const at = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed + 1, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  return (x, y = 0) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [s, t] = [smooth(x - i), smooth(y - j)];
    const over = at(i, j) + (at(i + 1, j) - at(i, j)) * s;
    const under = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * s;
    return over + (under - over) * t;
  };
}

/** A hand: hand(from, to) gives a number between them, another one at each call, the same ones for the same seed. */
export function handOf(seed) {
  const noise = noiseOf(seed + 900);
  let i = 0;
  return (from, to) => from + (to - from) * noise((i += 7), 3);
}

/**
 * One stroke of a brush. Gives (u, along, v, half) => how much ink lies there: u, 0 to 1 along its way; along, the same in px; v, -1 to 1
 * across; half, half its breadth there in px.
 * dry(u)  how far the ink has run out: under 0 the brush is full, at 1 the last hairs leave the paper
 * hair    how broad a hair is, px
 * nose    how round it is set down: 0 (flat) to 1 (as a round brush)
 */
export function strokeOf(seed, { dry, hair = 0.9, nose = 0.8 }) {
  const noise = noiseOf(seed);
  return (u, along, v, half) => {
    if (u < 0 || u > 1 || Math.abs(v) > 1.2) return 0;
    const across = v * half;
    const tuft = noise(across / (hair * 3.1) + 200, along / 120);
    const holds = 0.62 * noise(across / hair + 100, along / 85) + 0.38 * tuft;
    const tooth = noise(along / 3.4 + 400, across / 0.7) + 0.5 * noise(along / 1.1 + 500, across / 0.8) - 0.75;
    const outer = 0.22 * ramp(Math.abs(v), 0.55, 1);
    const wet = ramp(holds + 0.3 * tooth - dry(u) - outer, -0.02, 0.15);
    // Its edge gives way to the paper; and where it is set down no two hairs begin together
    const edge = ramp(half - Math.abs(across) - 0.9 * noise(along / 9, v < 0 ? 600 : 700) - 0.5 * tooth, -0.45, 0.55);
    const sets = half * nose * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, v * v)))) + 2.4 * tuft;
    const begins = ramp(along - sets, -0.4, 0.9);
    // Fuller here and there, and where the brush first stood
    const lies = 0.62 + 0.3 * noise(along / 22 + 800, across / 3) + 0.3 * Math.exp(-along / (half * 1.6));
    return clamp(wet * edge * begins * lies);
  };
}

/**
 * Something wet that has dried. Gives (inside, x, y) => how much pigment lies there: inside is how far within its edge a point is, px.
 * body   how much is left in the middle
 * rim    how much more where it dried, at the edge
 * creeps how far the wet went into the paper past where it was put, px
 * rough  how torn its edge is: 0 (a soft line) to 1 (every fibre drew some)
 */
export function wetOf(seed, { body, rim, creeps = 2, rough = 0.4 }) {
  const noise = noiseOf(seed);
  return (inside, x, y) => {
    const far = inside + creeps * (1.4 * (noise(x / 9, y / 9) - 0.5) + rough * (noise(x / 2.8 + 90, y / 2.8) + 0.5 * noise(x / 1.1 + 180, y / 1.1) - 0.75));
    if (far < -0.6) return 0;
    const cloud = 0.62 + 0.55 * noise(x / 13 + 300, y / 8) + 0.2 * (noise(x / 1.2 + 500, y / 1.2) - 0.5);
    // (Not all the way round: here it stood and dried, there it had gone before)
    const dried = Math.exp(-(((far - 0.7) / 0.9) ** 2)) * (0.12 + 1.1 * ramp(noise(x / 15 + 700, y / 11), 0.3, 0.8)) + 0.4 * Math.exp(-Math.max(0, far) / 2.6);
    return clamp(ramp(far, -0.5, 0.5) * (body * cloud + rim * dried));
  };
}
