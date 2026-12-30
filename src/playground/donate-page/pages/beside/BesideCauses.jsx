import { Photo } from '#components/Photo.jsx';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { CAUSE_PHOTOS } from './photos.js';
import './beside-causes.css';

/**
 * What for: a small photograph for each, a ring that goes to the one chosen, and its name over them, which melts into the next.
 * A cause that is given once only stays in its place among the monthly ones, pale: pressed, it takes one back to once (useBeside).
 */
export function BesideCauses({ id, gift, words, names }) {
  const keys = Object.keys(names);
  const at = keys.indexOf(gift.cause);
  return (
    <div className="beside-causes" role="radiogroup" aria-labelledby={`${id}-for`}>
      <p className="beside-causes__label t-body-s" id={`${id}-for`}>{words.label}</p>
      <p className="beside-causes__name t-heading" aria-hidden="true">
        <Turns is={gift.cause} wide>{names[gift.cause]}</Turns>
      </p>
      <div className="beside-causes__row" style={{ '--n': keys.length, '--at': at }}>
        {keys.map((key) => (
          <label key={key} className={cx('beside-causes__one', !gift.causes.some((cause) => cause.key === key) && 'is-once-only')}>
            <input
              type="radio"
              name={`${id}-cause`}
              aria-label={names[key]}
              checked={gift.cause === key}
              onChange={() => gift.setCause(key)}
              // (the one it had come to by itself is theirs too, once it is pressed)
              onClick={() => gift.setCause(key)}
            />
            <Photo photo={{ ...CAUSE_PHOTOS[key], alt: '' }} sizes="120px" />
          </label>
        ))}
        <span className="beside-causes__ring" aria-hidden="true" />
      </div>
    </div>
  );
}
