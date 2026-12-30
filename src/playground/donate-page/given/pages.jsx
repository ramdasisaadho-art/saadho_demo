import { pageVersions } from '../../tools/shared/pageVersions.jsx';
import { givingOf } from './giving.js';
import { wordsOf } from './words.js';

/** Each page is fetched only where it is shown (pageVersions). */
const FILES = import.meta.glob('../pages/*/*.jsx');

/** The pages there are, as a piece's versions: { plain: draw }: those named come first, then any other, and `plain` last. A page is given `{ words, giving }`, with or without Winter Seva (README.md). */
export const PAGES = pageVersions(FILES, {
  // First the designs of the first screen and the section after it, then the whole pages
  order: ['pass', 'stream', 'ease-hands', 'ease-told', 'ease-calm', 'ease-leaves', 'ease-second', 'ease-first', 'ease-third', 'ease-fourth', 'ease-fifth', 'ease-sixth', 'ease', 'within', 'rest', 'apart', 'lens', 'focus', 'wall', 'clear', 'eyes', 'round', 'branch', 'sun', 'thread', 'brush', 'names', 'day', 'across', 'whisper', 'beside', 'glow', 'bright', 'bright-drawn', 'line', 'places', 'gold', 'fold', 'sankalp', 'walk'],
  given: ({ winter = true }) => ({ words: wordsOf(winter), giving: givingOf(winter) }),
});
