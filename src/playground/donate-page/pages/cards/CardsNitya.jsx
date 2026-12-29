import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { CardsButtons } from './CardsButtons.jsx';
import { NITYA } from './photos.js';
import './cards-nitya.css';

/** Giving each month: five who walk along the Ganga at night, the words in their sky. words: words.nitya */
export function CardsNitya({ words, onGift }) {
  return (
    <section id="nitya" className="dana-cards-nitya" aria-labelledby={headingId('nitya')}>
      <div className="dana-cards-nitya__night" data-nav="dark">
        <div className="dana-cards-nitya__photo"><Photo photo={NITYA} sizes="(min-width: 1024px) 50vw, 100vw" /></div>
        <div className="container dana-cards-nitya__sky">
          <div>
            <p className="dana-cards-nitya__eyebrow t-label">{words.eyebrow}</p>
            <h2 className="dana-cards-nitya__title t-title" id={headingId('nitya')}>{words.heading}</h2>
            <Quote quote={words.quote.text} name={words.quote.name} size="s" marks />
          </div>
        </div>
      </div>
      <div className="container dana-cards-nitya__under">
        <p className="dana-cards-nitya__text t-body">{words.text}</p>
        <CardsButtons buttons={[words.button]} onGift={onGift} />
      </div>
    </section>
  );
}
