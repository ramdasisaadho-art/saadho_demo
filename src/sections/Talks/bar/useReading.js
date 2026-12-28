import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { px } from '#lib/motion.js';

/** How far down the open part of the screen the talk being looked at stands: its share of it. */
const LINE = 0.3;

/** Which of the talks in there is being looked at; undefined, if none are there. */
function lookedAt(within) {
  const articles = within.current?.querySelectorAll('article');
  if (!articles) return undefined;
  const top = px('--nav-h') + px('--bar-h');
  const line = top + (window.innerHeight - top) * LINE;
  // They stand in order down the page, so half of those left are passed over at each look
  let [low, high] = [0, articles.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (articles[middle].getBoundingClientRect().top <= line) low = middle + 1;
    else high = middle;
  }
  return low - 1;
}

/** Tells which it is as the page is scrolled, once a frame. list: another word where it is another list;  isAsked: whether anyone wants to know */
function useLooks(within, list, tell, isAsked = true) {
  const say = useEffectEvent(() => {
    const at = lookedAt(within);
    if (at !== undefined) tell(at);
  });
  useEffect(() => {
    if (!isAsked) return undefined;
    let frame = null;
    const soon = () =>
      (frame ??= requestAnimationFrame(() => {
        frame = null;
        say();
      }));
    soon();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [list, isAsked]);
  // What only now is asked for is right in its first picture
  useLayoutEffect(() => {
    if (isAsked) say();
  }, [isAsked]);
}

/**
 * Which of a list's talks is being looked at, by its place among those on show: the last that has come
 * up to a line in the upper part of the screen. -1 while the list is still under it.
 * within: a ref to what holds the list;  count: how many talks it shows
 */
export function useReading(within, count) {
  const [at, setAt] = useState(-1);
  useLooks(within, count, setAt);
  return at;
}

const NOWHERE = { within: { current: null }, talks: [] };

/**
 * The month of the talk one looks at, "2021-03": whoever asks is drawn again only when that is another.
 * reading: { within, talks }, the bar's own (TalksContext) or a list's, or null;  isAsked: while it isn't, the month stays as it was
 */
export function useMonth(reading, isAsked = true) {
  const { within, talks } = reading ?? NOWHERE;
  const monthAt = (at) => talks[Math.max(at, 0)]?.published.slice(0, 7);
  const [month, setMonth] = useState(() => monthAt(0));
  useLooks(within, `${talks[0]?.id} ${talks.at(-1)?.id} ${talks.length}`, (at) => setMonth(monthAt(at)), Boolean(reading) && isAsked);
  return talks.length ? month : undefined;
}
