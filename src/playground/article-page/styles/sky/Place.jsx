import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './place.css';

/** Where a photo's subject is ("82% 60%"), its height as a share of the photo's own. */
const focusOf = (position = '50% 50%') => {
  const [x, y] = position.split(' ');
  return { '--place-x': x, '--place-focus': parseFloat(y) / 100 };
};

/** …which place.css reckons with: where the photo lies in its frame is worked out there. */
const laid = (photo) => ({ ...photo, position: 'var(--place-x) var(--y)' });

const shapeOf = ({ width, height, position }) => ({ '--place-own': `${width}px`, '--place-shape': width / height, ...focusOf(position) });

/**
 * A photo one stands in: as wide as the page, its foot gone into the paper. Its subject stands low in it, so that there is sky over an
 * upright one, and no head is cut off a portrait; its top goes into the paper too, where the header lies. One too small for the page goes into the paper at its sides as well (place.css).
 * within: one among the words, whole, wider than they are
 */
export const Place = ({ photo, within = false, eager }) => (
  <div className={cx('place', within && 'place--within')} style={shapeOf(photo)}>
    <div className="place__view">
      <Photo photo={laid(photo)} sizes={within ? 'min(100vw, 980px)' : 'max(100vw, 110svh)'} eager={eager} fetchPriority={eager ? 'high' : undefined} />
    </div>
  </div>
);

/** The same place again, as a pale strip of land. It has been seen, and says nothing new. */
export const Land = ({ photo }) => (
  <div className="place place--land" style={shapeOf(photo)} aria-hidden="true">
    <div className="place__view">
      <Photo photo={laid({ ...photo, alt: '' })} sizes="100vw" />
    </div>
  </div>
);
