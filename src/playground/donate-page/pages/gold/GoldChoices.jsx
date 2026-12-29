import { cx } from '#lib/cx.js';
import './gold-choices.css';

/**
 * A few short answers in a row, one of them chosen: the amounts, and for how long. A wash of gold lies on the chosen one.
 * items: [{ key, name }];  more: a quiet word after the label ("each month");  large: the amounts
 */
export function GoldChoices({ id, label, more, items, chosen, onChoose, describedBy, large = false }) {
  return (
    <div role="group" aria-labelledby={id} aria-describedby={describedBy || undefined} data-rise>
      <p className="dana-gold-choices__label t-meta" id={id}>
        <span className="t-strong">{label}</span> {more}
      </p>
      <div className={cx('dana-gold-choices', large && 'dana-gold-choices--large')}>
        {items.map(({ key, name }) => (
          <button key={key} type="button" className={cx('dana-gold-choices__one', large ? 't-statement-s' : 't-meta')} aria-pressed={chosen === key} onClick={() => onChoose(key)} data-amount={large ? '' : undefined}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
