import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './dawn-months.css';

const MONTHS = Array.from({ length: 12 }, (_, i) => i);

/** Twelve small suns, one for each month: in every ring the light lies open a little further than in the one before. They open one after another. Only for the eye. */
export function DawnMonths({ className }) {
  const ref = useRef(null);
  const isLit = useInView(ref, 0.2);
  return (
    <div ref={ref} className={cx('dawn-months', isLit && 'is-lit', className)} aria-hidden="true">
      {MONTHS.map((i) => (
        <span key={i} className="dawn-months__one" style={{ '--i': i, '--open': (i + 1) / MONTHS.length }} />
      ))}
    </div>
  );
}
