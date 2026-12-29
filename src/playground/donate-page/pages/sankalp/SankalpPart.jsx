import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './sankalp-part.css';

/**
 * A part of the page, set as in a small book: its label in the margin, its words on the page's axis. On a narrow screen the label stands over the title.
 * beside: what stands at the right of the words (a plate);  wide: what runs from the margin on, under the head
 */
export function SankalpPart({ id, label, title, surface, className, beside, wide, children }) {
  return (
    <Section id={id} surface={surface} column={false} className={cx('sankalp-part', className)}>
      <div className="sankalp-part__lines">
        {label && <p className="sankalp-part__label t-label">{label}</p>}
        <div className="sankalp-part__words">
          <SectionHead id={id} title={title} className="sankalp-part__head" />
          {children}
        </div>
        {beside && <div className="sankalp-part__beside">{beside}</div>}
      </div>
      {wide}
    </Section>
  );
}
