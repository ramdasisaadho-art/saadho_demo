import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { photoOf } from './photos.js';
import { sentences } from './sentences.js';
import './passing-sadhana.css';

/** Seva is sadhana: what it is, large, beside Gurudev's folded hands; under both what one does with it, in three short columns. */
export function PassingSadhana({ eyebrow, heading, text }) {
  const [what, ...steps] = sentences(text, [3, 1, 2, 2]);
  return (
    <section className="passing-sadhana program-section" id="sadhana" aria-labelledby={headingId('sadhana')}>
      <div className="passing-sadhana__plate">
        <Photo photo={photoOf('nav-programs')} className="passing-sadhana__photo" style={{ objectPosition: undefined }} />
      </div>
      <div className="passing-sadhana__what">
        <p className="section-item__label t-label">{eyebrow}</p>
        <h2 className="t-title" id={headingId('sadhana')}>{heading}</h2>
        <p className="passing-sadhana__first t-statement-l">{what}</p>
      </div>
      <div className="passing-sadhana__steps">
        {steps.map((step) => <p key={step} className="t-body">{step}</p>)}
      </div>
    </section>
  );
}
