import { Sign } from './Sign.jsx';

const STROKES = [
  {
    through: [[2, 28], [12, 22], [22, 13], [31, 3], [32.5, 3.5], [38, 12], [47, 19], [54, 14.5], [57, 14.5], [65, 21], [78, 23.5], [94, 27], [112, 28]],
    press: [0.5, 1, 1.4, 1.4, 5.2, 5.4, 1.6, 1.6, 4.4, 3, 2.2, 1.6, 0.5],
    color: 'var(--clay-500)', deep: 'var(--clay-700)', ink: 0.72, dries: 0.35, loose: 0.9, takes: 1900,
  },
];

/** The Himalayas as one line of the brush: light as it climbs, heavy as it comes down, and dry where it runs out into the plain. */
export const BetweenMountains = ({ drawn, nth }) => <Sign width={114} height={32} strokes={STROKES} drawn={drawn} nth={nth} />;
