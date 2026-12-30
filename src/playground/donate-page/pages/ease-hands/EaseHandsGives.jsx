import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseHandsFour } from './EaseHandsFour.jsx';
import { SHAWL } from './pictures.js';
import './ease-hands-gives.css';

/**
 * What giving does in the one who gives, set as the pages of a book, one thought to a page: the picture, which is where the offering of the first screen
 * arrives (ease-hands.css), with the title at its foot; the two sayings; and the sentence with the four gifts it leads to.
 */
export function EaseHandsGives({ dana }) {
  return (
    <section className="ease-hands-gives" aria-labelledby="ease-hands-gives-title">
      <div className="ease-hands-gives__way">
        <div className="ease-hands-gives__plate">
          <div className="ease-hands-gives__picture">
            <Photo className="ease-hands-gives__photo" photo={SHAWL} eager />
          </div>
          <div className="ease-hands-gives__head">
            <p className="ease-hands-gives__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="t-title" id="ease-hands-gives-title">{dana.heading}</h2>
          </div>
        </div>
      </div>
      <div className="ease-hands-gives__sayings">
        <p className="ease-hands-gives__sanskrit t-heading" lang="sa" ref={arrives}>{dana.sanskrit}</p>
        <div ref={arrives}>
          <Quote size="l" align="center" marks sign="brush" quote={dana.quote.text} name={dana.quote.name} />
        </div>
      </div>
      <div className="ease-hands-gives__inside">
        <p className="ease-hands-gives__intro t-statement-l" ref={arrives}>{dana.intro}</p>
        <EaseHandsFour items={dana.items} />
      </div>
    </section>
  );
}
