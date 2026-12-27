import { settle } from '#components/talks/rows/settle.js';

/** A card's film is about to be watched, or to be put away. Where it stands small at rest (--film-grows in the card's
    CSS), it grows to the card's width, and what is round it makes room. Its parts are marked for settle.js. */
export function growFilm(card, apply) {
  if (getComputedStyle(card).getPropertyValue('--film-grows').trim() === '1') settle(card, apply, [], { stays: true });
  else apply();
}
