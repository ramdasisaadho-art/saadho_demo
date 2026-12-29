import { useRef } from 'react';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { WinterCap } from '../../given/WinterCap.jsx';
import { WinterSocks } from '../../given/WinterSocks.jsx';
import { PHOTOS } from './photos.js';
import { WalkButtons } from './WalkButtons.jsx';
import { WalkFrame } from './WalkFrame.jsx';
import './walk-winter.css';

// The sentence, cut where one photograph gives way to the next: who guides, who goes, where to, with what, and what goes with them
const STEPS = /^(.+?,) (.+?) (to .+,) (carrying .+?,) (and .+)$/;
const DRAWINGS = [WinterCap, WinterSocks];

/**
 * Winter Seva as a path: its one sentence is told along five steps, each part under the photograph that shows it, until a shawl is laid round
 * an old woman's shoulders. There one can give, and the form grows out of that photograph.
 * Should the text ever not fall into five, it stands whole under the title, and the photographs stand by themselves.
 * onGift(button, event, { photo, frame })
 */
export function WalkWinter({ words, onGift }) {
  const shawl = useRef(null);
  const steps = STEPS.exec(words.text)?.slice(1);
  const said = (i) => steps && <figcaption className={`dana-walk-step__words ${i === 4 ? 't-title-s' : 't-statement-m'}`}>{steps[i]}</figcaption>;
  const seen = (kind, photo, i) => (
    <figure className={`dana-walk-step dana-walk-step--${kind}`}>
      <WalkFrame className="dana-walk-step__photo" photo={photo} />
      {said(i)}
    </figure>
  );
  return (
    <Section id="winter" column={false}>
      <SectionHead
        id="winter"
        align="center"
        eyebrow={<span className="dana-walk-winter__pill">{words.pill}</span>}
        title={words.heading}
        intro={steps ? undefined : words.text}
      />
      <div className="dana-walk-path">
        {seen('guided', PHOTOS.ghat, 0)}
        {seen('out', PHOTOS.river, 1)}
        {seen('there', PHOTOS.walkers, 2)}
        <figure className="dana-walk-step dana-walk-step--carried">
          {said(3)}
          <ul className="dana-walk-cards">
            {words.cards.map((card, i) => {
              const Drawing = DRAWINGS[i];
              return (
                <li key={card} className="dana-walk-card t-heading-s">
                  <Drawing className="dana-walk-card__drawing" />
                  {card}
                </li>
              );
            })}
          </ul>
        </figure>
        <figure className="dana-walk-step dana-walk-step--shawl">
          <WalkFrame ref={shawl} className="dana-walk-step__photo" photo={PHOTOS.shawl} />
          {said(4)}
        </figure>
      </div>
      <Facts facts={words.facts} className="dana-walk-winter__facts t-statement-xs" />
      <WalkButtons centred buttons={words.buttons} onGift={(button, e) => onGift(button, e, { photo: PHOTOS.shawl, frame: shawl.current })} />
    </Section>
  );
}
