import { InkMark } from './InkMark.jsx';
import { handOf, noiseOf, ramp, strokeOf } from './pigment.js';

/** One of the two is so wide and so high, px. */
const [WIDE, HIGH] = [36, 54];
const STEPS = 70;

/** One touch: the brush is pressed down below, and drawn up and over to the right as it is lifted. */
function touch(seed, left, top, isSolid) {
  const hand = handOf(seed);
  const way = [[0.62, 0.76], [0.02, 0.82], [-0.02, 0.24], [0.9 + hand(-0.05, 0.05), 0.04]];
  const on = (s, i) => (1 - s) ** 3 * way[0][i] + 3 * (1 - s) ** 2 * s * way[1][i] + 3 * (1 - s) * s * s * way[2][i] + s ** 3 * way[3][i];
  const press = 0.24;
  const places = Array.from({ length: STEPS + 1 }, (_, k) => {
    const s = k / STEPS;
    return [left + WIDE * on(s, 0), top + HIGH * on(s, 1), WIDE * 0.33 * (s < press ? Math.sqrt(1 - (1 - (s + 0.13) / (press + 0.13)) ** 2) : 0.05 + 0.95 * (1 - (s - press) / (1 - press)) ** 1.5)];
  });
  const long = HIGH;
  const ink = strokeOf(seed, { dry: (u) => -0.2 + 0.34 * ramp(u, 0.2, 0.6) + 0.5 * ramp(u, 0.5, 1.05), hair: 0.9, nose: 0 });
  const noise = noiseOf(seed + 3);
  return (x, y) => {
    let [near, best] = [Infinity, 0];
    for (let k = 0; k <= STEPS; k++) {
      const [a, b, broad] = places[k];
      const far = Math.sqrt((x - a) * (x - a) + (y - b) * (y - b)) - broad * 0.7;
      if (far < near) [near, best] = [far, k];
    }
    if (near > WIDE * 0.3) return NONE;
    const [cx, cy, half] = places[best];
    const [ax, ay] = places[Math.max(0, best - 1)];
    const [bx, by] = places[Math.min(STEPS, best + 1)];
    const v = ((bx - ax) * (y - cy) - (by - ay) * (x - cx)) / (Math.hypot(bx - ax, by - ay) * half);
    // (the round foot of it, below where its way begins)
    const past = best === 0 ? Math.max(Math.abs(v), Math.hypot(x - cx, y - cy) / half) : Math.abs(v);
    const u = best / STEPS;
    const laid = past > 1.15 ? 0 : ink(u, u * long + 6, Math.sign(v) * past, half);
    const much = isSolid ? 0.8 * ramp(laid, 0.1, 0.5) + 0.2 * laid : laid;
    const gold = much * ramp(u, 0.3, 0.5) * (1 - ramp(u, 0.7, 0.95)) * ramp(v, -0.1, 0.35) * (1 - ramp(v, 0.6, 0.9)) * ramp(noise(v * half / 1.3, u * 3), 0.4, 0.75);
    return [much, u, gold];
  };
}
const NONE = [0, 0, 0];

const signOf = (isSolid) => (seed) => {
  const [first, second] = [touch(seed * 3 + 210, -WIDE - 2, -HIGH / 2, isSolid), touch(seed * 3 + 211, 3, -HIGH / 2 + 1, isSolid)];
  // (each has its own half of the picture)
  const at = (which) => (x, y) => {
    const point = x < 0 ? first(x, y) : second(x, y);
    return [point[which], x < 0 ? point[1] * 0.55 : 0.4 + point[1] * 0.6];
  };
  return {
    width: WIDE * 2 + 14,
    height: HIGH + 10,
    layers: [
      { pigment: ['--clay-500', '--clay-600'], at: at(0) },
      { pigment: ['--ochre', '--pigment-gold'], at: at(2) },
    ],
  };
};
const [sign, solidSign] = [signOf(false), signOf(true)];

/** An opening quotation mark in clay, with a little gold: two touches of a full brush. Its parent gives it its place. isSolid: its clay is even, as thick paint is. */
export const BrushSign = ({ nth = 0, drawn, waits, isSolid, className }) => <InkMark paint={isSolid ? solidSign : sign} nth={nth} drawn={drawn} waits={waits} className={className} />;
