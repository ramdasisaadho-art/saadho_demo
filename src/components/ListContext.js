import { createContext, useContext } from 'react';

/**
 * What every piece of a page that is a list may need, however deep it stands (what the page hands them: sections/parts/list/ListPage.jsx):
 *   words, features   its words, and what it has
 *   subject(key)      a topic or a tag as something to press: { key, name, count, on, link }
 *                     (src/sections/parts/list/find/README.md)
 *   wide              the list has the page's whole width: three columns on a laptop
 *   picture, look     its head's picture, and the class of its colours
 *   Still, hrefOf, stillOf   one item's small picture, its address, and its picture's
 *   bar, setBar       the room in the bar that stays under the header, an element, or null where
 *                     there is no such bar (src/sections/parts/list/more/README.md)
 */
export const ListContext = createContext(null);
export const useListContext = () => useContext(ListContext);

/**
 * What the bar that stays draws and is told, besides its props (src/sections/parts/list/find/README.md, "The bar that stays"):
 *   Bar       its design
 *   chosen    what narrows the list: { subject: whether one is chosen, everything(): takes it off, ways:
 *             [{ key, said, off() }]: the language and the length that are set, clear(): takes all off }
 *   reading   the list as it is read, { within: a ref to it, items }; null where the way through it says the
 *             time itself, and while what is found stands in its place
 *   head      what the head is given (find/README.md), for a bar with a search and subjects of its own. Its `search` also
 *             says `finds`, what is found stands there, and `isBars`, the head doesn't take the words into its own field
 *   way       { times, link } (src/sections/parts/list/more/README.md), again(): called with a choice, its list then
 *             begins under the header, all: every item of the list, newest first, toFinds(): the keyboard goes to
 *             the first of what is found
 * It is new at every turn, so it is not in ListContext, which only changes when what it holds does.
 */
export const BarContext = createContext(null);
export const useBarContext = () => useContext(BarContext);
