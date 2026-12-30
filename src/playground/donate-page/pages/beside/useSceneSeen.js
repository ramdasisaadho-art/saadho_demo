import { useEffect, useEffectEvent, useRef } from 'react';

/**
 * Says which of these one is looking at, each time that changes: the last whose top has come over the middle of the screen.
 * Give each its `ref={seen(gift)}`: what is told, once it is that one.
 */
export function useSceneSeen(tell) {
  const all = useRef(new Map());
  const told = useEffectEvent(tell);
  useEffect(() => {
    const over = new Set();
    let now = null;
    // Its room reaches from far above to the middle: what has gone by is still in it
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) over[isIntersecting ? 'add' : 'delete'](target);
        const last = [...all.current.keys()].filter((el) => over.has(el)).sort((a, b) => a.compareDocumentPosition(b) & 2 || -1).at(-1);
        const is = last ? all.current.get(last) : null;
        if (!is || is === now) return;
        now = is;
        told(is);
      },
      { rootMargin: '1000000px 0px -50% 0px' },
    );
    all.current.forEach((_, el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, []);
  return (what) => (el) => {
    if (!el) return undefined;
    all.current.set(el, what);
    return () => all.current.delete(el);
  };
}
