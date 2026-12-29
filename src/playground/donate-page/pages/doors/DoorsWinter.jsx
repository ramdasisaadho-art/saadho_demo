import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { Facts } from '../../given/Facts.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { Door } from './DoorPhoto.jsx';
import { GiftButton } from './GiftButton.jsx';
import { WINTER_PHOTOS } from './photos.js';
import './doors-winter.css';

const ID = 'doors-winter';
const DRAWINGS = [WinterCap, WinterSocks];

/** Winter Seva, on sand, while it runs. There is no photograph of the socks: over each name stands its drawing, and the doors show our volunteers on their way. */
export function DoorsWinter({ pill, heading, text, cards, facts, buttons, onGift }) {
  return (
    <Section id={ID} surface="sand" column={false} className="doors-winter">
      <div className="doors-columns">
        <div className="doors-winter__words">
          <SectionHead id={ID} eyebrow={pill} title={heading} intro={text} className="doors-winter__head" />
          <Facts facts={facts} className="doors-winter__facts t-body-s" />
          <div className="doors-winter__buttons">
            {buttons.map((button) => <GiftButton key={button.label} button={button} onGift={onGift} />)}
          </div>
        </div>
        <ul className="doors-winter__doors">
          {cards.map((card, i) => {
            const Drawing = DRAWINGS[i];
            return (
              <li key={card} ref={arrives}>
                <Door photo={WINTER_PHOTOS[i]} className="doors-winter__door" sizes="(width < 600px) 90vw, 560px">
                  <Drawing className="doors-winter__drawing" />
                  <p className="t-heading">{card}</p>
                </Door>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
