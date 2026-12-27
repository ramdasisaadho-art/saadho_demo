import { cx } from '#lib/cx.js';
import { useSoftScroll } from '#lib/useSoftScroll.js';
import './soft-scroll.css';

/**
 * Words that move in a place too small for all of them: whole, and fading where there is more. A quiet
 * line beside them says how much there is and where one is. Where all fit, nothing scrolls. Its parent
 * gives it its height.
 * on:    whether the words are to be read just now (useSoftScroll)
 * label: what they are, read aloud
 * ref:   what scrolls, which a parent may give the keyboard's focus
 */
export function SoftScroll({ on = true, label, className, ref, children }) {
  const { scroller, scrolls } = useSoftScroll(on, ref);
  return (
    <div className={cx('soft-scroll', scrolls && 'is-long', className)}>
      <div className="soft-scroll__view no-bar" ref={scroller} tabIndex={scrolls ? 0 : -1} role="group" aria-label={label}>
        <div className="soft-scroll__all">{children}</div>
      </div>
    </div>
  );
}
