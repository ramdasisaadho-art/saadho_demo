import { useRef } from 'react';
import { BetweenDry } from '#components/articles/look/BetweenDry.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import './dry-stroke.css';

/** The articles' stroke of a brush with little ink on it, painted as one comes to it. nth: which one of the page it is: each has a hand of its own */
export function DryStroke({ nth, className }) {
  const ref = useRef(null);
  const { arrived, mark } = useArrival(ref, 0);
  return (
    <div ref={ref} className={cx('seva-margin-stroke', className)} data-arrived={mark}>
      <BetweenDry drawn={arrived} nth={nth} />
    </div>
  );
}
