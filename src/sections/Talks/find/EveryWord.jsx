import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './every-word.css';

/** "Every subject", the quiet word that opens them all. onClick: the press, given its event (openAll) */
export function EveryWord({ words, onClick, className }) {
  return (
    <button type="button" className={cx('every-word', 't-body-s', className)} aria-haspopup="dialog" onClick={onClick}>
      {words.subjects.every}
      <PenIcon name="down" />
    </button>
  );
}
