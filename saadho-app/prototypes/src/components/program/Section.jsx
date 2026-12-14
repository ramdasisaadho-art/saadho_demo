import { cx } from '../../lib/cx.js';
import { headingId } from './SectionHead.jsx';
import './section.css';

/**
 * The shell every content section of a program page renders through: the <section> with its
 * id (the content's own, so it can be linked to) named by its heading, the page's gutters
 * and the section padding.
 *
 * surface: 'paper' (the page) | 'sand' (a quieter band) | 'night' (dark, and `data-nav="dark"`
 *          so the header and bottom bar turn light over it). Children read the section's
 *          colours (--section-ink, --section-ink-2, --section-accent, --section-line).
 * column:  keeps the content in one centred column of reading width (--measure); a variant
 *          that lays its content wider passes false.
 */
export function Section({ id, surface = 'paper', column = true, className, children }) {
  return (
    <section
      id={id}
      aria-labelledby={headingId(id)}
      className={cx('program-section', `program-section--${surface}`, className)}
      data-nav={surface === 'night' ? 'dark' : undefined}
    >
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
    </section>
  );
}
