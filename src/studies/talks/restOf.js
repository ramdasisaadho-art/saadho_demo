const heightOf = (el) => el.getBoundingClientRect().height;

/**
 * Where a card's words and its film stand while it is folded, as far down as each is, in px: { words, film }.
 * There they keep standing once it is open and longer. Told from their heights, so it can be asked while it
 * is open too: its text is as high as it was cut, and what came under its last line isn't counted.
 * CSS says how the lower one stands beside the higher: --rests, 0.5 in the middle, 1 at the foot.
 */
export function restOf(card) {
  const text = card.querySelector('.card-words__text');
  const says = card.querySelector('.card-words__says');
  const high = card.querySelector('.card-words__film').offsetHeight;
  let words = card.querySelector('.card-words__foot').getBoundingClientRect().bottom - text.getBoundingClientRect().top;
  if (says) {
    const css = getComputedStyle(says);
    words -= Math.max(0, heightOf(says) - parseFloat(css.lineHeight) * css.getPropertyValue('--lines-at-rest'));
  }
  const by = (high - words) * getComputedStyle(card).getPropertyValue('--rests');
  return { words: Math.max(0, by), film: Math.max(0, -by) };
}
