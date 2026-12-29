import { useLayoutEffect, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { lay, viewIn } from '../flight.js';
import './still-photo.css';

/** A photograph at rest in a frame, cut by the same rule as one that moves (flight.js), so that the one can take the other's place unseen. Only for the eye. */
export function StillPhoto({ photo, className, ref }) {
  const frame = useRef(null);
  const picture = useRef(null);
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = frame.current;
      if (w && h) lay(picture.current, photo, viewIn(photo, { x: 0, y: 0, w, h, r: 0 }));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, [photo]);
  return (
    <span
      ref={(el) => {
        frame.current = el;
        ref?.(el);
      }}
      className={cx('places-still', className)}
      aria-hidden="true"
    >
      <span ref={picture} className="places-still__photo">
        <Photo photo={{ ...photo, alt: '' }} eager />
      </span>
    </span>
  );
}
