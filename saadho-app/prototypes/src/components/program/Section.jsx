import { cx } from '../../lib/cx.js';
import { useWash } from '../watercolor/useWatercolor.js';
import { WatercolorEdge } from '../watercolor/WatercolorEdge.jsx';
import { WaveEdge } from '../../pages/breaks/WaveEdge.jsx';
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
 * edges:   optional watercolour edges, { top, foot }, each a WatercolorEdge painting's name:
 *          the page turning into this surface at its top, and back out of it at its foot,
 *          in place of the padding there. With the page's wash on (useWash), a surface other
 *          than the paper has its own gentle ones without them. Where the section meets
 *          another coloured surface, or the hero, the edge on that side stands down.
 * ground:  optional texture (its src) laid over the section's surface, repeated across. The
 *          surface still sets the colours the parts read, so a dark texture goes with
 *          'night'. A grounded section has no edges.
 * groundBlend: how the texture meets the page (section.css):
 *          'page' (the default): its top and foot dissolve like a wash's edge into the surfaces
 *            before and after it, in place of the section's own colour; on a dark one the
 *            header turns light only where it is solid, not over its dissolving edges
 *          'surface': the section keeps its borders and colour, and the texture fades into
 *            that colour at its top and foot
 *          'pool': the same, the texture held in a soft pool round the section's middle
 *          'fill': the texture fills the section to its borders, which meet the page at a line
 */
export function Section({ id, surface = 'paper', column = true, edges: own, ground, groundBlend = 'page', className, children }) {
  const wash = useWash(ground ? null : surface, id);
  const edges = ground ? null : (own ?? wash);
  const dark = surface === 'night';
  const open = Boolean(ground) && groundBlend === 'page';
  // Prototype: ?breaks=wave-line | wave-double (App.jsx), the turn between surfaces as a wave
  const breaks = document.documentElement.dataset.breaks;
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
      {breaks && <WaveEdge kind={breaks} />}
      {open && dark && <span className="program-section__ground-mark" data-nav="dark" aria-hidden="true" />}
      {edges?.top && <WatercolorEdge className="program-section__edge program-section__edge--top" name={edges.top} />}
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
      {edges?.foot && <WatercolorEdge className="program-section__edge program-section__edge--foot" name={edges.foot} />}
    </section>
  );
}
