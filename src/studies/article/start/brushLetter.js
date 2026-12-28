import { BASE, PAD, SIZE, shapeOf } from './letterShape.js';

/*
  Any letter, written with the site's brush: the hand that drew its icons, for a letter nobody has drawn (StartPainted.jsx).

  strokesOf   finds how a hand would write it: the letter is set in a face of the page's, thinned to the line in the middle of its strokes, and
              that is parted where a hand would lift the brush
  paint       goes over those strokes with a flat brush held aslant: hairs side by side, that begin together, end each where its ink does, and
              carry a little gold at the brush's edge

  Lengths are hundredths of the face's size; y is 0 on the line the letter stands on. The same letter always comes out the same.
*/

const AROUND = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const long = (line) => line.slice(1).reduce((sum, p, i) => sum + far(p, line[i]), 0);

/** Takes away from its edges what isn't needed to hold it together, until a line is left (Zhang and Suen). */
function thin({ on, w, h }) {
  const beside = AROUND.map(([x, y]) => y * w + x);
  for (let went = true; went; ) {
    went = false;
    for (const turn of [0, 1]) {
      const gone = [];
      for (let i = w + 1; i < w * (h - 1) - 1; i++) {
        if (!on[i]) continue;
        const n = beside.map((o) => on[i + o]);
        const sum = n.reduce((a, b) => a + b);
        if (sum < 2 || sum > 6 || steps(n) !== 1) continue;
        const [up, , right, , down, , left] = n;
        if (turn ? (up && right && left) || (up && down && left) : (up && right && down) || (right && down && left)) continue;
        gone.push(i);
      }
      for (const i of gone) on[i] = 0;
      went ||= gone.length > 0;
    }
  }
  // Where it goes aslant the line is still two points wide: a point goes if those round it hold together without it
  for (let i = w + 1; i < w * (h - 1) - 1; i++) if (on[i] && isSpare(beside.map((o) => on[i + o]))) on[i] = 0;
}
const isSpare = (n) => {
  const there = n.flatMap((v, k) => (v ? [k] : []));
  if (there.length < 2) return false;
  // Two of those round it touch if they are next to each other, or on two sides of a corner
  const touch = (a, b) => [1, 7].includes((b - a + 8) % 8) || (a % 2 === 0 && b % 2 === 0 && [2, 6].includes((b - a + 8) % 8));
  const met = [there[0]];
  for (const a of met) met.push(...there.filter((b) => !met.includes(b) && touch(a, b)));
  return met.length === there.length;
};
/** How often one comes from nothing to something, going round a point: how many lines leave it. */
const steps = (n) => n.reduce((sum, v, k) => sum + (!v && n[(k + 1) % 8] ? 1 : 0), 0);

/** The lines between its ends and its crossings, each a list of points. */
function linesOf({ on, w }) {
  const near = (i) => AROUND.map(([x, y]) => i + y * w + x).filter((j) => on[j]);
  const at = (i) => [i % w, Math.floor(i / w)];
  const all = [...on.keys()].filter((i) => on[i]);
  const knots = new Set(all.filter((i) => near(i).length > 2));
  const seen = new Set();
  const free = (i) => !seen.has(i) && !knots.has(i);
  const lines = [];
  const walk = (from, first) => {
    const line = [from, first];
    seen.add(first);
    for (;;) {
      const last = line.at(-1);
      const next = near(last).filter((j) => j !== line.at(-2));
      // A crossing is several points close together: the one it comes from isn't where it leads to
      const knot = next.find((j) => knots.has(j) && (line.length > 4 || far(at(j), at(from)) > 3));
      const to = knot ?? next.filter(free).sort((a, b) => far(at(a), at(last)) - far(at(b), at(last)))[0];
      if (to === undefined) break;
      line.push(to);
      if (knot !== undefined) break;
      seen.add(to);
    }
    lines.push(line.map(at));
  };
  for (const knot of knots) for (const i of near(knot)) if (free(i)) walk(knot, i);
  const start = (i) => {
    const [next] = near(i);
    if (next === undefined) return;
    seen.add(i);
    walk(i, next);
  };
  for (const i of all) if (free(i) && near(i).length === 1) start(i);
  // What is left has no end: a ring
  for (const i of all) {
    if (!free(i)) continue;
    start(i);
    lines.at(-1)?.push(at(i));
  }
  return lines;
}

const between = (a, b) => {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return Math.min(d, 2 * Math.PI - d);
};
const wayFrom = (line, r = 16) => {
  const q = line.find((p) => far(p, line[0]) > r) ?? line.at(-1);
  return Math.atan2(q[1] - line[0][1], q[0] - line[0][0]);
};

