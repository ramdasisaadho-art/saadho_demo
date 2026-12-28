import { useId, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { PlainWay } from './PlainWay.jsx';
import { useLightGlides } from './useLightGlides.js';
import './ways.css';

/**
 * How the list is narrowed: the language, the length. Each a row of a few words, one of them chosen, with a light behind it that
 * glides to the next (quiet: it goes over by light); what would leave no talk can't be.
 * quiet: with how many there are of each, no frame, and as many lines as it needs (on a phone one, which slides); the name is only read out
 * plain: words only, no frame, no counts and no "any" (PlainWay.jsx)
 * ways: [{ key, name, value, options: [{ value, label, lang, count }] }];  choose({ [key]: value })
 */
export function Ways({ ways, choose, quiet = false, plain = false }) {
  const id = useId();
  if (plain) return ways.map((way) => <PlainWay key={way.key} way={way} choose={choose} />);
  return ways.map((way) => <Way key={way.key} {...{ way, choose, quiet }} id={`${id}-${way.key}`} />);
}

function Way({ way, choose, quiet, id }) {
  const row = useRef(null);
  useLightGlides(row, way.value);
  return (
    <div className={cx('ways', quiet && 'ways--quiet')} role="radiogroup" aria-labelledby={id}>
      <span className={quiet ? 'visually-hidden' : 'ways__name t-meta'} id={id}>{way.name}</span>
      <div className="ways__row no-bar" ref={row}>
        <span className="ways__light" />
        {way.options.map(({ value, label, lang, count }) => (
          <label key={label} className="ways__one t-body-s" lang={lang}>
            <input
              type="radio"
              className="ways__radio"
              name={id}
              checked={value === way.value}
              disabled={!count && value !== way.value}
              onChange={() => choose({ [way.key]: value })}
            />
            {label}
            {quiet && <span className="ways__count">{count}</span>}
          </label>
        ))}
      </div>
    </div>
  );
}
