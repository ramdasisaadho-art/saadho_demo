import { useCallback, useEffect, useState } from 'react';

/**
 * Which part of the page one is reading: the last that has come up to the middle of the screen. A part's words stand in its middle, so it
 * turns just when what one has read and what one comes to are equally far from there.
 * within: a ref to what holds the parts; each says its name in data-beside. One may lie in another. A part may be put out of sight, or change
 *         its name: both are seen as they happen
 * Returns { here, lead }. here: its name.  lead(name): that one is to be here, until one reads on
 */
export function useHere(within) {
  const [here, setHere] = useState('hero');

  useEffect(() => {
    let last = null;
    const tell = () => {
      const middle = window.innerHeight / 2;
      const part = [...within.current.querySelectorAll('[data-beside]')].filter((one) => one.offsetHeight && one.getBoundingClientRect().top <= middle).at(-1);
      const name = part?.dataset.beside;
      if (!name || name === last) return;
      last = name;
      setHere(name);
    };
    // Measured only as one of them comes to the middle, or leaves it. (The document is its root: in a frame, as the playground has it, the
    // margins would count for the window round it)
    const middle = new IntersectionObserver(tell, { root: document, rootMargin: '-50% 0px -49.9% 0px' });
    const watch = () => within.current.querySelectorAll('[data-beside]').forEach((part) => middle.observe(part));
    watch();
    // Parts come and go with the roles that are shown, and the first place gives the roles' section its name
    const changes = new MutationObserver(() => {
      watch();
      tell();
    });
    changes.observe(within.current, { subtree: true, childList: true, attributeFilter: ['data-beside'] });
    return () => {
      middle.disconnect();
      changes.disconnect();
    };
  }, [within]);

  return { here, lead: useCallback((name) => setHere(name), []) };
}
