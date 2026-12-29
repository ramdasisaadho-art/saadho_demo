import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import './sealed-letter.css';

/**
 * The letter, folded and sealed: over the prayer, and at the end of an offering. For the eye only.
 * isSealed: false while the seal is not yet on it (true again, and it is set down and its flame lights)
 */
export function SealedLetter({ isSealed = true, className, ref }) {
  return (
    <div className={cx('fold-sealed', isSealed && 'is-sealed', className)} ref={ref} aria-hidden="true">
      <span className="fold-sealed__flap" />
      <span className="fold-sealed__seal">
        <Ornament name="flame" drawn={isSealed} className="fold-sealed__flame" />
      </span>
    </div>
  );
}
