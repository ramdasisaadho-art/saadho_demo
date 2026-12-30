import { STEP } from './strand.js';

/*
  Where the thread lies. A way is made of a few soft points, as one would lay a real thread by hand with a few touches; between them it finds its own
  curve (a B-spline: it bends evenly, as cotton does, and never kinks). Nothing here is drawn, and nothing measured: useThread.js does both.

  A point: { x, y, z, w, lift, knot, part }
    z     at a knot, over (1) or under (-1) what it crosses
    w     how thick, 1 as it is
    lift  how far over the paper it hangs: its shadow falls further off
    knot  which knot the way from here on belongs to;  part: the first point of a part ('fall', 'gifts')
*/

const mix = (a, b, t) => a + (b - a) * t;
const at = (x, y, more) => ({ x, y, z: 0, w: 1, lift: 0, ...more });
const between = (one, other, t) => one.map((p, i) => ({ ...p, x: mix(p.x, other[i].x, t), y: mix(p.y, other[i].y, t), z: mix(p.z, other[i].z, t), lift: mix(p.lift, other[i].lift, t) }));

/* ---------- The knots ----------
   One knot lying along the thread, [along, up, over or under], in loops: a turn, and the end back through it. Drawn tight it is the same knot, small. */
const TIED = [[-3.6, 0, 0], [-2.3, 0.02, 0], [-1.2, -0.12, 0], [-0.1, -0.22, 0], [1.15, -0.05, 0], [1.75, 1.0, 0], [0.95, 2.15, 0], [-0.55, 2.2, 0], [-1.35, 1.15, 0.6], [-1.0, -0.35, 1], [-0.1, -1.05, 0], [0.62, -0.3, -1], [1.0, 0.75, 0], [2.2, 0.35, 1], [3.6, 0, 0]];
/* One turn that lies loose… */
const TURN = [[-3.6, 0, 0], [-2.2, -0.05, 0], [-0.9, -0.2, 0], [0.5, -0.1, 0], [1.5, 0.5, 0], [1.75, 1.5, 0], [1.05, 2.45, 0], [0, 2.7, 0], [-1.05, 2.4, 0], [-1.7, 1.45, 0], [-1.4, 0.45, 0.6], [-0.4, -0.15, 1], [1.0, -0.2, 0.6], [2.3, -0.05, 0], [3.6, 0, 0]];
/* …and what is left when it has gone */
const FREE = [[-3.6, 0, 0], [-3.1, -0.02, 0], [-2.6, -0.02, 0], [-2.1, 0.02, 0], [-1.6, 0.1, 0], [-1.1, 0.2, 0], [-0.6, 0.29, 0], [-0.1, 0.33, 0], [0.4, 0.31, 0], [0.9, 0.24, 0], [1.4, 0.13, 0], [1.95, 0.02, 0], [2.5, -0.06, 0], [3.05, -0.07, 0], [3.6, 0, 0]];

const LAST = TIED.length - 1;
const sized = (shape, along, up = along, down = 0) => shape.map(([a, b, z], i) => (i === 0 || i === LAST ? [a, b, z] : [a * along, b * up + down, z]));
const TIGHT = sized(TIED, 0.21, 0.2, -0.12);

/* How each lets go, from tight to open: what it is at which part of its way. They open further from the first to the last */
const OPENS = [
  [[0, TIGHT], [1, sized(TIED, 0.86, 0.82, -0.35)]],
  [[0, TIGHT], [1, sized(TIED, 1.28, 0.98, -0.45)]],
  [[0, TIGHT], [0.22, sized(TURN, 0.24, 0.24, -0.1)], [1, sized(TURN, 0.92, 0.84, -0.4)]],
  [[0, TIGHT], [0.2, sized(TURN, 0.24, 0.24, -0.1)], [0.55, sized(TURN, 0.6, 0.42, -0.1)], [1, FREE]],
];

/** A knot as it is `open` (0 tight, 1 open), as points round { x, y }. down: the thread goes down the page here, and its loops stand to the left */
function knot(i, open, { x, y }, size, down) {
  const ways = OPENS[i % OPENS.length];
  const k = Math.max(1, ways.findIndex(([until]) => open <= until));
  const [from, one] = ways[k - 1];
  const [to, other] = ways[k];
  const t = (open - from) / (to - from);
  return one.map(([a, b, z], n) => {
    const along = mix(a, other[n][0], t) * size;
    const up = mix(b, other[n][1], t) * size;
    const lies = n > 0 && n < LAST ? { knot: i } : null;
    return at(down ? x - up : x + along, down ? y + along : y - up, { z: mix(z, other[n][2], t), ...lies });
  });
}

/* ---------- Beside each other: a laptop, a tablet ---------- */

