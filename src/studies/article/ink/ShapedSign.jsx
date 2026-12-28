import { brushed, lineOf } from './brushed.js';
import { InkMark } from '#components/articles/ink/InkMark.jsx';

/** The way one touch goes, from its foot to where it is lifted, in shares of its width and height. */
const TOUCHES = {
  // Pressed flat and heavy, and drawn up short
  heavy: [[0.02, 0.62], [[0.02, 0.34], [0.34, 0.08], [0.94, 0]], [[0.7, 0.16], [0.62, 0.3], [0.66, 0.4]], [[0.94, 0.42], [1, 0.58], [0.98, 0.72]], [[0.95, 0.92], [0.72, 1], [0.48, 1]], [[0.18, 1], [0.02, 0.86], [0.02, 0.62]]],
  // Slender: two small leaves
  slender: [[0, 0.72], [[0, 0.4], [0.42, 0.14], [1, 0]], [[0.7, 0.18], [0.56, 0.32], [0.58, 0.48]], [[0.86, 0.5], [0.94, 0.66], [0.86, 0.8]], [[0.78, 0.95], [0.56, 1], [0.38, 0.99]], [[0.14, 0.97], [0, 0.88], [0, 0.72]]],
  // Round, with a small lifted tail
  round: [[0, 0.68], [[0, 0.34], [0.3, 0.08], [0.86, 0]], [[0.6, 0.14], [0.46, 0.26], [0.46, 0.4]], [[0.8, 0.34], [1, 0.5], [1, 0.69]], [[1, 0.88], [0.8, 1], [0.5, 1]], [[0.2, 1], [0, 0.88], [0, 0.68]]],
};

/** Two touches of one kind side by side, so wide and so high each, px; the second stands a little lower. */
const signOf = (kind, wide, high, gap) => (seed) => {
  const touch = (n, left, top) => {
    const on = ([x, y]) => [left + wide * x, top + high * y * (n ? 0.97 : 1)];
    const [from, ...curves] = TOUCHES[kind];
    return brushed({ outline: lineOf(on(from), ...curves.map((points) => points.map(on))), loose: 0.3, net: 2, seed: seed * 3 + 60 + n, box: [-wide - gap - 10, -high / 2 - 10, wide * 2 + gap * 2 + 20] });
  };
  const [first, second] = [touch(0, -wide - gap / 2, -high / 2), touch(1, gap / 2, -high / 2 + 2)];
  return {
    width: wide * 2 + gap + 12,
    height: high + 12,
    layers: [{ pigment: ['--clay-500', '--clay-600'], at: (x, y) => [(x < 0 ? first : second)(x, y)[0], (x < 0 ? 0 : 0.45) + 0.5 * (0.5 - y / high)] }],
  };
};

const SIGNS = { heavy: signOf('heavy', 38, 46, 8), slender: signOf('slender', 29, 54, 7), round: signOf('round', 32, 44, 10) };

/** An opening quotation mark in solid clay, by the hand that painted the stroke (ShapedStroke.jsx). kind: heavy, slender or round. */
export const ShapedSign = ({ kind, nth = 0, drawn, waits, className }) => <InkMark paint={SIGNS[kind]} nth={nth} drawn={drawn} waits={waits} className={className} />;
