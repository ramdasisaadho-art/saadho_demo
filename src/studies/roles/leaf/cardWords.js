/*
  On a phone the leaf's paper grows out of the card that was pressed, and folds into it again (useLeafInPlace.js). The card's words go along, and
  cross over into the leaf's: the two titles lie on one another all the way, one growing into the other, so that the paper is never blank.
*/

/** The title in a card, or in a part of the leaf; null where there is none. */
export const titleIn = (el) => el.querySelector('.roles-leaf-card__title, [data-state="asked"] > .roles-leaf-paper__title');

/** Where the title in a card or a leaf stands on the screen, and how large its letters are. */
export function titleStands(el) {
  const title = titleIn(el);
  const { left, top } = title.getBoundingClientRect();
  return { left, top, size: parseFloat(getComputedStyle(title).fontSize) };
}

/** The words of a card without its paper, laid on the leaf, as wide as is said. An element, to be removed when they are done with. */
export function layWords(card, leaf, width) {
  const words = card.cloneNode(true);
  words.removeAttribute('id');
  words.removeAttribute('data-role');
  words.setAttribute('data-goes', '');
  words.setAttribute('aria-hidden', 'true');
  words.inert = true;
  words.style.width = `${width}px`;
  // (As it is now: the card is another as soon as its role is on the leaf)
  titleIn(words).style.color = getComputedStyle(titleIn(card)).color;
  leaf.append(words);
  return words;
}

/**
 * Words go with their title from one place on the screen to another, and only the title grows on the way.
 * places: [from, to], each as titleStands() says it. Returns the animations
 */
export function goByTitle(words, places, how) {
  const own = titleStands(words);
  return [
    words.animate({ transform: places.map((to) => `translate(${to.left - own.left}px, ${to.top - own.top}px)`) }, how),
    titleIn(words).animate({ transform: places.map((to) => `scale(${to.size / own.size})`), transformOrigin: ['0 0', '0 0'] }, how),
  ];
}
