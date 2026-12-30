import { useRef } from 'react';
import { useInView } from '#lib/hooks.js';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { cx } from '#lib/cx.js';
import './prayer.css';

/**
 * Before one gives: a sentence alone in the dark. Then the sheet to give on (children), in the light of a lamp, and under it how one may offer.
 * isGone: it has been given, and all of it goes by light
 */
export function Prayer({ prayer, isGone, children }) {
  const sheet = useRef(null);
  const isLit = useInView(sheet, 0.1);
  return (
    <section className={cx('day-prayer', isGone && 'is-gone')} data-nav="dark" inert={isGone} aria-labelledby="day-prayer-title">
      <div className="container day-prayer__pause">
        <h2 className="t-display" id="day-prayer-title">{prayer.pause}</h2>
        <p className="t-lede">{prayer.text.slice(prayer.pause.length).trim()}</p>
      </div>
      <div className="container day-prayer__light" ref={sheet}>
        <Lamplight lit={isLit} />
        {children}
      </div>
    </section>
  );
}
