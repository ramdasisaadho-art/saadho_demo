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
 */
export function Section({ id, surface = 'paper', column = true, edges: own, className, children }) {
  const wash = useWash(surface, id);
  const edges = own ?? wash;
  // Prototype: ?breaks=wave-line | wave-double (App.jsx), the turn between surfaces as a wave
  const breaks = document.documentElement.dataset.breaks;
  return (
    <section
      id={id}
      aria-labelledby={headingId(id)}
      className={cx('program-section', `program-section--${surface}`, className)}
      data-nav={surface === 'night' ? 'dark' : undefined}
    >
      {breaks && <WaveEdge kind={breaks} />}
      {edges?.top && <WatercolorEdge className="program-section__edge program-section__edge--top" name={edges.top} />}
      <div className="container">
        <div className={cx('program-section__body', column && 'program-section__body--column')}>{children}</div>
      </div>
      {edges?.foot && <WatercolorEdge className="program-section__edge program-section__edge--foot" name={edges.foot} />}
    </section>
  );
}
