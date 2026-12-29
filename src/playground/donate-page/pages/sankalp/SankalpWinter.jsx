import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { GiftButtons } from './GiftButtons.jsx';
import { WINTER } from './photos.js';
import { SankalpPhoto } from './SankalpPhoto.jsx';
import './sankalp-winter.css';

const DRAWINGS = [WinterCap, WinterSocks];

/** Winter Seva, on sand, while the campaign runs: a plate, what is carried there drawn under it, and the words beside them. words: `winter` */
export const SankalpWinter = ({ words: { pill, heading, text, cards, facts, buttons }, onGive }) => (
  <Section id="winter" surface="sand" column={false} className="sankalp-winter">
    <div className="sankalp-winter__sides">
      <SankalpPhoto photo={WINTER} className="sankalp-winter__plate" />
      <div className="sankalp-winter__words">
        <SectionHead id="winter" eyebrow={pill} title={heading} className="sankalp-winter__head" />
        <p className="sankalp-winter__text t-body">{text}</p>
        <Facts facts={facts} className="sankalp-winter__facts t-statement-s" />
        <GiftButtons buttons={buttons} onGive={onGive} />
      </div>
      <ul className="sankalp-winter__cards">
        {cards.map((card, i) => {
          const Drawing = DRAWINGS[i];
          return (
            <li key={card} className="sankalp-winter__card" ref={arrives}>
              <Drawing className="sankalp-winter__drawing" />
              <p className="t-heading">{card}</p>
            </li>
          );
        })}
      </ul>
    </div>
  </Section>
);
