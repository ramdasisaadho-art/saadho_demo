import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, token } from '#lib/motion.js';

/**
 * What is written over the valley, in the light one reads by just now (skies.css). It doesn't turn from ink into cream, which would be to draw every
 * letter anew sixty times a second while night falls: it goes out, and comes back in the other colour, by its opacity alone. Halfway there was
 * nothing to be read before either.
 * root: a ref to what has data-sky;  begins: the light at first;  parts: what is written on it, as a selector
 * turned(): it has the other light
 * Returns [sky, turn(light)]
 */
export function useInk(root, { begins = 'day', parts = '.reading__hand, .reading-sky__words, .reading-sky__over', turned } = {}) {
  const [sky, setSky] = useState(begins);
  const now = useRef({ light: begins, isGoing: false });
  const turn = useCallback(async (light) => {
    if (light === now.current.light) return;
    now.current.light = light;
    // Turned round while it goes out: it comes back as it was
    if (now.current.isGoing || !root.current) return;
    now.current.isGoing = true;
    const written = [...root.current.querySelectorAll(parts)];
    const easing = token('--ease-tone');
    const goes = written.map((el) => el.animate({ opacity: 0 }, { duration: ms('--dur-release'), easing, fill: 'forwards' }));
    await Promise.allSettled(goes.map((one) => one.finished));
    now.current.isGoing = false;
    flushSync(() => setSky(now.current.light));
    if (root.current) turned?.();
    written.forEach((el) => el.animate([{ opacity: 0, offset: 0 }], { duration: ms('--dur-fold'), easing }));
    goes.forEach((one) => one.cancel());
  }, [root, parts, turned]);
  return [sky, turn];
}
