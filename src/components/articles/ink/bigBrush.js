import { clamp, noiseOf, ramp } from '#components/ink/pigment.js';

/*
  One stroke of a very large, soft brush, from left to right, grain by grain (pigment.js). It is set down round and full, its edges swell and
  thin as the wrist moves, and where its ink runs out the paper shows between its hairs, in long fine streaks: the "flying white" of
  calligraphy. Its size is that of the box it is for; its hairs and the paper are always as fine.
*/

const NONE = [0, 0];
const MOST_RISE = 38;

/**
 * width, height  the box, px. The stroke fills it from edge to edge, but for what its edges swell
 * full     from where on its ink runs out, px from the left
 * seed     which stroke
 * wet      how full the brush is: 1, or less for one with streaks all along
 * rises    how much higher it ends than it began, as a share of its height;  bends: how far its middle lies over that line, the same.
 *          (It rises no more than MOST_RISE, px: a high one would leave its first words on the paper)
 * lifts    how slanting it leaves the paper: how much sooner its lower edge does, as a share of its height
 * leans    1: its upper edge begins first and leaves last, as when a right hand draws to the right; -1: its lower edge does
 * solid    true: closed and even up to `full`, without a hair to be seen; its hairs part only behind that
 * before   by where its round beginning must be over, px from the left
 * Gives (x, y) => [how much paint lies there, how much of that is its dried rim], each 0 to 1.
 */
export function bigStroke({ width, height, full, seed, wet = 1, rises: rise = 0, bends = 0, lifts = 0.3, leans = 1, solid = false, before = Infinity }) {
  const noise = noiseOf(seed);
  const rises = Math.min(rise, MOST_RISE / height);
  const slack = Math.abs(rises) + Math.abs(bends) * 0.6;
  const most = (height * (1 - slack)) / 2;
  const nose = Math.min(most * 0.6, 34 + most * 0.06, before);
  const swell = Math.min(9, most * 0.12);

  /** What the hand does at a place on its way: where the brush is, how far it reaches up and down. The same for a whole column. */
  const handAt = (x) => {
    const u = x / width;
    const press = 1 - 0.11 * ramp(x, nose * 0.8, nose * 0.8 + width * 0.3) + 0.07 * ramp(u, 0.36, 0.66) - 0.16 * ramp(u, 0.7, 1);
    const wrist = (row) => swell * (1.5 * (noise(x / 210, row) - 0.5) + 0.7 * (noise(x / 68, row + 9) - 0.5)) + 0.8 * (noise(x / 24, row + 20) - 0.5);
    return {
      middle: height * (0.5 - rises * (u - 0.5) + bends * (4 * (u - 0.5) ** 2 - 0.5)),
      up: most * press - swell * 0.7 + wrist(100),
      down: most * press - swell * 0.7 + wrist(200),
    };
  };

  let column = NaN;
  let hand;
  return (x, y) => {
    if (x !== column) [column, hand] = [x, handAt(x)];
    const off = y - hand.middle;
    const reach = off < 0 ? hand.up : hand.down;
    const v = off / reach;
    if (Math.abs(v) > 1.05) return NONE;
    // A hair keeps its place in the brush, however broad that lies
    const hair = v * most;
    // Set down round, and a little slanting, as a brush held in the right hand is
    const begins = nose * (1 - Math.max(0, 1 - Math.abs(v) ** 2.4) ** (1 / 2.4)) + nose * 0.55 * clamp(0.5 + 0.5 * v * leans) ** 1.5 + 2.2 * (noise(hair / 19, 40) - 0.5) + 0.8 * (noise(hair / 3, 41) - 0.5);
    const inside = Math.min(x - begins, reach - Math.abs(off));
    if (inside < -1) return NONE;

    // How much each hair holds: in broad tufts, in fine ones, and one by one
    const tuft = noise(hair / 34 + 300, x / 700);
    const holds = 0.2 * tuft + 0.22 * noise(hair / 10 + 400, x / 640) + 0.32 * noise(hair / 3 + 500, x / 560) + 0.26 * noise(hair / 1.1 + 600, x / 420);
    // The paper's tooth: short, along the way the brush went
    const tooth = noise(x / 3.2 + 700, y / 1.1) * 0.6 + noise(x / 1.2 + 800, y / 1.2) * 0.4 - 0.5;
    // How far the ink has run out: sooner below than above. A solid one begins to only behind `full`, with both its edges
    const low = 0.5 + 0.5 * v * leans;
    const beyond = width - full;
    const from = solid ? full + 0.16 * beyond * (1 - low) : full - 0.25 * beyond * v;
    const ends = width - (solid ? Math.min(height * lifts, 0.4 * beyond) : height * lifts) * low;
    const gone = clamp((x - from) / (ends - (solid ? from : full)));
    const edge = ramp(Math.abs(v), 0.72, 1);
    // (so long as it is solid, no hair shows)
    const parts = solid ? ramp(gone, 0, 0.22) : 1;
    // (and then some of its locks go on much longer than others; to the very end only a few single hairs do)
    const lock = solid ? 0.3 * (tuft - 0.5) * parts * (1 - ramp(gone, 0.5, 0.9)) - 0.07 * ramp(gone, 0.85, 1) : 0;
    const dry = (0.17 + 0.12 * (1 - wet) + (0.1 + 0.06 * (1 - wet)) * edge) * parts + 0.27 * ramp(gone, 0, 0.36) + 0.32 * gone ** 1.7;
    const lies = Math.max(1 - 8 * parts, ramp(holds + (0.1 + 0.24 * gone) * tooth * parts + lock - dry, -0.03, 0.06));
    const amount = lies * ramp(inside + 0.5 * tooth, -0.5, 0.7);
    if (amount < 0.01) return NONE;
    // Its body is calm: only a breath of what the hairs drew, and nothing of it in a solid one
    const near = Math.exp(-Math.max(0, inside) / 7);
    const body = 0.86 + 0.2 * (holds - 0.5) + 0.14 * near;
    const rim = 0.6 * Math.exp(-(((inside - 1.4) / 1.8) ** 2)) * ramp(noise(x / 60 + 900, y / 40), 0.2, 0.8) + 0.42 * near;
    return [clamp(amount * (1 + (body - 1) * parts)), clamp((rim + 0.5 * (0.5 - holds) * parts) * (1 - gone))];
  };
}
