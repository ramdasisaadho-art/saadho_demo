import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { PHOTOS } from './photos.js';
import { WalkFrame } from './WalkFrame.jsx';
import '#sections/parts/section-item.css';
import './walk-dana.css';

/** The inner power of Dāna: the golden dust falls beside the words, as tall as all of them. */
export function WalkDana({ words }) {
  return (
    <Section id="dana" column={false}>
      <div className="dana-walk-dana">
        <WalkFrame className="dana-walk-dana__photo" photo={PHOTOS.dust} />
        <div className="dana-walk-dana__words">
          <p className="dana-walk-dana__verse t-heading" lang="sa">{words.sanskrit}</p>
          <SectionHead id="dana" className="dana-walk-dana__head" eyebrow={words.eyebrow} title={words.heading} />
          <Quote quote={words.quote.text} name={words.quote.name} size="m" marks />
          <p className="dana-walk-dana__intro t-lede">{words.intro}</p>
          <ul className="dana-walk-dana__gifts">
            {words.items.map(({ title, hindi, text }) => (
              <li key={title}>
                <h3 className="section-item__name t-heading">
                  {title} <span className="dana-walk-dana__hindi" lang="hi">{hindi}</span>
                </h3>
                <p className="section-item__words dana-walk-dana__text t-body">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
