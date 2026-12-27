import { useSyncExternalStore } from 'react';

/**
 * What someone has written so far, and every form on the page that asks for the same shows. Each form may be in an
 * island of its own, so it is kept here, for as long as the page is open, and nowhere on the device.
 *
 * begin: what it is at first. Asked for when a panel first needs it, in the browser
 * Gives a hook, [draft, change]: change takes a function, from what is written to what it becomes.
 */
export function draftOf(begin) {
  let draft = null;
  const listeners = new Set();
  const follow = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const read = () => (draft ??= begin());
  const write = (change) => {
    draft = change(read());
    listeners.forEach((listener) => listener());
  };
  return () => [useSyncExternalStore(follow, read), write];
}
