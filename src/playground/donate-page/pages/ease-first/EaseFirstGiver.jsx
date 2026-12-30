import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseFirstGifts } from './EaseFirstGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-first-giver.css';

/**
 * What giving does in the one who gives. Its picture is what the gift of the first screen turns out to be (ease-first.css): it waits in the window, and beside
 * it, or under it on a phone, there is one thought at a time, in the document's order: the title with its quotation, the sentence, and the gifts it leads to.
 * dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseFirstGiver({ dana, hint }) {
  return (
    <section className="ease-first-giver" aria-labelledby="ease-first-giver-title">
      <div className="ease-first-giver__beside">
        <div className="ease-first-giver__way">
          <div className="ease-first-giver__picture">
            <Photo className="ease-first-giver__photo" photo={GIVER} eager />
          </div>
        </div>
        <div className="ease-first-giver__says">
          <div className="ease-first-thought">
            <div>
              <p className="ease-first-giver__eyebrow t-label">{dana.eyebrow}</p>
              <h2 className="ease-first-giver__title t-title" id="ease-first-giver-title">{dana.heading}</h2>
              <Quote className="ease-first-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-first-thought">
            <div>
              <p className="ease-first-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-first-thought ease-first-thought--gifts">
            <EaseFirstGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
      <p className="ease-first-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </section>
  );
}
