import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { CardsButtons } from './CardsButtons.jsx';
import { PRAYER } from './photos.js';
import './cards-prayer.css';

/** The end: Gurudev with folded hands, the photograph dissolving into the paper, the prayer and the last button. words: words.prayer;  giftRef: to the button */
export function CardsPrayer({ words, onGift, giftRef }) {
  return (
    <section id="prayer" className="dana-cards-prayer" aria-labelledby={headingId('prayer')}>
      <div className="dana-cards-prayer__photo"><Photo photo={PRAYER} sizes="(min-width: 1024px) 70vw, 100vw" /></div>
      <div className="container dana-cards-prayer__in">
        <div className="dana-cards-prayer__words">
          <h2 className="dana-cards-prayer__title t-title" id={headingId('prayer')}>{words.heading}</h2>
          <p className="dana-cards-prayer__text t-lede">{words.text}</p>
          <CardsButtons buttons={[words.button]} onGift={onGift} giftRef={giftRef} />
        </div>
      </div>
    </section>
  );
}
