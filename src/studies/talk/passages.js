import { endsSentence } from '#components/talks/read/piecesOf.js';
import { standsFor } from './standsFor.js';

/** A passage is about so long; there are never fewer or more of them in a talk than this. */
const SECONDS = 75;
const FEWEST = 5;
const MOST = 16;
/** How far from where it would end, as a part of its length, it goes to end where a sentence does. */
const EASE = 0.4;
/** A paragraph in it has about so many letters, and ends with a sentence; or at the most so many. */
const PARAGRAPH = 420;
const PARAGRAPH_MOST = 760;

/**
 * A talk in passages, worked out from its words and times alone: nobody has marked them.
 * lines: [[second, words], …]
 * Returns [{ from, to, at, until, name, paragraphs }]: its lines, from `from` up to but not with `to`; the seconds it
 * begins and ends at; one of its own sentences, which stands for it (standsFor.js); its lines' numbers, in paragraphs.
 */
export function passagesOf(lines) {
  const first = lines[0][0];
  const last = lines.at(-1)[0];
  // How long the last line takes isn't known: as long as the others, about
  const end = last + (last - first) / Math.max(1, lines.length - 1) + 1;
  const wanted = Math.min(MOST, Math.max(FEWEST, Math.round((end - first) / SECONDS)));
  const count = Math.max(1, Math.min(wanted, Math.floor(lines.length / 2)));

  const starts = [0];
  for (let left = count - 1; left > 0; left--) {
    const from = starts.at(-1);
    const length = (end - lines[from][0]) / (left + 1);
    let best = { cost: Infinity };
    for (let i = from + 1; i <= lines.length - left; i++) {
      const off = Math.abs(lines[i][0] - lines[from][0] - length) / length;
      const cost = off + (endsSentence(lines[i - 1][1]) ? 0 : EASE);
      if (cost < best.cost) best = { i, cost };
    }
    starts.push(best.i);
  }

  const passages = starts.map((from, i) => ({ from, to: starts[i + 1] ?? lines.length }));
  const names = standsFor(passages.map(({ from, to }) => lines.slice(from, to).map(([, words]) => words).join(' ')));
  return passages.map(({ from, to }, i) => ({
    from,
    to,
    at: lines[from][0],
    until: lines[to]?.[0] ?? end,
    name: names[i],
    paragraphs: paragraphsOf(lines, from, to),
  }));
}

function paragraphsOf(lines, from, to) {
  const all = [[]];
  let letters = 0;
  for (let i = from; i < to; i++) {
    all.at(-1).push(i);
    letters += lines[i][1].length;
    if (i + 1 < to && (letters > PARAGRAPH_MOST || (letters > PARAGRAPH && endsSentence(lines[i][1])))) {
      all.push([]);
      letters = 0;
    }
  }
  return all;
}

/** Which passage holds a line, by its number, or a second; -1 for none. */
export const passageOf = (passages, line) => (line < 0 ? -1 : passages.findIndex(({ to }) => line < to));
export const passageAt = (passages, second) => (second === null ? -1 : passages.findLastIndex(({ at }) => at <= second));