/** Without the short spurs thinning leaves; and where two lines go on into each other, over a crossing, they are one. */
function joined(lines, short) {
  const met = (line, end) => lines.some((other) => other !== line && [other[0], other.at(-1)].some((p) => far(p, end) < 5));
  let all = lines.filter((line) => !(long(line) < short && [line[0], line.at(-1)].filter((end) => met(line, end)).length === 1));
  for (;;) {
    let best;
    all.forEach((a, i) =>
      all.slice(i + 1).forEach((b) => {
        for (const from of [a, a.toReversed()]) {
          for (const to of [b, b.toReversed()]) {
            const bend = Math.PI - between(wayFrom(from), wayFrom(to));
            if (far(from[0], to[0]) <= 6 && bend < 0.6 && !(best?.bend <= bend)) best = { a, b, bend, line: [...from.toReversed(), ...to] };
          }
        }
      }),
    );
    if (!best) return all;
    all = [...all.filter((line) => line !== best.a && line !== best.b), best.line];
  }
}

/** A line as n even steps. Of each point all that it says goes along. */
function even(line, n) {
  const whole = long(line);
  const out = [line[0]];
  let i = 0;
  let gone = 0;
  for (let k = 1; k < n; k++) {
    const want = (whole * k) / n;
    while (gone + far(line[i], line[i + 1]) < want) gone += far(line[i], line[++i]);
    const t = (want - gone) / far(line[i], line[i + 1]);
    out.push(line[i].map((v, a) => v + t * (line[i + 1][a] - v)));
  }
  return [...out, line.at(-1)];
}
const every = (line, step) => even(line, Math.max(2, Math.round(long(line) / step)));
const soften = (list, times, mix) => {
  let out = list;
  for (let k = 0; k < times; k++) out = out.map((v, i) => mix(out[i - 1] ?? v, v, out[i + 1] ?? v));
  return out;
};

/** At a sharp corner, not in a tight bend, the hand lifts the brush, and sets it down again. */
function lifted(line) {
  const points = every(line, 4);
  let most = 1.05;
  let corner;
  for (let i = 3; i < points.length - 3; i++) {
    const way = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const turn = between(way(points[i - 3], points[i]), way(points[i], points[i + 3]));
    if (turn > most) [most, corner] = [turn, i];
  }
  return corner ? [...lifted(points.slice(0, corner + 1)), ...lifted(points.slice(corner))] : [points];
}

/**
 * How a hand would write a letter: { strokes: [[x, y, how broad: 1, more where the letter is]], dabs: [[x, y, how far round]], half: half the breadth of its strokes }.
 * font: (size in px) => a canvas's font. It has to be there already
 */
export function strokesOf(letter, font) {
  const shape = shapeOf(letter, font);
  const { w } = shape;
  const whole = shape.on.slice();
  thin(shape);
  const room = ([x, y]) => {
    for (let r = 1; r < 60; r++) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 8) * Math.PI;
        if (!whole[Math.round(y + r * Math.sin(a)) * w + Math.round(x + r * Math.cos(a))]) return r;
      }
    }
    return 60;
  };
  const middle = [...shape.on.keys()].filter((i) => shape.on[i]).map((i) => [i % w, Math.floor(i / w)]).map((p) => [...p, room(p)]);
  const rooms = middle.map(([, , r]) => r).sort((a, b) => a - b);
  const usual = rooms[Math.floor(rooms.length / 2)];
  const small = (v) => (v / SIZE) * 100;
  const place = ([x, y]) => [small(x - PAD), small(y - BASE)];

  const strokes = joined(linesOf(shape), usual * 2.6)
    .flatMap(lifted)
    .filter((line) => long(line) > 4)
    .map((line) => {
      const soft = soften(every(line, 5), 4, (a, p, b) => [0, 1].map((k) => (a[k] + 2 * p[k] + b[k]) / 4));
      const [[ax, ay], [bx, by]] = [soft[0], soft.at(-1)];
      const isBack = Math.abs(by - ay) > Math.abs(bx - ax) ? by < ay : bx < ax;
      return (isBack ? soft.toReversed() : soft).map((p) => [...place(p), Math.max(1, Math.min(2, room(p) / usual / 1.15))]);
    });

  // Where the letter has a drop of ink (म, न), a line through its middle says nothing of it: the brush is pressed down there
  const dabs = [];
  for (const [x, y, r] of middle.toSorted((a, b) => b[2] - a[2])) {
    if (r < usual * 1.75) break;
    const [px, py] = place([x, y]);
    if (dabs.every((d) => far(d, [px, py]) > d[2] + small(r))) dabs.push([px, py, small(r)]);
  }
  return { strokes, dabs, half: small(usual) };
}

