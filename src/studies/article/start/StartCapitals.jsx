import { takeWords, useTaken } from './opening.js';
import './start-capitals.css';

/** The first words in small spaced capitals; in Hindi, which has none, in the red ink a scribe took for them. */
export function StartCapitals({ paragraph }) {
  useTaken(paragraph, 'start-capitals', takeWords);
  return null;
}
