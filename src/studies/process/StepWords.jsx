/**
 * What a step says under its title: its words, and its figure where it has one (Figure sets it: prices.js).
 * className: the design's own for the box;  voice: the type role of the words
 */
export function StepWords({ step: { text, figure }, Figure, className, voice = 't-body' }) {
  if (!text && !figure) return null;
  return (
    <div className={className}>
      {text && <p className={voice}>{text}</p>}
      {figure && <Figure figure={figure} />}
    </div>
  );
}
