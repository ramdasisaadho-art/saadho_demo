import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { FAR } from '#components/talks/read/sheet/useWordsAlong.js';

/**
 * Keeps an element beside the sentence being said: --beside is how far down its list that begins, --tall how high it is,
 * both in pixels and without a unit. The stylesheet moves it, in the time in which the words go the other way
 * (useWordsAlong), so on the screen it stands nearly still and the sentences come to it.
 * mark: a ref to it, in the list with the elements that have data-piece;  now: the sentence's number
 * Where the words don't travel, it doesn't: as they are first drawn it is there, and at a sentence far away its light
 * comes up. Reduced motion: so it does at every one.
 */
export function useBeside(mark, now) {
  const at = useRef(null);
  useLayoutEffect(() => {
    const el = mark.current;
    const list = el.parentElement;
    const place = () => {
      const piece = list.querySelector(`[data-piece="${now}"]`);
      return piece && { '--beside': String(piece.offsetTop), '--tall': String(piece.offsetHeight) };
    };
    const isPlaced = () => Object.entries(place() ?? {}).every(([name, value]) => el.style.getPropertyValue(name) === value);
    const put = () => Object.entries(place() ?? {}).forEach(([name, value]) => el.style.setProperty(name, value));
    const putAtOnce = () => {
      el.classList.add('is-put');
      put();
      el.getBoundingClientRect();
      el.classList.remove('is-put');
    };
    const isFirst = at.current === null;
    const isNew = !isFirst && at.current !== now;
    at.current = now;
    const from = Number(el.style.getPropertyValue('--beside'));
    const to = list.querySelector(`[data-piece="${now}"]`)?.offsetTop ?? from;
    const isFar = Math.abs(to - from) > list.parentElement.clientHeight * FAR;
    if (isFirst || isFar) putAtOnce();
    else put();
    if (isNew && (isFar || prefersReducedMotion())) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    // Other lines at another width, or as the letters come: it is there at once
    const seen = new ResizeObserver(() => isPlaced() || putAtOnce());
    seen.observe(list);
    return () => seen.disconnect();
  }, [mark, now]);
}
