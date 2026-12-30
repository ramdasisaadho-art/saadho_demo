import { useEffect, useRef } from 'react';
import { EVENINGS } from '#components/talks/read/valley/hours.js';
import './ground.css';

const MOMENTS = ['late', 'rose', 'violet', 'night'];
const strength = (moment, hour) => EVENINGS.whole.styleAt(`ground-${moment}`, hour).opacity;

/**
 * The colour of the whole page at its hour (clock.js): it stands behind everything, and only the light on it changes. Its papers lie over one another as those of
 * the valley do, so the painting is always on its own ground.
 */
export function Ground({ clock }) {
  const papers = useRef([]);
  useEffect(() => {
    const light = () => MOMENTS.forEach((moment, i) => (papers.current[i].style.opacity = strength(moment, clock.now())));
    light();
    return clock.follow(light);
  }, [clock]);
  return (
    <div className="day-ground" aria-hidden="true">
      {MOMENTS.map((moment, i) => (
        <div key={moment} ref={(el) => (papers.current[i] = el)} className={`day-ground__paper day-ground__paper--${moment}`} />
      ))}
    </div>
  );
}
