import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms } from '#lib/motion.js';
import { turnRole } from './turnRole.js';

const bare = () => window.location.pathname + window.location.search;

/**
 * Which role of the list is open: one at a time, each with an address, #guest-welcome. The browser's Back closes it, and whoever comes by that
 * address finds it open. The keyboard stays on the line that was pressed, for it is the same button, open or not.
 * list: a ref to the <ul>;  keys: those of all roles;  show(key): sees to it that the role is in the list
 * Returns { open, press(key): opens it, or closes it if it is open, close(), drop(): it is closed without a movement, as the list changes }
 */
export function useOneOpen(list, keys, { show }) {
  const [open, setOpen] = useState(null);
  const now = useRef(null);

  const turn = useEffectEvent((key) => {
    const was = now.current;
    if (key === was) return;
    now.current = key;
    turnRole(list.current, { opens: key, closes: was }, () => flushSync(() => {
      if (key) show(key);
      setOpen(key);
    }));
    // The way back is ours, too: left to itself only once the browser would have done it
    if (key) window.history.scrollRestoration = 'manual';
    else setTimeout(() => now.current || (window.history.scrollRestoration = 'auto'), ms('--dur-unfold'));
  });

  const asked = useEffectEvent(() => {
    const { hash } = window.location;
    // (the way to the list, from a button above: what is open there stays so)
    if (hash === '#roles') return now.current;
    const key = decodeURIComponent(hash.slice(1));
    return keys.includes(key) ? key : null;
  });

  useEffect(() => {
    const follow = () => turn(asked());
    window.addEventListener('popstate', follow);
    // (once the page has its height)
    const first = requestAnimationFrame(follow);
    return () => {
      window.removeEventListener('popstate', follow);
      cancelAnimationFrame(first);
    };
  }, []);

  const close = () => {
    // Back takes it from there (popstate)
    if (window.history.state?.ofRoles) return window.history.back();
    window.history.replaceState(window.history.state, '', bare());
    return turn(null);
  };
  const press = (key) => {
    if (key === now.current) return close();
    // The page is brought where it belongs by us, not by the browser
    window.history.scrollRestoration = 'manual';
    const say = now.current ? 'replaceState' : 'pushState';
    window.history[say]({ ...window.history.state, ofRoles: say === 'pushState' || window.history.state?.ofRoles }, '', `#${key}`);
    return turn(key);
  };
  const drop = useCallback(() => {
    if (!now.current) return;
    now.current = null;
    setOpen(null);
    window.history.scrollRestoration = 'auto';
    window.history.replaceState({ ...window.history.state, ofRoles: false }, '', bare());
  }, []);
  return { open, press, close, drop };
}
