const heightOf = (el) => el?.getBoundingClientRect().height ?? 0;
const px = (value) => parseFloat(value) || 0;

/**
 * Where a card's words and its film stand while it is folded, in px, so that they keep standing there once it
 * is open and longer: { words, film } as far down as each is, and says, how high the place is that the summary
 * has, from the title to the two ways: it runs on in it before anything moves. Told from their heights, so
 * it can be asked while the card is open too: the summary counts as high as it was cut.
 * CSS says where the room goes that the words leave beside the film: --rests, the share of it over them. What
 * is left of it is between them and their ways.
 */
export function restOf(card) {
  const part = (name) => card.querySelector(`.card-words__${name}`);
  const high = heightOf(part('film'));
  const text = getComputedStyle(part('text'));
  let says = 0;
  if (part('says')) {
    const css = getComputedStyle(part('says'));
    says += px(css.marginTop) + Math.min(heightOf(part('says')), px(css.lineHeight) * css.getPropertyValue('--lines-at-rest'));
  }
  const foot = px(getComputedStyle(part('foot')).marginTop) + heightOf(part('ways'));
  const words = px(text.paddingTop) + heightOf(part('head')) + says + foot + px(text.paddingBottom);
  const by = high - words;
  const over = by * getComputedStyle(card).getPropertyValue('--rests');
  return { words: Math.max(0, over), film: Math.max(0, -over), says: says + Math.max(0, by - over) };
}
