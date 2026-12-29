import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { givingOf } from './giving.js';
import { wordsOf } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** The pages there are, as a piece's versions: { plain: draw }. `plain` last. A page is given `{ words, giving }`, with or without Winter Seva (README.md). */
export const PAGES = pageVersions(FILES, {
  order: [],
  given: ({ winter = true }) => ({ words: wordsOf(winter), giving: givingOf(winter) }),
});
