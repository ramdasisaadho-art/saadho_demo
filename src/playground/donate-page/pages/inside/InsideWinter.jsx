import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { WarmButtons } from '../warm/WarmButtons.jsx';
import { photo } from './photos.js';
import './inside-winter.css';

const NIGHT = photo('seva-moment-wa0056');
const CARDS = [photo('seva-kit-caps', '40% 40%'), photo('seva-moment-8509', '56% 40%')];

/** Winter Seva, while the campaign runs: one goes along behind them, by night, with blankets in their arms; then the caps and the socks. words: words.winter */
export function InsideWinter({ words, onGift }) {
  return (
    <section id="winter" className="inside-winter" aria-labelledby={headingId('winter')}>
      <div className="inside-winter__night" data-nav="dark">
        <div className="inside-winter__walk"><Photo photo={NIGHT} sizes="100vw" /></div>
        <div className="container inside-winter__sky">
          <p className="inside-winter__pill t-label">{words.pill}</p>
          <h2 className="inside-winter__title t-title" id={headingId('winter')}>{words.heading}</h2>
        </div>
      </div>
      <div className="container inside-winter__low">
        <div className="inside-winter__words">
          <p className="inside-winter__text t-body">{words.text}</p>
          <Facts facts={words.facts} whole className="inside-winter__facts t-statement-xs" />
          <WarmButtons buttons={words.buttons} onGift={onGift} />
        </div>
        {words.cards.map((name, i) => (
          <figure key={name} className="inside-winter__card" ref={arrives}>
            <div className="inside-winter__photo"><Photo photo={CARDS[i]} sizes="(min-width: 861px) 30vw, 50vw" /></div>
            <figcaption className="inside-winter__name t-heading">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
