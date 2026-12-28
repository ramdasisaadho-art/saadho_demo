import { cx } from '#lib/cx.js';
import './swap-words.css';

/** Words that others take the place of, by light: the place is as wide as the longer ones, so nothing beside them moves.
    For words that may be any, or whose place is to be as wide as they are: components/Turns.jsx.
    centred: the shorter ones stand in the middle of it */
export const SwapWords = ({ words, others, isOther, centred }) => (
  <span className={cx('swap-words', isOther && 'is-other', centred && 'swap-words--centred')}>
    <span>{words}</span>
    <span aria-hidden="true">{others}</span>
  </span>
);
