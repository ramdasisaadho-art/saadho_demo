import { passagesOf } from '#studies/talk/passages.js';

/**
 * A talk's sections, about a minute and a quarter each, worked out from its words alone (passagesOf): nobody has marked them. Each has one of
 * his own sentences for a name.
 * lines: [[second, words], …];  pieces: its sentences (piecesOf);  length: the talk's, in seconds
 * Returns [{ first: the number of the sentence it begins with, at, lasts: in seconds, name }].
 */
export function sectionsOf(lines, pieces, length) {
  const all = passagesOf(lines)
    .map(({ at, name }, i) => ({ first: i ? pieces.findIndex((piece) => piece.at >= at - 0.3) : 0, name }))
    .filter(({ first }, i, all) => first >= 0 && (i === 0 || first > all[i - 1].first));
  return all.map((one, i) => {
    const at = pieces[one.first].at;
    return { ...one, at, lasts: (all[i + 1] ? pieces[all[i + 1].first].at : length) - at };
  });
}

/** The number of the section a sentence stands in. */
export const sectionOf = (sections, n) => Math.max(0, sections.findLastIndex(({ first }) => first <= n));
