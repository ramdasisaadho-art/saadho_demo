import { useRef } from 'react';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { useNear } from '#lib/hooks.js';
import { useDeck } from '#sections/parts/useDeck.js';
import { Part, PartName } from './Part.jsx';
import './giver.css';

/* One word out of what each of the four says: "begins to ease", "a blessing", "inner strength", "slowly soften" */
const TURNS = [
  { word: 'ease', photo: 'sadhana-still', crop: { right: '10% 40%', left: '40% 40%', narrow: '38% 40%' } },
  { word: 'blessing', photo: 'glimpse-offering', crop: { right: '50% 46%', left: '50% 46%', narrow: '60% 50%' } },
  { word: 'strength', photo: 'seva-beyond-cities', crop: { right: '40% 60%', left: '80% 60%', narrow: '64% 60%' } },
  { word: 'soften', photo: 'sangha-open-arms', crop: { right: '40% 40%', left: '50% 40%', narrow: '56% 40%' } },
];

/** What giving does in the one who gives: four turns in one place. A row one swipes, or leafs through; each word crosses over as its photograph comes. */
export function Giver({ dana, side }) {
  const row = useRef(null);
  const turns = useRef([]);
  // Those that are still beside the screen are fetched with the first, so that none comes late
  const isNear = useNear(row);
  const { controls } = useDeck(row, turns, TURNS.length);
  return (
    <section className="across-giver" aria-labelledby={headingId('giver')}>
      <div className="container">
        <SectionHead
          id="giver"
          align="center"
          eyebrow={<>{dana.eyebrow} <span className="across-giver__hindi" lang="hi">{dana.sanskrit}</span></>}
          title={dana.heading}
          intro={dana.intro}
        />
      </div>
      <div className="across-giver__row no-bar" ref={row} tabIndex={0} role="group" aria-labelledby={headingId('giver')}>
        {dana.items.map(({ title, hindi, text }, i) => (
          <div className="across-giver__turn" key={title} ref={(el) => (turns.current[i] = el)}>
            <Part id={`giver-${i}`} side={side} crossing={{ ...TURNS[i], eager: isNear }} as="div">
              <PartName id={`giver-${i}`} as="h3">
                {title} <span className="across-giver__hindi" lang="hi">{hindi}</span>
              </PartName>
              <p className="t-body">{text}</p>
            </Part>
          </div>
        ))}
      </div>
      {controls && <CarouselControls className="across-giver__leaf" labels={dana.items.map(({ title }) => title)} {...controls} />}
    </section>
  );
}
