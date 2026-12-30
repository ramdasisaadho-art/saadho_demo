import { useId, useRef, useState } from 'react';
import { useHydrated } from '#lib/hooks.js';

/** So far across, px, and more across than down: a swipe. */
const FAR = 36;

/**
 * One of several, which one goes through oneself: their words are a tablist, and what belongs to each stands in one place, of which only the chosen one is there.
 * Keyboard: the words are one stop; the arrow keys choose, Home and End go to the first and last (as components/Tabs.jsx). After the last comes the first.
 * count: how many. Returns { at, go(by), list, tab(i), panel(i), swipes }: which one it is, on or back, and what the row, a word, what belongs to it and the
 * place a finger goes across are given (`touch-action: pan-y` in its CSS)
 */
export function useOneOf(count) {
  const id = useId();
  // (with no script all of them are there to read: the first render shuts none)
  const hydrated = useHydrated();
  const [at, setAt] = useState(0);
  const tabs = useRef([]);
  const from = useRef(null);
  const go = (by) => setAt((i) => (i + by + count) % count);

  return {
    at,
    go,
    list: {
      role: 'tablist',
      onKeyDown: (e) => {
        const to = { ArrowRight: (at + 1) % count, ArrowLeft: (at - 1 + count) % count, Home: 0, End: count - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        setAt(to);
        tabs.current[to].focus({ preventScroll: true });
      },
    },
    tab: (i) => ({
      ref: (el) => void (tabs.current[i] = el),
      type: 'button',
      role: 'tab',
      id: `${id}-tab-${i}`,
      'aria-controls': `${id}-${i}`,
      'aria-selected': i === at,
      tabIndex: i === at ? 0 : -1,
      onClick: () => setAt(i),
    }),
    panel: (i) => ({ role: 'tabpanel', id: `${id}-${i}`, 'aria-labelledby': `${id}-tab-${i}`, 'data-on': i === at || undefined, inert: hydrated && i !== at }),
    swipes: {
      onPointerDown: (e) => {
        from.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
      },
      onPointerUp: (e) => {
        if (!from.current) return;
        const [x, y] = [e.clientX - from.current.x, e.clientY - from.current.y];
        from.current = null;
        if (Math.abs(x) > FAR && Math.abs(x) > Math.abs(y) * 1.4) go(x < 0 ? 1 : -1);
      },
    },
  };
}
