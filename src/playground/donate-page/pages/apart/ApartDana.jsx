import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import './apart-dana.css';

const ID = 'dana';

/** The first two words, and the rest, which is set in clay as the site's titles have it. */
const inTwo = (heading) => heading.match(/^(\S+ \S+) (.+)$/).slice(1);

/** What giving does: under the whole picture and its line in Sanskrit (ApartOpening.jsx), the title, Gurudev's sentence, and four gifts, each under its word in Hindi. */
export function ApartDana({ dana }) {
  const [title, titleEm] = inTwo(dana.heading);
  return (
    <section className="apart-dana" id={ID} aria-labelledby={headingId(ID)}>
      <div className="container">
        <SectionHead id={ID} eyebrow={dana.eyebrow} title={title} titleEm={titleEm} align="center" className="apart-dana__head" />
        <div className="apart-dana__quote" ref={arrives}>
          <Quote quote={dana.quote.text} name={dana.quote.name} size="m" align="center" marks />
        </div>
        <p className="apart-dana__intro t-lede" ref={arrives}>{dana.intro}</p>
        <ul className="apart-dana__gifts">
          {dana.items.map(({ title: name, hindi, text }) => (
            <li key={name} className="apart-dana__gift" ref={arrives}>
              <p className="apart-dana__hindi section-item__label" lang="hi">{hindi}</p>
              <h3 className="section-item__name t-heading">{name}</h3>
              <p className="section-item__words t-body">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
