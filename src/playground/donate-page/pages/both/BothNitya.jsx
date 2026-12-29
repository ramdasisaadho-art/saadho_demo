import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BothButtons } from './BothButtons.jsx';
import { NITYA } from './photos.js';
import '#sections/parts/section.css';
import './both-nitya.css';

/** Nitya Dāna: people walk along the river at night with what they bring, and the words stand in the dark sky over them. */
export function BothNitya({ words, onGift }) {
  return (
    <section id="nitya" className="program-section both-nitya" aria-labelledby={headingId('nitya')}>
      <div className="both-nitya__in">
        <div className="both-nitya__scene">
          <Photo photo={NITYA} sizes="(min-width: 861px) 56vw, 110vw" />
          <div className="both-nitya__sky">
            <p className="both-nitya__eyebrow t-label">{words.eyebrow}</p>
            <h2 className="t-title" id={headingId('nitya')}>{words.heading}</h2>
            <Quote className="both-nitya__quote" quote={words.quote.text} name={words.quote.name} size="s" marks />
          </div>
        </div>
        <div className="both-nitya__words">
          <BothButtons buttons={[words.button]} onGift={onGift} />
          <p className="both-nitya__text t-body">{words.text}</p>
        </div>
      </div>
    </section>
  );
}
