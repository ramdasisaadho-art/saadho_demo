import { goesOn } from '#components/talks/read/ReadDoor.jsx';
import { Passing } from '#components/talks/read/Passing.jsx';
import { cx } from '#lib/cx.js';
import './said-now.css';

/** The sentence being said, in a place as high as the longest: --lines, which the design sets. said, lang: as a door has them
    (components/talks/about/README.md);  className: its letters */
export const SaidNow = ({ said, lang, className }) => (
  <Passing name={said.name} className={cx('said-now', className)} lang={lang}>
    {goesOn(said.text)}
  </Passing>
);
