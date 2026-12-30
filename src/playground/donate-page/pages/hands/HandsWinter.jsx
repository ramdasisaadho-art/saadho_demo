import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { HandsButtons } from './HandsButtons.jsx';
import { HandsView } from './HandsView.jsx';
import { CAPS, DRIVE, SOCKS } from './photos.js';
import './hands-winter.css';

/**
 * The campaign: the hands that lay the shawl round her; one's look goes along the arm up to the two faces, and back until one sees both. And the caps and the socks, handed in
 * from both sides. words: words.winter
 */
export function HandsWinter({ words, onGift }) {
  return (
    <section id="winter" className="hands-winter" aria-labelledby={headingId('winter')}>
      <HandsView className="hands-winter__view" photo={DRIVE} moves="along" sizes="(min-width: 861px) 70vw, 240vw" />
      <div className="hands-winter__says">
        <p className="hands-winter__pill t-label">{words.pill}</p>
        <h2 className="hands-winter__title t-title" id={headingId('winter')}>{words.heading}</h2>
        <p className="hands-winter__text t-body">{words.text}</p>
      </div>
      <div className="hands-winter__gives">
        <ul className="hands-winter__cards" role="list">
          {[CAPS, SOCKS].map((photo, i) => (
            <li key={photo.name} className="hands-winter__card">
              <div className="hands-winter__shot"><Photo photo={photo} sizes="(min-width: 861px) 20vw, 50vw" /></div>
              <p className="t-statement-s">{words.cards[i]}</p>
            </li>
          ))}
        </ul>
        <Facts className="hands-winter__facts t-statement-s" facts={words.facts} whole />
        <HandsButtons buttons={words.buttons} onGift={onGift} />
      </div>
    </section>
  );
}
