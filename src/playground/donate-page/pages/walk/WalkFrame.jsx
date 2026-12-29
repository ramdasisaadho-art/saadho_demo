import { useImperativeHandle, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './walk-frame.css';

/** How a photograph is cut that may only be seen from its top on (photos.js, `tall`). */
export const cutOf = ({ tall }) => (tall ? { height: `${tall * 100}%` } : undefined);

/**
 * A photograph in its frame. It comes into its light as one reaches it, once. The parent gives the frame its shape (className).
 * ref:    the frame, which the form may grow out of and fold back into (WalkForm)
 * isLit:  there from the start, on the first screen
 */
export function WalkFrame({ photo, isLit = false, className, ref, ...rest }) {
  const frame = useRef(null);
  const isReached = useInView(frame);
  useImperativeHandle(ref, () => frame.current, []);
  return (
    <div ref={frame} className={cx('dana-walk-frame', (isLit || isReached) && 'is-lit', className)} {...rest}>
      <Photo photo={photo} style={cutOf(photo)} eager={isLit} />
    </div>
  );
}
