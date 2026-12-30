import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseSecondGifts } from './EaseSecondGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-second-giver.css';

/**
 * What giving does in the one who gives. Its picture is what the gift of the first screen turns out to be (ease-second.css): it waits in the window, and beside
 * it, or under it on a phone, there is one thought at a time, in the document's order: the title with its quotation, the sentence, and the gifts it leads to.
 * dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseSecondGiver({ dana, hint }) {
  return (
    <section className="ease-second-giver" aria-labelledby="ease-second-giver-title">
      <div className="ease-second-giver__beside">
        <div className="ease-second-giver__way">
          <div className="ease-second-giver__picture">
            <Photo className="ease-second-giver__photo" photo={GIVER} eager />
          </div>
        </div>
        <div className="ease-second-giver__says">
          <div className="ease-second-thought">
            <div>
              <p className="ease-second-giver__eyebrow t-label">{dana.eyebrow}</p>
              <h2 className="ease-second-giver__title t-title" id="ease-second-giver-title">{dana.heading}</h2>
              <Quote className="ease-second-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-second-thought">
            <div>
              <p className="ease-second-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-second-thought ease-second-thought--gifts">
            <EaseSecondGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
      <p className="ease-second-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </section>
  );
}
