import { useLayoutEffect, useRef } from 'react';
import leafMark from '#assets/marks/ember.svg?url';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import './fallen-leaf.css';

/** How it falls from the branch: [how far down of the way, how far aside in px, how it is turned]. */
const FALLS = [[0, 34, -50], [0.24, -20, 18], [0.5, 22, -34], [0.76, -12, 14], [1, 0, 0]];
const FALLS_MS = 2100;

/**
 * The leaf that lies before what is chosen of a few. The branch lets it go as the first is chosen: it falls from there, swinging; as another is chosen it is blown over
 * to that. There is one in each of the things to choose from, and only the chosen one's is seen.
 *
 * season:  whose leaf ('gold' | 'spring');  isHere: its thing is the chosen one
 * lay:     a ref the leaves of one group share: where the last one lay
 * high:    how far up the branch is, in px
 */
export function FallenLeaf({ season, isHere, lay, high }) {
  const leaf = useRef(null);
  useLayoutEffect(() => {
    const el = leaf.current;
    if (!isHere) return undefined;
    const now = el.getBoundingClientRect();
    const from = lay.current;
    const place = { x: now.left + window.scrollX, y: now.top + window.scrollY };
    lay.current = place;
    if (!now.width) return undefined;
    let comes;
    if (prefersReducedMotion()) comes = el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    else if (!from) {
      comes = el.animate(
        FALLS.map(([down, aside, turned]) => ({ offset: down, translate: `${aside}px ${(down - 1) * high}px`, rotate: `${turned}deg`, opacity: down ? 1 : 0, easing: 'ease-in-out' })),
        { duration: FALLS_MS, fill: 'backwards' },
      );
    } else {
      const [x, y] = [from.x - place.x, from.y - place.y];
      comes = el.animate(
        [
          { translate: `${x}px ${y}px`, rotate: '0deg' },
          { translate: `${x * 0.45}px ${y * 0.5 - 16}px`, rotate: `${x > 0 ? -28 : 28}deg` },
          { translate: '0 0', rotate: '0deg' },
        ],
        { duration: 900, easing: token('--ease-calm') },
      );
    }
    return () => {
      comes.cancel();
      lay.current = from;
    };
  }, [isHere, lay, high]);
  return <img ref={leaf} className="fallen-leaf" data-here={isHere || undefined} data-season={season} src={leafMark} width="249" height="122" alt="" />;
}
