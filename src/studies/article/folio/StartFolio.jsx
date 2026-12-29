import { FirstLetter, serifLetter } from '../start/Drawn.jsx';
import { takeWords, useTaken } from '../start/opening.js';
import './start-folio.css';

/** Two lines keep the capital close to its word, even in the narrowest column. */
export const StartFolio = (props) => <FirstLetter {...props} className="start-folio" formOf={serifLetter} lines={2} gap={props.lang === 'hi' ? 0.25 : 0.45} />;

/** Let the opening phrase carry the accent without breaking up a word. */
export function StartPetal({ paragraph }) {
  useTaken(paragraph, 'start-petal', takeWords);
  return null;
}
