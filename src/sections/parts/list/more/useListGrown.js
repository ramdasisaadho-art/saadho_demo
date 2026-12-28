import { useLayoutEffect, useRef, useState } from 'react';
import { allThere } from '#components/arrive/arrives.js';

const firstLink = (article) => article?.querySelector('a, button');

/**
 * Keeps the reader's place as the list grows at either end, or begins elsewhere, and takes the keyboard
 * on to what came. Each is called with the press, before the list changes:
 *   older()  the first of what is added at the foot
 *   olderBySelf()  the same, but nobody pressed: the keyboard stays where it is
 *   newer()  the last of what is added above; the talk that stood first stays where it is on the screen
 *   begin()  the list begins at another time: its top comes under the header
 *   again()  it is another list: the same, and the keyboard stays where it is
 * within: a ref to the list, which says by its scroll-margin how far under the header it comes
 * count:  how many articles it shows
 * moves:  a design's own (README.md): how what came comes, once it stands in its place
 */
export function useListGrown(within, count, moves) {
  const asked = useRef(null);
  // The list may begin again just as it was: then only this has changed
  const [, tick] = useState(0);
  const articles = () => within.current.querySelectorAll('article');

  useLayoutEffect(() => {
    if (!asked.current) return;
    const { way, had, top, bySelf } = asked.current;
    const now = articles();
    const begins = way === 'begin' || way === 'again';
    if (!begins && had >= count) return;
    asked.current = null;
    if (way === 'newer') window.scrollBy({ top: now[count - had].getBoundingClientRect().top - top, behavior: 'instant' });
    if (begins) within.current.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (way !== 'older') allThere();
    if (way !== 'again' && !bySelf) firstLink(now[{ older: had, newer: count - had - 1, begin: 0 }[way]])?.focus({ preventScroll: true });
    if (way === 'older' || way === 'begin') moves?.current?.comes([...now].slice(way === 'older' ? had : 0), way);
  });

  const ask = (way, bySelf = false) => () => {
    asked.current = { way, bySelf, had: count, top: articles()[0]?.getBoundingClientRect().top };
    tick((n) => n + 1);
  };
  return { older: ask('older'), olderBySelf: ask('older', true), newer: ask('newer'), begin: ask('begin'), again: ask('again') };
}
