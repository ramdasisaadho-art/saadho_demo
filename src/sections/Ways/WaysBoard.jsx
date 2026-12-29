import { arrives } from '#components/arrive/arrives.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { island } from '#lib/island.jsx';
import { Call } from '#sections/parts/Call.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './ways-board.css';

/**
 * A few ways to do one thing, photographs and words by turns, as the fields of a board.
 * items: three, { title, gloss, text, link?: { label, href }, photo };  cta: under them all
 */
export function WaysBoard({ id, eyebrow, title, titleEm, intro, items, cta }) {
  return (
    <Section id={id} column={false}>
      <SectionHead id={id} align="center" className="ways-board__head" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ul className="ways-board">
        {items.map(({ title, gloss, text, link, photo }) => (
          <li key={title} className="ways-board__way">
            <div className="ways-board__photo" ref={arrives}><Photo photo={photo} sizes="(min-width: 701px) 45vw, 110vw" /></div>
            <div className="ways-board__words">
              <h3 className="t-display">{title}</h3>
              <p className="ways-board__gloss t-highlight">{gloss}</p>
              <p className="ways-board__text t-body">{text}</p>
              {link && <MoreLink label={link.label} href={link.href} />}
            </div>
          </li>
        ))}
      </ul>
      {cta && <div className="ways-board__on"><Call cta={cta} /></div>}
    </Section>
  );
}

export default island(WaysBoard);
