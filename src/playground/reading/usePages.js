import { useLayoutEffect, useState } from 'react';

/**
 * What is said, in pages: as many sentences on each as have room, and none is cut.
 * measure: a ref to an empty page, laid out as they all are and unseen, with an element for its words (data-words) which
 *          `write(el, piece, n)` adds a sentence to, and a few letters (data-letters), as wide as their font makes them
 * Returns { pages: [first, …], the number of the sentence each page begins with, null until they are measured; laid: another
 * number each time they have been, in another room or as the letters came }.
 */
export function usePages(measure, pieces, write) {
  const [measured, set] = useState({ pages: null, laid: 0 });
  useLayoutEffect(() => {
    const page = measure.current;
    if (!page || !pieces) return;
    let size = '';
    const letters = page.querySelector('[data-letters]');
    const count = () => {
      const now = `${page.clientWidth} ${page.clientHeight} ${letters.offsetWidth}`;
      if (!page.clientHeight || now === size) return;
      size = now;
      const words = page.querySelector('[data-words]');
      const isFull = () => page.scrollWidth > page.clientWidth + 1 || page.scrollHeight > page.clientHeight + 1;
      const firsts = [0];
      words.replaceChildren();
      pieces.forEach((piece, n) => {
        write(words, piece, n);
        if (!isFull() || firsts.at(-1) === n) return;
        words.replaceChildren();
        firsts.push(n);
        write(words, piece, n);
      });
      words.replaceChildren();
      set(({ laid }) => ({ pages: firsts, laid: laid + 1 }));
    };
    count();
    const seen = new ResizeObserver(count);
    seen.observe(page);
    seen.observe(letters);
    return () => seen.disconnect();
  }, [measure, pieces, write]);
  return measured;
}

/** The page a sentence stands on. */
export const pageOf = (pages, n) => Math.max(0, pages.findLastIndex((first) => first <= n));
