import { useEffect, useRef } from 'react';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { Told } from './Told.jsx';
import './told-in-place.css';

/**
 * All that was found, in a place of its own beside the film: it scrolls there, and goes along with the film.
 * on:   it is to be read just now
 * view: a ref to what scrolls, which may be given the keyboard's focus
 */
export function ToldInPlace({ className, on = true, view, ...told }) {
  const { words } = useTalksContext();
  const own = useRef(null);
  const place = view ?? own;
  const at = told.now?.at;
  useEffect(() => {
    const lit = place.current?.querySelector('.is-now');
    if (!lit) return;
    const [box, room] = [lit.getBoundingClientRect(), place.current.getBoundingClientRect()];
    if (box.top >= room.top && box.bottom <= room.bottom) return;
    place.current.scrollTo({ top: place.current.scrollTop + box.top - room.top - room.height / 3, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [at, place]);
  return (
    <SoftScroll className={cx('told-place', className)} on={on} label={words.card.aboutTalk} ref={place}>
      <Told {...told} />
    </SoftScroll>
  );
}
