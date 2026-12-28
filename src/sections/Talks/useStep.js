import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { beforeStepIn, pageAddress } from '#components/talks/theater/step.js';
import { followers } from '#lib/followers.js';
import { addressOf, readAddress } from '#lib/talks/address.js';

/* The page's address changes under it, by this hook or by the browser's Back */
const { follow, tell } = followers('popstate');

/** push: a step of its own, which Back undoes;  state: { topic, searching, fromBar, begun, more, newer, rested }, kept with the step
    (and what useReturn keeps there) */
export function write(address, push, state) {
  const now = window.history.state;
  if (push) window.history.pushState(state, '', address);
  // The theater lies over the list, and the address is its own
  else if (now?.under) window.history.replaceState({ ...now, ...state, under: address }, '');
  else window.history.replaceState({ ...now, ...state }, '', address);
  tell();
}

/** How long the typing rests before its words are in the address, in ms: Safari lets it change only so often. */
const REST = 400;

const NO_RESTS = [];

/** Something kept with the step, so coming back finds it there; none: where nothing is. */
const useKeptIn = (name, none) => useSyncExternalStore(follow, () => window.history.state?.[name] ?? none, () => none);

/**
 * The browser's step the page is at, as it changes.
 * base, topics: the page's own address, and the taxonomy's topics;  builtOn: the subject it was built with
 * Returns:
 *   where    its address, "/talks/on/anger?length=short"
 *   choice   what that chooses (address.js), with the words that are typed and not yet in it
 *   setTyped(words)   words are being typed, { q }; null: none are
 *   more, newer   how many "Show more talks" has added, and "Show newer talks"
 *   rested   where in the list one pressed to go on
 *   fromBar  the search it stands for began in the bar that stays, deep in the list
 */
export function useStep({ base, topics, builtOn }) {
  const where = useSyncExternalStore(follow, pageAddress, () => `${base}${builtOn ? `/on/${builtOn}` : ''}`);
  const written = useMemo(() => {
    const [pathname, search = ''] = where.split('?');
    // A tag may be filed under two topics: the one it was met under is kept with the step
    const from = typeof window === 'undefined' ? null : window.history.state?.topic;
    return readAddress({ pathname, search }, { base, topics }, from);
  }, [where, base, topics]);

  const [typed, setTyped] = useState(null);
  const choice = useMemo(() => (typed ? { ...written, ...typed } : written), [written, typed]);
  useEffect(() => {
    if (!typed) return;
    const put = () => {
      write(addressOf({ ...written, ...typed }, base, window.location.search), false, { topic: written.topic });
      setTyped(null);
    };
    const rest = setTimeout(put, REST);
    // Gone into the theater of what they have just found, one comes back to them
    const stop = beforeStepIn(put);
    return () => {
      clearTimeout(rest);
      stop();
    };
  }, [typed, written, base]);
  useEffect(() => {
    const back = () => setTyped(null);
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  return { where, choice, setTyped, more: useKeptIn('more', 0), newer: useKeptIn('newer', 0), rested: useKeptIn('rested', NO_RESTS), fromBar: useKeptIn('fromBar', false) };
}
