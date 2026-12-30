import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseThirdCamera } from './EaseThirdCamera.jsx';
import { EaseThirdGifts } from './EaseThirdGifts.jsx';
import { GIVING } from './pictures.js';
import './ease-third-giver.css';

/**
 * What giving does in the one who gives. Beside it, or over it on a phone, is the whole photograph, in which the one who gives is seen now: where the page
 * goes with the scroll it is the first screen's own, which has come here (ease-third.css), and this one only keeps its place. The thoughts come one at a
 * time, in the document's order: the title with its quotation, the sentence, and the gifts it leads to.
 * The camera lies in this section's grid and reaches up over the first screen: so it ends where the words it stays beside end, on a phone before the gifts.
 * dana: words.js;  hint: "Swipe →", where a finger can;  slides, cause: for the camera
 */
export function EaseThirdGiver({ dana, hint, slides, cause }) {
  return (
    <section className="ease-third-giver" aria-labelledby="ease-third-giver-title">
      <div className="ease-third-giver__beside">
        <EaseThirdCamera slides={slides} cause={cause} />
        <div className="ease-third-giver__way">
          <div className="ease-third-giver__picture">
            <Photo className="ease-third-giver__photo" photo={GIVING} />
          </div>
        </div>
        <div className="ease-third-giver__says">
          <div className="ease-third-thought">
            <div>
              <p className="ease-third-giver__eyebrow t-label">{dana.eyebrow}</p>
              <h2 className="ease-third-giver__title t-title" id="ease-third-giver-title">{dana.heading}</h2>
              <Quote className="ease-third-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-third-thought">
            <div>
              <p className="ease-third-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-third-thought ease-third-thought--gifts">
            <EaseThirdGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
      <p className="ease-third-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
    </section>
  );
}
