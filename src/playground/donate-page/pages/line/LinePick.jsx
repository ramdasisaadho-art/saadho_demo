import { cx } from '#lib/cx.js';
import './line-pick.css';

/**
 * A few short answers as words, the chosen one with a stroke of the brush under it: one time or monthly, how much, for how long. No boxes, so that the
 * line stays a line.
 * label: what is chosen, read out;  as: 'row' | 'column' | 'square' (two and two)
 * items: [{ key, name, more? }]: `more` ends the name, and is left out for the eye where there is no room for it (the parent: `.line-pick__more`)
 * onChoose(key): null as the chosen one is pressed again, where that takes it back (`canTakeBack`)
 */
export function LinePick({ label, items, chosen, onChoose, canTakeBack = false, as = 'row', role = 't-highlight', className, ...rest }) {
  return (
    <div className={cx('line-pick', `line-pick--${as}`, className)} role="group" aria-label={label} {...rest}>
      {items.map(({ key, name, more }) => {
        const isOn = chosen === key;
        return (
          <button key={key} type="button" className={cx('line-pick__one', role)} aria-label={more && name + more} aria-pressed={isOn} onClick={() => onChoose(isOn && canTakeBack ? null : key)}>
            <span className="line-pick__word">
              {name}
              {more && <span className="line-pick__more">{more}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
