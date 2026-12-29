/* The page's words are only divided, never written: a title where its photograph opens, a text at the ends of its sentences. */

/** A title in two halves: the first has n words. */
export function halves(title, n) {
  const all = title.split(' ');
  return [all.slice(0, n).join(' '), all.slice(n).join(' ')];
}

/** A text in groups of so many sentences: groupsOf(text, [3, 1]); what is left over stands with the last. */
export function groupsOf(text, counts) {
  const all = text.split(/(?<=[.?!]["”]?) (?=[A-Z"“])/);
  let at = 0;
  return counts.map((n, i) => all.slice(at, i === counts.length - 1 ? undefined : (at += n)).join(' '));
}
