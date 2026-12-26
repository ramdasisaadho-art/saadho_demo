import { cx } from '#lib/cx.js';
import './swap-words.css';

/** Words that others take the place of, by light: the place is as wide as the longer ones, so nothing beside them moves. */
export const SwapWords = ({ words, others, isOther }) => (
  <span className={cx('swap-words', isOther && 'is-other')}>
    <span>{words}</span>
    <span aria-hidden="true">{others}</span>
  </span>
);
