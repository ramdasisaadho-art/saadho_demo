import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import './focus-choice.css';

/**
 * A few words, or a figure, to be chosen out of a row on the photograph: what is chosen has the brush's gold line.
 * isOn: it is;  type: the role of its letters;  the rest is the button's own
 */
export const FocusChoice = ({ isOn, type = 't-statement-s', children, ...rest }) => (
  <button type="button" className={cx('focus-choice', type, isOn && 'is-on')} {...rest}>
    <span className="focus-choice__word">
      {children}
      <span className="focus-choice__stroke"><BrushLine ink /></span>
    </span>
  </button>
);
