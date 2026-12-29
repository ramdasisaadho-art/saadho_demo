import { useEffect, useLayoutEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';

/** How often one looks whether the page has slowed down, in ms. */
const LOOKS_MS = 80;
/** Faster than so much of the screen in a second, and one is on the way somewhere and doesn't read. */
const ON_THE_WAY = 0.9;

/**
 * What stands in the pane turns into the next by its light. The new one comes up over the old, which stays whole under it, so the pane is
 * never darker or paler on the way than one of the two.
 *   - Going on quickly, nothing turns until one slows down: only where one arrives counts.
 *   - Turned back halfway, the new one goes again from as much light as it has.
 *   - A picture that isn't loaded yet is waited for.
 * pane: a ref to what holds the layers, each with its name in data-layer;  here: the one that is to be seen
 * Returns { stack, at }: the layers in sight, from the lowest up, each { name, isOn }: it comes, or goes; and the name of the one that is meant
 */
export function usePaneTurns(pane, here) {
  const [{ stack, at }, set] = useState({ stack: [{ name: here, isOn: true }], at: here });

  useEffect(() => {
    if (here === at) return undefined;
    let isMeant = true;
    let y = window.scrollY;
    let since = performance.now();
    let timer;
    const look = async () => {
      const now = performance.now();
      const speed = (Math.abs(window.scrollY - y) / window.innerHeight / (now - since)) * 1000;
      y = window.scrollY;
      since = now;
      if (speed > ON_THE_WAY) {
        timer = setTimeout(look, LOOKS_MS);
        return;
      }
      await pane.current.querySelector(`[data-layer="${here}"] > img`)?.decode().catch(() => {});
      if (isMeant) set((was) => ({ stack: turned(was.stack, here), at: here }));
    };
    timer = setTimeout(look, LOOKS_MS);
    return () => {
      isMeant = false;
      clearTimeout(timer);
    };
  }, [pane, here, at]);

  // Once it is there, it is alone
  useLayoutEffect(() => {
    if (stack.length < 2) return undefined;
    const ofLayers = (t) => t.transitionProperty === 'opacity' && t.effect.target.dataset.layer;
    return onceDone(afterTransitions(pane.current, ofLayers), () => set({ stack: [{ name: at, isOn: true }], at }));
  }, [pane, stack, at]);

  return { stack, at };
}

/** That one comes, and what lies over it goes. What lies under it stays as it was. */
function turned(stack, name) {
  const nth = stack.findIndex((one) => one.name === name);
  if (nth < 0) return [...stack, { name, isOn: true }];
  return stack.map((one, i) => (i < nth ? one : { ...one, isOn: i === nth }));
}
