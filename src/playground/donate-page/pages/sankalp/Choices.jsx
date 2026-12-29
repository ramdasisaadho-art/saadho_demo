import { useRef } from 'react';
import { Chip } from '#components/Chip.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import './choices.css';

/**
 * What the word that is open in the sentence can be: the amounts, what it is for, how long. They always stand in this one place under the sentence,
 * which has the height of the tallest, so nothing on the page moves as one is changed for another.
 * asking: 'amount' | 'cause' | 'duration'
 * isFirst: the keyboard begins here as the sheet opens, unless on the amount, which is in the sentence
 * onPick(what, value, isDone): isDone false where the arrow keys only went over it
 * onOwn(): an amount of one's own: the caret goes to the sentence
 */
export function Choices({ id, form, giving, gift, asking, isFirst, onPick, onOwn }) {
  const sets = {
    amount: { label: form.amount.label, value: gift.picked, all: gift.amounts.map((n) => [n, rupees(n)]) },
    cause: { label: form.cause.label, value: gift.cause, all: gift.causes.map(({ key, name }) => [key, name]) },
    ...(gift.tab === 'monthly' && { duration: { label: form.duration.label, value: gift.months, all: giving.durations.map((n) => [n, form.duration.options[n]]) } }),
  };
  return (
    <div className="sankalp-choices" id={id}>
      {Object.entries(sets).map(([what, set]) => (
        <div key={what} className={cx('sankalp-choices__set', asking === what && 'is-on')} inert={asking !== what}>
          <Radios {...set} isFirst={isFirst && asking === what && what !== 'amount'} onPick={(value, isDone) => onPick(what, value, isDone)} />
          {what === 'amount' && (
            <button type="button" className={cx('sankalp-choices__own t-body-s t-strong', gift.own !== '' && 'is-on')} onClick={onOwn}>
              {form.amount.own}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** One of several, as pills. One stop for the keyboard; the arrows go from one to the next and choose it. */
function Radios({ label, value, all, isFirst, onPick }) {
  const row = useRef(null);
  const at = all.findIndex(([one]) => one === value);
  const onKeyDown = (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const from = [...row.current.children].indexOf(document.activeElement);
    const to = (from + by + all.length) % all.length;
    row.current.children[to].focus();
    onPick(all[to][0], false);
  };
  return (
    <div className="sankalp-choices__row" ref={row} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {all.map(([one, name], i) => (
        <Chip key={one} role="radio" aria-checked={i === at} on={i === at} data-first={isFirst && i === Math.max(0, at) ? '' : undefined} tabIndex={i === Math.max(0, at) ? 0 : -1} onClick={() => onPick(one, true)}>
          {name}
        </Chip>
      ))}
    </div>
  );
}
