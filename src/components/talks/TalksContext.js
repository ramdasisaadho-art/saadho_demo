import { createContext, useContext } from 'react';

/**
 * What every piece of the talks' pages may need, however deep it stands:
 *   words, features   content/site/talks.yaml
 *   subject(key)      a topic or a tag as something to press: { key, name, count, on, link }
 *                     (src/sections/Talks/find/README.md)
 *   wide              the list has the page's whole width: three columns on a laptop
 *   bar, setBar       the room in the bar that stays under the header, an element, or null where
 *                     there is no such bar (src/sections/Talks/more/README.md)
 *   Bar               the design of that bar (find/README.md, "The bar that stays"), and what it may show:
 *   chosen            what narrows the list: { subject: whether one is chosen, everything(): takes it off, ways:
 *                     [{ key, said, off() }]: the language and the length that are set, clear(): takes all off }
 *   reading           the list as it is read, { within: a ref to it, talks }; null where the way through it says
 *                     the time itself, and while something is searched for
 */
export const TalksContext = createContext(null);
export const useTalksContext = () => useContext(TalksContext);
