import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/**
 * As another bead is lit a light passes behind the row from the one to the other, and turns on its way if a third is
 * pressed. row: a ref to the row (BeadRow);  lit: which is lit, as a word, or null
 */
export function useLightPasses(row, lit) {
  const before = useRef(null);
  useLayoutEffect(() => {
    const passing = row.current.querySelector('.glow__passing');
    const beads = passing.offsetParent;
    const one = row.current.querySelector('.bead[data-lit]');
    const middle = (box) => box.left + box.width / 2 - beads.getBoundingClientRect().left;
    const was = before.current;
    before.current = one && middle(one.getBoundingClientRect());
    const [going] = passing.getAnimations();
    if (was === null || !one || prefersReducedMotion()) return going?.cancel();
    const from = going ? middle(passing.getBoundingClientRect()) : was;
    const light = going ? getComputedStyle(passing).opacity : 0.4;
    going?.cancel();
    passing.animate(
      { translate: [`${from}px 0`, `${before.current}px 0`], opacity: [light, 1, 0] },
      { easing: token('--ease-calm'), duration: ms('--dur-fold') },
    );
  }, [row, lit]);
}
