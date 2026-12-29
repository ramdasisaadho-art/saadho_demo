import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Door } from './DoorPhoto.jsx';
import { STREAM_PHOTOS } from './photos.js';
import './doors-streams.css';

const ID = 'doors-streams';

/** Where the offering flows: two wide doors, and under each what it is for. */
export function DoorsStreams({ eyebrow, heading, intro, groups }) {
  return (
    <Section id={ID} column={false} className="doors-streams">
      <SectionHead id={ID} eyebrow={eyebrow} title={heading} intro={intro} className="doors-streams__head" />
      <div className="doors-columns">
        {groups.map(({ title, items }, i) => (
          <div key={title} className="doors-streams__one" ref={arrives}>
            <Door photo={STREAM_PHOTOS[i]} className="doors-streams__door" sizes="(width < 860px) 100vw, 560px">
              <h3 className="t-title-s">{title}</h3>
            </Door>
            <dl className="doors-streams__items">
              {items.map((item) => (
                <div key={item.title}>
                  <dt className="t-heading-s">{item.title}</dt>
                  <dd className="t-body">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Section>
  );
}
