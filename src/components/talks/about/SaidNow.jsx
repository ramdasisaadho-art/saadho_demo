import { cx } from '#lib/cx.js';
import { Passing } from '../read/Passing.jsx';
import { goesOn } from './goesOn.js';
import './said-now.css';

/** The sentence being said, in a place as high as the longest: --lines, which the design sets. said, lang: as a door has them
    (README.md);  className: its letters */
export const SaidNow = ({ said, lang, className }) => (
  <Passing name={said.name} className={cx('said-now', className)} lang={lang}>
    {goesOn(said.text)}
  </Passing>
);
