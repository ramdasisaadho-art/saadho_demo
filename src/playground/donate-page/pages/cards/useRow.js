import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/**
 * A row one swipes. The moving is the browser's own (overflow, scroll-snap), so a finger going down across it always moves the page; script only
 * reads where the row has come to, and brings it further by a button or an arrow key. Nothing here runs while the page itself is scrolled.
 *
 *   const row = useRow(slides.length);
 *   <ul ref={row.view} onScroll={row.onScroll} onPointerDown={row.onTouch} onKeyDown={row.onKeyDown}>  its places are the elements in it with data-stop
 *
 * at: which place it is at;  go(i): brings it there, and after the last to the first
 */
export function useRow(count) {
  const view = useRef(null);
  const [at, setAt] = useState(0);
  // Where a button is bringing it: until it is there, what it passes on the way doesn't count
  const goal = useRef(null);

  const places = () => {
    const el = view.current;
    const room = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
    const most = el.scrollWidth - el.clientWidth;
    return [...el.querySelectorAll('[data-stop]')].map((stop) => Math.min(stop.offsetLeft - room, most));
  };

  function onScroll() {
    const { scrollLeft } = view.current;
    const all = places();
    if (goal.current !== null) {
      if (Math.abs(all[goal.current] - scrollLeft) > 2) return;
      goal.current = null;
    }
    // (the last ones may share the row's end: the furthest of them counts)
    let near = 0;
    all.forEach((left, i) => {
      if (Math.abs(left - scrollLeft) <= Math.abs(all[near] - scrollLeft)) near = i;
    });
    setAt(near);
  }

  function go(i) {
    const to = (i + count) % count;
    const left = places()[to];
    goal.current = Math.abs(left - view.current.scrollLeft) > 2 ? to : null;
    setAt(to);
    view.current.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  // Another width: the row stays at its place
  const latest = useRef(at);
  useEffect(() => {
    latest.current = at;
  });
  useEffect(() => {
    let wide = view.current.clientWidth;
    const watch = new ResizeObserver(() => {
      if (view.current.clientWidth === wide) return;
      wide = view.current.clientWidth;
      view.current.scrollTo({ left: places()[latest.current], behavior: 'instant' });
    });
    watch.observe(view.current);
    return () => watch.disconnect();
  }, []);

  return {
    view,
    at,
    go,
    onScroll,
    /** A finger takes over from the button. */
    onTouch: () => {
      goal.current = null;
    },
    onKeyDown: (e) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const isAll = view.current.scrollWidth <= view.current.clientWidth + 1;
      if (!by || isAll || e.target.matches('input, select, textarea') || at + by < 0 || at + by >= count) return;
      e.preventDefault();
      go(at + by);
    },
  };
}
