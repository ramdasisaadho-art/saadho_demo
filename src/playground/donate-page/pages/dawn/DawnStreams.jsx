import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { DawnRound } from './DawnRound.jsx';
import { photoOf } from './photos.js';
import './dawn-streams.css';

// In the order of the two streams
const ROUNDS = [photoOf('satsang-hero', '38% 30%'), photoOf('ashram-courtyard', '46% 60%')];

/** Morning: where an offering flows, two rounds side by side with what each stream carries. */
export function DawnStreams({ eyebrow, heading, intro, groups }) {
  return (
    <Section id="dawn-streams" column={false} className="dawn-streams">
      <SectionHead id="dawn-streams" align="center" eyebrow={eyebrow} title={heading} intro={intro} mark={<TitleMark name="rule-m" className="dawn-streams__rule" />} />
      <div className="dawn-streams__two">
        {groups.map(({ title, items }, i) => (
          <div key={title} className="dawn-streams__one">
            <DawnRound photo={ROUNDS[i]} sizes="320px" className="dawn-streams__round" />
            <h3 className="dawn-streams__name t-heading">{title}</h3>
            <ul className="dawn-streams__items" role="list">
              {items.map((item) => (
                <li key={item.title}>
                  <h4 className="t-heading-s">{item.title}</h4>
                  <p className="dawn-streams__text t-body">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
