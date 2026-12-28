import { useCallback, useLayoutEffect } from 'react';

/**
 * How large a word is, and the paper that grows out of it, for the CSS to move between the two (quiet-ways.css). Written on `whole`:
 *   --around          how wide the list is, in px: the room in the nearest positioned element
 *   --word-w          the word's width, in px;  --paper-w, --paper-h: the paper's
 *   --small-x, --small-y   the word's box as a part of the paper's, 0 to 1: a shadow that is scaled keeps to its edges so
 * whole, word, paper: refs. The word ends where `whole` does; the paper may reach out over that, and has as much more before the word
 * Returns hidden(): how much of the paper stands below the window's foot, where that is very low
 */
export function useGrowsFromWord(whole, word, paper) {
  useLayoutEffect(() => {
    if (!word.current) return undefined;
    const root = whole.current;
    const put = (name, value) => root.style.setProperty(name, value);
    const measure = () => {
      const around = root.offsetParent;
      // Not drawn: this is told again once it has a size
      if (!around) return;
      const { paddingLeft, paddingRight } = getComputedStyle(around);
      put('--around', `${around.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)}px`);
      const { offsetWidth: w, offsetHeight: h } = paper.current;
      const { offsetWidth, offsetHeight } = word.current;
      const beyond = paper.current.offsetLeft + w - root.offsetWidth;
      put('--word-w', `${offsetWidth}px`);
      put('--paper-w', `${w}px`);
      put('--paper-h', `${h}px`);
      put('--small-x', ((offsetWidth + 2 * beyond) / w).toFixed(4));
      put('--small-y', (offsetHeight / h).toFixed(4));
    };
    measure();
    const watch = new ResizeObserver(measure);
    [word.current, paper.current, root.offsetParent].forEach((el) => el && watch.observe(el));
    return () => watch.disconnect();
  }, [whole, word, paper]);
  return useCallback(() => Math.max(0, paper.current.getBoundingClientRect().bottom - window.innerHeight), [paper]);
}
