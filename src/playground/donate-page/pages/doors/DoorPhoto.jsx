import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './door-photo.css';

/** A frame of photos.js as the values door-photo.css reads; one set for the page (`as`: '-page') and one for its doors on a phone ('-swipe') */
const framed = ({ across, over = across, down, under = down, near = 1, tall = near, closed = [0, 0] }, as) => ({
  [`--doors-across${as}`]: across / 100,
  [`--doors-over${as}`]: over / 100,
  [`--doors-down${as}`]: down / 100,
  [`--doors-under${as}`]: under / 100,
  [`--doors-near${as}`]: near,
  [`--doors-tall${as}`]: tall,
  [`--doors-closed${as}`]: closed[0] / 100,
  [`--doors-closed-over${as}`]: closed[1] / 100,
});

/** …and all of a photograph's, for an element with the class doors-framed. place: see DoorPhoto */
export const framing = (photo, place) => {
  const frame = photo.places[place] ?? photo.frame;
  return { '--doors-ratio': photo.width / photo.height, ...framed(frame, '-page'), ...framed(place ? frame : (photo.places.swipe ?? frame), '-swipe') };
};

/**
 * A photograph in its frame, which is whatever it stands in, framed as photos.js says. It has its own shape, whole, and is larger than the frame.
 * place: where it stands ('side', 'band' …), if it isn't on the page itself;  ref: the picture;  sizes, eager, fetchPriority: <Photo>'s
 */
export const DoorPhoto = ({ photo, place, className, ref, ...rest }) => (
  <span ref={ref} className={cx('doors-photo doors-framed', className)} style={framing(photo, place)}>
    <Photo photo={photo} {...rest} />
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
