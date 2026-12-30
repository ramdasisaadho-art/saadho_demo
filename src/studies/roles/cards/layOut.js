/**
 * How the parts of an open role may lie on a sheet with room for two columns (role-sheet.css, data-laid), and how far down the columns of each go:
 * [left, right], for the heights of what opens the role, of what one does and of what one needs, and the gap between two of them.
 *   beside   what one needs beside all the rest: the design's own
 *   shared   what one does and what one needs beside a long description. While one reads that, they stay in sight
 *   under    what one needs across the sheet, under the other two
 *   across   each across the sheet, under one another
 */
const WAYS = {
  beside: ([opening, does, needs], gap) => [opening + gap + does, needs],
  shared: ([opening, does, needs], gap) => [opening, does + gap + needs],
  under: ([opening, does]) => [opening, does],
  across: ([opening]) => [opening, 0],
};

/** The design's own way is kept while neither of its columns ends further above the other, in px: some six lines. */
const EVEN = 180;

/**
 * Lays the parts in the way that leaves the least of the paper empty. Each is tried and measured: the same words are twice as long in a column half as
 * wide, so no number of points says which it is. On a narrow screen they lie under one another, and nothing is asked.
 * parts: the element round them: the opening, then the two lists in one element
 */
export function layOut(parts) {
  const [opening, lists] = parts.children;
  const [does, needs] = lists.children;
  parts.dataset.laid = 'beside';
  const css = getComputedStyle(parts);
  const [wide, narrow] = css.gridTemplateColumns.split(' ').map(parseFloat);
  if (!narrow) return;
  const gap = parseFloat(css.rowGap);
  // As tall as its own words, and not as the column beside it
  needs.style.alignSelf = 'start';
  const empty = {};
  for (const [way, columns] of Object.entries(WAYS)) {
    parts.dataset.laid = way;
    const [left, right] = columns([opening, does, needs].map((el) => el.offsetHeight), gap);
    if (way === 'beside' && Math.abs(left - right) <= EVEN) break;
    empty[way] = Math.abs(left - right) * (left > right ? narrow : wide);
  }
  needs.style.alignSelf = '';
  const least = Math.min(...Object.values(empty));
  parts.dataset.laid = Object.keys(empty).find((way) => empty[way] === least) ?? 'beside';
}
