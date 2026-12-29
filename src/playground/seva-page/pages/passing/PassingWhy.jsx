import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import { sentences } from './sentences.js';
import './passing-why.css';

/** Why seva: one large sentence, a photograph that runs out to the window's edge, two short columns, and the sentence it all comes to. */
export function PassingWhy({ heading, text }) {
  const [first, before, then, last] = sentences(text, [1, 2, 3, 1]);
  return (
    <section className="passing-why program-section" id="why" aria-labelledby={headingId('why')}>
      <h2 className="passing-why__name t-heading" id={headingId('why')}>{heading}</h2>
      <p className="passing-why__first t-title">{first}</p>
      <div className="passing-why__plate">
        <Photo photo={photoOf('seva-moment-8432')} className="passing-why__photo" style={{ objectPosition: undefined }} />
      </div>
      <p className="passing-why__words t-body">{before}</p>
      <p className="passing-why__words t-body">{then}</p>
      <p className="passing-why__last t-title">{last}</p>
    </section>
  );
}
