import { ramp } from '#components/ink/pigment.js';

/** A hill: 0 at both sides, 1 at `at`. */
const hill = (u, at, wide) => Math.exp(-(((u - at) / wide) ** 2));

/**
 * The page's ring, painted with one stroke (brushRing.js). It is put down at the left, heavy, goes over the top through what one can give to, down the right side,
 * and comes to the one who gives as it begins to dry; what is left of its ink closes the ring.
 */
const STROKE = {
  from: -85,
  turn: 350,
  press: (u) => 0.46 + 0.54 * hill(u, 0.02, 0.09) + 0.4 * hill(u, 0.6, 0.15) + 0.12 * hill(u, 0.36, 0.06) - 0.06 * ramp(u, 0.8, 1),
  dry: (u) => -0.16 + 0.26 * ramp(u, 0.02, 0.42) + 0.12 * ramp(u, 0.5, 0.75) + 0.3 * ramp(u, 0.72, 1),
};

export const LARGE = { ...STROKE, seed: 11, breadth: 0.034, pace: 1050 };

/** On a phone the first screen and the section have each its own. The first begins over the title, which goes from side to side. */
export const FIRST = { ...STROKE, from: -66, turn: 328, seed: 5, breadth: 0.042, pace: 620 };
export const SECOND = { ...STROKE, seed: 17, breadth: 0.044, pace: 620 };
