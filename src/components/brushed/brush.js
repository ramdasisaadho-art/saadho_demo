/*
  A stroke of the dry brush our icons are drawn with, as long as the words it lies behind. The brush is a row of hairs, and each leaves a
  sliver of its own: together they cover, at the edges and towards the end they part, run dry and splinter. Where the brush went twice there
  is a touch of gold. No two strokes are alike, and each is the same every time (its seed), so nothing jumps when it is drawn again.
*/

/** Numbers from 0 to 1 that are the same for the same seed. */
function chanceFrom(seed) {
  let n = Math.imul(seed + 1, 2654435761) >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const polygon = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/**
 * width, height: of the stroke, px, with both its ends;  seed: which one
 * tail: over how much of its end the hairs leave the paper, px
 * dry: [at its start, at its end], 0 to 1: how much the paint has run out
 * hairs: how many; as its height asks for, if left out
 * Gives { paint, gold }: the stroke, and what it is where the brush went twice; paths in a box of that width and height.
 */
export function strokeOf({ width, height, seed, tail = Math.min(height * 1.6, width * 0.4), dry = [0.02, 0.3], hairs = Math.max(3, Math.round(height / 2.3)) }) {
  const chance = chanceFrom(seed);
  const between = (from, to) => from + (to - from) * chance();
  const pitch = height / hairs;
  // The hand: never quite level, never quite straight
  const [slope, wave, phase] = [between(-0.07, 0.07) * height, between(0.02, 0.045) * height, between(0, 6)];
  const hand = (x) => slope * (x / width - 0.5) * 2 + wave * Math.sin(phase + (x / width) * 3.4);
  const drynessAt = (x) => dry[0] + (dry[1] - dry[0]) * (x / width) ** 1.8;

  /** What one hair leaves from a to b: broad where it is put down, a splinter where it goes. */
  const sliver = (a, b, y, thick) => {
    const [down, off] = [Math.min(between(1, height * 0.3), (b - a) * 0.3), Math.min(between(height * 0.3, height * 1.5), (b - a) * 0.6)];
    const xs = [];
    for (let x = a + down; x < b - off; x += between(26, 74)) xs.push(x);
    xs.push(b - off);
    const side = (sign) => xs.map((x) => [x, y + hand(x) + (sign * thick * between(0.8, 1.2)) / 2]);
    return polygon([[a, y + hand(a) + thick * between(-0.3, 0.3)], ...side(-1), [b, y + hand(b) + thick * between(-0.4, 0.4)], ...side(1).reverse()]);
  };

  let paint = '';
  for (let i = 0; i < hairs; i++) {
    const y = pitch * (i + 0.5);
    // The outer hairs hold less paint, and come down later
    const out = Math.min(i, hairs - 1 - i);
    const thirst = [0.2, 0.05][out] ?? 0;
    const end = width - tail * (between(0, 1) * 0.85 + (out === 0 ? 0.15 : 0));
    const thick = pitch * between(1.12, 1.5);
    let from = between(0, height * 0.22) + (out === 0 ? between(0, height * 0.5) : 0);
    let x = from;
    while (x < end) {
      x += between(24, 80);
      if (x >= end || chance() < drynessAt(x) + thirst) {
        const to = Math.min(x, end);
        if (to - from > 5) paint += sliver(from, to, y, thick);
        // Dry for a while, the longer the drier
        from = x += between(4, 12 + 70 * drynessAt(x));
      }
    }
  }

  let gold = '';
  // (at its edges: through the middle of the letters it would strike them out)
  for (const share of height > 8 ? [0.12, 0.8, 0.9] : [0.6]) {
    const long = Math.min(width * between(0.2, 0.5), height * between(4, 11));
    const from = between(0.02, 0.9) * Math.max(0, width - tail - long);
    gold += sliver(from, from + long, height * (share + between(-0.04, 0.04)), Math.max(0.8, height * between(0.035, 0.075)));
  }
  return { paint, gold };
}
