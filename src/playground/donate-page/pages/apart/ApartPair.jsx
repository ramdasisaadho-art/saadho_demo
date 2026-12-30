import { cx } from '#lib/cx.js';
import './apart-pair.css';

const SIDES = ['left', 'right'];

/**
 * One photograph in two halves. Each half is the whole photograph, cut to its side, and both lie in the same place: so when nothing holds them
 * apart any more there is no seam between them. What it stands in says how large it is (--w, --h) and moves the halves: halfClass, each with its side in --from.
 * pairs: [{ key, src, alt, width, height, place }] (photos.js), one over the other;  now: the key of the one that is seen
 */
export function ApartPair({ pairs, now, className, halfClass }) {
  return (
    <div className={cx('apart-pair', className)} role="img" aria-label={pairs.find(({ key }) => key === now).alt}>
      {SIDES.map((side) => (
        <div key={side} className={cx('apart-pair__half', `apart-pair__half--${side}`, halfClass)}>
          <div className="apart-pair__light">
            {pairs.map(({ key, src, width, height, place }) => (
              <img key={key} className="apart-pair__photo" data-on={key === now || undefined} src={src} width={width} height={height} style={place} alt="" decoding="async" draggable="false" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
