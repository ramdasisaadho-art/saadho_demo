import { useEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { readPace } from '#lib/pace.js';
import './bright-sun.css';

/** So much of its way, and it has reached every corner: what is left of its settling isn't waited for */
const FULL = 0.985;

/**
 * The gift is received: a small sun leaves the button that was pressed, goes up to the middle of the screen, and opens there until all of it is light.
 * from: a ref to what it leaves;  onRisen(): the screen is nothing but light
 */
export function BrightSun({ from, onRisen }) {
  const sun = useRef(null);
  const disc = useRef(null);
  const bead = useRef(null);
  useEffect(() => {
    let isHere = true;
    const plays = [];
    const play = (el, frames, options) => {
      const one = el.animate(frames, { fill: 'both', ...options });
      plays.push(one);
      return one.finished;
    };
    async function rise() {
      if (prefersReducedMotion()) {
        await play(sun.current, { opacity: [0, 1] }, { duration: ms('--dur-bloom'), easing: token('--ease-tone') });
      } else {
        const { left, top, width, height } = from.current.getBoundingClientRect();
        const dx = left + width / 2 - window.innerWidth / 2;
        const dy = Math.min(window.innerHeight, top + height / 2) - window.innerHeight * 0.42;
        play(bead.current, { scale: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease') }).catch(() => {});
        await play(sun.current, { translate: [`${dx}px ${dy}px`, '0 0'] }, { duration: 1100, easing: token('--ease-calm') });
        const opens = readPace(`700ms ${token('--ease-fold')}`);
        play(disc.current, { scale: [0.012, 1] }, { duration: opens.ms, easing: opens.css }).catch(() => {});
        await new Promise((done) => setTimeout(done, opens.ms * opens.timeAt(FULL)));
      }
      if (isHere) onRisen();
    }
    rise().catch(() => {});
    return () => {
      isHere = false;
      plays.forEach((one) => one.cancel());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="bright-sun" aria-hidden="true">
      <div ref={sun} className="bright-sun__way">
        <span ref={bead} className="bright-sun__bead" />
        <span ref={disc} className="bright-sun__disc" />
      </div>
    </div>
  );
}
