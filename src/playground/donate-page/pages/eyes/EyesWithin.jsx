import { Quote } from '#components/Quote.jsx';
import { GoldDust } from '#sections/parts/GoldDust.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { WITHIN } from './pictures.js';
import './eyes-within.css';

export const DANA = 'dana';

/** Behind the lids: the one who gives, eyes closed, and what giving does. She comes out of the dark by light alone, first her face (eyes-within.css). */
export function EyesWithin({ dana: { sanskrit, eyebrow, heading, quote, intro } }) {
  return (
    <section className="eyes-within" aria-labelledby={headingId(DANA)}>
      <div className="eyes-her">
        <div className="eyes-her__light" aria-hidden="true"><Lamplight lit /></div>
        <img className="eyes-her__img" {...WITHIN} decoding="async" />
        <div className="eyes-her__night" aria-hidden="true" />
        <div className="eyes-her__dust" aria-hidden="true"><GoldDust lit seed={5} count={12} /></div>
      </div>
      <div className="container eyes-within__in">
        <div className="eyes-within__words">
          <p className="eyes-within__sanskrit t-hindi" lang="sa">{sanskrit}</p>
          <SectionHead id={DANA} eyebrow={eyebrow} title={heading} className="eyes-within__head" />
          <Quote className="eyes-within__quote" quote={quote.text} name={quote.name} size="m" marks />
          <SectionIntro className="eyes-within__intro" intro={intro} />
        </div>
      </div>
    </section>
  );
}
