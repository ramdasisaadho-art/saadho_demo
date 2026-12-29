import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './whole-photo.css';

/**
 * A photograph in a frame that has two shapes: small in a line of letters, and large once that has opened. The whole of it lies in the frame,
 * which shows a cut of it, so that the way from one cut to the other can be gone (part.js).
 * near: the small cut, { at: 'x% y%', by: how many times closer };  open: the large one, 'x% y%'
 * The frame's shape is its sheet's to say, --shape: its width by its height.
 */
export function WholePhoto({ photo, near, open, className, children }) {
  const [nearX, nearY] = parts(near.at);
  const [openX, openY] = parts(open);
  return (
    <span
      className={cx('seva-between-photo', className)}
      data-frame=""
      style={{ '--photo': photo.width / photo.height, '--near-x': nearX, '--near-y': nearY, '--near-by': near.by, '--open-x': openX, '--open-y': openY }}
    >
      <Photo photo={photo} className="seva-between-photo__whole" />
      {children}
    </span>
  );
}

/** '35% 22%' as two shares, for the sheet to count with. */
const parts = (at) => at.split(' ').map((one) => parseFloat(one) / 100);
