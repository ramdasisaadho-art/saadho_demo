import { useRef } from 'react';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';

/** The footer's links as they were: the network's own mark on a fine ring, which the brush goes round as one comes near. */
export function RingSign({ name }) {
  const place = useRef(null);
  const isSeen = useInView(place, 1);
  return (
    <span className={cx(isSeen && 'greets-seen')} style={{ '--brand': '22px' }} ref={place}>
      <BrandSign name={name} />
    </span>
  );
}
