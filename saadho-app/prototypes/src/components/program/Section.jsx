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
 * ground:  (Archive: only the gold-on-teal lists use it, src/archive/program/list/designs.js; no live
 *          section lays a ground.) optional texture (its src) laid over the section's surface, repeated across. The
 *          surface still sets the colours the parts read, so a dark texture goes with
 *          'night'.
 * groundBlend: how the texture meets the page (section.css):
 *          'page' (the default): its top and foot dissolve like a wash's edge into the surfaces
 *            before and after it, in place of the section's own colour; on a dark one the
 *            header turns light only where it is solid, not over its dissolving edges
 *          'surface': the section keeps its borders and colour, and the texture fades into
 *            that colour at its top and foot
 *          'pool': the same, the texture held in a soft pool round the section's middle
 *          'fill': the texture fills the section to its borders, which meet the page at a line
 */
export function Section({ id, surface = 'paper', column = true, ground, groundBlend = 'page', className, children }) {
  const dark = surface === 'night';
  const open = Boolean(ground) && groundBlend === 'page';
  return (
    <section
      id={id}
      aria-labelledby={headingId(id)}
      className={cx(
        'program-section',
        `program-section--${surface}`,
        ground && 'program-section--grounded',
        ground && `program-section--ground-${groundBlend}`,
        className,
      )}
      style={ground ? { '--section-ground': `url("${ground}")` } : undefined}
      data-nav={dark && !open ? 'dark' : undefined}
    >
      {open && dark && <span className="program-section__ground-mark" data-nav="dark" aria-hidden="true" />}
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
    </section>
  );
}