/** From his hand to under a line of words at the left, and out of the page at its left edge. under: { left, right, y } */
export function handAcross({ hand, under: { left, right, y }, foot }) {
  const falls = Math.max(hand.y + 64, y + 26);
  const wide = hand.x - right;
  return [
    at(hand.x, hand.y, { w: 1.75, lift: 1 }),
    at(hand.x + 2, hand.y + 18, { w: 1.6, lift: 2 }),
    at(hand.x + 4, mix(hand.y, falls, 0.5), { w: 1.35, lift: 5 }),
    at(hand.x - 14, mix(hand.y, falls, 0.92), { w: 1.15, lift: 8 }),
    at(hand.x - Math.min(90, wide * 0.3), falls + 16, { w: 1.05, lift: 8 }),
    at(right + wide * 0.42, mix(falls, y + 8, 0.42), { lift: 5 }),
    at(right + Math.min(56, wide * 0.18), y + 7, { lift: 2 }),
    at(right - 8, y + 1),
    at(mix(left, right, 0.55), y + 1.5),
    at(left + 24, y - 0.5),
    at(mix(0, left, 0.45), y + 4),
    at(-26, y + 15),
    at(-70, mix(y, foot, 0.3)),
    at(-70, mix(y, foot, 0.72)),
  ];
}

/** In again beside the head of the section, in one long loose bend, to where the gifts begin. bend: how far in it may come */
const fallAcross = ({ margin, foot, bend, gifts, size }) => {
  const y = gifts[0].y;
  const long = y - foot;
  return [
    at(-60, foot + long * 0.02, { part: 'fall' }),
    at(-20, foot + long * 0.1),
    at(mix(margin, bend, 0.5), foot + long * 0.19),
    at(bend, foot + long * 0.36),
    at(mix(margin, bend, 0.7), foot + long * 0.56),
    at(margin + (bend - margin) * 0.12, foot + long * 0.74),
    at(margin - 8, foot + long * 0.89),
    at(margin + 14, y - 6),
    at(mix(margin, gifts[0].x - 3.6 * size, 0.4), y + 7, { part: 'gifts' }),
  ];
};

/** Along the gifts from knot to knot, and out of the page at its right edge; on a phone at its left. */
const giftsAcross = ({ gifts, opens, size, width }) => [
  ...gifts.flatMap((place, i) => {
    const tied = knot(i, opens[i], { x: place.x, y: place.y }, size);
    const after = gifts[i + 1];
    if (!after) return [...tied, at(mix(place.x, width, 0.62), place.y + 5), at(mix(place.x, width, 0.85), place.y - 7), at(width + 30, place.y - 18), at(width + 60, place.y - 24)];
    const from = place.x + 3.6 * size;
    const to = after.x - 3.6 * size;
    const slack = Math.min(10, (to - from) * 0.05) * (0.3 + 0.4 * opens[i] + 0.3 * opens[i + 1]);
    return [...tied, at(mix(from, to, 0.35), place.y + slack), at(mix(from, to, 0.7), place.y + slack * 0.7)];
  }),
];

/* ---------- One under the other: a phone ---------- */

/**
 * From his hand down out of the photograph, to under a line of words from the left, and out at the right edge. Only where it rests does it stay on the page all the way;
 * to a name it goes by outside its left edge: there is no room for a loose thread beside the names. edge: the photograph's foot
 */
export function handDown({ hand, under: { left, right, y }, isRest, edge, foot, width }) {
  const begins = [
    at(hand.x, hand.y, { w: 1.5, lift: 1 }),
    at(hand.x + 1, hand.y + 12, { w: 1.4, lift: 2 }),
    at(hand.x + 2, mix(hand.y, edge, 0.36), { w: 1.2, lift: 4 }),
  ];
  const goes = isRest
    ? [at(hand.x + 1, mix(hand.y, edge, 0.7), { w: 1.05, lift: 4 }), at(hand.x, edge - 6, { lift: 2 }), at(hand.x + 6, y - 12), at(hand.x + 34, y + 2), at(mix(left, right, 0.45), y + 7)]
    : [at(hand.x * 0.72, mix(hand.y, edge, 0.68), { w: 1.05, lift: 4 }), at(-14, edge - 4, { lift: 3 }), at(-52, mix(edge, y, 0.5)), at(-22, y - 1), at(left + 34, y + 2)];
  return [
    ...begins,
    ...goes,
    at(right - 6, y + 1),
    at(mix(right, width, 0.5), y + 5),
    at(width + 8, y + 22),
    at(width + 40, y + 60),
    at(width + 50, mix(y, foot, 0.7)),
  ];
}

