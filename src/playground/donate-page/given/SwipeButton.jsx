import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import './swipe-button.css';

/**
 * "Swipe →" as a button, the same in every design: it brings the next slide (the page does that: onClick), and after the last the first. The arrow is
 * the brush's, in place of the one the words have.
 * label: words.hero.hint
 * It is --tap high however small it looks. Parents place it (className, style).
 */
export function SwipeButton({ label, onClick, className, style }) {
  return <MoreLink label={label.replace(/\s*→\s*$/, '')} onClick={onClick} className={cx('swipe-button', className)} style={style} />;
}
