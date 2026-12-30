import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseCalmGifts } from './EaseCalmGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-calm-giver.css';

/**
 * What giving does in the one who gives. Its picture is what the gift of the first screen turns out to be (ease-calm.css): it waits in the window, and beside
 * it, or under it on a phone, there is one thought at a time, in the document's order: the title with its quotation, the sentence, and the gifts it leads to.
 * dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseCalmGiver({ dana, hint }) {
  return (
    <section className="ease-calm-giver" aria-labelledby="ease-calm-giver-title">
      <div className="ease-calm-giver__beside">
        <div className="ease-calm-giver__way">
          <div className="ease-calm-giver__picture">
            <Photo className="ease-calm-giver__photo" photo={GIVER} eager />
          </div>
        </div>
        <div className="ease-calm-giver__says">
          <div className="ease-calm-thought">
            <div>
              <p className="ease-calm-giver__eyebrow t-label">{dana.eyebrow}</p>
              <h2 className="ease-calm-giver__title t-title" id="ease-calm-giver-title">{dana.heading}</h2>
              <Quote className="ease-calm-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-calm-thought">
            <div>
              <p className="ease-calm-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-calm-thought ease-calm-thought--gifts">
            <EaseCalmGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
      <p className="ease-calm-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </section>
  );
}
