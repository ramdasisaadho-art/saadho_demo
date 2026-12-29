import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { PlacesWall } from './PlacesWall.jsx';
import './places-power.css';

/** The inner power of Dāna: a few words on paper, and then the wall of its four gifts. words: words.dana */
export function PlacesPower({ words }) {
  return (
    <>
      <Section id="power" column={false} className="places-power">
        <div className="places-power__head">
          <div>
            <p className="places-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
            <SectionHead id="power" eyebrow={words.eyebrow} title={words.heading} />
          </div>
          <div className="places-power__say">
            <Quote quote={words.quote.text} name={words.quote.name} size="m" marks />
            <p className="places-power__intro t-body">{words.intro}</p>
          </div>
        </div>
      </Section>
      <PlacesWall items={words.items} />
    </>
  );
}
