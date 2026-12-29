/*
  When the water comes to each place: worked out once, before it runs, so that drawing it is only asking "is it here yet?" (water.js).

  It starts as a round pool, which lies over a face, and runs out from there. A letter it has come to lets it out on all sides, into paper that takes it here more
  quickly and there more slowly, as real paper does; so no two edges are alike, and nothing of the lines the letters stood in is seen in it. It runs down more
  easily than sideways: letters under each other find each other as soon as those side by side, or each line would become a bar of its own.

  No face is ever cut by an edge for long: it has a pool of its own, comes all at once out of the paper, pale at first, and no arm runs over it before.
*/

// Sideways, against down
const SIDEWAYS = 1.7;
// How long the way through the sentence is, against the way out of a letter by its own size
const THROUGH = 0.62;
const OUT = 0.3;
// How unlike the paper is, from place to place
const UNEVEN = 1;
// How far its pace is evened out (paced)
const EVEN = 0.8;
// The longest that a hole stays open once it is one (closeHoles)
const HOLE = 0.035;
// So near the edge of the whole, in letters' sizes, the water is drawn to it: no strip of paper is left beside the lines
const EDGE = 0.75;
// How long a pool takes from its middle to its rim, and when, after the first, the letters begin to let the water out
const POOL = 0.04;
const RUNS = 0.05;

/** A number for a place that is always the same one: 0 to 1. */
const grain = (x, y, seed) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const soft = (t) => t * t * (3 - 2 * t);

/** Clouds: 0 to 1, soft from place to place. */
function cloud(x, y, seed) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [soft(x - i), soft(y - j)];
  const over = grain(i, j, seed) * (1 - u) + grain(i + 1, j, seed) * u;
  const under = grain(i, j + 1, seed) * (1 - u) + grain(i + 1, j + 1, seed) * u;
  return over * (1 - v) + under * v;
}

/** Goes over the places from all four corners, until each knows the quickest way to it: at[i] is when it is reached, slow[i] how long it takes to cross. */
function reach(at, slow, w, h, sideways) {
  for (let round = 0; round < 8; round += 1) {
    const [right, down] = [round & 1, round & 2];
    for (let b = 0; b < h; b += 1) {
      const y = down ? h - 1 - b : b;
      for (let a = 0; a < w; a += 1) {
        const x = right ? w - 1 - a : a;
        const i = y * w + x;
        const beside = Math.min(x > 0 ? at[i - 1] : Infinity, x < w - 1 ? at[i + 1] : Infinity);
        const along = Math.min(y > 0 ? at[i - w] : Infinity, y < h - 1 ? at[i + w] : Infinity);
        const p = slow[i] * sideways;
        const q = slow[i];
        let t = Math.min(beside + p, along + q);
        if (t > beside && t > along) {
          // From both at once
          const [pp, qq] = [1 / (p * p), 1 / (q * q)];
          const sum = pp + qq;
          const mid = (beside * pp + along * qq) / sum;
          const rest = mid * mid - (beside * beside * pp + along * along * qq - 1) / sum;
          if (rest > 0) t = Math.min(t, mid + Math.sqrt(rest));
        }
        if (t < at[i]) at[i] = t;
      }
    }
  }
}

/** Each place takes something of those around it: where two waters meet there is a soft neck and no corner. */
function soften(at, w, h, by) {
  const row = new Float32Array(Math.max(w, h));
  const run = (start, step, n) => {
    for (let i = 0; i < n; i += 1) row[i] = at[start + i * step];
    for (let i = 0; i < n; i += 1) {
      let sum = 0;
      for (let k = -by; k <= by; k += 1) sum += row[Math.min(n - 1, Math.max(0, i + k))];
      at[start + i * step] = sum / (2 * by + 1);
    }
  };
  for (let twice = 0; twice < 2; twice += 1) {
    for (let y = 0; y < h; y += 1) run(y * w, 1, w);
    for (let x = 0; x < w; x += 1) run(x, w, h);
  }
}

/**
 * A last piece of dry paper with water all round it closes quickly: else a hole stands in the picture when all about it is long still. By how it could
 * still be left on dry paper, to the edge of the whole, one knows when it was cut off; from then on its time runs faster.
 */
