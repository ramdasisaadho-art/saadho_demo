import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/**
 * Keeps an element beside the sentence being said: --beside is how far down its list that begins, --tall how high it is,
 * both in pixels and without a unit. The stylesheet moves it, in the time in which the words go the other way
 * (useWordsAlong), so on the screen it stands nearly still and the sentences come to it.
 * mark: a ref to it, in the list with the elements that have data-piece;  now: the sentence's number
 * Reduced motion: it doesn't travel; its light goes, and comes up there.
 */
export function useBeside(mark, now) {
  const at = useRef(null);
  useLayoutEffect(() => {
    const el = mark.current;
    const list = el.parentElement;
    // Whether anything of it is new
    const put = () => {
      const piece = list.querySelector(`[data-piece="${now}"]`);
      if (!piece) return false;
      const [beside, tall] = [String(piece.offsetTop), String(piece.offsetHeight)];
      const is = el.style.getPropertyValue('--beside') !== beside || el.style.getPropertyValue('--tall') !== tall;
      el.style.setProperty('--beside', beside);
      el.style.setProperty('--tall', tall);
      return is;
    };
    const isNew = at.current !== null && at.current !== now;
    at.current = now;
    put();
    if (isNew && prefersReducedMotion()) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    // Other lines at another width, or as the letters come: it is there at once
    const seen = new ResizeObserver(() => {
      if (!put()) return;
      el.classList.add('is-put');
      el.getBoundingClientRect();
      el.classList.remove('is-put');
    });
    seen.observe(list);
    return () => seen.disconnect();
  }, [mark, now]);
}
