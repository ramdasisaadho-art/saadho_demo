import { clamp, handOf, noiseOf, ramp } from '#components/ink/pigment.js';

/*
  One stroke of the logo's dry brush, laid round in a ring: how it lies on the paper, and the laying of any piece of it. The brush is a row of hairs, each with
  its own ink; full at first, so that they run together, and used up on the way round, so that at last a few go on alone. The hand is never quite even: the ring
  is a little nearer here and a little further there, broad and narrow.

  All of it comes from `seed`. Nothing here knows of the page (Ring.jsx puts it there). Lengths are px, angles degrees from the top, clockwise.
*/

/** How far apart two points of a hair are. */
const STEP = 6;
/** Two hairs stand this far apart, where the brush is as broad as it gets. */
const HAIR = 2.3;

const turned = (degrees) => (degrees * Math.PI) / 180;

/**
 * rx, ry     how wide and how high the ring is, from its middle
 * from, turn where the brush is put down, and how far round it goes
 * breadth    how broad it can get
 * press(u)   how much of that it is, 0 to 1, at each part of its way
 * dry(u)     how far its ink has run out: under 0 it is full, at 1 the last hairs leave the paper
 */
export function ringOf({ rx, ry, from, turn, breadth, press, dry, seed }) {
  const noise = noiseOf(seed);
  const hand = handOf(seed);
  const length = turned(turn) * Math.sqrt((rx * rx + ry * ry) / 2);
  const steps = Math.ceil(length / STEP);
  const count = Math.max(6, Math.round(breadth / HAIR));
  const way = Array.from({ length: steps + 1 }, (_, i) => {
    const u = i / steps;
    const angle = turned(from + turn * u);
    // The hand wavers slowly, and comes round a little further out than it began
    const off = breadth * (0.17 * Math.sin(u * 9.1 + seed) + 0.1 * Math.sin(u * 15.7 + 2 * seed) + 0.36 * (u - 0.5));
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    return { u, x: (rx + off) * sin, y: -(ry + off) * cos, sin, cos, half: (breadth / 2) * press(u) * (0.86 + 0.28 * noise(u * 11, 80)) };
  });

  const hairs = Array.from({ length: count }, (_, h) => {
    const v = ((h + 0.5) / count) * 2 - 1;
    const edge = ramp(Math.abs(v), 0.55, 1);
    const tuft = noise(h * 0.31 + 200, 9);
    // No two are set down together, nor lifted together
    const sets = breadth * (0.62 * (1 - Math.sqrt(1 - v * v)) + 0.07 * hand(0, 1) + 0.12 * tuft);
    const lifts = length - breadth * 2.6 * hand(0, 1) ** 1.5;
    const points = way.map(({ u, x, y, sin, cos, half }, i) => {
      const along = i * (length / steps);
      const holds = 0.55 * noise(h * 0.9 + 100, along / 210) + 0.45 * tuft + 0.34 * (noise(h * 1.7 + 300, along / 34) - 0.5);
      const full = ramp(holds - dry(u) - 0.26 * edge, -0.04, 0.26) * ramp(along, sets - 1, sets + 4) * (1 - ramp(along, lifts - breadth * 1.5, lifts));
      const across = v * half + 1.5 * (noise(h + 500, along / 80) - 0.5);
      // Pressed together where the brush is narrower
      const thick = full < 0.05 ? 0 : Math.max(0.35, (half / count) * (0.3 + 1.15 * full));
      return { x: x + sin * across, y: y - cos * across, nx: sin * thick, ny: -cos * thick };
    });
    return { points, late: breadth * (0.9 * edge * hand(0, 1) + 0.7 * hand(0, 1)), tone: hand(0, 1), nth: h };
  });
  return { length, steps, hairs, latest: Math.max(...hairs.map(({ late }) => late)) };
}

/** A point of a hair between two of its points. */
function placeAt(points, t) {
  const i = Math.min(points.length - 2, Math.floor(t));
  const [one, next] = [points[i], points[i + 1]];
  const s = t - i;
  const between = (key) => one[key] + (next[key] - one[key]) * s;
  return { x: between('x'), y: between('y'), nx: between('nx'), ny: between('ny') };
}

/**
 * Lays the ring from one part of its way to another, 0 to 1. The hairs at the brush's tip come one a little after the other.
 * colour(u, hair)  what a hair paints with there: hair is { tone, nth, … }, tone a number of its own, 0 to 1
 */
export function lay(context, { length, steps, hairs, latest }, from, to, colour) {
  const whole = length + latest;
  const perStep = steps / length;
  for (const hair of hairs) {
    const [a, b] = [from, to].map((share) => clamp((share * whole - hair.late) * perStep, 0, steps));
    for (let t = a; t < b; ) {
      const end = Math.min(b, Math.floor(t) + 1);
      // (each piece reaches back under the one before it, or the paper would be seen between them)
      const one = placeAt(hair.points, Math.max(0, t - 0.25));
      const next = placeAt(hair.points, end);
      if ((one.nx || one.ny) && (next.nx || next.ny)) {
        context.fillStyle = colour(t / steps, hair);
        context.beginPath();
        context.moveTo(one.x - one.nx, one.y - one.ny);
        context.lineTo(next.x - next.nx, next.y - next.ny);
        context.lineTo(next.x + next.nx, next.y + next.ny);
        context.lineTo(one.x + one.nx, one.y + one.ny);
        context.fill();
      }
      t = end;
    }
  }
}
