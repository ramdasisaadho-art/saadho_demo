import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BothGifts } from './BothGifts.jsx';
import { TWO } from './photos.js';
import { sentences } from './sentences.js';
import '#sections/parts/section.css';
import './both-power.css';

/**
 * The inner power of Dāna: the page's first photograph once more, and now one looks at the one who gives. Beside it the quotation, and one long sentence:
 * what giving does inside the giver.
 */
export function BothPower({ words }) {
  const [tradition, inside] = sentences(words.intro);
  return (
    <section id="power" className="program-section both-power" aria-labelledby={headingId('power')}>
      <div className="container both-power__in">
        <header className="both-power__head">
          <p className="both-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
          <p className="both-power__eyebrow t-label">{words.eyebrow}</p>
          <h2 className="t-title" id={headingId('power')}>{words.heading}</h2>
        </header>
        <div className="both-power__giver" ref={arrives}>
          <Photo photo={TWO} sizes="(min-width: 861px) 830px, 180vw" />
        </div>
        <Quote className="both-power__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <div className="both-power__inside">
          <p className="both-power__tradition t-lede">{tradition}</p>
          <BothGifts lead={inside} items={words.items} />
        </div>
      </div>
    </section>
  );
}
