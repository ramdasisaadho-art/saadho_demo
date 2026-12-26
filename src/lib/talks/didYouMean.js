/* "Did you mean …?" for a word that is not one of the known ones: the nearest of them, if any is near. */

/** The edit distance between two words. */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** ' Did you mean "mind"?': the known keys nearest to a wrong one, or nothing. */
export function didYouMean(wrong, known) {
  const reach = Math.max(2, Math.ceil(wrong.length / 3));
  const near = known
    .map((key) => ({ key, away: key.includes(wrong) || wrong.includes(key) ? 1 : distance(wrong, key) }))
    .filter(({ away }) => away <= reach)
    .sort((a, b) => a.away - b.away)
    .slice(0, 3);
  return near.length ? ` Did you mean ${near.map(({ key }) => `"${key}"`).join(' or ')}?` : '';
}
