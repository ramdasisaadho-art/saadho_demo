import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { GoldButtons } from './GoldButtons.jsx';
import { photo } from './photos.js';
import './gold-nitya.css';

const POURING = photo('pouring', '40% 40%');

/** Nitya Dāna, the monthly offering: Gurudev pouring, out of the window's right edge; the words beside, the longer ones under it. */
export function GoldNitya({ words, onGift }) {
  return (
    <section className="dana-gold-nitya" aria-labelledby="dana-gold-nitya">
      <div className="dana-gold-nitya__words">
        <p className="dana-gold-nitya__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="dana-gold-nitya__title t-title" id="dana-gold-nitya">{words.heading}</h2>
        <Quote className="dana-gold-nitya__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <GoldButtons className="dana-gold-nitya__button" buttons={[words.button]} onGift={onGift} />
      </div>
      <div className="dana-gold-nitya__photo">
        <Photo photo={POURING} />
      </div>
      <p className="dana-gold-nitya__text t-body">{words.text}</p>
    </section>
  );
}
