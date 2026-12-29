import { useState } from 'react';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { LineOffer } from './LineOffer.jsx';
import { LineScene } from './LineScene.jsx';
import { PRAYER } from './photos.js';
import './line-prayer.css';

/**
 * The page's end: Gurudev with folded hands, the photograph dissolving into the paper at its left and foot, the prayer, and the line once more, for all of
 * Saadho's seva. gift: useGift, this line's own;  form: words.form;  onSheet(anchor): on a phone;  buttonRef: to the line's button
 */
export function LinePrayer({ words, form, gift, onSheet, buttonRef }) {
  const [isOpen, setOpen] = useState(false);
  return (
    <section id="prayer" className="line-prayer" aria-labelledby={headingId('prayer')}>
      <LineScene className="line-prayer__scene" photo={PRAYER} isSoft={isOpen && !gift.isDone} isLight />
      <div className="container line-prayer__words" data-quiet={isOpen || undefined}>
        <h2 className="line-prayer__title t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="line-prayer__text t-lede">{words.text}</p>
      </div>
      <div className="container line-prayer__line">
        <LineOffer id="line-prayer-form" gift={gift} words={form} pause={words.pause} labels={[]} label={words.button.label} isOpen={isOpen} onOpenChange={setOpen} onSheet={onSheet} buttonRef={buttonRef} />
      </div>
    </section>
  );
}
