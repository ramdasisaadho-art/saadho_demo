import { Photo } from '#components/Photo.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { HandsButtons } from './HandsButtons.jsx';
import { HandsView } from './HandsView.jsx';
import { CAPS, DRIVE, SOCKS } from './photos.js';
import './hands-winter.css';

/** The campaign: one's look goes from the one who lays the shawl, along the arm, to the one who has it, and then one sees both. words: words.winter */
export function HandsWinter({ words, onGift }) {
  return (
    <section id="winter" className="hands-winter" aria-labelledby={headingId('winter')}>
      <HandsView className="hands-winter__view" photo={DRIVE} moves="along" sizes="(min-width: 861px) 70vw, 240vw" />
      <div className="hands-winter__says">
        <p className="hands-winter__pill t-label">{words.pill}</p>
        <h2 className="hands-winter__title t-title" id={headingId('winter')}>{words.heading}</h2>
        <p className="hands-winter__text t-body">{words.text}</p>
        <Facts className="hands-winter__facts t-statement-s" facts={words.facts} whole />
        <ul className="hands-winter__cards" role="list">
          {[CAPS, SOCKS].map((photo, i) => (
            <li key={photo.name} className="hands-winter__card" ref={arrives}>
              <div className="hands-winter__shot"><Photo photo={photo} sizes="(min-width: 861px) 20vw, 50vw" /></div>
              <p className="t-statement-s">{words.cards[i]}</p>
            </li>
          ))}
        </ul>
        <HandsButtons buttons={words.buttons} onGift={onGift} />
      </div>
    </section>
  );
}
