import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { useNear } from '#lib/hooks.js';
import { photoOf } from '../../given/section.js';
import calm from './light/calm.avif?url';
import './shore.css';

const SEA = photoOf('article-ocean');

/** The light's pictures (light/make.mjs), each set in the order in which they light up. */
const LIGHT = Object.entries({
  swell: import.meta.glob('./light/swell-*.avif', { eager: true, import: 'default' }),
  spark: import.meta.glob('./light/spark-*.avif', { eager: true, import: 'default' }),
}).flatMap(([set, files]) => Object.values(files).map(({ src }, n, all) => ({ set, src, turn: n / all.length })));

/**
 * Down to the sea. The page's paper turns into sky, and the second paragraph stands in it; under it lies the sea, with someone on the rocks, and at their
 * feet, on the dark ground, the last sentence. The photograph hangs from their feet: the words begin under them at every width, however long they are.
 * Only the light on the water moves, while it is in sight.
 */
export default function Shore({ two, last }) {
  const sea = useRef(null);
  const isNear = useNear(sea);
  return (
    <div className="shore">
      <div className="shore__scene">
        <div className="shore__ground">
          <Photo className="shore__near" photo={{ ...SEA, alt: '' }} sizes={coverSizes(SEA, '210vw', '0px')} />
        </div>
        <div className={cx('shore__sea', isNear && 'is-near')} ref={sea}>
          <div className="shore__picture">
            <Photo className="shore__photo" photo={SEA} sizes={coverSizes(SEA, '115vw', '0px')} />
            <div className="shore__sun" />
            <div className="shore__light" aria-hidden="true">
              <i className="shore__calm" style={{ backgroundImage: `url(${calm})` }} />
              {LIGHT.map(({ set, src, turn }) => (
                <i key={src} className={`shore__${set}`} style={{ '--turn': turn, backgroundImage: `url(${src})` }} />
              ))}
            </div>
          </div>
        </div>
        <div className="shore__shade" />
      </div>
      <p className="shore__two t-statement-l">{two}</p>
      <p className="shore__last t-display">{last}</p>
    </div>
  );
}
