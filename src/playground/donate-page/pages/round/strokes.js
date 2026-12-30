import { ramp } from '#components/ink/pigment.js';

/** A hill: 0 at both sides, 1 at `at`. */
const hill = (u, at, wide) => Math.exp(-(((u - at) / wide) ** 2));

/**
 * The page's ring, painted with one stroke (brushRing.js). It is put down at the left, heavy, goes over the top through what one can give to, down the right side,
 * and comes to the one who gives as it begins to dry; what is left of its ink closes the ring.
 */
export const LARGE = {
  seed: 11,
  from: -83,
  turn: 346,
  breadth: 0.031,
  pace: 1050,
  press: (u) => 0.5 + 0.5 * hill(u, 0.02, 0.09) + 0.34 * hill(u, 0.6, 0.16) + 0.1 * hill(u, 0.36, 0.06) - 0.12 * ramp(u, 0.8, 1),
  dry: (u) => -0.12 + 0.3 * ramp(u, 0.02, 0.4) + 0.14 * ramp(u, 0.5, 0.75) + 0.3 * ramp(u, 0.72, 1),
};

/** A phone's ring, round one photograph. */
export const SMALL = {
  seed: 5,
  from: -128,
  turn: 342,
  breadth: 0.058,
  pace: 520,
  press: (u) => 0.54 + 0.46 * hill(u, 0.03, 0.1) + 0.3 * hill(u, 0.55, 0.2) - 0.14 * ramp(u, 0.8, 1),
  dry: (u) => -0.1 + 0.3 * ramp(u, 0.04, 0.45) + 0.38 * ramp(u, 0.6, 1),
};
