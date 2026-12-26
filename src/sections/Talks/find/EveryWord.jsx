import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './every-word.css';

/**
 * The quiet word that opens every subject. onClick: the press, given its event (openAll)
 * isSet: it says what the list is narrowed to
 */
export function EveryWord({ onClick, isSet = false, children }) {
  return (
    <button type="button" className={cx('every-word t-body-s', isSet && 'is-set')} aria-haspopup="dialog" onClick={onClick}>
      {children}
      <PenIcon name="down" />
    </button>
  );
}
