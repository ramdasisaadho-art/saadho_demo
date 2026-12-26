import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './every-word.css';

/**
 * "Every subject", the quiet word that opens them all. onClick: the press, given its event (openAll)
 * children: what it says instead, where it opens more;  isSet: that is what the list is narrowed to
 */
export function EveryWord({ words, onClick, isSet = false, className, children = words.subjects.every }) {
  return (
    <button type="button" className={cx('every-word', 't-body-s', isSet && 'is-set', className)} aria-haspopup="dialog" onClick={onClick}>
      {children}
      <PenIcon name="down" />
    </button>
  );
}
