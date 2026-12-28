/** A letter of Devanagari is a piece: consonants joined to the last, and every sign on it. */
const HINDI = /^(?:[\u0915-\u0939\u0958-\u095f]\u093c?\u094d\u200d?)*[\u0904-\u0939\u0958-\u0961][\u093c\u093e-\u094c\u0900-\u0903\u0962\u0963]*/u;
/** A quotation mark or a bracket before the first letter. */
const OPENS = /^[“”‘’"'«(\[]*/u;

/** What a text begins with: { before: “, letter: E, with a figure all of it, alone: it is a word by itself (I, A) }, or null. */
export function firstOf(text) {
  const [before] = text.match(OPENS);
  const from = text.slice(before.length);
  const [letter] = from.match(HINDI) ?? from.match(/^\p{N}+/u) ?? from.match(/^\p{L}\p{M}*/u) ?? [];
  return letter ? { before, letter, alone: /^\s/.test(from.slice(letter.length)) } : null;
}
