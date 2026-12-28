import { between, painted } from '#components/articles/ink/touch.js';

/* The touches the marks being tried are painted with (QuoteMarks.jsx) */

/** Large and full, with a long tail swung up to the right. */
const swung = between(
  [[86, 146], [[66, 170], [6, 166], [3, 108]], [[0, 54], [58, 18], [136, 2]]],
  [[86, 146], [[104, 126], [104, 96], [84, 80]], [[64, 64], [82, 28], [138, 6]]],
);
export const SWUNG = painted(140, 164, { ...swung, seed: 4, parts: 0.6, hairs: 34, gold: [[0.62, 0.9], [0.54, 0.84]] });

/** Full below, its tail parted into a few hairs. */
const full = between(
  [[80, 116], [[62, 142], [4, 136], [2, 88]], [[0, 44], [42, 14], [97, 2]]],
  [[80, 116], [[98, 96], [96, 76], [80, 64]], [[62, 51], [66, 24], [99, 5]]],
);
export const FULL = [3, 7].map((seed) => painted(100, 134, { ...full, seed, parts: 0.68, hairs: 26, gold: [[0.62, 0.92], [0.56, 0.86]] }));

/** The same without gold, in finer hairs, for one so large that they are seen. */
export const LARGE = [12, 15].map((seed) => painted(100, 134, { ...full, seed, parts: 0.7, hairs: 46 }));

/** Slender, drawn up in one long breath. */
const slender = between(
  [[38, 142], [[22, 150], [3, 128], [4, 98]], [[5, 54], [48, 18], [110, 1]]],
  [[38, 142], [[50, 134], [48, 114], [35, 100]], [[20, 82], [52, 32], [112, 3]]],
);
export const SLENDER = [5, 9].map((seed) => painted(114, 146, { ...slender, seed, parts: 0.62, hairs: 14 }));

/** One drop whose tail turns over, as a wave does, and runs dry on its way down. */
const turned = between(
  [[74, 134], [[52, 154], [2, 144], [2, 90]], [[2, 34], [48, 3], [98, 3]], [[146, 3], [178, 32], [184, 78]]],
  [[74, 134], [[96, 112], [90, 86], [68, 76]], [[44, 64], [62, 27], [102, 26]], [[138, 26], [168, 44], [179, 80]]],
);
export const TURNED = painted(188, 148, { ...turned, seed: 6, parts: 0.6, hairs: 22, gold: [[0.5, 0.86], [0.4, 0.74]] });
