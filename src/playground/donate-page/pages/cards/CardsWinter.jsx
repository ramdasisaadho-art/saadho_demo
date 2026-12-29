import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { CardsButtons } from './CardsButtons.jsx';
import { CardsFrame } from './CardsFrame.jsx';
import { WINTER } from './photos.js';
import './cards-winter.css';

/** Winter Seva, only while it runs: one large photograph and two small ones, the facts, the buttons and the text. words: words.winter */
export function CardsWinter({ words, onGift }) {
  return (
    <Section id="winter" surface="sand" column={false}>
      <div className="dana-cards-winter">
        <CardsFrame photo={WINTER.large} sizes="(min-width: 1024px) 50vw, 100vw" className="dana-cards-winter__large" />
        <div className="dana-cards-winter__first">
          <SectionHead id="winter" eyebrow={words.pill} title={words.heading} className="dana-cards-winter__head" />
          <Facts facts={words.facts} className="dana-cards-winter__facts t-statement-s" />
          <CardsButtons buttons={words.buttons} onGift={onGift} />
        </div>
        <div className="dana-cards-winter__pair">
          {words.cards.map((name, i) => (
            <CardsFrame key={name} photo={WINTER.small[i]} sizes="(min-width: 1024px) 20vw, 45vw" className="dana-cards-winter__small">
              <figcaption className="dana-cards-winter__name t-statement-s">{name}</figcaption>
            </CardsFrame>
          ))}
        </div>
        <p className="dana-cards-winter__text t-body">{words.text}</p>
      </div>
    </Section>
  );
}
