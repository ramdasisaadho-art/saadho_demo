import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EaseLeavesGifts } from './EaseLeavesGifts.jsx';
import { GIVER } from './pictures.js';
import './ease-leaves-giver.css';

/**
 * What giving does in the one who gives. Its picture is what the screen has opened on (EaseLeavesScreen.jsx), and stays in the window; beside it, or under it on a
 * phone, there is one thought at a time, in the document's order: the title with its quotation, the sentence, and the gifts it leads to.
 * id: its name in the address;  dana: words.js;  hint: "Swipe →", where a finger can
 */
export function EaseLeavesGiver({ id, dana, hint }) {
  return (
    <section className="ease-leaves-giver" id={id} tabIndex={-1} aria-labelledby="ease-leaves-giver-title">
      <Photo className="ease-leaves-giver__photo" photo={GIVER} />
      <div className="ease-leaves-thought">
        <div>
          <p className="ease-leaves-giver__eyebrow t-label">{dana.eyebrow}</p>
          <h2 className="ease-leaves-giver__title t-title" id="ease-leaves-giver-title">{dana.heading}</h2>
          <Quote className="ease-leaves-giver__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
        </div>
      </div>
      <div className="ease-leaves-thought">
        <div>
          <p className="ease-leaves-giver__intro t-statement-l">{dana.intro}</p>
        </div>
      </div>
      <div className="ease-leaves-thought ease-leaves-thought--gifts">
        <EaseLeavesGifts items={dana.items} label={dana.heading} hint={hint} />
      </div>
    </section>
  );
}
