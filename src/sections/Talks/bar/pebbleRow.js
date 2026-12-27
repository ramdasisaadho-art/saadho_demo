/** From the paper's left edge to the magnifier: the field's own begins there too. */
export const SIGN_IN = 17;
/** The magnifier in the middle of its 44px. */
export const SIGN = 12;
/** As many ways there are to say the same with less room (pebble-words.css, `data-signs`). */
export const LAST = 4;

/**
 * The pebble's words in their line, and how wide they are with more or less room. To see how wide, each `data-signs` is put
 * on the pebble once and the page laid out for it; that is kept until a word says something else, or forget().
 * root: the pebble
 *   ones(), kinds()          the words, as elements, and which each is
 *   placed(signs, wanted)    { from, w }: where each stands from the pebble's left edge, and how wide it all is, for the
 *                            words `wanted`
 *   saying(room, wanted, least)   the most they can say in so much room, from `least` on: its `data-signs`
 *   wordAt(kind, signs)      where the letters of one begin in its own room
 *   isKnown()                whether they are still as wide as was kept
 */
export function readRow(root) {
  const line = root.querySelector('.pebble__line');
  const search = root.querySelector('.pebble__search');
  let text = null;
  let kept = [];

  const ones = () => [...line.querySelectorAll('.pebble__one')];
  const kinds = () => ones().map((one) => one.dataset.kind);
  const look = (signs) => {
    const said = root.dataset.signs;
    root.dataset.signs = signs;
    const { columnGap, paddingRight } = getComputedStyle(line);
    const seen = {
      begins: search.offsetWidth + parseFloat(getComputedStyle(search).marginRight) + SIGN_IN - SIGN,
      gap: parseFloat(columnGap),
      end: parseFloat(paddingRight),
      wide: ones().map((one) => one.offsetWidth),
      letters: ones().map((one) => one.querySelector('[data-word]')?.offsetLeft ?? 0),
    };
    if (said) root.dataset.signs = said;
    return seen;
  };
  const seenAt = (signs) => {
    // A word that is open has its × beside it in the least room
    const now = [...line.querySelectorAll('.pebble__one, [aria-expanded="true"]')].map((el) => `${el.dataset.kind ?? 'open'}:${el.textContent}`).join('|');
    if (now !== text) forget();
    text = now;
    return (kept[signs] ??= look(signs));
  };
  const forget = () => {
    kept = [];
  };

  const placed = (signs, wanted) => {
    const { begins, gap, end, wide } = seenAt(signs);
    let at = begins;
    const from = kinds().map((kind, i) => {
      const here = at;
      if (wide[i] && wanted.includes(kind)) at += wide[i] + gap;
      return here;
    });
    // A sign has room of its own around it
    const isSign = signs > 0 && wanted.includes('ways') && !ones().at(-1).querySelector('[data-chosen]:not([data-goes] *)');
    return { from, w: at - gap + (isSign ? 0 : end) };
  };

  return {
    root,
    ones,
    kinds,
    placed,
    forget,
    saying: (room, wanted, least = 0) => {
      let signs = least;
      while (signs < LAST && placed(signs, wanted).w > room) signs++;
      return signs;
    },
    wordAt: (kind, signs) => seenAt(signs).letters[kinds().indexOf(kind)],
    isKnown: () => {
      const { wide } = kept[Number(root.dataset.signs)] ?? {};
      return Boolean(wide) && ones().every((one, i) => one.offsetWidth === wide[i]);
    },
  };
}
