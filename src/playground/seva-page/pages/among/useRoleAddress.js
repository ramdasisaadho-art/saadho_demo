import { useEffect, useEffectEvent } from 'react';

const inAddress = () => decodeURIComponent(window.location.hash.slice(1));

/**
 * An open role has an address of its own, #guest-welcome: the browser's Back closes it, and whoever comes by that address finds it open.
 * keys: of all roles;  open: the one that is, or null;  turn(key or null, isArriving): opens or closes it, on the page
 * Returns { read(key), close() }, for what is pressed
 */
export function useRoleAddress(keys, open, turn) {
  const asked = () => (keys.includes(inAddress()) ? inAddress() : null);
  const follow = useEffectEvent(() => {
    const key = asked();
    if (key !== open) turn(key);
    if (!key) window.history.scrollRestoration = 'auto';
  });
  const arrive = useEffectEvent(() => asked() && turn(asked(), true));
  useEffect(() => {
    // (Not while React is still at it: it is drawn at once)
    queueMicrotask(arrive);
    const back = () => follow();
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  const read = (key) => {
    // The page keeps its place by itself
    window.history.scrollRestoration = 'manual';
    // From one to another: Back still leads to the wall
    if (open) window.history.replaceState(window.history.state, '', `#${key}`);
    else window.history.pushState({ ...window.history.state, fromRoles: true }, '', `#${key}`);
    turn(key);
  };
  const close = () => {
    if (window.history.state?.fromRoles) {
      window.history.back();
      return;
    }
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    turn(null);
  };
  return { read, close };
}