const fallDown = ({ foot, gifts, size, width }) => {
  const { x, y } = gifts[0];
  const top = y - 3.6 * size;
  return [
    at(width + 50, mix(foot, top, 0.3), { part: 'fall' }),
    at(width + 40, top - 118),
    at(width - 6, top - 88),
    at(width * 0.66, top - 66),
    at(width * 0.36, top - 72),
    at(x + 18, top - 56),
    at(x - 5, top - 22, { part: 'gifts' }),
  ];
};

const giftsDown = ({ gifts, opens, size }) =>
  gifts.flatMap((place, i) => {
    const tied = knot(i, opens[i], place, size, true);
    const after = gifts[i + 1];
    const from = place.y + 3.6 * size;
    if (!after) return [...tied, at(place.x + 3, from + 14), at(place.x - 4, from + 34), at(place.x - 26, from + 52), at(-14, from + 60), at(-44, from + 66)];
    const to = after.y - 3.6 * size;
    const slack = Math.min(4, (to - from) * 0.04);
    return [...tied, at(place.x + slack, mix(from, to, 0.35)), at(place.x - slack, mix(from, to, 0.7))];
  });

/* ---------- The whole way ---------- */

/** Every point of it. over: { from, to, at } while the thread swings from under one line to under another: their points of the first part, and how far each has gone */
export const pointsOf = (place, hand) => (place.down ? [...hand, ...fallDown(place), ...giftsDown(place)] : [...hand, ...fallAcross(place), ...giftsAcross(place)]);

/** The hand's part between two places. What is near the hand moves first, and it runs on along the thread. */
export function swung(one, other, t) {
  const last = one.length - 1;
  const lag = 0.32;
  return one.map((p, i) => {
    const own = Math.min(1, Math.max(0, (t * (1 + lag) - (i / last) * lag)));
    const soft = own * own * own * (own * (own * 6 - 15) + 10);
    return between([p], [other[i]], soft)[0];
  });
}

/** The points as a line of pieces STEP apart, by its parts: { hand, fall, gifts }: [{ x, y, a, s, z, w, lift, knot }]. */
export function lineOf(points) {
  const ends = [points[0], ...points, points.at(-1)];
  const parts = { hand: [] };
  let part = parts.hand;
  let last = null;
  let left = 0;
  const first = { ...points[0] };
  part.push({ ...first, a: 0, s: 0 });
  last = first;
  for (let k = 0; k + 3 < ends.length; k++) {
    const [p0, p1, p2, p3] = [ends[k], ends[k + 1], ends[k + 2], ends[k + 3]];
    if (p1.part) {
      part = [];
      parts[p1.part] = part;
    }
    const n = Math.max(6, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 2.4));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      const b0 = (u * u * u) / 6;
      const b1 = (3 * t * t * t - 6 * t * t + 4) / 6;
      const b2 = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
      const b3 = (t * t * t) / 6;
      const sum = (key) => b0 * p0[key] + b1 * p1[key] + b2 * p2[key] + b3 * p3[key];
      const here = { x: sum('x'), y: sum('y'), z: sum('z'), w: sum('w'), lift: sum('lift') };
      const dx = here.x - last.x;
      const dy = here.y - last.y;
      const long = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      let gone = STEP - left;
      while (gone <= long) {
        const m = gone / long;
        part.push({ x: last.x + dx * m, y: last.y + dy * m, z: here.z, w: here.w, lift: here.lift, a, s: 0, knot: p1.knot });
        gone += STEP;
      }
      left = (left + long) % STEP;
      last = here;
    }
  }
  // How far along the thread each piece is, told from where its part begins; the first part's from its end, so that what follows never slides
  for (const [name, pieces] of Object.entries(parts)) {
    const from = name === 'hand' ? -pieces.length : 0;
    for (let i = 0; i < pieces.length; i++) pieces[i].s = (from + i) * STEP;
  }
  parts.hand[0].a = parts.hand[1]?.a ?? 0;
  return parts;
}

/** Where a line lies over itself at its knots: which piece is on top, from the first to the last. */
export function crossingsOf(line) {
  const byKnot = new Map();
  line.forEach((p, i) => {
    if (p.knot === undefined) return;
    if (!byKnot.has(p.knot)) byKnot.set(p.knot, []);
    byKnot.get(p.knot).push(i);
  });
  const over = [];
  for (const all of byKnot.values()) {
    const some = all.filter((_, n) => n % 2 === 0);
    for (let m = 0; m + 1 < some.length; m++) {
      for (let n = m + 3; n + 1 < some.length; n++) {
        if (cross(line[some[m]], line[some[m + 1]], line[some[n]], line[some[n + 1]])) over.push(line[some[n]].z >= line[some[m]].z ? { on: some[n], by: some[n] } : { on: some[m], by: some[n] });
      }
    }
  }
  return over;
}

function cross(a, b, c, d) {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}
