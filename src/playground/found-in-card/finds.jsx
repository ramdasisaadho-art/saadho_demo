import { FindsCorner } from '#studies/talks/found/FindsCorner.jsx';
import { FoundFilms } from '#studies/talks/found/FoundFilms.jsx';
import { CardEvening } from './CardEvening.jsx';
import { CardPile } from './CardPile.jsx';
import { CardThread } from './CardThread.jsx';

/** A design of what is found (README.md), of a way the card stands: Finds, for STUDIES.talks.found. */
function findsAs(Card, className, { flows = false } = {}) {
  const Finds = (props) => <FoundFilms {...props} Card={Card} className={className} flows={flows} />;
  Finds.saysSubjects = true;
  // Whole rows, of two and of three
  Finds.few = () => 12;
  return Finds;
}

/* Four ways a talk that was found says why it is here, and opens in its own place. Each is a whole design of what a
   search finds (sections/Talks/found/README.md): one line in studies/designs.js makes it a study. */
export { FindsCorner };
export const FindsThread = findsAs(CardThread, 'finds-thread', { flows: true });
export const FindsEvening = findsAs(CardEvening, 'finds-evening');
export const FindsPile = findsAs(CardPile, 'finds-pile', { flows: true });
