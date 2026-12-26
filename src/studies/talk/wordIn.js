/** A sentence longer than this is cut round the word found, by the letter (lib/talks/excerpt.js). */
export const LONGEST = 96;

/**
 * Where a word is found in each passage.
 * marks: what was found: a line's number → [[from, to], …]
 * Returns, for each passage, null or { count, first, words, marks }: how often it is said in it; the number of the first
 * of them among all in the talk; the sentence it stands in, and where in that.
 */
export function wordIn(passages, lines, marks) {
  let before = 0;
  return passages.map(({ from, to }) => {
    const first = before;
    let said = null;
    for (let line = from; line < to; line++) {
      const own = marks.get(line);
      if (!own) continue;
      said ??= sentenceRound(lines[line][1], own);
      before += own.length;
    }
    return said && { count: before - first, first, ...said };
  });
}

/** The line that the nth of all the marks stands in, by its number. */
export function lineOf(marks, nth) {
  let left = nth;
  for (const line of [...marks.keys()].sort((a, b) => a - b)) {
    left -= marks.get(line).length;
    if (left < 0) return line;
  }
}

/** The sentence of a line that the first of its marks stands in, with those in it. */
function sentenceRound(text, marks) {
  const [at] = marks.reduce((a, b) => (b[0] < a[0] ? b : a));
  const from = Math.max(...['.', '?', '!', '।'].map((end) => text.lastIndexOf(`${end} `, at) + 1));
  const ends = text.slice(at).search(/[.?!।](\s|$)/);
  const to = ends < 0 ? text.length : at + ends + 1;
  const lead = text.slice(from, to).search(/\S/);
  const start = from + lead;
  return { words: text.slice(start, to), marks: marks.filter(([a, b]) => a >= start && b <= to).map(([a, b]) => [a - start, b - start]) };
}
