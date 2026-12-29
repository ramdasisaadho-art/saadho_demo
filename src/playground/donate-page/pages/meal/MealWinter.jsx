import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { Facts } from '../../given/Facts.jsx';
import { WarmButtons } from '../warm/WarmButtons.jsx';
import { WINTER } from './photos.js';
import './meal-winter.css';

/** Winter Seva, while the campaign runs: by night, with blankets in their arms, and the words in the wide dark over them; then the caps and the socks. words: words.winter */
export function MealWinter({ words, onGift }) {
  return (
    <section id="winter" className="program-section meal-winter" aria-labelledby={headingId('winter')}>
      <div className="meal-winter__night" data-nav="dark">
        <Photo photo={WINTER.large} sizes="(min-width: 861px) 100vw, 120vw" />
        <div className="container meal-winter__sky">
          <p className="meal-winter__pill t-label">{words.pill}</p>
          <h2 className="meal-winter__title t-title" id={headingId('winter')}>{words.heading}</h2>
        </div>
      </div>
      <div className="container meal-winter__low">
        <div className="meal-winter__words">
          <Facts facts={words.facts} whole className="meal-winter__facts t-statement-s" />
          <WarmButtons buttons={words.buttons} onGift={onGift} />
          <p className="meal-winter__text t-body">{words.text}</p>
        </div>
        {words.cards.map((name, i) => (
          <figure key={name} className="meal-winter__card" ref={arrives}>
            <div className="meal-winter__photo"><Photo photo={WINTER.cards[i]} sizes="(min-width: 861px) 40vw, 90vw" /></div>
            <figcaption className="meal-winter__name t-heading">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
