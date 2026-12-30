import { useId, useRef } from 'react';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useOpens } from '#lib/hooks.js';
import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import { useFoldsAsOneGoes } from '#sections/parts/list/find/useFoldsAsOneGoes.js';
import { useGrowsFromWord } from '#sections/parts/list/find/useGrowsFromWord.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import { useUntilFolded } from '#sections/parts/list/find/useUntilFolded.js';
import '#sections/parts/list/find/quiet-ways.css';
import './leaf-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };

/**
 * Over the list, as wide as it is: "All roles", and at the right the departments behind one word, out of which a paper grows with a line for
 * each. The paper is that of the talks' quiet ways (QuietWays.jsx).
 * roles: all of them;  value: the department that is chosen, or null;  choose(name)
 */
export function LeafFilter({ words, roles, value, choose }) {
  const departments = [...Map.groupBy(roles, (role) => role.department)].map(([name, own]) => ({ name, count: own.length }));
  const { whole, button, isOpen, turn, close } = useOpens();
  const row = useRef(null);
  const paper = useRef(null);
  const id = useId();
  const isShown = useUntilFolded(whole, isOpen);
  const hidden = useGrowsFromWord(whole, button, paper);
  useFoldsAsOneGoes(isOpen, close, hidden);
  useStroke(row, value ? null : 'all', STANDS);

  const take = (name) => {
    close();
    if (name !== value) choose(name);
  };
  return (
    <div className="roles-leaf-filter">
      <div ref={row}>
        <div data-key="all" className={cx(!value && 'is-on')}>
          <button type="button" className="roles-leaf-filter__all stroked-word t-body-s" aria-pressed={!value} onClick={() => take(null)}>
            {words.all} <span className="roles-leaf-filter__count">{roles.length}</span>
          </button>
        </div>
      </div>
      <div className="quiet-ways__whole roles-leaf-filter__ways" ref={whole} data-open={isOpen || undefined} data-shown={isShown || undefined}>
        <EveryWord className="quiet-ways__word" isOpen={isOpen} isSet={Boolean(value)} aria-controls={id} onClick={turn} ref={button}>
          <Turns is={value ?? words.departments} atEnd>{value ?? words.departments}</Turns>
        </EveryWord>
        <span className="quiet-ways__shade" />
        <div className="quiet-ways__paper roles-leaf-filter__paper" id={id} inert={!isOpen} ref={paper}>
          {departments.map(({ name, count }, i) => (
            <div key={name} className="quiet-ways__row" style={{ '--nth': i }}>
              <button type="button" className={cx('roles-leaf-filter__one t-body', name === value && 'is-on')} aria-pressed={name === value} onClick={() => take(name)}>
                {name} <span className="roles-leaf-filter__count">{count}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
