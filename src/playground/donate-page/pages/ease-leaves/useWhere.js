import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useMediaQuery } from '#lib/hooks.js';
import { meltOver, slideOver } from './goOver.js';

/**
 * A window with the room for the stage, in a browser whose scroll can move things, for someone who likes that. The CSS asks the same; in any other, and with no
 * script, all stands one under the other, each cause beside its photograph.
 */
const STAGED = '(prefers-reduced-motion: no-preference) and (((width >= 1000px) and (height >= 540px)) or ((width < 1000px) and (height >= 600px)))';

const placeOf = (name) => document.getElementById(name).getBoundingClientRect();

/** What the address names, if it is one of ours. */
const named = (names) => names.find((name) => window.location.hash === `#${name}`);

/**
 * Where one is on the way down, and how a press gets elsewhere. Each cause, and what follows them, has a stop on the way (.ease-leaves__stop, ease-leaves.css): its
 * top is where one comes to it, its foot is where a press leads. All that is seen goes with the scroll by itself; this only says what can be reached, and keeps
 * the address, for Back and for a reload.
 *
 * root: the ref of the whole;  names: of the causes in their order, and of what follows them
 * Returns { at, isStaged, press(name) }: how many of the names one has come to, 0 on the first screen; whether the page is laid out as a stage; what a link to
 * one of the names is given
 */
export function useWhere(root, names) {
  const isStaged = useMediaQuery(STAGED) && CSS.supports('animation-timeline: scroll()');
  const [at, setAt] = useState(0);
  const was = useRef(isStaged);

  const show = (name) => {
    if (isStaged) window.scrollTo({ top: placeOf(name).bottom + window.scrollY, behavior: 'instant' });
    else document.getElementById(name).scrollIntoView({ behavior: 'instant' });
  };

  useEffect(() => {
    // (where all stands one under the other, it is the one in the upper part of the window)
    const look = () => setAt(names.findLastIndex((name) => placeOf(name).top <= (isStaged ? 1 : window.innerHeight / 3)) + 1);
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [isStaged, names]);

  // The address one came with
  const comes = useEffectEvent(() => {
    const name = named(names);
    if (isStaged && name && window.scrollY < 8) show(name);
  });
  useLayoutEffect(() => comes(), [isStaged]);

  // In a window that has got another size one is still at the same cause
  const stays = useEffectEvent(() => at > 0 && at <= names.length && show(names[at - 1]));
  useLayoutEffect(() => {
    if (was.current !== isStaged) stays();
    was.current = isStaged;
    if (!isStaged) return undefined;
    let high = 0;
    const watch = new ResizeObserver(([{ contentRect }]) => {
      if (high && high !== contentRect.height) stays();
      high = contentRect.height;
    });
    watch.observe(document.getElementById(names.at(-1)));
    return () => watch.disconnect();
  }, [isStaged, names]);

  // Once a press has written one there, it goes along with the scrolling
  useEffect(() => {
    if (!isStaged || !named(names)) return;
    const { hash, pathname, search } = window.location;
    const now = at ? `#${names[at - 1]}` : '';
    if (now !== hash) window.history.replaceState(window.history.state, '', pathname + search + now);
  }, [at, isStaged, names]);

  return {
    at,
    isStaged,
    press: (name) => ({
      href: `#${name}`,
      onClick: (e) => {
        if (!isStaged || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (window.location.hash !== `#${name}`) window.history.pushState(null, '', `#${name}`);
        const goes = () => show(name);
        // From cause to cause the leaves slide. To what follows them it is far, and all of it would have to part at once: there one picture melts into the other
        if (name === names.at(-1)) meltOver(goes);
        else slideOver(root.current, goes);
      },
    }),
  };
}
