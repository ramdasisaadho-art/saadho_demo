import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { GoldButtons } from './GoldButtons.jsx';
import { photo } from './photos.js';
import './gold-winter.css';

const SMILE = photo('winter-smile', '50% 24%');
const CARDS = [photo('winter-caps', '40% 40%'), photo('winter-socks', '50% 50%')];

/** Winter Seva: a smile that fills the window, and only then the words about it, on paper, with the caps and the socks. */
export function GoldWinter({ words, onGift }) {
  return (
    <section aria-labelledby="dana-gold-winter">
      <div className="dana-gold-winter" data-nav="picture">
        <Photo photo={SMILE} />
        <div className="dana-gold-winter__words">
          <p className="dana-gold-winter__pill t-label">{words.pill}</p>
          <h2 className="dana-gold-winter__title t-title" id="dana-gold-winter">{words.heading}</h2>
          <Facts facts={words.facts} className="dana-gold-winter__facts t-statement-xs" />
          <GoldButtons className="dana-gold-winter__buttons" buttons={words.buttons} onGift={onGift} />
        </div>
      </div>
      <div className="dana-gold-warmth container">
        <p className="dana-gold-warmth__text t-body">{words.text}</p>
        {words.cards.map((name, i) => (
          <figure key={name} className="dana-gold-warmth__card">
            <div className="dana-gold-warmth__photo">
              <Photo photo={CARDS[i]} />
            </div>
            <figcaption className="t-heading">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
