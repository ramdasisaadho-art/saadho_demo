import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { cut, FIRES } from './photos.js';
import './open-fires.css';

/** The five fires: a photograph of each, its name under it, for there is nothing inside. */
export function OpenFires({ words }) {
  const nameOf = (emblem) => words.five.find((one) => one.emblem === emblem).name;
  return (
    <Section id="fires" column={false}>
      <div className="dana-open-fires">
        {FIRES.map(([emblem, photo]) => (
          <figure key={emblem} ref={arrives}>
            <div className="dana-open-fires__photo"><Photo photo={cut(photo, 'at')} sizes="(min-width: 861px) 40vw, 100vw" /></div>
            <figcaption className="t-statement-s">{nameOf(emblem)}</figcaption>
          </figure>
        ))}
        <SectionHead id="fires" className="dana-open-fires__head" title={words.heading} intro={words.text} />
      </div>
    </Section>
  );
}
