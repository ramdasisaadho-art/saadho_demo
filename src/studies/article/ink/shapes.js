import { lineOf } from './brushed.js';

/*
  The shapes a broad brush makes round some words. Each is given where they stand in its box, { left, right, top, bottom, width, height }, px,
  and gives { outline, leaves } (brushed.js). None comes nearer to them than CLEAR, however many they are.
*/
const CLEAR = 20;

/** The character for "one": the brush is set down slanting, passes slender, and is pressed once more at the end. */
export function waist({ left, right, top, bottom, width, height }) {
  const [wide, end, middle] = [right - left, width - right, (left + right) / 2];
  const [over, under] = [top - CLEAR, bottom + CLEAR];
  const outline = lineOf(
    [left * 0.1, 8],
    [[left * 0.9, 2], [left + wide * 0.16, over], [middle, over]],
    [[right - wide * 0.14, over], [right + end * 0.02, 16], [right + end * 0.36, 10]],
    [[right + end * 0.68, 10], [width - end * 0.1, top * 0.22], [width - 8, top * 0.62]],
    [[width - 1, top + 20], [width - 1, bottom - 20], [width - 6, bottom + 24]],
    [[width - end * 0.12, height - 14], [right + end * 0.6, height - 3], [right + end * 0.12, height - 3]],
    [[right - wide * 0.08, height - 3], [middle + wide * 0.2, under], [middle - wide * 0.04, under]],
    [[left + wide * 0.2, under], [left + wide * 0.08, height - 12], [left * 0.86, height - 12]],
    [[left * 0.3, height - 12], [left * 0.42, top + (bottom - top) * 0.45], [left * 0.1, 8]],
  );
  return { outline, leaves: { from: [right + end * 0.16, height / 2], to: [width, height / 2 - 8], broad: [height / 2, height / 2], slants: 0.06, keeps: -0.6 } };
}

/** The falling stroke: it begins as thin as the tip of the brush, swells as the hand leans on it, and leaves in a lifted point. */
export function leaf({ left, right, top, bottom, width, height }) {
  const [wide, high, end] = [right - left, bottom - top, width - right];
  const outline = lineOf(
    [2, 10],
    [[left * 0.7, top * 0.36], [left + wide * 0.3, top - CLEAR * 2.1], [left + wide * 0.6, top - CLEAR * 1.9]],
    [[right + end * 0.36, top - CLEAR * 1.5], [right + end * 0.26, bottom - 34], [width - 2, bottom - 14]],
    [[right + end * 0.6, bottom + 8], [right + end * 0.16, height - 3], [right - wide * 0.2, height - 3]],
    [[left + wide * 0.14, height - 3], [left - CLEAR * 1.1, height - 3], [left - CLEAR * 1.1, bottom - Math.min(60, high * 0.36)]],
    [[left - CLEAR * 1.1, top + high * 0.06], [left * 0.56, top * 0.5], [2, 10]],
  );
  return { outline, leaves: { from: [right + end * 0.26, bottom + 2], to: [width + 6, bottom - 16], broad: [52, 14], keeps: 0.75 } };
}

/** One touch, as heavy as the hand: round, and lifted away over its right shoulder. */
export function drop({ left, right, top, bottom, width, height }) {
  const [halfWide, halfHigh] = [(right - left) / 2, (bottom - top) / 2];
  const [x, y] = [left + halfWide, top + halfHigh];
  const [far, deep] = [halfWide + left - 3, height - y - 3];
  // As round as it can be with every word on it
  let round = 2;
  while (round < 6 && ((halfWide + 4) / far) ** round + ((halfHigh + 4) / deep) ** round > 1) round += 0.05;
  const on = (turn) => [Math.cos(turn), Math.sin(turn)].map((n, i) => [x, y][i] + [far, deep][i] * Math.sign(n) * Math.abs(n) ** (2 / round));
  const [FROM, TO] = [-1.8, 0.1 - 2 * Math.PI];
  const body = Array.from({ length: 121 }, (_, k) => on(FROM + ((TO - FROM) * k) / 120));
  const [first, last] = [body[0], body[120]];
  // (its end is broad: the tufts are what one sees of it)
  const [over, under] = [[width - 34, 0], [width, 38]];
  const lifted = lineOf(
    last,
    [[last[0] + 2, last[1] - (last[1] - under[1]) * 0.5], [under[0] - (under[0] - last[0]) * 0.5, under[1] + (last[1] - under[1]) * 0.26], under],
    [[width, 20], [width - 16, 0], over],
    [[over[0] - (over[0] - first[0]) * 0.34, 14], [first[0] + (over[0] - first[0]) * 0.3, first[1] - 2], first],
  );
  return { outline: [...body, ...lifted.slice(1)], leaves: { from: [right - 14, top - CLEAR * 0.4], to: [width - 4, 8], broad: [70, 34], keeps: 0.2 } };
}
