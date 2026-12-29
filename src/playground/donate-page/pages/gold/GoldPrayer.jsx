import { Photo } from '#components/Photo.jsx';
import { GoldButtons } from './GoldButtons.jsx';
import { photo } from './photos.js';
import './gold-prayer.css';

const PRAYING = photo('receiving', '60% 20%');

/** The prayer, in daylight: Gurudev with folded hands, coming out of the paper; and the page's last button. giftRef: to that button */
export function GoldPrayer({ words, onGift, giftRef }) {
  return (
    <section className="dana-gold-prayer" aria-labelledby="dana-gold-prayer">
      <div className="dana-gold-prayer__photo">
        <Photo photo={PRAYING} />
      </div>
      <div className="dana-gold-prayer__words">
        <h2 className="t-title" id="dana-gold-prayer">{words.heading}</h2>
        <p className="dana-gold-prayer__text t-body">{words.text}</p>
        <GoldButtons className="dana-gold-prayer__button" buttons={[words.button]} giftRef={giftRef} onGift={onGift} />
      </div>
    </section>
  );
}
