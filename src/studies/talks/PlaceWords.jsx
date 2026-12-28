import { useEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { arrowsAlong } from '#sections/parts/list/find/arrowsAlong.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import './place-words.css';

/* They stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };

/**
 * The five places as plain words in a row, on paper; the brush's line lies under the one whose lines are unfolded
 * (PlaceLines), and goes on to the next. Where there is no room the row slides, and the open one comes to its middle.
 * places: [{ name }];  open: the name of the one that is unfolded, or null;  show(name): the press on one
 * away:   they are not there just now, and how they come and go is their home's to show (useRowTurns);  ref: the row
 */
export function PlaceWords({ places, open, show, label, away, className, ref }) {
  const own = useRef(null);
  const row = ref ?? own;
  useStroke(row, open, STANDS);
  useEffect(() => {
    const el = row.current;
    const one = open && el.querySelector('.is-on');
    if (one && el.scrollWidth > el.clientWidth) el.scrollTo({ left: one.offsetLeft - (el.clientWidth - one.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [row, open]);
  return (
    <ul className={cx('place-words no-bar', 't-body', className)} ref={row} aria-label={label} data-away={away || undefined} inert={away} onKeyDown={arrowsAlong}>
      {places.map(({ name }, i) => (
        <li key={name} data-key={name} className={cx(name === open && 'is-on')}>
          <button type="button" className="place-words__one stroked-word" aria-expanded={name === open} data-first={!i || undefined} onClick={() => show(name)}>
            {name}
          </button>
        </li>
      ))}
    </ul>
  );
}
