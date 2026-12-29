import { Photo } from '#components/Photo.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { OpenButtons } from './OpenButtons.jsx';
import { PRAYER } from './photos.js';
import './open-prayer.css';

/** The page's last words, under Gurudev's folded hands, which melt into the paper. giftRef: to the page's last button */
export function OpenPrayer({ words, onGift, giftRef }) {
  return (
    <section id="prayer" className="dana-open-prayer" aria-labelledby={headingId('prayer')} style={{ '--at': PRAYER.at, '--at-wide': PRAYER.wide }}>
      <div className="dana-open-prayer__photo"><Photo photo={{ ...PRAYER, position: 'var(--here)' }} sizes="100vw" /></div>
      <div className="dana-open-prayer__words">
        <SectionHead id="prayer" className="dana-open-prayer__head" align="center" title={words.heading} intro={words.text} />
        <OpenButtons buttons={[words.button]} onGift={onGift} giftRef={giftRef} />
      </div>
    </section>
  );
}
