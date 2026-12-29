/**
 * The sentences of a text, in groups: sentencesOf(text, [3, 1, 2, 2]). The words stay as they are, and are only divided.
 * A quotation's own full stop, before its mark, ends the sentence it stands in.
 */
export function sentencesOf(text, counts) {
  const all = text.match(/[^.]+\.["”]?\s*/g).map((one) => one.trim());
  let at = 0;
  return counts.map((n) => all.slice(at, (at += n)).join(' '));
}
