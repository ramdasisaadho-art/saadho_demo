import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { PHOTOS } from './photos.js';
import { WalkFrame } from './WalkFrame.jsx';
import '#sections/parts/section-item.css';
import './walk-streams.css';

// A photograph for each stream, in the words' order
const SEEN = [PHOTOS.satsang, PHOTOS.courtyard];

/** The two streams an offering flows into, side by side, the second a little lower. children: what follows on the same ground. */
export function WalkStreams({ words, children }) {
  return (
    <Section id="streams" surface="sand" column={false}>
      <SectionHead id="streams" align="center" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} mark={<TitleMark name="rule-m" className="dana-walk-gold" />} />
      <div className="dana-walk-streams">
        {words.groups.map((group, i) => (
          <article key={group.title} className="dana-walk-stream">
            <WalkFrame className="dana-walk-stream__photo" photo={SEEN[i]} />
            <h3 className="dana-walk-stream__name t-heading-l">{group.title}</h3>
            <ul className="dana-walk-stream__items">
              {group.items.map(({ title, text }) => (
                <li key={title}>
                  <h4 className="section-item__name t-heading-s">{title}</h4>
                  <p className="section-item__words dana-walk-stream__text t-body">{text}</p>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {children}
    </Section>
  );
}
