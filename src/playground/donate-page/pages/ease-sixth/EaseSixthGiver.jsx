import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseSixthGifts } from './EaseSixthGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-sixth-giver.css';

/**
 * What giving does in the one who gives. Its picture is the page's one photograph: it stands in the window from the very top, first under the first
 * screen's shade, then in the light (ease-sixth.css), and beside it, or under it on a phone, there is one thought at a time, in the document's order: the
 * title with its quotation, the sentence, the gifts it leads to, and the line of the tradition. On a phone the title waits under the shade as the
 * photograph does (`__head`, `__names`).
 * dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseSixthGiver({ dana, hint }) {
  return (
    <section className="ease-sixth-giver" aria-labelledby="ease-sixth-giver-title">
      <div className="ease-sixth-giver__way">
        <div className="ease-sixth-giver__picture">
          <Photo className="ease-sixth-giver__photo" photo={GIVER} eager fetchPriority="high" />
        </div>
      </div>
      <div className="ease-sixth-giver__says">
        <div className="ease-sixth-thought ease-sixth-thought--first">
          <div>
            <div className="ease-sixth-giver__head">
              <div className="ease-sixth-giver__names">
                <p className="ease-sixth-giver__eyebrow t-label">{dana.eyebrow}</p>
                <h2 className="ease-sixth-giver__title t-title" id="ease-sixth-giver-title">{dana.heading}</h2>
              </div>
            </div>
            <Quote className="ease-sixth-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
          </div>
        </div>
        <div className="ease-sixth-thought ease-sixth-thought--leads">
          <div>
            <p className="ease-sixth-giver__intro t-statement-l">{dana.intro}</p>
          </div>
        </div>
        <div className="ease-sixth-thought ease-sixth-thought--gifts">
          <EaseSixthGifts items={dana.items} label={dana.heading} hint={hint} />
        </div>
        <p className="ease-sixth-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
      </div>
    </section>
  );
}
