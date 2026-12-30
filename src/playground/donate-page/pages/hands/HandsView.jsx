import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './hands-view.css';

/**
 * One look at a photograph that goes on while one scrolls: along an arm, back from a pair of hands. Where it lies at rest and where the look begins is CSS
 * (hands-view.css says how), and so is how it ends on the paper. moves: 'back', from one point of it to where it rests; 'along', over one more point.
 * Without it whoever shows it moves it, or nobody. children: what lies on the photograph, in shares of it
 */
export function HandsView({ photo, moves, sizes, className, children, ref }) {
  return (
    <div ref={ref} className={cx('hands-view', moves && `hands-view--${moves}`, className)} data-nav="picture" style={{ '--ratio': photo.width / photo.height }}>
      <div className="hands-view__photo"><Photo photo={photo} sizes={sizes} />{children}</div>
    </div>
  );
}
