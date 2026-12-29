import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { DawnRound } from './DawnRound.jsx';
import { photoOf } from './photos.js';
import './dawn-power.css';

const DUST = photoOf('glimpse-offering', '60% 34%');

/** The sun is up: the inner power of Dāna. The golden dust in the middle, and what giving does to the giver on both sides of it. */
export function DawnPower({ sanskrit, eyebrow, heading, quote, intro, items }) {
  return (
    <Section id="dawn-power" column={false} className="dawn-power">
      <p className="dawn-power__verse" lang="sa">{sanskrit}</p>
      <SectionHead id="dawn-power" align="center" eyebrow={eyebrow} title={heading} className="dawn-power__head" />
      <Quote quote={quote.text} name={quote.name} size="l" align="center" marks className="dawn-power__quote" />
      <p className="dawn-power__intro t-lede">{intro}</p>
      <div className="dawn-power__around">
        <DawnRound photo={DUST} sizes="380px" className="dawn-power__sun" />
        <ul className="dawn-power__gifts" role="list">
          {items.map(({ title, hindi, text }) => (
            <li key={title} className="dawn-power__gift">
              <h3 className="t-heading">
                <span className="dawn-power__hindi" lang="hi">{hindi}</span>
                {title}
              </h3>
              <p className="dawn-power__text t-body">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
