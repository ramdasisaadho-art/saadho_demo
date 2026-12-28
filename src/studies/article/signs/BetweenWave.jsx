import { Sign } from './Sign.jsx';

const ink = { color: 'var(--ink-2)', deep: 'var(--ink)' };
const STROKES = [
  { ...ink, through: [[2, 25], [16, 23.5], [30, 15.5], [43, 7], [54, 6], [60, 12], [56, 17]], press: [0.6, 1.6, 3.6, 5.6, 5, 2.8, 0.5], dries: 0.55, takes: 1200 },
  { ...ink, through: [[37, 27], [51, 24.5], [68, 27.5], [90, 24]], press: [0.8, 3, 2.6, 0.6], light: 0.8, ink: 0.7, dries: 0.15, at: 950, takes: 900 },
];

/** A wave: one stroke rises and turns over, a drier one runs on under it. */
export const BetweenWave = ({ drawn, nth }) => <Sign width={92} height={32} strokes={STROKES} drawn={drawn} nth={nth} />;
