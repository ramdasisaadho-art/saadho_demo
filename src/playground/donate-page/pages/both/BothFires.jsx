import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { FIRES } from './photos.js';
import '#sections/parts/section.css';
import './both-fires.css';

/** The one seen large; the others stand small under it, in the words' order. */
const LARGE = 'Sangha';

/** The heading breaks after its colon before it breaks anywhere else. */
const phrases = (heading) => heading.split(/(?<=:) /).flatMap((phrase, i) => [i > 0 && ' ', <span key={phrase} className="both-fires__phrase">{phrase}</span>]);

/** The five fires: the sangha together, and four small moments, each with its name. */
export function BothFires({ words }) {
  const five = [...words.five].sort((a, b) => (b.name === LARGE) - (a.name === LARGE));
  return (
    <section id="fires" className="program-section both-fires" aria-labelledby={headingId('fires')}>
      <div className="container both-fires__in">
        <ul className="both-fires__five">
          {five.map(({ name }) => (
            <li key={name} className="both-fire" ref={arrives}>
              <div className="both-fire__photo"><Photo photo={FIRES[name]} sizes={name === LARGE ? '(min-width: 861px) 58vw, 100vw' : '(min-width: 861px) 14vw, 24vw'} /></div>
              <p className="both-fire__name t-body-s">{name}</p>
            </li>
          ))}
        </ul>
        <div>
          <h2 className="both-fires__title t-title" id={headingId('fires')}>{phrases(words.heading)}</h2>
          <p className="both-fires__text t-body">{words.text}</p>
        </div>
      </div>
    </section>
  );
}
