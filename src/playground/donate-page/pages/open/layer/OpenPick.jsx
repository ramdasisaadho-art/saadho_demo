import { cx } from '#lib/cx.js';
import './open-pick.css';

/**
 * A few short answers, one of them chosen: the amounts (large), and for how long.
 * items: [{ key, name }];  more: a quiet word after the label ("each month");  faultId: the line that says what is wrong
 */
export function OpenPick({ id, label, more, items, chosen, onChoose, faultId, large = false, ref }) {
  return (
    <div ref={ref} role="group" aria-labelledby={id} aria-describedby={faultId}>
      <p className="dana-open-pick__label t-meta" id={id}>
        <span className="t-strong">{label}</span> {more}
      </p>
      <div className={cx('dana-open-pick', large && 'dana-open-pick--large')}>
        {items.map(({ key, name }) => (
          <button key={key} type="button" className={cx('dana-open-pick__one', large ? 't-heading-l' : 't-body-s')} aria-pressed={chosen === key} onClick={() => onChoose(key)}>{name}</button>
        ))}
      </div>
    </div>
  );
}
