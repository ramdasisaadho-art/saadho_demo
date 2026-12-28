import { InkMark } from '#components/articles/ink/InkMark.jsx';
import { handOf, ramp, strokeOf } from '#components/articles/ink/pigment.js';

const TURN = 2 * Math.PI;

function round(seed) {
  const hand = handOf(seed + 70);
  const [size, flat, lean] = [hand(16.5, 18.5), hand(0.9, 0.98), hand(-0.5, 0.5)];
  // Where it is set down (low, on the left), and how far round it goes
  const [begins, goes] = [hand(1.75, 2.5), hand(0.88, 0.97)];
  const [broad, closes] = [hand(5.6, 7), hand(0.02, 0.12)];
  const runsOut = hand(0.56, 0.68);
  const ink = strokeOf(seed + 71, { dry: (u) => -0.1 + 0.34 * ramp(u, 0, runsOut) + 0.6 * ramp(u, runsOut, 1.05), hair: 0.8 });
  const at = (x, y) => {
    const [a, b] = [x * Math.cos(lean) + y * Math.sin(lean), (y * Math.cos(lean) - x * Math.sin(lean)) / flat];
    const u = ((((Math.atan2(b, a) - begins) / TURN) % 1) + 1) % 1 / goes;
    const half = (broad / 2) * (1 - 0.5 * ramp(u, 0.02, 0.4) + 0.3 * ramp(u, 0.4, 0.7) - 0.35 * ramp(u, 0.75, 1));
    const v = (Math.hypot(a, b) - size * (1.03 - closes * u + 0.03 * Math.sin(u * 9 + seed))) / half;
    return [ink(u, u * goes * TURN * size, v, half), u];
  };
  return { width: 60, height: 60, layers: [{ pigment: ['--ink-2', '--ink'], at }] };
}

/** An open round, made in one breath: set down heavily, light over the top, and gone before it closes. */
export const BetweenRound = ({ drawn, nth }) => <InkMark paint={round} nth={nth} drawn={drawn} />;
