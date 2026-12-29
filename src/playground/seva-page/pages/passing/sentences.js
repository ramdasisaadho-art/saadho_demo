/** A text in groups of its sentences, never changed: sentences(text, [3, 1, 2]) are its first three, the next one and the last two. */
export function sentences(text, groups) {
  const all = text.split(/(?<=[.!?]["”]?)\s+(?=["“]?[A-Z])/);
  let at = 0;
  return groups.map((n) => all.slice(at, (at += n)).join(' '));
}
