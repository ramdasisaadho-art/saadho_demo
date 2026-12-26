import { cx } from '#lib/cx.js';
import './unrolls.css';

/**
 * What comes out from under a card's film, from its upper edge down, and is rolled in again. Its room is given and
 * taken at once; what stands under it glides (useStillCard) at the pace the lower edge comes down, so the edge
 * and what lies under it are always one. Folded, it lies in its place, unseen, and takes no room.
 */
export const Unrolls = ({ isOpen, className, inClassName, children, ...rest }) => (
  <div className={cx('unrolls', isOpen && 'is-open', className)} data-details inert={!isOpen} {...rest}>
    <div className={cx('unrolls__in', inClassName)}>{children}</div>
  </div>
);
