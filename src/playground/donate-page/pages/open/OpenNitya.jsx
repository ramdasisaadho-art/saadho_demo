import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { OpenButtons } from './OpenButtons.jsx';
import { NITYA } from './photos.js';
import './open-nitya.css';

/** Giving as a daily practice: the walk along the Ganga at night, its words in the photograph's own sky. onGift: OpenButtons */
export function OpenNitya({ words, onGift }) {
  return (
    <section id="nitya" className="dana-open-nitya" aria-labelledby={headingId('nitya')} style={{ '--at': NITYA.at, '--at-wide': NITYA.wide }}>
      <div className="dana-open-nitya__night" data-nav="dark">
        <div className="dana-open-nitya__photo"><Photo photo={{ ...NITYA, position: 'var(--here)' }} sizes="(min-width: 861px) 60vw, 130vw" /></div>
        <div className="dana-open-nitya__words">
          <SectionHead id="nitya" className="dana-open-nitya__head" eyebrow={words.eyebrow} title={words.heading} />
          <Quote quote={words.quote.text} name={words.quote.name} size="m" marks />
        </div>
      </div>
      <div className="dana-open-nitya__paper">
        <p className="t-body">{words.text}</p>
        <OpenButtons buttons={[words.button]} onGift={onGift} />
      </div>
    </section>
  );
}
