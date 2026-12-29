import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { DawnButtons } from './DawnButtons.jsx';
import { photoOf } from './photos.js';
import './dawn-winter.css';

const WALKERS = photoOf('seva-walkers', '50% 42%');
// In the order of the cards
const DRAWINGS = [WinterCap, WinterSocks];

/** A cold bright haze: Winter Seva. The four walkers go into the mist from edge to edge, and over their path stand two pale moons with what they carry. */
export function DawnWinter({ pill, heading, text, cards, facts, buttons, onGift }) {
  return (
    <Section id="dawn-winter" column={false} className="dawn-winter">
      <p className="dawn-winter__pill t-label">{pill}</p>
      <SectionHead id="dawn-winter" align="center" wide title={heading} className="dawn-winter__head" />
      <p className="dawn-winter__text t-lede">{text}</p>
      <div className="dawn-winter__scene">
        <Photo photo={WALKERS} sizes="100vw" />
      </div>
      <ul className="dawn-winter__moons" role="list">
        {cards.map((card, i) => {
          const Drawing = DRAWINGS[i];
          return (
            <li key={card}>
              <span className="dawn-winter__moon"><Drawing className="dawn-winter__drawing" /></span>
              <span className="t-heading">{card}</span>
            </li>
          );
        })}
      </ul>
      <Facts facts={facts} className="dawn-winter__facts t-statement-xs" />
      <DawnButtons buttons={buttons} onGift={onGift} />
    </Section>
  );
}