function closeHoles(at, w, h) {
  const cut = new Float32Array(w * h).fill(-Infinity);
  for (let round = 0; round < 12; round += 1) {
    const [right, down] = [round & 1, round & 2];
    for (let b = 0; b < h; b += 1) {
      const y = down ? h - 1 - b : b;
      for (let a = 0; a < w; a += 1) {
        const x = right ? w - 1 - a : a;
        const i = y * w + x;
        const isEdge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
        const dry = isEdge ? Infinity : Math.max(cut[i - 1], cut[i + 1], cut[i - w], cut[i + w]);
        cut[i] = Math.max(cut[i], Math.min(at[i], dry));
      }
    }
  }
  for (let i = 0; i < at.length; i += 1) at[i] = cut[i] + HOLE * (1 - Math.exp((cut[i] - at[i]) / HOLE));
}

/** When each place is reached, told by how much is open by then: the water covers as much in one moment as in the next, and doesn't wait for the last corner. */
function paced(at) {
  const STEPS = 1024;
  let last = 0;
  for (const t of at) last = Math.max(last, t);
  const by = new Float32Array(STEPS + 1);
  const step = (t) => Math.floor((t / last) * (STEPS - 1));
  for (const t of at) by[step(t) + 1] += 1 / at.length;
  for (let i = 1; i <= STEPS; i += 1) by[i] += by[i - 1];
  return at.map((t) => {
    const share = (t / last) * (STEPS - 1);
    const i = Math.floor(share);
    return EVEN * (by[i] + (by[i + 1] - by[i]) * (share - i)) + (1 - EVEN) * (t / last);
  });
}

/** How far a place is from the middle of a pool: 1 at its rim. */
const inPool = (pool, x, y) => Math.hypot((x - pool.x) / pool.rx, (y - pool.y) / pool.ry);
/** 1 up to `near`, 0 from `far` on. */
const upTo = (r, near, far) => 1 - soft(Math.min(1, Math.max(0, (r - near) / (far - near))));

/**
 * ink:    the places that are in a letter, ink[y * w + x]
 * em:     how large the letters are, in places
 * pools:  the first is where it starts; [{ x, y, rx, ry, when }], in places: their middle, how far they reach, and when they come (0: at once)
 * Gives two numbers for each place, one after the other: when it is reached, 0 the first and 1 the last, and how softly it comes, 1 in a pool.
 */
export function spread({ ink, w, h, em, pools }) {
  const at = new Float32Array(w * h);
  const away = new Float32Array(w * h);
  const slow = new Float32Array(w * h);
  const [start] = pools;
  for (let i = 0; i < away.length; i += 1) away[i] = ink[i] ? 0 : Infinity;
  reach(away, slow.fill(1 / em), w, h, 1);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      const [u, v] = [x / em, y / em];
      const r = inPool(start, x, y);
      if (r < 1) at[i] = POOL * r * r;
      else {
        const bend = cloud(u * 0.55, v * 0.55, 1) - 0.5;
        const far = Math.hypot((x - start.x) / w, (y - start.y) / h) * (1 - 1 / r) + bend * 0.32;
        at[i] = ink[i] ? RUNS + Math.max(0, far) * THROUGH : Infinity;
      }
      const paper = cloud(u * 1.1, v * 0.9, 2) * 0.72 + cloud(u * 2.6, v * 2.1, 3) * 0.28;
      // (once it is out it goes faster and faster: the wide margins aren't waited for)
      const edge = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / (em * EDGE));
      slow[i] = ((OUT / em) * Math.exp((paper - 0.5) * 2 * UNEVEN) * (0.5 + 0.5 * soft(edge))) / (1 + 3 * away[i] * away[i]);
    }
  }
  reach(at, slow, w, h, SIDEWAYS);
  closeHoles(at, w, h);
  const softly = new Float32Array(w * h);
  for (const pool of pools) {
    for (let i = 0; i < at.length; i += 1) {
      const r = inPool(pool, i % w, Math.floor(i / w));
      const holds = upTo(r, 0.85, 1.4);
      at[i] = at[i] * (1 - holds) + (pool.when + POOL * r * r) * holds;
      softly[i] = Math.max(softly[i], upTo(r, 0.9, 1.7));
    }
  }
  soften(at, w, h, Math.max(1, Math.round(em / 14)));
  const when = paced(at);
  return Float32Array.from({ length: 2 * w * h }, (_, i) => (i % 2 ? softly : when)[i >> 1]);
}
