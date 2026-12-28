import { hair } from '#components/icons/strokes.js';

/*
  The broad nib of a reed pen. It is held at one angle, whichever way it goes: so a line down to the right is as thick as the nib is wide, and one up to the
  right is only its edge. Drawing is moving it: the outline of a stroke is its line moved half a nib one way, and back along the line moved half a nib the other way.
*/
const ANGLE = (-40 * Math.PI) / 180;

const round = (n) => Math.round(n * 100) / 100;
const at = ([x, y], dx, dy) => `${round(x + dx)} ${round(y + dy)}`;

/** 'M1 2Q3 4 5 6Z' → its strokes, each { from, parts: [[letter, …points]], isClosed }: a new one begins at every straight line, where a hand sets the pen anew. */
function strokesOf(d) {
  const strokes = [];
  let first;
  let last;
  const begin = () => strokes.push({ from: last, parts: [] });
  for (const [, letter, numbers] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = numbers.match(/-?[\d.]+/g)?.map(Number) ?? [];
    const points = n.flatMap((x, i) => (i % 2 ? [] : [[x, n[i + 1]]]));
    if (letter === 'M') {
      [first] = points;
      last = first;
      begin();
      continue;
    }
    const isStraight = letter === 'L' || letter === 'Z';
    const to = letter === 'Z' ? first : points.at(-1);
    if (last[0] === to[0] && last[1] === to[1]) {
      const { parts, from } = strokes.at(-1);
      if (letter === 'Z' && from === first && parts.length) strokes.at(-1).isClosed = true;
      continue;
    }
    if (isStraight) begin();
    strokes.at(-1).parts.push([isStraight ? 'L' : letter, ...(letter === 'Z' ? [first] : points)]);
    last = to;
    if (isStraight) begin();
  }
  return strokes.filter(({ parts }) => parts.length);
}

function outline({ from, parts, isClosed }, dx, dy) {
  const there = (x, y) => parts.map(([letter, ...points]) => letter + points.map((p) => at(p, x, y)).join(' ')).join('');
  if (isClosed) return `M${at(from, dx, dy)}${there(dx, dy)}ZM${at(from, -dx, -dy)}${there(-dx, -dy)}Z`;
  const back = parts
    .map(([letter, ...points], i) => letter + [...points.slice(0, -1).reverse(), i ? parts[i - 1].at(-1) : from].map((p) => at(p, -dx, -dy)).join(' '))
    .reverse()
    .join('');
  return `M${at(from, dx, dy)}${there(dx, dy)}L${at(parts.at(-1).at(-1), -dx, -dy)}${back}Z`;
}

/** d: the line it follows (M, L, Q, C, Z, capitals only);  nib: half its width;  least: how thin its edge is */
export function reedStroke(d, { name, nib = 1.45, least = 1.55, fill = 'currentColor' }) {
  const [dx, dy] = [nib * Math.cos(ANGLE), nib * Math.sin(ANGLE)];
  const paths = strokesOf(d).map((stroke) => `<path d="${outline(stroke, dx, dy)}"/>`).join('');
  return `<g${name ? ` data-stroke="${name}"` : ''} fill="${fill}" stroke="${fill}" stroke-width="${least}" stroke-linejoin="round" fill-rule="evenodd">${paths}</g>`;
}

/** A stroke of the nib that runs along as it is written (components/icons/strokes.js, hair): lines close beside each other, from one end of the nib to the other. */
export const reedHairs = (d, { nib = 1.9, color, from = 0 }) =>
  [-1, -0.5, 0, 0.5, 1]
    .map((side) => `<g transform="translate(${round(side * nib * Math.cos(ANGLE))} ${round(side * nib * Math.sin(ANGLE))})">${hair(d, { width: 1.5, color, from })}</g>`)
    .join('');
