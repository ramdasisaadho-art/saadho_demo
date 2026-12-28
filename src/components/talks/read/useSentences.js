import { useEffect, useMemo } from 'react';
import { endsSentence, piecesOf } from './piecesOf.js';
import { useSaying } from './useSaying.js';

/**
 * What is said, a sentence at a time, for the door on the page and the sheet it opens: { pieces: as piecesOf gives them, or
 * null until the words are there, now: the number of the one being said, play(n): from the beginning of one }.
 * given: what a design of `read` is given (README.md);  inWhole, the playground's: sentences aren't cut where one would
 * draw breath, to see how a very long one stands
 */
export function useSentences({ text: { lines, wake }, film, talk, inWhole }) {
  useEffect(() => wake(), [wake]);
  const pieces = useMemo(() => {
    const all = lines && piecesOf(lines, talk.seconds);
    return all && inWhole ? together(all) : all;
  }, [lines, talk.seconds, inWhole]);
  return { pieces, ...useSaying(pieces, film) };
}

/** The pieces a sentence was cut into, together again. */
function together(pieces) {
  const whole = [];
  for (const piece of pieces) {
    const before = whole.at(-1);
    if (!before || endsSentence(before.text)) {
      whole.push({ ...piece });
      continue;
    }
    const shift = before.text.length + 1;
    before.parts = [...before.parts, ...piece.parts.map((part) => ({ ...part, shift: part.shift + shift }))];
    before.text += ` ${piece.text}`;
  }
  return whole;
}
