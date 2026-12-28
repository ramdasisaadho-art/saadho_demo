import { cx } from '#lib/cx.js';
import { withIconDesign } from './iconDesign.jsx';
import './icon.css';

/**
 * An icon, by what it is for: iconSet.js has the names, and says which drawing each has. In the colour of the words round it. Its strokes move as a hand comes near the
 * button or link it stands in (iconHand.js), with nothing to do for whoever uses it. Decorative: the words beside it, or the button's own name, say it.
 * isLow: it lies along a line of words, as an arrow does. Its size is its class's to say.
 */
export const Icon = withIconDesign(function Icon({ name, isLow, className, ref }) {
  return (
    <svg ref={ref} className={cx('icon', className)} viewBox={isLow ? '0 5 32 22' : '0 0 32 32'} aria-hidden="true" focusable="false">
      <use href={`#icon-${name}`} />
    </svg>
  );
});
