import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import './between-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush. */
const ALL = 'all';

/**
 * Narrows the roles to a department: plain words with their numbers, all of them in sight, and the brush's line under the chosen one.
 * words: { all, departments };  all: how many roles there are;  departments: [{ name, count }];  chosen: a name or null;  choose(name)
 */
export function BetweenFilter({ words, all, departments, chosen, choose }) {
  const line = useRef(null);
  useStroke(line, chosen ?? ALL, STANDS);
  return (
    <div className="seva-between-filter" role="group" aria-label={words.departments}>
      <ul className="seva-between-filter__line t-body-s" ref={line}>
        {[{ name: null, label: words.all, count: all }, ...departments].map(({ name, label = name, count }) => (
          <li key={label} data-key={name ?? ALL} className={cx(name === chosen && 'is-on')}>
            <button type="button" className="seva-between-filter__one stroked-word" aria-pressed={name === chosen} onClick={() => choose(name)}>
              {label} <span className="seva-between-filter__count">{count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
