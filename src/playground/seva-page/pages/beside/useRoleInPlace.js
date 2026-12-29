import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { allThere } from '#components/arrive/arrives.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

const isDrawn = (el) => el.getClientRects().length > 0;
const topOf = (el) => el.getBoundingClientRect().top + window.scrollY;

/**
 * A role is read in the place of its list. All but its name goes by light; the name glides from its line to where it stands over the role, and
 * the rest comes there. Back again it is the same way round, and the list lies where it lay.
 * An open role has an address, #guest-welcome: the browser's Back closes it, and whoever comes by that address finds it open.
 *
 * section: a ref to the roles' section. In it a line of the list says data-row="<key>", the role itself has its key as its id, and in both the
 *          name says data-name
 * keys:    those of all roles
 * Returns { open, read(key), close(isByKeys) }: the key of the open one, or null
 */
export function useRoleInPlace(section, keys) {
  const [open, setOpen] = useState(null);
  const now = useRef(null);
  // Where the page was as it was left for a role
  const from = useRef(null);
  const turns = useRef(0);
  // The keyboard closed it: only then is the line it comes back to ringed (Safari would ring it after any press)
  const byKeys = useRef(false);

  const turn = useCallback(async (to) => {
    const was = now.current;
    if (to === was) return;
    now.current = to;
    const nth = ++turns.current;
    const key = to ?? was;
    if (to && !was) from.current = window.scrollY;

    const name = nameOf(section.current, key, !to);
    const goes = allBut(name, section.current).map((el) => el.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' }));
    await Promise.allSettled(goes.map(({ finished }) => finished));
    if (nth !== turns.current) return goes.forEach((one) => one.cancel());

    const lay = name && lies(name);
    flushSync(() => setOpen(to));
    goes.forEach((one) => one.cancel());
    const next = nameOf(section.current, key, Boolean(to));
    if (to || window.location.hash === '#roles') window.scrollTo({ top: topOf(section.current), behavior: 'instant' });
    else window.scrollTo({ top: from.current ?? (next ? topOf(next) - window.innerHeight / 3 : topOf(section.current)), behavior: 'instant' });
    allThere();
    if (!to) from.current = null;
    if (!to) window.history.scrollRestoration = 'auto';

    const flew = next && lay && flies(next, lay);
    for (const el of allBut(flew ? next : null, section.current)) {
      el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: flew ? ms('--dur-quick') : 0, easing: token('--ease-tone'), fill: 'backwards' });
    }
    if (to) next?.focus({ preventScroll: true });
    else next?.closest('[data-row]').querySelector('a').focus({ preventScroll: true, focusVisible: byKeys.current });
    byKeys.current = false;
    return undefined;
  }, [section]);

  const known = keys.join(' ');
  useEffect(() => {
    const asked = () => {
      const key = decodeURIComponent(window.location.hash.slice(1));
      return known.split(' ').includes(key) ? key : null;
    };
    const follow = () => turn(asked());
    window.addEventListener('popstate', follow);
    // One comes by its address: it is open, and nothing moves
    const key = asked();
    if (key && !now.current) {
      now.current = key;
      setOpen(key);
      requestAnimationFrame(() => section.current && window.scrollTo({ top: topOf(section.current), behavior: 'instant' }));
    }
    return () => window.removeEventListener('popstate', follow);
  }, [known, section, turn]);

  const read = (key) => {
    // The way back is ours: the list comes back where it lay
    window.history.scrollRestoration = 'manual';
    window.history.pushState({ ...window.history.state, fromRoles: true }, '', `#${key}`);
    turn(key);
  };
  const close = (isByKeys = false) => {
    byKeys.current = isByKeys;
    if (window.history.state?.fromRoles) {
      window.history.back();
      return;
    }
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    turn(null);
  };
  return { open, read, close };
}

/** A role's name, in its line of the list or over the role itself; null if that isn't in sight. */
function nameOf(section, key, isOpen) {
  const name = section.querySelector(isOpen ? `#${CSS.escape(key)} [data-name]` : `[data-row="${CSS.escape(key)}"] [data-name]`);
  return name && isDrawn(name) ? name : null;
}

/** Everything that is seen in the section but that name: what stands beside it, and beside all it is in. */
function allBut(name, section) {
  const all = [];
  for (let at = name ?? section.lastElementChild; at && at !== section; at = at.parentElement) all.push(...[...at.parentElement.children].filter((one) => (one !== at || !name) && isDrawn(one)));
  return all;
}

/** Where a name lies on the screen, how large its letters are and whether it is one line. */
function lies(name) {
  const { top, left, bottom, height } = name.getBoundingClientRect();
  const { fontSize, lineHeight } = getComputedStyle(name);
  return { top, left, bottom, size: parseFloat(fontSize), isALine: height < 1.5 * parseFloat(lineHeight) };
}

/** It glides from where it lay. Not if it breaks into lines, which would break elsewhere, or lay out of sight: then it comes by light, as the rest. */
function flies(name, from) {
  const to = lies(name);
  if (prefersReducedMotion() || !from.isALine || !to.isALine || from.bottom < 0 || from.top > window.innerHeight) return false;
  name.animate(
    { transform: [`translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.size / to.size})`, 'none'], transformOrigin: ['0 0', '0 0'] },
    { duration: ms('--dur-unfold'), easing: token('--ease-unfold') },
  );
  return true;
}
