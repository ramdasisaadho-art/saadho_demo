import { useId, useRef, useState } from 'react';

/**
 * One of several, chosen by its name: the names are a tablist, and what belongs to each stands in one place, of which only the chosen one is there.
 * Keyboard: the names are one stop; the arrow keys choose, Home and End go to the first and last (as components/Tabs.jsx).
 * keys: a key for each. Returns { at, list, tab(i), panel(i) }: which one it is, and what the row, a name and what belongs to it are given
 */
export function useOneOf(keys) {
  const id = useId();
  const [key, setKey] = useState(keys[0]);
  const at = Math.max(0, keys.indexOf(key));
  const tabs = useRef([]);

  function choose(i) {
    setKey(keys[i]);
    // (where the row is wider than the window)
    const [tab, row] = [tabs.current[i], tabs.current[i].closest('[role="tablist"]')];
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }
  function onKeyDown(e) {
    const last = keys.length - 1;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = to > last ? 0 : to < 0 ? last : to;
    choose(i);
    tabs.current[i].focus({ preventScroll: true });
  }

  return {
    at,
    list: { role: 'tablist', onKeyDown },
    tab: (i) => ({
      ref: (el) => void (tabs.current[i] = el),
      type: 'button',
      role: 'tab',
      id: `${id}-tab-${keys[i]}`,
      'aria-controls': `${id}-${keys[i]}`,
      'aria-selected': i === at,
      tabIndex: i === at ? 0 : -1,
      onClick: () => choose(i),
    }),
    panel: (i) => ({ role: 'tabpanel', id: `${id}-${keys[i]}`, 'aria-labelledby': `${id}-tab-${keys[i]}`, 'data-on': i === at || undefined, inert: i !== at }),
  };
}
