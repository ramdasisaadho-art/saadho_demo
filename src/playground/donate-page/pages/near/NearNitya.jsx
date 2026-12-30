import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { POURING } from './cuts.js';
import { NearButtons } from './NearButtons.jsx';
import { NearCut } from './NearCut.jsx';
import { POURED, RIVER } from './photos.js';
import './near-nitya.css';

/** The monthly offering. Gurudev stands on our paper and pours, and what he pours becomes the painted river, which runs down beside the words as one reads, to the button. words: words.nitya */
export function NearNitya({ words, onGift }) {
  return (
    <section id="nitya-dana" className="near-nitya" aria-labelledby={headingId('nitya-dana')}>
      <div className="near-nitya__scene">
        <div className="near-nitya__river" aria-hidden="true">
          <img src={RIVER.src} alt="" loading="lazy" decoding="async" />
          <span className="near-nitya__yet" />
        </div>
        <div className="near-nitya__he"><NearCut cut={POURING} alt={POURED} sizes="(min-width: 861px) 34vw, 72vw" /></div>
      </div>
      <div className="near-nitya__words container">
        <p className="near-nitya__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="near-nitya__heading t-title" id={headingId('nitya-dana')}>{words.heading}</h2>
        <Quote className="near-nitya__quote" quote={words.quote.text} name={words.quote.name} marks />
        <p className="near-nitya__text t-body">{words.text}</p>
        <NearButtons buttons={[words.button]} onGift={onGift} />
      </div>
    </section>
  );
}
