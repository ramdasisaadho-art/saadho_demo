import { CardCorner } from './CardCorner.jsx';
import { CardEvening } from './CardEvening.jsx';
import { CardPile } from './CardPile.jsx';
import { CardThread } from './CardThread.jsx';
import { findsAs } from './FoundFilms.jsx';

/* Four ways a talk that was found says why it is here, and opens in its own place. Each is a whole design of what a
   search finds (sections/Talks/found/README.md): one line in studies/designs.js makes it a study. */
export const FindsCorner = findsAs(CardCorner, 'finds-corner');
export const FindsThread = findsAs(CardThread, 'finds-thread', { flows: true });
export const FindsEvening = findsAs(CardEvening, 'finds-evening');
export const FindsPile = findsAs(CardPile, 'finds-pile', { flows: true });
