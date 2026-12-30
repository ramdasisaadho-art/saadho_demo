import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, drawn, ms } from '#lib/motion.js';

/** How long the hall is dark, once its valley has come, before the lamp is lit: a breath. A share of --dur-settle. */
const BREATH = 0.8;

/**
 * What happens once one has given: all of the page goes dark, only the valley is left, and then its lamp is lit.
 * page, hall: refs;  title: the thank-you's, which takes the focus
 * Returns the phase: 'open', 'goes', 'night', 'lit' (Hall.jsx)
 */
export function useGiven(isDone, { page, hall, title }) {
  const [phase, setPhase] = useState('open');
  useEffect(() => {
    if (!isDone) return undefined;
    let isLeft = false;
    const isHere = () => !isLeft;
    const fades = () => afterTransitions(page.current, ({ transitionProperty }) => transitionProperty === 'opacity');
    const wait = (time) => new Promise((done) => setTimeout(done, time));
    (async () => {
      setPhase('goes');
      await drawn();
      await fades();
      if (!isHere()) return;
      // In the dark nobody sees that the page is another: what was over the valley is gone, and it stands at the top
      flushSync(() => setPhase('night'));
      window.scrollTo({ top: hall.current.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
      title.current?.focus({ preventScroll: true });
      await wait(1.6 * ms('--dur-bloom') + BREATH * ms('--dur-settle'));
      if (isHere()) setPhase('lit');
    })();
    return () => {
      isLeft = true;
      setPhase('open');
    };
  }, [isDone, page, hall, title]);
  // Giving again, it is open at once
  return isDone ? phase : 'open';
}
