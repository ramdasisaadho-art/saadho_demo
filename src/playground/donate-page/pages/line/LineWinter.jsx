import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { LineButtons } from './LineButtons.jsx';
import { LineFrame } from './LineFrame.jsx';
import { WINTER } from './photos.js';
import '#sections/parts/section.css';
import './line-winter.css';

/** Winter Seva, while it runs: one large photograph out of the page's left edge, and beside it what is carried there, in two small ones. onGift: LineButtons */
export function LineWinter({ words, onGift }) {
  return (
    <section id="winter" className="program-section line-winter" aria-labelledby={headingId('winter')}>
      <LineFrame className="line-winter__photo" photo={WINTER.shawl} drifts />
      <div className="line-winter__words">
        <SectionHead id="winter" className="line-winter__head" eyebrow={words.pill} title={words.heading} />
        <Facts facts={words.facts} className="t-statement-xs" />
        <LineButtons buttons={words.buttons} onGift={onGift} />
        <ul className="line-winter__cards">
          {words.cards.map((name, i) => (
            <li key={name}>
              <LineFrame className="line-winter__card" photo={WINTER.cards[i]} late={i + 1} />
              <p className="line-winter__name t-statement-s">{name}</p>
            </li>
          ))}
        </ul>
      </div>
      <p className="line-winter__told t-body">{words.text}</p>
    </section>
  );
}
