import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './every-word.css';

/**
 * "Every subject", the quiet word that opens them all. onClick: the press, given its event (openAll)
 * isOpen:   whether they are open, where that is in the page itself and not on a sheet
 * children: what it says instead, where it opens more;  isSet: that is what the list is narrowed to
 */
export function EveryWord({ words, onClick, isOpen, isSet = false, className, children = words.subjects.every }) {
  return (
    <button type="button" className={cx('every-word', 't-body-s', isSet && 'is-set', className)} {...(isOpen === undefined ? { 'aria-haspopup': 'dialog' } : { 'aria-expanded': isOpen })} onClick={onClick}>
      {children}
      <PenIcon name="down" />
    </button>
  );
}
