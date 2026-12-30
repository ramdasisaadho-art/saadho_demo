import { cx } from '#lib/cx.js';
import './near-pick.css';

/** A few short answers side by side, the chosen one filled. items: [{ key, name }];  two: in two columns, for names */
export function NearPick({ label, note, items, chosen, onChoose, describedBy, two = false, ref }) {
  return (
    <div className="near-pick" role="group" aria-label={label} aria-describedby={describedBy} ref={ref}>
      <p className="near-pick__label t-meta t-strong" aria-hidden="true">{label}{note}</p>
      <div className={cx('near-pick__row', two && 'near-pick__row--two')}>
        {items.map(({ key, name }) => (
          <button key={key} type="button" className="near-pick__one t-statement-xs" aria-pressed={chosen === key} onClick={() => onChoose(key)}>{name}</button>
        ))}
      </div>
    </div>
  );
}
