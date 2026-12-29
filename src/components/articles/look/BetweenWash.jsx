import { InkMark } from '#components/ink/InkMark.jsx';
import { handOf, noiseOf, ramp, wetOf } from '#components/ink/pigment.js';
import { island } from '#lib/island.jsx';
import { BetweenPlace } from './BetweenPlace.jsx';

function wash(seed) {
  const hand = handOf(seed + 130);
  const noise = noiseOf(seed + 130);
  const [long, broad, tilt, reaches] = [hand(118, 142), hand(8.5, 10.5), hand(-2, 1), hand(0.36, 0.52)];
  const [light, dark] = [
    wetOf(seed + 131, { body: 0.36, rim: 0.3, creeps: 1.6, rough: 0.3 }),
    wetOf(seed + 131, { body: 0.46, rim: 0.5, creeps: 1.6, rough: 0.3 }),
  ];
  /** How far within the edge: a long shape with round ends, broader here and there. */
  const inside = (x, y) => {
    const u = x / long + 0.5;
    if (u <= 0 || u >= 1) return -9;
    const end = Math.min(1, (long * Math.min(u, 1 - u)) / (broad * 0.6));
    const half = (broad / 2) * Math.sqrt(1 - (1 - end) ** 2) * (0.88 + 0.24 * noise(x / 26, 2));
    return half - Math.abs(y - tilt * (2 * u - 1) - 3 * (noise(x / 46, 9) - 0.5));
  };
  /** The clay that was let into it while it was wet: gone, unevenly, on the way. */
  const clay = (u, x, y) => 1 - ramp(u + 0.34 * (noise(x / 17 + 60, y / 5) - 0.5), reaches - 0.34, reaches + 0.3);
  return {
    width: 190,
    height: 60,
    layers: [
      { pigment: ['--pigment-gold', '--ochre'], at: (x, y) => [light(inside(x, y), x, y) * (1 - 0.75 * ramp(x / long + 0.5, 0.5, 1)), x / long + 0.5] },
      { pigment: ['--clay-500', '--clay-600'], at: (x, y) => [dark(inside(x, y), x, y) * clay(x / long + 0.5, x, y), 0.25 + 0.75 * (x / long + 0.5)] },
    ],
  };
}

/** One wet stroke: clay that ran into ochre, dried darker at its edge, and was hardly more than water at the end. */
export const BetweenWash = ({ drawn, nth }) => <InkMark paint={wash} nth={nth} drawn={drawn} />;

/** In its place on an article's page (ArticleBetween.astro). */
const WashPlace = () => <BetweenPlace Between={BetweenWash} />;

export default island(WashPlace);
