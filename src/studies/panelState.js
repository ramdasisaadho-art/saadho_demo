import { useSyncExternalStore } from 'react';

/*
  How the studies' panel stands, remembered in this browser: open or closed, and at which side of the
  window. ?studies=0 leaves the button and the panel out altogether, for a screenshot of a page.
*/

const listeners = new Set();
const follow = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** A word kept here: [its value now, how to change it, how to follow it]. Without storage, until the page is left. */
function kept(key, first) {
  let now;
  const read = () => {
    try {
      now ??= localStorage.getItem(key) ?? first;
    } catch {
      now ??= first;
    }
    return now;
  };
  const write = (value) => {
    now = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Not remembered, then
    }
    listeners.forEach((l) => l());
  };
  return { write, use: () => useSyncExternalStore(follow, read) };
}

const panel = kept('saadho-studies-panel', 'closed');
const side = kept('saadho-studies-side', 'left');

/** Whether this page offers its studies at all. */
export const offersStudies = () => new URLSearchParams(window.location.search).get('studies') !== '0';

export const openPanel = (isOpen) => panel.write(isOpen ? 'open' : 'closed');
export const usePanelOpen = () => panel.use() === 'open';

export const toSide = side.write;
/** 'left' or 'right' */
export const useSide = side.use;
