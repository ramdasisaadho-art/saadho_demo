import '#components/articles/look/start-letter.css';
import { edgesOf } from '#components/articles/look/letterEdges.js';
import './starts-large.css';

/** A paragraph that begins with the articles' large letter, three lines high, as StartLetter.astro writes it. The letter stays in the text for all but the eye. */
export function StartsLarge({ text }) {
  const { left, right, hasTail } = edgesOf(text[0]);
  return (
    <p className="seva-margin-starts">
      <span className="start-letter" style={{ '--left': left, '--right': right }} data-tail={hasTail || undefined} aria-hidden="true">
        <span className="start-letter__glyph">{text[0]}</span>
      </span>
      <span className="seva-margin-starts__plain">{text[0]}</span>
      {text.slice(1)}
    </p>
  );
}
