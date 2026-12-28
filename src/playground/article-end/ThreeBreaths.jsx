import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import { wordsOf } from '../tools/shared/article-end/wordsOf.js';
import './three-breaths.css';

/** From one word to the next: a breath, ms. */
const BREATH = 900;

/** The blessing as wide as the text, a breath between its words, and the name under it in the middle. */
export function ThreeBreaths({ signed, ...given }) {
  const said = signed?.blessing ? wordsOf(signed.blessing) : [];
  return (
    <Ending {...given} className="three-breaths">
      {said.length > 0 && (
        <p className="three-breaths__blessing">
          {/* (The spaces are for who hears or copies it) */}
          {said.map((word, i) => [i > 0 && ' ', <Says key={word} at={200 + i * BREATH} as="t-title">{word}</Says>])}
        </p>
      )}
      {signed?.name && <Says at={200 + said.length * BREATH} as="t-heading" className="three-breaths__name">{signed.name}</Says>}
    </Ending>
  );
}
