/**
 * `text` with the first `accent` in it set apart in a span of `className`, for a colour: a word
 * picked out of a line (a quote's, a paragraph's). Without the word, or if it isn't in the
 * text, the text as it is.
 */
export function withAccent(text, accent, className) {
  const at = accent ? text.indexOf(accent) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className={className}>{accent}</span>
      {text.slice(at + accent.length)}
    </>
  );
}
