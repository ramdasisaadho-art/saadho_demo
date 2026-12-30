import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { ApartGifts } from './ApartGifts.jsx';
import { GIVER } from './photos.js';
import './apart-dana.css';

const ID = 'dana';

/** The first two words, and the rest, which is set in clay as the site's titles have it. */
const inTwo = (heading) => heading.match(/^(\S+ \S+) (.+)$/).slice(1);

/**
 * What giving does. Under the whole picture and its line in Sanskrit (ApartOpening.jsx) the title and Gurudev's sentence, alone; then one half of the
 * screen is a photograph again, the one who gives, turned inward, and beside her are the four gifts by their names.
 */
export function ApartDana({ dana }) {
  const [title, titleEm] = inTwo(dana.heading);
  return (
    <section className="apart-dana" id={ID} aria-labelledby={headingId(ID)}>
      <div className="apart-dana__says">
        <SectionHead id={ID} eyebrow={dana.eyebrow} title={title} titleEm={titleEm} align="center" className="apart-dana__head" />
        <div ref={arrives}>
          <Quote quote={dana.quote.text} name={dana.quote.name} size="m" align="center" marks />
        </div>
      </div>
      <div className="apart-dana__inward">
        <div className="apart-dana__photo" ref={arrives}>
          <Photo photo={GIVER} sizes="(min-width: 1000px) 60vw, 100vw" />
        </div>
        <div className="apart-dana__beside" ref={arrives}>
          <p className="apart-dana__intro t-lede">{dana.intro}</p>
          <ApartGifts items={dana.items} />
        </div>
      </div>
    </section>
  );
}
