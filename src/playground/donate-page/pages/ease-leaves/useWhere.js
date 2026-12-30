import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { travel } from './travel.js';

/** How far into its stretch a cause is once it has been pressed: a little scrolling back leads to the one before it, a little more on to the next. */
const WITHIN = 0.3;

/** From where to where something reaches, in px from the page's top. */
const placeOf = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return { top: top + window.scrollY, bottom: bottom + window.scrollY, height: bottom - top };
};

/**
 * Where one is on the way down: the one answer to what is open. The way is laid out in stretches, one after another (EaseLeaves.jsx): the first screen (as far as it
 * is the first screen: half of the way on which the leaves draw together), one for each cause, all of them side by side again while the screen opens, and what
 * follows. One is in the one at the window's top. Nothing is measured while scrolling.
 * A press goes the same way: it takes the page to that stretch (travel.js), and what is there opens as one sets out. The address keeps it, for Back and for a reload.
 *
 * keys:     the causes', in order;  next: the name, in the address, of what follows them
 * isStaged: whether the page is laid out so (STAGED, EaseLeaves.jsx); else the browser goes to the names by itself
 * Returns { at, stretch(i), press(key) }: which stretch one is in, 0 the first screen; what stretch i is given; what a link to one of the names is given
 */
export function useWhere({ keys, next, isStaged }) {
  const stretches = useRef([]);
  const [seen, setSeen] = useState(0);
  // Where a press leads, for as long as it takes to get there
  const [goal, setGoal] = useState(null);
  const isOnTheWay = useRef(false);

  useEffect(() => {
    if (!isStaged) return undefined;
    const under = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) under[isIntersecting ? 'add' : 'delete'](stretches.current.indexOf(target));
        // (where two meet on the line, it is the later one)
        if (under.size) setSeen(Math.max(...under));
      },
      { rootMargin: '0px 0px -100% 0px' },
    );
    stretches.current.filter(Boolean).forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      setSeen(0);
    };
  }, [isStaged, keys.length]);

  const go = useCallback(
    async (key, how) => {
      const to = key === next ? keys.length + 1 : keys.indexOf(key) + 1;
      const places = stretches.current.filter(Boolean).map(placeOf);
      const [first, all, step] = [places[0], places[keys.length + 1], places[keys.length].height];
      setGoal(to);
      isOnTheWay.current = true;
      const isThere = await travel(
        to > keys.length ? all.bottom + 2 : places[to].bottom - (1 - WITHIN) * step,
        // Where something goes along with the scrolling: the leaves draw together, the screen opens
        [
          [first.top, first.top + 2 * first.height],
          [all.top, all.bottom + 2],
        ],
        how,
      );
      if (isThere) setSeen(to > keys.length ? to + 1 : to);
      isOnTheWay.current = false;
      setGoal((now) => (now === to ? null : now));
      return isThere;
    },
    [keys, next],
  );

  // The address one came with
  useLayoutEffect(() => {
    const key = window.location.hash.slice(1);
    if (isStaged && (key === next || keys.includes(key)) && window.scrollY < 8) go(key, { isAtOnce: true });
  }, [isStaged, go, keys, next]);

  // Back and Forward: the browser brings back where one was, though not always, for what an address names here lies in the window all along
  useEffect(() => {
    if (!isStaged) return undefined;
    let wait = 0;
    const onBack = () => {
      cancelAnimationFrame(wait);
      wait = requestAnimationFrame(() => {
        wait = requestAnimationFrame(() => {
          const key = window.location.hash.slice(1);
          const places = stretches.current.filter(Boolean).map(placeOf);
          const here = places.findLastIndex(({ top }) => top <= window.scrollY + 1);
          const isThere = key === next ? here > keys.length : here === keys.indexOf(key) + 1;
          if (!isThere && (key === next || keys.includes(key))) go(key, { isAtOnce: true });
        });
      });
    };
    window.addEventListener('popstate', onBack);
    return () => {
      cancelAnimationFrame(wait);
      window.removeEventListener('popstate', onBack);
    };
  }, [isStaged, go, keys, next]);

  // Once a press has written one there, it goes along with the scrolling
  useEffect(() => {
    const { hash, pathname, search } = window.location;
    const isOurs = hash === `#${next}` || keys.includes(hash.slice(1));
    if (!isStaged || goal !== null || isOnTheWay.current || !isOurs) return;
    const now = seen > keys.length ? `#${next}` : seen ? `#${keys[seen - 1]}` : '';
    if (now !== hash) window.history.replaceState(window.history.state, '', pathname + search + now);
  }, [seen, goal, isStaged, keys, next]);

  return {
    at: goal ?? seen,
    stretch: (i) => ({ ref: (el) => void (stretches.current[i] = el) }),
    press: (key) => ({
      href: `#${key}`,
      onClick: async (e) => {
        if (!isStaged || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (window.location.hash !== `#${key}`) window.history.pushState(null, '', `#${key}`);
        const isThere = await go(key);
        // The keyboard goes on from there
        if (isThere && key === next) document.getElementById(next)?.focus({ preventScroll: true });
      },
    }),
  };
}
