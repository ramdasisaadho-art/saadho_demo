import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import './beside-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush. */
const ALL = 'all';

/**
 * Narrows the roles to a department: plain words with their numbers, and the brush's line under the chosen one. On a phone they are one line,
 * which slides sideways.
 * words: { all, departments };  all: how many roles there are;  departments: [{ name, count }];  chosen: a name or null;  choose(name)
 */
export function BesideFilter({ words, all, departments, chosen, choose }) {
  const line = useRef(null);
  useStroke(line, chosen ?? ALL, STANDS);
  const pick = (name) => (e) => {
    choose(name);
    // One that is half out of sight comes in whole
    e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };
  return (
    <div className="seva-beside-filter" role="group" aria-label={words.departments}>
      <ul className="seva-beside-filter__line no-bar t-body-s" ref={line}>
        {[{ name: null, label: words.all, count: all }, ...departments].map(({ name, label = name, count }) => (
          <li key={label} data-key={name ?? ALL} className={cx(name === chosen && 'is-on')}>
            <button type="button" className="seva-beside-filter__one stroked-word" aria-pressed={name === chosen} onClick={pick(name)}>
              {label} <span className="seva-beside-filter__count">{count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
