import { takeWords, useTaken } from '../start/opening.js';
import './start-folio.css';

/** Let the opening phrase carry the accent without breaking up a word. */
export function StartPetal({ paragraph }) {
  useTaken(paragraph, 'start-petal', takeWords);
  return null;
}
