import { useCallback, useEffect, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { headingId, SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { Causes } from './Causes.jsx';
import { Giver } from './Giver.jsx';
import { Ring } from './Ring.jsx';
import { LARGE, SMALL } from './strokes.js';
import { useBrushReads } from './useBrushReads.js';
import './round.css';
import './within.css';

export const theme = 'dusk';

/** The top of the Donate page, `round`: one ring of the brush, from what one gives to the one who gives. Only the first screen and the section after it. */
export default function Round({ words: { hero, dana } }) {
  const large = useRef(null);
  const small = useRef(null);
  const [isRound, setRound] = useState(false);
  const comesRound = useCallback(() => setRound(true), []);
  useBrushReads(large, LARGE);
  useEffect(() => small.current.goTo(1), []);

  return (
    <main className="round">
      <Causes label={hero.label} note={hero.note} slides={hero.slides}>
        <Ring ref={large} {...LARGE} tells={(172 - LARGE.from) / LARGE.turn} onTold={comesRound} className="round__ring" />
        <Ring ref={small} {...SMALL} className="round__ring-small" />
      </Causes>
      <section className="round-within" aria-labelledby={headingId('dana')}>
        <div className="round-within__words">
          <p ref={arrives} className="round-within__sanskrit t-body t-hindi" lang="sa">{dana.sanskrit}</p>
          <div ref={arrives}>
            <SectionHead className="round-within__head" id="dana" eyebrow={dana.eyebrow} title={dana.heading} align="center" wide />
          </div>
          <div ref={arrives}>
            <Quote quote={dana.quote.text} name={dana.quote.name} size="m" align="center" marks />
          </div>
        </div>
        <Giver isHere={isRound} onHere={comesRound} />
        <div className="round-within__gifts container">
          <div ref={arrives} className="round-within__intro">
            <SectionIntro intro={dana.intro} />
          </div>
          <ul className="round-gifts">
            {dana.items.map(({ title, hindi, text }) => (
              <li key={title} ref={arrives} className="round-gifts__one">
                <p className="round-gifts__hindi t-hindi" lang="hi">{hindi}</p>
                <h3 className="section-item__name t-heading">{title}</h3>
                <p className="section-item__words t-body">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
