import { useLayoutEffect } from 'react';

/** However long the title, so many lines of what the talk is about are seen; and never more than so many. */
const LEAST = 3;
const MOST = 5;
/** How much taller than its film the words may make the card, in px. */
const OVER = 12;

/**
 * What the newest talk says of itself beside its film (CardsDetails) is cut at a whole line, so that the
 * film's height leads; one line more is given where that is all it lacks. Tells the words how many lines there is room for (--lines), and the card whether
 * that is all of them (data-told): 'whole', 'cut', or 'apart' where they aren't shown beside the film.
 * card: a ref to what holds them
 */
export function useWholeLines(card, on) {
  useLayoutEffect(() => {
    if (!on) return;
    const of = (part) => card.current.querySelector(`.card-details__${part}`);
    const lead = of('lead');
    const words = lead.querySelector('.cut');
    if (!words) return;
    const tell = () => {
      if (!words.offsetHeight) {
        card.current.dataset.told = 'apart';
        return;
      }
      const line = parseFloat(getComputedStyle(words).lineHeight);
      const others = [of('name'), of('meta'), of('open')].reduce((sum, el) => sum + el.offsetHeight + parseFloat(getComputedStyle(el).marginTop), 0);
      const room = of('film').offsetHeight + OVER - others - parseFloat(getComputedStyle(lead).marginTop);
      const lines = Math.min(MOST, Math.max(LEAST, Math.floor(room / line)));
      const all = Math.round(words.scrollHeight / line);
      const isWhole = all <= lines + 1;
      lead.style.setProperty('--lines', isWhole ? all : lines);
      card.current.dataset.told = isWhole ? 'whole' : 'cut';
    };
    const watch = new ResizeObserver(tell);
    [of('film'), of('name'), words].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [card, on]);
}
