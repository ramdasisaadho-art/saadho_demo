import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './door-photo.css';

/**
 * A photograph in its frame, framed as photos.js says: `across`, `down` and how `near`. It fills whatever it stands in.
 * ref: its place, which is as much larger than the frame as it is nearer;  sizes, eager, fetchPriority: <Photo>'s
 */
export const DoorPhoto = ({ photo, className, ref, ...rest }) => (
  <span
    ref={ref}
    className={cx('doors-photo', className)}
    style={{ '--doors-across': photo.across / 100, '--doors-down': photo.down / 100, '--doors-near': photo.near }}
  >
    <Photo photo={{ ...photo, position: `${photo.across}% ${photo.down}%` }} {...rest} />
  </span>
);

/**
 * A door that stands still: a photograph under the arch, its name on a soft shade at its foot, if it has one.
 * children: the name, and what stands over it
 */
export const Door = ({ photo, className, children, sizes }) => (
  <div className={cx('doors-door', className)} style={{ '--tint': photo.tint }}>
    <DoorPhoto photo={photo} sizes={sizes} />
    {children && <div className="doors-door__name">{children}</div>}
  </div>
);
