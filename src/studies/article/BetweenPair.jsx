import { InkMark } from '#components/articles/ink/InkMark.jsx';
import { handOf, ramp, strokeOf } from '#components/articles/ink/pigment.js';

function pair(seed) {
  const hand = handOf(seed + 170);
  const line = (from, long, down, broad, own, [begins, ends], dry) => {
    const [tilt, bend] = [hand(-2, 0.4), hand(-1.8, 1.8)];
    const ink = strokeOf(own, { dry, hair: 0.8 });
    return (x, y) => {
      const u = (x - from) / long;
      const half = (broad / 2) * (1 - 0.22 * ramp(u, 0.05, 0.4) - 0.3 * ramp(u, 0.5, 1));
      return [ink(u, u * long, (y - down - tilt * (2 * u - 1) - bend * (2 * u - 1) ** 2) / half, half), begins + (ends - begins) * u];
    };
  };
  const [dark, light] = [hand(62, 80), hand(96, 120)];
  return {
    width: 170,
    height: 60,
    layers: [
      { pigment: ['--ink-2', '--ink'], at: line(-hand(58, 66), dark, -3, hand(6.5, 8), seed + 171, [0, 0.5], (u) => -0.1 + 0.3 * ramp(u, 0, 0.4) + 0.62 * ramp(u, 0.35, 1.02)) },
      { pigment: ['--pigment-gold', '--ochre'], at: line(-hand(34, 46), light, 5, hand(2.6, 3.4), seed + 172, [0.4, 1], (u) => -0.2 + 0.98 * ramp(u, 0.3, 1.05)) },
    ],
  };
}

/** Two strokes: a short, heavy one in dark ink, and under it a long, light one in gold. */
export const BetweenPair = ({ drawn, nth }) => <InkMark paint={pair} nth={nth} drawn={drawn} />;
