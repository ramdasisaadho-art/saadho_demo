import { useCallback, useEffect, useRef, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { headingId, SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import { Causes } from './Causes.jsx';
import { Gifts } from './Gifts.jsx';
import { Giver } from './Giver.jsx';
import { Ring } from './Ring.jsx';
import { FIRST, LARGE, SECOND } from './strokes.js';
import { useBrushReads } from './useBrushReads.js';
import './round.css';

export const theme = 'dusk';

/** The brush is with the giver, so far round: a share of its way. */
const AT_GIVER = (172 - LARGE.from) / LARGE.turn;

/** The top of the Donate page, `round`: one great ring of the brush, from what one gives to the one who gives. Only the first screen and the section after it. */
export default function Round({ words: { hero, dana, bar, form }, giving }) {
  const large = useRef(null);
  const first = useRef(null);
  const second = useRef(null);
  const [isRound, setRound] = useState(false);
  const comesRound = useCallback(() => setRound(true), []);
  // (on a laptop these two are not there, and the large one is not on a phone: Ring.jsx paints nothing in a box of no size)
  const goesRound = useCallback(() => second.current.goTo(1), []);
  useBrushReads(large, LARGE);
  useEffect(() => first.current.goTo(1), []);

  return (
    <main className="round">
      <Causes hero={hero} button={bar.button} amountLabel={form.amount.label} amounts={giving.amounts.once}>
        <Ring ref={large} {...LARGE} tells={AT_GIVER} onTold={comesRound} className="round__ring" />
        <Ring ref={first} {...FIRST} className="round__ring-first" />
      </Causes>
      <section className="round-within" aria-labelledby={headingId('dana')}>
        <div className="round-within__hold">
          <Ring ref={second} {...SECOND} tells={0.3} onTold={comesRound} className="round__ring-second" />
          <div className="round-within__words">
            <p ref={arrives} className="round-within__sanskrit t-body t-hindi" lang="sa">{dana.sanskrit}</p>
            <div ref={arrives}>
              <SectionHead className="round-within__head" id="dana" eyebrow={dana.eyebrow} title={dana.heading} align="center" wide />
            </div>
          </div>
          <Giver isHere={isRound} onSight={goesRound} />
        </div>
        <div className="round-within__after container">
          <div ref={arrives} id="dana-does" className="round-within__intro">
            <SectionIntro intro={dana.intro} />
          </div>
          <Gifts items={dana.items} labelledBy="dana-does" />
          <div ref={arrives} className="round-within__quote">
            <Quote quote={dana.quote.text} name={dana.quote.name} size="l" align="center" marks />
          </div>
        </div>
      </section>
    </main>
  );
}
