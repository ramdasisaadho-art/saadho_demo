import { useEffect, useEffectEvent } from 'react';
import { theaterNow } from '#components/talks/theater/step.js';

const inAddress = () => decodeURIComponent(window.location.hash.slice(1));
/** A step of the browser's own, which its Back takes back. */
const stepTo = (key) => window.history.pushState({ ...window.history.state, fromRoles: true }, '', `#${key}`);

/**
 * An open role has an address of its own, #guest-welcome: the browser's Back closes it, and whoever comes by that address finds it open.
 * keys: of all roles;  open: the one that is, or null;  turn(key or null, isArriving): opens or closes it, on the page. It returns false where Back has
 *       closed something else, which lay over the role: that stays open, and Back is there for it again
 * Returns { read(key), close() }, for what is pressed
 */
export function useRoleAddress(keys, open, turn) {
  const asked = () => (keys.includes(inAddress()) ? inAddress() : null);
  const follow = useEffectEvent(() => {
    // A video of the page has gone into the theater, which has an address of its own: the page is as it was under it
    if (theaterNow()) return;
    const key = asked();
    if (key !== open && turn(key) === false) stepTo(open);
    // (Once the browser is done with going back: told so in the midst of it, Safari still takes the page to where it was)
    if (!key) setTimeout(() => !inAddress() && (window.history.scrollRestoration = 'auto'), 300);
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
    else stepTo(key);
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
