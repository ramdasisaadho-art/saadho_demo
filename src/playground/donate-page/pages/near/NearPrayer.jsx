import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { PRAYER } from './cuts.js';
import { NearButtons } from './NearButtons.jsx';
import { NearCut } from './NearCut.jsx';
import { PRAYED } from './photos.js';
import './near-prayer.css';

/** The end. Gurudev stands with folded hands on our bare paper, and as one comes to him the garden comes back round him. words: words.prayer;  buttonRef: the page's last button */
export function NearPrayer({ words, onGift, buttonRef }) {
  const own = useRef(null);
  const { arrived, mark } = useArrival(own, 0.6);
  return (
    <section id="prayer" className="near-prayer" aria-labelledby={headingId('prayer')}>
      <div ref={own} className={cx('near-prayer__picture', arrived && 'is-come')} data-arrived={mark}>
        <div className="near-prayer__whole">
          <img className="near-prayer__garden" src={PRAYED.src} alt={PRAYED.alt} loading="lazy" decoding="async" />
          <NearCut cut={PRAYER} />
        </div>
      </div>
      <div className="near-prayer__words">
        <h2 className="near-prayer__heading t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="near-prayer__text t-lede">{words.text}</p>
        <NearButtons buttons={[words.button]} onGift={onGift} buttonRef={buttonRef} />
      </div>
    </section>
  );
}
