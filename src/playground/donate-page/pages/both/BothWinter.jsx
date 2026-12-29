import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { BothButtons } from './BothButtons.jsx';
import { WINTER } from './photos.js';
import '#sections/parts/section.css';
import './both-winter.css';

/** Winter Seva, while it runs: a photograph from edge to edge and a sheet of paper on its foot; under it what is carried there, and by whom. */
export function BothWinter({ words, onGift }) {
  return (
    <section id="winter" className="both-winter" aria-labelledby={headingId('winter')}>
      <div className="both-winter__scene"><Photo photo={WINTER.given} sizes="(min-width: 861px) 124vw, 160vw" /></div>
      <div className="container">
        <div className="both-winter__sheet">
          <p className="both-winter__pill t-label">{words.pill}</p>
          <h2 className="t-title" id={headingId('winter')}>{words.heading}</h2>
          <Facts facts={words.facts} className="both-winter__facts t-statement-xs" />
          <BothButtons buttons={words.buttons} onGift={onGift} />
        </div>
        <div className="both-winter__under">
          <ul className="both-winter__cards">
            {words.cards.map((name, i) => (
              <li key={name} ref={arrives}>
                <div className="both-winter__card"><Photo photo={WINTER.cards[i]} sizes="(min-width: 861px) 270px, 45vw" /></div>
                <p className="both-winter__name t-statement-s">{name}</p>
              </li>
            ))}
          </ul>
          <p className="both-winter__told t-body">{words.text}</p>
        </div>
      </div>
    </section>
  );
}
