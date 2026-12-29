import { InkLine } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './doors-power.css';

const ID = 'doors-power';

/** What giving does in the one who gives: the four, side by side, each under its word in Hindi and a line of the brush. */
export function DoorsPower({ eyebrow, heading, quote, intro, items }) {
  return (
    <Section id={ID} column={false} className="doors-power">
      <div className="doors-columns doors-power__head">
        <SectionHead id={ID} eyebrow={eyebrow} title={heading} intro={intro} className="doors-power__title" />
        <Quote quote={quote.text} name={quote.name} size="l" marks className="doors-power__quote" />
      </div>
      <ul className="doors-power__items">
        {items.map(({ title, hindi, text }) => (
          <li key={title} ref={arrives}>
            <p className="doors-power__hindi" lang="hi">{hindi}</p>
            <span className="doors-power__line"><InkLine /></span>
            <h3 className="doors-power__name t-heading">{title}</h3>
            <p className="doors-power__text t-body">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
