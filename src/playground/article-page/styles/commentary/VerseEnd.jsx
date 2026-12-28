import { Ornament } from '#components/icons/Ornament.jsx';
import { StrokesAround } from '#components/StrokesAround.jsx';
import './verse-end.css';

/** What closes a verse: whose words they are, or the two upright strokes a verse ends with in a manuscript (॥), between two level ones. All the brush's. */
export function VerseEnd({ name, drawn, className }) {
  return (
    <StrokesAround as={name ? 'figcaption' : 'div'} drawn={drawn} className={className}>
      {name ? (
        <span className="verse-end__name">{name}</span>
      ) : (
        <span className="verse-end__bars">
          <Ornament name="rule-s" stretch drawn={drawn} />
          <Ornament name="rule-s" stretch drawn={drawn} />
        </span>
      )}
    </StrokesAround>
  );
}
