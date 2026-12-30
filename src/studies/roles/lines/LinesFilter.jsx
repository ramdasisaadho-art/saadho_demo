import { useId, useRef } from 'react';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery, useOpens } from '#lib/hooks.js';
import { RolesFilter } from '#sections/Roles/RolesFilter.jsx';
import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import { useFoldsAsOneGoes } from '#sections/parts/list/find/useFoldsAsOneGoes.js';
import { useGrowsFromWord } from '#sections/parts/list/find/useGrowsFromWord.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import { useUntilFolded } from '#sections/parts/list/find/useUntilFolded.js';
import '#sections/parts/list/find/quiet-ways.css';
import './lines-filter.css';

/* The word stands where it stands: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush */
const ALL = 'all';

/**
 * How the list of roles is narrowed to a department.
 * words:       { all, departments };  roles: all of them;  departments: [{ name, roles }]
 * chosen: a department's name, or null;  choose(name)
 * With room for them, all departments are plain words in a line, and the brush's line goes from the chosen one to the next (RolesFilter). Else there
 * are two words, "All roles" and "Departments", and out of the second a paper grows with a line for each.
 */
export function LinesFilter({ departments, ...props }) {
  const hasRoom = useMediaQuery('(min-width: 1100px)');
  if (!hasRoom) return <OnAPaper departments={departments} {...props} />;
  return (
    <div className="roles-lines-filter roles-lines-filter--line">
      <RolesFilter {...props} />
    </div>
  );
}

function OnAPaper({ words, roles, departments, chosen, choose }) {
  const line = useRef(null);
  const paper = useRef(null);
  const id = useId();
  const { whole, button, isOpen, turn, close } = useOpens();
  const isShown = useUntilFolded(whole, isOpen);
  const hidden = useGrowsFromWord(whole, button, paper);
  useFoldsAsOneGoes(isOpen, close, hidden);
  useStroke(line, chosen ? null : ALL, STANDS);
  const pick = (name) => {
    close();
    choose(name);
  };
  return (
    <div className="roles-lines-filter">
      <ul className="roles-lines-filter__words quiet-ways-beside t-body-s" ref={line}>
        <li data-key={ALL} className={cx(!chosen && 'is-on')}>
          <button type="button" className="roles-lines-filter__word stroked-word" aria-pressed={!chosen} onClick={() => pick(null)}>
            {words.all} <span className="roles-lines-filter__count">{roles.length}</span>
          </button>
        </li>
      </ul>
      <div className="quiet-ways">
        <div className="quiet-ways__whole" ref={whole} data-open={isOpen || undefined} data-shown={isShown || undefined}>
          <EveryWord className="quiet-ways__word" isOpen={isOpen} isSet={Boolean(chosen)} aria-controls={id} onClick={turn} ref={button}>
            <Turns is={chosen ?? ''} atEnd>{chosen ?? words.departments}</Turns>
          </EveryWord>
          <span className="quiet-ways__shade" />
          <ul className="quiet-ways__paper roles-lines-filter__paper" id={id} inert={!isOpen} ref={paper}>
            {departments.map(({ name, roles: { length: count } }, i) => (
              <li key={name} className="quiet-ways__row" style={{ '--nth': i }}>
                <button type="button" className={cx('roles-lines-filter__one', 't-body', name === chosen && 'is-on')} aria-pressed={name === chosen} onClick={() => pick(name)}>
                  {name}
                  <span className="roles-lines-filter__count t-body-s">{count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
