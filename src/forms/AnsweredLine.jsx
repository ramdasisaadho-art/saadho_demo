import { cx } from '#lib/cx.js';
import './answered-line.css';

/** What was answered, folded to a line, and at its end the word that opens it again (`edit`). All of it is to press. */
export function AnsweredLine({ edit, className, children, ...button }) {
  return (
    <button type="button" className={cx('answered-line', className)} {...button}>
      {children}
      <span className="answered-line__edit t-meta t-strong">{edit}</span>
    </button>
  );
}
