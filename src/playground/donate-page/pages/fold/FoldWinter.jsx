import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { FoldPhoto } from './FoldPhoto.jsx';
import './fold-winter.css';

/** What each slip of paper shows, in the order of `cards`. */
const DRAWN = [WinterCap, WinterSocks];

/** The season's campaign, on sand: only while it runs. words: `winter`;  onGift(button, event) */
export function FoldWinter({ words: { pill, heading, text, cards, facts, buttons }, onGift }) {
  return (
    <Section id="fold-winter" surface="sand" column={false}>
      <div className="fold-winter">
        <div className="fold-winter__words" ref={arrives}>
          <p className="fold-winter__pill t-meta t-strong">{pill}</p>
          <SectionHead id="fold-winter" title={heading} intro={text} className="fold-winter__head" />
          <Facts facts={facts} className="t-statement-xs" />
          <div className="fold-winter__calls">
            {buttons.map((button) => (button.gift
              ? <Button key={button.label} onClick={(e) => onGift(button, e)} aria-haspopup="dialog">{button.label}</Button>
              : <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>))}
          </div>
        </div>
        <div className="fold-winter__picture" ref={arrives}>
          <FoldPhoto name="seva-walkers" at="40% 62%" near={1.02} className="fold-winter__photo" />
          <ul className="fold-winter__slips">
            {cards.map((card, i) => {
              const Drawing = DRAWN[i];
              return (
                <li key={card} className="fold-winter__slip">
                  {Drawing && <Drawing className="fold-winter__drawing" />}
                  <span className="t-highlight">{card}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