const path = (one, other) => `M${[...one, ...other.reverse()].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;

/** The strokes in ink, and the gold at their edges, as two paths. wide: the brush;  thinner: what is left of that across the page */
export function paint({ strokes, dabs }, { wide = 11, thinner = 0.62, hairs = 11, seed = 5 } = {}) {
  let s = seed;
  const chance = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let ink = '';
  let gold = '';

  strokes.forEach((stroke, n) => {
    const L = long(stroke);
    const N = Math.max(8, Math.round(L / 2.2));
    const line = even(stroke, N);
    const way = line.map((_, i) => {
      const [a, b] = [line[Math.max(0, i - 3)], line[Math.min(N, i + 3)]];
      const d = far(a, b) || 1;
      return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    });
    const breadth = soften(
      line.map(([, , broad], i) => wide * (thinner + (1 - thinner) * Math.abs(way[i][1] * 0.94 - way[i][0] * 0.34)) * Math.min(1, 0.7 + L / 130) * broad * (1.04 - (0.16 * i) / N)),
      6,
      (a, v, b) => (a + 2 * v + b) / 4,
    );
    /** One hair. aside: from edge to edge, -1 to 1;  from, to: where along the stroke, also before and after it;  dry: how much thinner it is where the ink ends */
    const hair = (aside, from, to, broad, tips, dry = 0) => {
      const K = Math.max(6, Math.round((to - from) / 3));
      const [one, other] = [[], []];
      for (let k = 0; k <= K; k++) {
        const d = from + ((to - from) * k) / K;
        const i = Math.max(0, Math.min(N, Math.round((d / L) * N)));
        const past = d - (i / N) * L;
        const [dx, dy] = way[i];
        const side = (aside * breadth[i]) / 2;
        const [x, y] = [line[i][0] + dx * past - dy * side, line[i][1] + dy * past + dx * side];
        const tip = Math.min(1, (d - from) / tips[0] + 0.15) * Math.min(1, (to - d) / tips[1] + 0.03);
        const ending = Math.max(0, Math.min(1, (d - L * 0.45) / (L * 0.4)));
        const h = ((breadth[i] * broad) / 2) * tip * (1 - dry * ending) * (0.94 + 0.12 * chance());
        one.push([x - dy * h, y + dx * h]);
        other.push([x + dy * h, y - dx * h]);
      }
      return path(one, other);
    };
    const [first, last] = [breadth[0], breadth[N]];
    for (let i = 0; i < hairs; i++) {
      const aside = ((i / (hairs - 1)) * 2 - 1) * 0.84;
      const round = 1 - Math.sqrt(1 - aside * aside * 0.9);
      const from = first * (round * 0.42 - 0.4 + chance() * 0.14);
      const to = L + last * (0.42 - round * 0.5 - chance() ** 2 * 1.5);
      ink += hair(aside, from, to, 2.5 / hairs, [2.2, last * (0.5 + chance() * 0.7)], chance() < 0.4 ? 0.55 : 0);
    }
    const side = n % 2 ? -1 : 1;
    const from = L * (0.04 + chance() * 0.2);
    gold += hair(side * 1.08, from, from + L * (0.5 + chance() * 0.25), 0.24, [9, 12]);
    if (L > 30) gold += hair(-side * 1.04, L * (0.55 + chance() * 0.12), L + last * 0.5, 0.2, [8, 8]);
  });

  for (const [x, y, r] of dabs) {
    const round = Array.from({ length: 22 }, (_, k) => {
      // Round the same way as the hairs, or where they lie on each other nothing would be seen
      const a = (-k / 11) * Math.PI;
      const out = r * (1.12 + 0.1 * Math.sin(a * 2 + 1) + 0.05 * chance());
      return [x + out * 1.08 * Math.cos(a), y + out * Math.sin(a)];
    });
    ink += path(round, []);
  }
  return { ink, gold };
}

/** From where to where a painted path goes across, and how far down: { left, right, down }. */
export function boundsOf(drawn) {
  const numbers = drawn.match(/-?[\d.]+/g).map(Number);
  const xs = numbers.filter((_, i) => i % 2 === 0);
  return { left: Math.min(...xs), right: Math.max(...xs), down: Math.max(...numbers.filter((_, i) => i % 2)) };
}
