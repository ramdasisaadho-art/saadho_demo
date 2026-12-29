import { cx } from '#lib/cx.js';
import './give-choices.css';

/**
 * A few short answers in a row, one of them chosen: the amounts, and for how long.
 * items: [{ key, name }];  more: a quiet word after the label ("each month");  large: the amounts
 */
export function GiveChoices({ id, label, more, items, chosen, onChoose, describedBy, large = false }) {
  return (
    <div role="group" aria-labelledby={id} aria-describedby={describedBy || undefined} className="give-choices">
      <p className="give-choices__label t-meta" id={id}>
        <span className="t-strong">{label}</span> {more}
      </p>
      <div className={cx('give-choices__all', large && 'give-choices__all--large')}>
        {items.map(({ key, name }) => (
          <button key={key} type="button" className={cx('give-choices__one', large ? 't-statement-s' : 't-meta')} aria-pressed={chosen === key} onClick={() => onChoose(key)} data-amount={large ? '' : undefined}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
