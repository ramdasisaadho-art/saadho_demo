import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { focusOf, isHighUp } from './focus.js';
import './place.css';

const shapeOf = ({ width, height, position }) => ({ '--own': `${width}px`, '--shape': width / height, ...focusOf(position) });

/**
 * A photo one stands in: as wide as the page, its foot gone into the paper. Its subject stands low in it, so that there is sky over an
 * upright one, and no head is cut off a portrait; its top goes into the paper too, where the header lies. One too small for the page goes into the paper at its sides as well (place.css).
 * within: one among the words, whole, wider than they are
 */
export const Place = ({ photo, within = false, eager }) => (
  <div className={cx('place', within && 'place--within')} style={shapeOf(photo)}>
    <Photo photo={photo} sizes={within ? 'min(100vw, 980px)' : 'max(100vw, 110svh)'} eager={eager} fetchPriority={eager ? 'high' : undefined} />
  </div>
);

/** The same place again, as a pale strip of land. It has been seen, and says nothing new. A face is not land, and would only come back pale: after a portrait there is a horizon at dusk. */
export const Land = ({ photo }) =>
  isHighUp(photo) ? (
    <div className="place place--dusk" aria-hidden="true">
      <Ornament name="rule-l" stretch className="place__horizon" />
    </div>
  ) : (
    <div className="place place--land" style={shapeOf(photo)} aria-hidden="true">
      <Photo photo={{ ...photo, alt: '' }} sizes="100vw" />
    </div>
  );
