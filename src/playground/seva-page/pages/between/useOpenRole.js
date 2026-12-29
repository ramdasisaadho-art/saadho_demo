import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Which role is open. An open one has an address, #guest-welcome: the browser's Back closes it, and whoever comes by that address finds it open.
 * From one role to the next the address changes, and Back still leads to the list.
 *
 * keys: those of all roles
 * turn(show, { from, to, isByKeys, isBack }): shows it, in the page's own movement: `show()` sets what is open
 * found(key): one came by its address, and it is open
 * Returns { open, press(key), close(isByKeys) }
 */
export function useOpenRole(keys, turn, found) {
  const [open, setOpen] = useState(null);
  const now = useRef(null);
  // The way back is under way: the browser tells of it a moment later
  const isLeaving = useRef(false);
  const does = useRef(null);
  useEffect(() => {
    does.current = { turn, found };
  });

  const go = useCallback((to, how) => {
    const from = now.current;
    if (to === from) return;
    now.current = to;
    does.current.turn(() => setOpen(to), { from, to, ...how });
  }, []);

  const known = keys.join(' ');
  useEffect(() => {
    const asked = () => {
      const key = decodeURIComponent(window.location.hash.slice(1));
      return known.split(' ').includes(key) ? key : null;
    };
    const follow = () => {
      window.history.scrollRestoration = 'auto';
      if (!isLeaving.current) return go(asked(), { isBack: true });
      isLeaving.current = false;
      // Another was pressed meanwhile
      if (now.current) enter(now.current);
      return undefined;
    };
    window.addEventListener('popstate', follow);
    const key = asked();
    if (key && !now.current) {
      now.current = key;
      setOpen(key);
      requestAnimationFrame(() => does.current.found(key));
    }
    return () => window.removeEventListener('popstate', follow);
  }, [known, go]);

  const close = (isByKeys = false) => {
    if (!now.current) return;
    go(null, { isByKeys });
    if (window.history.state?.fromRoles) {
      isLeaving.current = true;
      window.history.back();
    } else window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  };
  const press = (key) => {
    if (key === now.current) return close();
    if (!isLeaving.current) {
      if (now.current) window.history.replaceState(window.history.state, '', `#${key}`);
      else enter(key);
    }
    return go(key);
  };
  return { open, press, close };
}

/** The address of a role that opens. The page stays where it is as one goes back: that is part.js's to see to. */
function enter(key) {
  window.history.scrollRestoration = 'manual';
  window.history.pushState({ ...window.history.state, fromRoles: true }, '', `#${key}`);
}
