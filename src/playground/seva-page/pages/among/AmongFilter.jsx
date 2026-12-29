import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import './among-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush. */
const ALL = 'all';

/**
 * Narrows the roles to a department: plain words with their numbers, and the brush's line under the chosen one.
 * words: { all, departments };  roles: all of them;  chosen: a department or null;  choose(department)
 */
export function AmongFilter({ words, roles, chosen, choose }) {
  const line = useRef(null);
  useStroke(line, chosen ?? ALL, STANDS);
  const departments = [...Map.groupBy(roles, (role) => role.department)].map(([name, own]) => ({ name, count: own.length }));
  return (
    <div className="among-filter" role="group" aria-label={words.departments}>
      <ul className="among-filter__words t-body-s" ref={line}>
        {[{ name: null, label: words.all, count: roles.length }, ...departments].map(({ name, label = name, count }) => (
          <li key={label} data-key={name ?? ALL} className={cx(name === chosen && 'is-on')}>
            <button type="button" className="among-filter__word stroked-word" aria-pressed={name === chosen} onClick={() => choose(name)}>
              {label} <span className="among-filter__count">{count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
