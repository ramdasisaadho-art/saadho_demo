/** Letters: so many stand on one leaf at the most, unless a single piece has more. */
const MOST = 290;

/** What is said, a few sentences to a leaf: pieces as useSentences has them → for each piece, the numbers [from, to) of those
    on its leaf. A leaf ends with a sentence where it can. */
export function leavesOf(pieces) {
  const leaves = [];
  let [from, letters] = [0, 0];
  const close = (to) => {
    for (let n = from; n < to; n++) leaves[n] = [from, to];
    [from, letters] = [to, 0];
  };
  pieces.forEach(({ text }, n) => {
    if (n > from && letters + text.length > MOST) close(n);
    letters += text.length + 1;
  });
  close(pieces.length);
  return leaves;
}
