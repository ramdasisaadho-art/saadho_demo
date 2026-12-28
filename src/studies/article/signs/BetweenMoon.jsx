import { Sign } from './Sign.jsx';

/** Round its middle, from the horn on the left, under it, to the one on the right. */
const ROUND = [212, 180, 148, 116, 84, 52, 20].map((turn) => (turn * Math.PI) / 180).map((turn) => [34 + 11.5 * Math.cos(turn), 10 + 11.5 * Math.sin(turn)]);

const STROKES = [
  { through: ROUND, press: [0.3, 2.4, 5, 6.4, 5.2, 2.6, 0.3], loose: 0.35, color: 'var(--ochre)', deep: 'var(--clay-lit)', dries: 0.6, nose: 0.3, takes: 1200 },
  { through: [[17, 31], [31, 30], [46, 31.5], [66, 30]], press: [0.4, 1.8, 1.4, 0.3], color: 'var(--ink-3)', light: 0.75, ink: 0.75, dries: 0.2, at: 1050, takes: 900 },
];

/** The young moon in one stroke, lying as it does on Shiva's brow, and a breath of cloud under it. */
export const BetweenMoon = ({ drawn, nth }) => <Sign width={72} height={33} strokes={STROKES} drawn={drawn} nth={nth} />;
