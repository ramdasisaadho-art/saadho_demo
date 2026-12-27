import { useSyncExternalStore } from 'react';

/*
  Where one is in the playground, as the address says it. Going to another part or piece is a step for the browser's back
  button; what is chosen on it is none.
*/
const listeners = new Set();
const tell = () => listeners.forEach((l) => l());
const follow = (l) => {
  listeners.add(l);
  window.addEventListener('popstate', l);
  return () => {
    listeners.delete(l);
    window.removeEventListener('popstate', l);
  };
};

/** The address, '/playground/button?state=near', as it changes. */
export const useAddress = () => useSyncExternalStore(follow, () => window.location.pathname + window.location.search);

/** isStep: false goes there in the place of where one is, with no way back to it. */
export function go(address, { isStep = true } = {}) {
  if (address !== window.location.pathname + window.location.search) window.history[isStep ? 'pushState' : 'replaceState'](null, '', address);
  tell();
}

/** Writes what is chosen: { state: 'near', way: null }; null takes it out. */
export function write(changes) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  window.history.replaceState(window.history.state, '', url);
  tell();
}

/** This page's address with these changes, for a link. */
export function withChanges(address, changes) {
  const url = new URL(address, window.location.origin);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  return url.pathname + url.search;
}

/** For a link within the playground: pressed, it goes there without the page being loaded anew. */
export const link = (href) => ({
  href,
  onClick(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    go(href);
  },
});
