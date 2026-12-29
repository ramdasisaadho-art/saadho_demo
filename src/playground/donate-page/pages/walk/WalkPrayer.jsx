import { headingId } from '#sections/parts/SectionHead.jsx';
import { PHOTOS } from './photos.js';
import { WalkButtons } from './WalkButtons.jsx';
import { WalkFrame } from './WalkFrame.jsx';
import './walk-prayer.css';

/** The page's end: Gurudev with folded hands, from edge to edge, then the prayer and the last button. */
export function WalkPrayer({ words, onGift, giftRef }) {
  return (
    <section id="prayer" className="dana-walk-prayer" aria-labelledby={headingId('prayer')}>
      <WalkFrame className="dana-walk-prayer__photo" photo={PHOTOS.hands} data-nav="picture" />
      <div className="container">
        <div className="dana-walk-prayer__words">
          <h2 className="t-title" id={headingId('prayer')}>{words.heading}</h2>
          <p className="dana-walk-prayer__text t-lede">{words.text}</p>
          <WalkButtons centred buttons={[words.button]} onGift={onGift} giftRef={giftRef} />
        </div>
      </div>
    </section>
  );
}
