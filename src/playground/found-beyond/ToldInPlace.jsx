import { useEffect, useRef } from 'react';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { Told } from './Told.jsx';
import './told-in-place.css';

/** All that was found, in a place of its own beside the film: it scrolls there, and goes along with the film. */
export function ToldInPlace({ className, ...told }) {
  const { words } = useTalksContext();
  const view = useRef(null);
  const { now } = told;
  useEffect(() => {
    const at = view.current?.querySelector('.is-now');
    if (!at) return;
    const [box, room] = [at.getBoundingClientRect(), view.current.getBoundingClientRect()];
    if (box.top >= room.top && box.bottom <= room.bottom) return;
    view.current.scrollTo({ top: view.current.scrollTop + box.top - room.top - room.height / 3, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [now]);
  return (
    <SoftScroll className={cx('told-place', className)} label={words.card.aboutTalk} ref={view}>
      <Told {...told} />
    </SoftScroll>
  );
}
