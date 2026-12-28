/*
  How far a letter's ink is from its own two edges, in hundredths of its size: at the left, at the right. A large first letter (StartLetter.astro) stands
  with its ink on the text's edge. Measured once, in the serif at 400 and in the Devanagari at 300.
*/
const LATIN = {
  A: [0, 0.1], B: [6, 3.7], C: [5, 4.3], D: [6, 5], E: [6, 5.1], F: [6, 4.5], G: [5, 2.6], H: [6, 5.8], I: [6, 6], J: [4, 3.2], K: [6, 0], L: [6, 3.4], M: [5, 5],
  N: [6, 5.2], O: [5, 5.1], P: [6, 3.1], Q: [5, -8.4], R: [6, -2], S: [5.5, 5.7], T: [2.5, 2.3], U: [4.5, 5.2], V: [0, -2.3], W: [0, -2.3], X: [0, -0.3], Y: [-1, -3.3], Z: [4.5, 4.9],
  0: [4.5, 4.2], 1: [3.5, 2.2], 2: [4.5, 6], 3: [4, 5.2], 4: [2.5, 2.2], 5: [3.5, 4.1], 6: [5, 3.8], 7: [4, 3.4], 8: [3, 3.5], 9: [3.5, 4.2],
};

/** In Hindi the upper line of nearly every letter is a little longer than its place; where it is not, only the left edge is another. */
const HINDI_RIGHT = -3.4;
const HINDI_LEFT = [
  [/^श्र/, 6],
  [/^[थधभ]/, 4.5],
  [/^श/, 4],
  [/^[अआऑऒओऔ]/, 1.5],
  [/^म/, -3],
  [/./, -3.5],
];

/** { left, right } of a first letter, in parts of its size, and whether it hasTail: something of it is under the line it stands on. */
export function edgesOf(letter) {
  if (/[\u0900-\u097f]/.test(letter)) return { left: HINDI_LEFT.find(([is]) => is.test(letter))[1] / 100, right: HINDI_RIGHT / 100, hasTail: /[\u0941-\u0944]/.test(letter) };
  // Of a figure of several letters (2025) the first and the last; of a letter with a mark on it, the letter
  const [first, ...rest] = letter.normalize('NFD').replace(/\p{M}/gu, '');
  const last = rest.at(-1) ?? first;
  return { left: (LATIN[first]?.[0] ?? 4) / 100, right: (LATIN[last]?.[1] ?? 4) / 100, hasTail: first === 'Q' };
}
