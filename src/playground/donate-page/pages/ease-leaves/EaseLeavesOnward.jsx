import { cx } from '#lib/cx.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './ease-leaves-onward.css';

/**
 * The way past what one can give to, to what follows: that section's own small name, and the brush's arrow, pointing down.
 * isSign: only the arrow is seen, and the name is read aloud;  the rest is the link's own (useWhere.js, `press`)
 */
export function EaseLeavesOnward({ isSign = false, className, children, ...rest }) {
  return (
    <a className={cx('ease-leaves-onward', 't-label', isSign && 'ease-leaves-onward--sign', className)} {...rest}>
      <span className="ease-leaves-onward__name">{children}</span>
      <ArrowIcon />
    </a>
  );
}
