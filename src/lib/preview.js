import { useSyncExternalStore } from 'react';
import { useHydrated, useNow } from './hooks.js';
import { stored } from './stored.js';

/*
  Prototype: what stands in for the real thing until there is one. Two things in a page's address
  preview it, on every page:
    ?now=2026-12-13T07:45:00+05:30   as if it were this moment (a Sunday's doors open, or live)
    ?user=1 or ?user=0               someone signed in, or nobody (otherwise as this browser was left)
  When people really sign in, usePreviewPerson gives way to their account, and usePreviewNow to
  useNow (hooks.js).
*/

const asked = (name) => new URLSearchParams(window.location.search).get(name);

/** Prototype: the time now, moved to the one the address asks for. Only for the browser. */
export const previewNow = () => new Date(Date.now() + shift());

/** The same, as it goes on; null in the built HTML. */
export function usePreviewNow() {
  const hydrated = useHydrated();
  const now = useNow();
  return hydrated ? new Date(now.getTime() + shift()) : null;
}

// How far the moment asked for is from the page's own opening, worked out once
let shiftMs;
function shift() {
  if (shiftMs !== undefined) return shiftMs;
  // A + typed in an address arrives as a space (…T07:45:00+05:30)
  const then = Date.parse(asked('now')?.replace(' ', '+'));
  shiftMs = Number.isNaN(then) ? 0 : then - Date.now();
  return shiftMs;
}

/** Prototype: whoever signs in, any number and any six digits, is this person. */
const PERSON = { name: 'Vani Sharma', contact: '+91 98765 43210' };
/** Prototype: said under the code's boxes. */
export const ANY_CODE = 'Prototype: any 6 digits will do.';

const remembered = stored('saadho-proto-user');
// Once someone has signed in or out on this page, that outweighs its address
let isChosenHere = false;

function person() {
  const inAddress = asked('user');
  if (!isChosenHere && (inAddress === '1' || inAddress === '0')) return inAddress === '1' ? PERSON : null;
  return remembered.read() === 1 ? PERSON : null;
}

function set(signedIn) {
  isChosenHere = true;
  remembered.write(signedIn ? 1 : 0);
}
const signIn = () => set(true);
const signOut = () => set(false);

/** Prototype: { user, signIn, signOut }. user: { name, contact }, null for nobody, or undefined
    until the browser can say (the built HTML is everyone's). */
export function usePreviewPerson() {
  const user = useSyncExternalStore(remembered.follow, person, () => undefined);
  return { user, signIn, signOut };
}
