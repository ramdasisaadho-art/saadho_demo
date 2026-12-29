import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import { FoldPanel, FoldPaper } from './FoldPaper.jsx';
import './fold-power.css';

/** What Dāna does in the one who gives: four gifts, on one sheet folded in four. words: `dana` */
export function FoldPower({ words: { eyebrow, heading, quote, intro, items } }) {
  return (
    <Section id="fold-power" column={false} className="fold-power">
      <div className="fold-power__head" ref={arrives}>
        <SectionHead id="fold-power" eyebrow={eyebrow} title={heading} className="fold-power__title" />
        <Quote quote={quote.text} name={quote.name} size="m" marks />
        <SectionIntro intro={intro} className="fold-power__intro" />
      </div>
      <div ref={arrives}>
        <FoldPaper as="ul" across className="fold-power__sheet">
          {items.map(({ title, hindi, text }, i) => (
            <FoldPanel as="li" key={title} className="fold-power__gift" lean={i % 2 ? 'in' : 'out'} dim={i % 2 === 1}>
              <p className="fold-power__hindi" lang="hi">{hindi}</p>
              <h3 className="t-heading">{title}</h3>
              <p className="fold-power__text t-body-s">{text}</p>
            </FoldPanel>
          ))}
        </FoldPaper>
      </div>
    </Section>
  );
}
