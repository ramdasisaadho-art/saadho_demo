import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseFifthGifts } from './EaseFifthGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-fifth-giver.css';

/**
 * What giving does in the one who gives. She is its picture, from the window's edge to its middle and as high as the window: she was under the first screen's
 * words all along (ease-fifth.css), and stays while beside her, or under her on a phone, there is one thought at a time, in the document's order: the title with
 * its quotation, the sentence, and the gifts it leads to.
 * dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseFifthGiver({ dana, hint }) {
  return (
    <section className="ease-fifth-giver" aria-labelledby="ease-fifth-giver-title">
      <div className="ease-fifth-giver__beside">
        <div className="ease-fifth-giver__way">
          <div className="ease-fifth-giver__picture">
            <Photo className="ease-fifth-giver__photo" photo={GIVER} eager />
            <span className="ease-fifth-giver__shade" aria-hidden="true" />
          </div>
        </div>
        <div className="ease-fifth-giver__says">
          <div className="ease-fifth-thought">
            <div>
              <p className="ease-fifth-giver__eyebrow t-label">{dana.eyebrow}</p>
              <h2 className="ease-fifth-giver__title t-title" id="ease-fifth-giver-title">{dana.heading}</h2>
              <Quote className="ease-fifth-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-fifth-thought">
            <div>
              <p className="ease-fifth-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-fifth-thought ease-fifth-thought--gifts">
            <EaseFifthGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
      <p className="ease-fifth-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </section>
  );
}
