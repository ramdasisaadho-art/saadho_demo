import { useLayoutEffect, useState } from 'react';

/**
 * What is said, in paragraphs that have room: a few sentences that belong together (piecesOf, `opens`), parted where they are
 * longer than the room is high. So the type keeps one size.
 * measure: a ref to an empty paragraph, laid out as they all are and unseen, as high as the room
 * Returns the number of the sentence each begins with, or null until they are measured.
 */
export function useParagraphs(measure, pieces) {
  const [firsts, set] = useState(null);
  useLayoutEffect(() => {
    const el = measure.current;
    if (!pieces || !el) return;
    let size = '';
    const words = el.firstElementChild;
    const count = () => {
      const now = `${el.clientWidth} ${el.clientHeight} ${el.lastElementChild.offsetWidth}`;
      if (now === size || !el.clientHeight) return;
      size = now;
      const all = [];
      pieces.forEach(({ text, opens }, n) => {
        if (n > 0 && !opens) {
          words.append(` ${text}`);
          if (words.offsetHeight <= el.clientHeight) return;
        }
        words.textContent = text;
        all.push(n);
      });
      words.textContent = '';
      set(all);
    };
    count();
    const seen = new ResizeObserver(count);
    [el, el.lastElementChild].forEach((one) => seen.observe(one));
    return () => seen.disconnect();
  }, [measure, pieces]);
  return firsts;
}
