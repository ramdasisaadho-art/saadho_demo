import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import './role-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush */
const ALL = 'all';

/**
 * How the list is narrowed to a department: one line of plain words, each with its number of roles, and the brush's line under the chosen one.
 * Where the line has no room it slides sideways, from edge to edge of the window.
 * words: { all, departments };  departments: [{ name, roles }];  count: all of them;  chosen: a name, or null;  choose(name)
 */
export function RoleFilter({ words, departments, count, chosen, choose }) {
  const line = useRef(null);
  useStroke(line, chosen ?? ALL, STANDS);
  const press = (name) => (e) => {
    choose(name);
    // One that is half out of sight comes in whole. (Only sideways: the page stands still)
    const row = line.current;
    const box = e.currentTarget.getBoundingClientRect();
    row.scrollBy({ left: box.left + box.width / 2 - row.getBoundingClientRect().left - row.clientWidth / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };
  return (
    <div role="group" aria-label={words.departments}>
      <ul className="walk-role-filter no-bar t-body-s" ref={line}>
        {[{ name: null, label: words.all, n: count }, ...departments.map(({ name, roles }) => ({ name, label: name, n: roles.length }))].map(({ name, label, n }) => (
          <li key={label} data-key={name ?? ALL} className={cx(name === chosen && 'is-on')}>
            <button type="button" className="walk-role-filter__word stroked-word" aria-pressed={name === chosen} onClick={press(name)}>
              {label} <span className="walk-role-filter__count">{n}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
