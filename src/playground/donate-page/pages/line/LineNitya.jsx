import { Quote } from '#components/Quote.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { LineButtons } from './LineButtons.jsx';
import { LineFrame } from './LineFrame.jsx';
import { NITYA } from './photos.js';
import '#sections/parts/section.css';
import './line-nitya.css';

/** Giving as a daily practice: the abhishekam from edge to edge, and under it the quotation and the monthly offering. onGift: LineButtons */
export function LineNitya({ words, onGift }) {
  return (
    <section id="nitya" className="line-nitya program-section" aria-labelledby={headingId('nitya')}>
      <LineFrame className="line-nitya__photo" photo={NITYA} drifts />
      <div className="container line-nitya__words">
        <SectionHead id="nitya" className="line-nitya__head" eyebrow={words.eyebrow} title={words.heading} />
        <Quote className="line-nitya__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <div className="line-nitya__give">
          <LineButtons buttons={[words.button]} onGift={onGift} />
        </div>
        <p className="line-nitya__text t-body">{words.text}</p>
      </div>
    </section>
  );
}
