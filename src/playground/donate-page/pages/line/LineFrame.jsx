import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import './line-frame.css';

/**
 * A photograph in its frame. It comes once, by its light and a little way up, as one reaches it. The parent gives the frame its shape (className).
 * drifts: it moves a little slower than the page as one scrolls;  late: how many paces after its neighbours it comes
 */
export function LineFrame({ photo, drifts = false, late = 0, className, children }) {
  const frame = useRef(null);
  const { arrived, mark } = useArrival(frame, 0.1);
  return (
    <div ref={frame} className={cx('line-frame', arrived && 'is-here', drifts && 'line-frame--drifts', className)} style={{ '--at': photo.at, '--at-narrow': photo.narrow, '--late': late }} data-arrived={mark}>
      <Photo photo={photo} style={{ objectPosition: null }} />
      {children}
    </div>
  );
}
