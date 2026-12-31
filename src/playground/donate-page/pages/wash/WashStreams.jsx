import { arrives } from '#components/arrive/arrives.js';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { WashMore } from './WashMore.jsx';
import { picture } from './pictures.js';
import './wash-streams.css';

const streamsPhotos = [picture('garden-satsang'), picture('ashram-courtyard')];

/** Open a photograph for the work behind it. The longer account of the meals belongs with the ashram. */
export function WashStreams({ streams, extra }) {
  return (
    <Section id="wash-streams" column={false}>
      <SectionHead id="wash-streams" align="center" eyebrow={streams.eyebrow} title={streams.heading} intro={streams.intro} />
      <div className="wash-streams">
        {streams.groups.map((group, i) => (
          <div key={group.title} ref={arrives}>
            <WashMore
              label={group.title}
              photo={<BloomPhoto inView photo={streamsPhotos[i]} sizes="(max-width: 760px) 100vw, 50vw" className="wash-streams__scene" />}
            >
              <dl className="wash-streams__list">
                {group.items.map(({ title, text }) => (
                  <div key={title}>
                    <dt className="wash-streams__name t-highlight">{title}</dt>
                    <dd className="wash-streams__detail t-body">{text}</dd>
                  </div>
                ))}
              </dl>
              {i === 1 && (
                <aside className="wash-streams__meal">
                  <Photo className="wash-streams__welcome" photo={picture('sangha-open-arms')} sizes="160px" />
                  <p className="t-body-s">{extra.annadanam}</p>
                </aside>
              )}
            </WashMore>
          </div>
        ))}
      </div>
    </Section>
  );
}
