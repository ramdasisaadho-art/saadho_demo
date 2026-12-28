import { Sign } from './Sign.jsx';

const leaflet = { color: 'var(--pigment-umber)', deep: 'var(--ink-2)', vein: 0.1, takes: 650, loose: 0.6, nose: 0.2, dries: 0.5, ragged: 2, hair: 2 };
const STROKES = [
  { ...leaflet, through: [[25, 20], [24, 11], [26, -1]], press: [0.8, 8.4, 9, 4.6, 0.3] },
  { ...leaflet, through: [[23, 24], [14, 21], [3, 21]], press: [0.6, 6.6, 7.4, 4, 0.3], at: 480 },
  { ...leaflet, through: [[27, 23.5], [35, 18], [47, 16]], press: [0.6, 6.8, 7.8, 4, 0.3], at: 960 },
  { through: [[25, 19], [25, 27], [29, 37]], press: [0.7, 1.2, 1.8], color: 'var(--pigment-umber)', deep: 'var(--ink-2)', at: 1440, takes: 550, loose: 0.4, dries: 0.8 },
];

/** A leaf of the bilva, which is laid before Shiva: three leaflets on one stalk, each one touch of the brush. */
export const BetweenBilva = ({ drawn, nth }) => <Sign width={50} height={37} strokes={STROKES} drawn={drawn} nth={nth} />;
