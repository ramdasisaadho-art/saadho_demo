import { useId, useRef } from 'react';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery, useOpens } from '#lib/hooks.js';
import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import { useFoldsAsOneGoes } from '#sections/parts/list/find/useFoldsAsOneGoes.js';
import { useGrowsFromWord } from '#sections/parts/list/find/useGrowsFromWord.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import { useUntilFolded } from '#sections/parts/list/find/useUntilFolded.js';
import '#sections/parts/list/find/quiet-ways.css';
import './river-filter.css';

/* The words stand where they stand: there is nothing to measure (useStroke) */
const STANDS = { isNow: true };
/** The key of "All roles", for the line of the brush */
const ALL = 'all';

/**
 * How the list of roles is narrowed to a department.
 * words:       { all, departments }
 * departments: [{ name, count }];  count: all of them
 * chosen: a department's name, or null;  choose(name)
 * With room for them, all departments are plain words in a line, and the brush's line goes from the chosen one to the next. Else there are
 * two words, "All roles" and "Departments", and out of the second a paper grows with a line for each.
 */
export function RiverFilter(props) {
  const hasRoom = useMediaQuery('(min-width: 1100px)');
  return hasRoom ? <InALine {...props} /> : <OnAPaper {...props} />;
}

const Word = ({ name, label = name, count, on, choose }) => (
  <button type="button" className="seva-river-filter__word stroked-word" aria-pressed={on} onClick={() => choose(name)}>
    {label} <span className="seva-river-filter__count">{count}</span>
  </button>
);

function InALine({ words, departments, count, chosen, choose }) {
  const line = useRef(null);
  useStroke(line, chosen ?? ALL, STANDS);
  return (
    <div className="seva-river-filter seva-river-filter--line" role="group" aria-label={words.departments}>
      <ul className="seva-river-filter__words t-body-s" ref={line}>
        <li data-key={ALL} className={cx(!chosen && 'is-on')}>
          <Word name={null} label={words.all} count={count} on={!chosen} choose={choose} />
        </li>
        {departments.map((one) => (
          <li key={one.name} data-key={one.name} className={cx(one.name === chosen && 'is-on')}>
            <Word {...one} on={one.name === chosen} choose={choose} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function OnAPaper({ words, departments, count, chosen, choose }) {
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
    <div className="seva-river-filter">
      <ul className="seva-river-filter__words quiet-ways-beside t-body-s" ref={line}>
        <li data-key={ALL} className={cx(!chosen && 'is-on')}>
          <Word name={null} label={words.all} count={count} on={!chosen} choose={pick} />
        </li>
      </ul>
      <div className="quiet-ways">
        <div className="quiet-ways__whole" ref={whole} data-open={isOpen || undefined} data-shown={isShown || undefined}>
          <EveryWord className="quiet-ways__word" isOpen={isOpen} isSet={Boolean(chosen)} aria-controls={id} onClick={turn} ref={button}>
            <Turns is={chosen ?? ''} atEnd>{chosen ?? words.departments}</Turns>
          </EveryWord>
          <span className="quiet-ways__shade" />
          <ul className="quiet-ways__paper seva-river-filter__paper" id={id} inert={!isOpen} ref={paper}>
            {departments.map((one, i) => (
              <li key={one.name} className="quiet-ways__row" style={{ '--nth': i }}>
                <button type="button" className={cx('seva-river-filter__one', 't-body', one.name === chosen && 'is-on')} aria-pressed={one.name === chosen} onClick={() => pick(one.name)}>
                  {one.name}
                  <span className="seva-river-filter__count t-body-s">{one.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
