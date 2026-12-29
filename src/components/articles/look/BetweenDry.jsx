import { InkMark } from '#components/ink/InkMark.jsx';
import { handOf, ramp, strokeOf } from '#components/ink/pigment.js';
import { island } from '#lib/island.jsx';
import { BetweenPlace } from './BetweenPlace.jsx';

/** The mark itself, which `nth` gives a hand of its own (components/ink/InkMark.jsx). */
export function dry(seed) {
  const hand = handOf(seed);
  const [long, broad, tilt, bend] = [hand(122, 152), hand(8, 10.5), hand(-3, 0.6), hand(-2.6, 2.2)];
  const runsOut = hand(0.3, 0.44);
  const ink = strokeOf(seed + 11, { dry: (u) => -0.1 + 0.38 * ramp(u, 0, runsOut) + 0.6 * ramp(u, runsOut, 1.02), hair: 0.8 });
  const at = (x, y) => {
    // (A little to the right: its last hairs weigh nothing, and it would seem to stand too far left)
    const u = (x - 6) / long + 0.5;
    const half = (broad / 2) * (1 - 0.24 * ramp(u, 0.04, 0.34) + 0.42 * ramp(u, 0.4, 1));
    const v = (y - tilt * (u - 0.5) * 2 - bend * (4 * (u - 0.5) ** 2 - 0.4)) / half;
    return [ink(u, u * long, v, half), u];
  };
  return { width: 170, height: 60, layers: [{ pigment: ['--clay-500', '--clay-600'], at }] };
}

/** One stroke of a brush with little ink on it: full where it is set down, then its hairs spread and part, and it leaves the paper. */
export const BetweenDry = ({ drawn, nth }) => <InkMark paint={dry} nth={nth} drawn={drawn} />;

/** In its place on an article's page (ArticleBetween.astro). */
const DryPlace = () => <BetweenPlace Between={BetweenDry} />;

export default island(DryPlace);
