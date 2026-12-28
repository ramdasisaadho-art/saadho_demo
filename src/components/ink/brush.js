/*
  A stroke of the logo's dry brush, worked out for the room it is to fill, so that a short one and a long one are painted with the same
  hairs and none is stretched. The brush is a row of hairs. Each has its own ink: full at first, so that they run together, and used up on
  the way, some sooner than others: then the paper is seen between them, and at last a few go on alone.

  All of it comes from `seed`: the same seed paints the same stroke. Nothing here knows of the page.
*/

/** A number from 0 to 1 for a place, always the same one. */
const chance = (seed, i) => {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (x, from = 0, to = 1) => Math.min(to, Math.max(from, x));
/** From 0 to 1 while x goes from one place to another. */
const ramp = (x, from, to) => smooth(clamp((x - from) / (to - from)));

/** The same, gently from one place to the next: -1 to 1. */
const drift = (seed, x) => {
  const i = Math.floor(x);
  return 2 * (chance(seed, i) + (chance(seed, i + 1) - chance(seed, i)) * smooth(x - i)) - 1;
};

const at = (n) => Math.round(n * 10) / 10;

/** One hair's way as an outline: along one side of it and back along the other. */
const outline = (run) => {
  const side = (which) => run.map(({ x, y, nx, ny, half }) => `${at(x + which * nx * half)} ${at(y + which * ny * half)}`);
  return `M${[...side(-1), ...side(1).reverse()].join('L')}Z`;
};

/**
 * The outlines of a stroke, as the `d` of one path.
 * line(s)     where the middle of the brush is, s from 0 to 1 along its way: [x, y]
 * length      how long that way is, px
 * breadth(s)  how broad the brush lies there, px
 * seed        which stroke
 * ink         how full the brush is: 1, or less for one that is dry from the start
 * dries       from where on its ink runs out, 0 to 1;  uses: how much of it is used up from there to the end
 * from, to    which of its hairs, -1 to 1 across: the second pass of a brush has only a few
 * hair        how far apart they are, px
 * ragged      how unevenly it is set down, px
 * after       how far from its beginning it is set down, px: a pass that lies on another
 * parts       how much its hairs part as it runs out, 0 to 1: at 1 each runs out at a place of its own, some at once and a few at the very end,
 *             and those above later than those below. At 0 all of them grow thin together
 * uneven      how unevenly its hairs stand, 0 to 1
 * edges       how much less ink the hairs at both its edges hold
 * tuft        how broad the tufts are that its hairs stand in, px: each holds more ink or less, and goes on longer or not
 * streak      how long the hairs hold together, and let go, px
 * weight      how thick each hair is: 1, where they run together
 * nose        how round it is set down: 0 (all hairs at once) to 1 (as the half of a circle)
 * only        no more of it than what lies between these two places, 0 to 1: a long way is painted piece by piece, and the pieces fit
 * steps       how many places along its way are looked at; as its length asks for, if left out
 */
export function stroke({ line, length, breadth, seed, ink = 1, dries = 0.6, uses = 1.15, parts = 0, uneven = 0, edges = 0.24, tuft: tufts = 11, from = -1, to = 1, hair = 3, nose = 0.7, ragged = 5, after = 0, streak = 70, weight = 1, only, steps = clamp(Math.round(length / 10), 14, 84) }) {
  const widest = Math.max(breadth(0.2), breadth(0.5), breadth(0.8));
  const hairs = Math.max(3, Math.round((widest * (to - from)) / 2 / hair));
  const place = (s) => {
    const [x, y] = line(s);
    const [ax, ay] = line(Math.max(0, s - 0.01));
    const [bx, by] = line(Math.min(1, s + 0.01));
    const far = Math.hypot(bx - ax, by - ay) || 1;
    return { s, x, y, nx: -(by - ay) / far, ny: (bx - ax) / far, half: breadth(s) / 2 };
  };
  const way = Array.from({ length: steps + 1 }, (_, i) => place(i / steps));
  const px = 1 / length;

  const drawn = [];
  for (let h = 0; h < hairs; h++) {
    const v = from + ((h + 0.5 + uneven * (chance(seed + 9, h) - 0.5)) / hairs) * (to - from);
    const mine = seed * 97 + h;
    const edge = ramp(Math.abs(v), 0.8, 1);
    // Hairs hold their ink in tufts, and those at the edges hold less
    const tuft = 0.5 + 0.5 * drift(seed + 5, (h * hair) / tufts);
    const holds = ink * (0.42 + 0.38 * tuft + 0.3 * chance(seed + 1, h)) - edges * edge * chance(seed + 4, h);
    // Set down as a round brush is, and lifted unevenly
    const sets = ((widest / 2) * nose * (1 - Math.sqrt(1 - v * v)) + ragged * (0.6 * tuft + chance(seed + 2, h) ** 2) + after * (1 + chance(seed + 6, h))) * px;
    const lifts = 1 - (0.02 + 0.13 * chance(seed + 3, h) * (1 - 0.6 * tuft)) * Math.min(1, widest * 3 * px + 0.25);
    // Where its ink begins to run out, and where it is gone
    const alone = parts * (1 - dries) * clamp(0.25 * tuft + 0.8 * chance(seed + 8, h) ** 1.5 - 0.14 * v);
    const [thins, gone] = [dries + alone, parts ? dries + alone + 0.45 * (1 - dries) : 1.08];
    let run = [];
    const end = () => {
      if (run.length > 1) drawn.push(outline(run));
      run = [];
    };
    // Its own beginning and end stand between the steps all of them share
    const own = [sets, sets + 2 * px, sets + 7 * px, lifts - 12 * px, lifts].map(place);
    let mineToo = [...own, ...way.filter(({ s }) => s > sets + 7 * px && s < lifts - 12 * px)].sort((one, other) => one.s - other.s);
    if (only) {
      // (each hair is parted at a place of its own, so that no seam is seen)
      const parted = (s, i) => (s <= 0 || s >= 1 ? s : s + 34 * (chance(seed + 7 + i, h) - 0.5) * px);
      const [a, b] = only.map((s) => parted(s, Math.round(s * 1000)));
      mineToo = [...[a, b].filter((s) => s > sets && s < lifts).map(place), ...mineToo.filter(({ s }) => s >= a && s <= b)].sort((one, other) => one.s - other.s);
    }
    for (const { s, x, y, nx, ny, half } of mineToo) {
      const used = uses * ramp(s, thins, gone);
      const left = holds + (0.26 + 0.2 * edge) * drift(mine, (s * length) / streak) + 0.1 * drift(mine + 0.5, (s * length) / 17) - used;
      const full = clamp(left * 3.4) * clamp(0.35 + (s - sets) / (7 * px)) * (0.12 + 0.88 * clamp((lifts - s) / (12 * px)));
      if (full < 0.07) {
        end();
        continue;
      }
      const across = v * half + (1.1 + 1.4 * edge) * drift(mine + 0.25, (s * length) / 90);
      // Pressed together where the brush is narrower
      const thick = Math.max(0.3, ((half * (to - from)) / hairs) * (0.25 + 1.35 * full) * 0.5 * weight);
      run.push({ x: x + nx * across, y: y + ny * across, nx, ny, half: thick });
    }
    end();
  }
  return drawn.join('');
}
