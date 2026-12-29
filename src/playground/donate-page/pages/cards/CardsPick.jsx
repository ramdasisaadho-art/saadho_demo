import { cx } from '#lib/cx.js';
import './cards-pick.css';

/** A few short answers as small papers, two and two, a wash of gold on the chosen one: how much, and for how long. items: [{ key, name }] */
export function CardsPick({ label, items, chosen, onChoose, isLarge = false, describedBy, ...rest }) {
  return (
    <div className={cx('dana-cards-pick', isLarge && 'dana-cards-pick--large')} role="group" aria-label={label} aria-describedby={describedBy} {...rest}>
      {items.map(({ key, name }) => (
        <button key={key} type="button" className={cx('dana-cards-pick__one', isLarge ? 't-highlight' : 't-meta')} aria-pressed={chosen === key} onClick={() => onChoose(key)}>
          {name}
        </button>
      ))}
    </div>
  );
}
