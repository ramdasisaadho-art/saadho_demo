import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseFourthGifts } from './EaseFourthGifts.jsx';
import { EaseFourthWord } from './EaseFourthWord.jsx';
import { GIVERS } from './pictures.js';
import './ease-fourth-giver.css';

/**
 * What giving does in the one who gives. Its title begins with the word that is left of the first screen's, in the very same place (ease-fourth.css), and
 * stays there, with the tradition's own line at its foot; beside it stands the picture of those who give, and beside that one thought at a time: the quotation, the sentence, and the gifts it leads to.
 * dana: words.js;  word: { was, is }, the first screen's word and this title's first;  more: the rest of the title;  hint: "Swipe →", where a finger can
 */
export function EaseFourthGiver({ dana, word, more, hint }) {
  return (
    <section className="ease-fourth-giver" aria-labelledby="ease-fourth-giver-title">
      <div className="ease-fourth-giver__beside">
        <div className="ease-fourth-giver__head">
          <div className="ease-fourth-giver__title">
            <h2 className="ease-fourth-name t-display" id="ease-fourth-giver-title">
              <span className="visually-hidden">{dana.heading}</span>
              <EaseFourthWord {...word} side="is" />
              <span className="ease-fourth-name__more t-title" aria-hidden="true">{more}</span>
            </h2>
            <p className="ease-fourth-giver__eyebrow t-label">{dana.eyebrow}</p>
          </div>
          <p className="ease-fourth-giver__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
        </div>
        <div className="ease-fourth-giver__way">
          <div className="ease-fourth-giver__picture">
            <Photo className="ease-fourth-giver__photo" photo={GIVERS} eager />
          </div>
        </div>
        <div className="ease-fourth-giver__says">
          <div className="ease-fourth-thought ease-fourth-thought--first">
            <div>
              <Quote className="ease-fourth-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
            </div>
          </div>
          <div className="ease-fourth-thought">
            <div>
              <p className="ease-fourth-giver__intro t-statement-l">{dana.intro}</p>
            </div>
          </div>
          <div className="ease-fourth-thought ease-fourth-thought--gifts">
            <EaseFourthGifts items={dana.items} label={dana.heading} hint={hint} />
          </div>
        </div>
      </div>
    </section>
  );
}
