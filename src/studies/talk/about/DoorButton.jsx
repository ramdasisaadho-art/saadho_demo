import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { isByKeys } from '#lib/links.js';
import './door-button.css';

/** "Read what is said", the button of a door (components/talks/about/README.md, which also says what it is given). All of
    what holds it is pressed with it, if that has `position: relative`. */
export const DoorButton = ({ ref, words, onNear, onPress, className }) => (
  <button type="button" ref={ref} className={cx('door-button t-body-s', className)} aria-haspopup="dialog" data-yields onPointerEnter={onNear} onFocus={onNear} onClick={(e) => onPress(isByKeys(e))}>
    <span>
      {words.title} <ArrowIcon />
    </span>
  </button>
);
