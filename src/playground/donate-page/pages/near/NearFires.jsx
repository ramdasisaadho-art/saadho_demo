import { useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { FIRES } from './cuts.js';
import { NearOut } from './NearOut.jsx';
import { FIRES_LIT } from './photos.js';
import './near-fires.css';

/* The piece of each photograph that is shown, up to just over their heads, in shares of it. */
const FRAMES = {
  isht: [0.3, 0.09, 0.98, 0.98],
  guru: [0.04, 0.2, 0.96, 0.93],
  sadhana: [0.05, 0.08, 0.965, 0.955],
  sangha: [0.17, 0.235, 0.94, 0.9],
  seva: [0, 0.155, 0.87, 0.95],
};

/**
 * The five fires: five photographs, each of its own shape, side by side for a finger. As one comes to the middle its people step a little over its upper edge, and go back as it leaves.
 * words: words.fires;  hint: words.hero.hint
 */
export function NearFires({ words, hint }) {
  const row = useRef(null);
  function next() {
    const { current: el } = row;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const one = [...el.children].find((li) => li.offsetLeft + li.offsetWidth / 2 > middle + 12);
    el.scrollTo({ left: one ? one.offsetLeft + one.offsetWidth / 2 - el.clientWidth / 2 : 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }
  return (
    <section id="fires" className="near-fires" aria-labelledby={headingId('fires')}>
      <SectionHead id="fires" title={words.heading} intro={words.text} className="near-fires__head" />
      <ul className="near-fires__row no-bar" ref={row} tabIndex={0} aria-labelledby={headingId('fires')}>
        {words.five.map(({ name, emblem }) => (
          <li key={emblem} className="near-fire" data-fire={emblem}>
            <NearOut photo={FIRES_LIT[emblem]} cut={FIRES[emblem]} frame={FRAMES[emblem]} />
            <p className="near-fire__name t-heading">{name}</p>
          </li>
        ))}
      </ul>
      <SwipeButton label={hint} onClick={next} className="near-fires__next" />
    </section>
  );
}
