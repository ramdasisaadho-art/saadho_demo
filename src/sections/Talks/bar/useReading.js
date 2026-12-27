import { useEffect, useState } from 'react';

/** How far down the open part of the screen the talk being looked at stands: its share of it. */
const LINE = 0.3;

// TODO(perf, high): the number of the talk is state, but both who use it only want its month. more/MoreYears.jsx (`const looked = useReading(list, talks.length)`) holds the whole list,
// so all its cards are drawn again (`draw(own)`) for every talk that goes by: with 204 cards ten steps of 300px cost 81 to 102 ms of script (8 to 10 ms for each row passed), with 13 cards 6.
// Keep the month ("2021-03") as the state, here, so that nothing is drawn until it changes, and let MoreYears ask for it only in the small parts that show it (a component round <Here>
// and round <Years>), not in itself. One listener for both (bar/BarPebble.jsx has a second, which measures the same cards) halves what is left.
/**
 * Which of a list's talks is being looked at, by its place among those on show: the last that has come
 * up to a line in the upper part of the screen. -1 while the list is still under it.
 * within: a ref to what holds the list;  count: how many talks it shows
 */
export function useReading(within, count) {
  const [at, setAt] = useState(-1);
  useEffect(() => {
    let frame = null;
    const look = () => {
      frame = null;
      const articles = within.current?.querySelectorAll('article');
      if (!articles) return;
      const page = getComputedStyle(document.documentElement);
      const top = parseFloat(page.getPropertyValue('--nav-h')) + (parseFloat(page.getPropertyValue('--bar-h')) || 0);
      const line = top + (window.innerHeight - top) * LINE;
      // They stand in order down the page, so half of those left are passed over at each look
      let [low, high] = [0, articles.length];
      while (low < high) {
        const middle = (low + high) >> 1;
        if (articles[middle].getBoundingClientRect().top <= line) low = middle + 1;
        else high = middle;
      }
      setAt(low - 1);
    };
    const soon = () => (frame ??= requestAnimationFrame(look));
    soon();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [within, count]);
  return at;
}

const NOWHERE = { within: { current: null }, talks: [] };

/** The month of the talk one looks at, "2021-03". reading: the bar's own (TalksContext), or null */
export function useMonth(reading) {
  const { within, talks } = reading ?? NOWHERE;
  const at = useReading(within, talks.length);
  return talks[Math.max(at, 0)]?.published.slice(0, 7);
}
