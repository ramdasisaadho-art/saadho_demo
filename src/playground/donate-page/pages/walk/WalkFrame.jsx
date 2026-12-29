import { useImperativeHandle, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import './walk-frame.css';

/** How a photograph is laid of which only a part is seen (photos.js, `tall` and `wide`). */
export const cutOf = ({ tall = 1, wide = 1 }) => ({ width: `${wide * 100}%`, maxWidth: 'none', height: `${tall * 100}%` });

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
