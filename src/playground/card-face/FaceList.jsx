import { useEffect, useRef, useState } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { CONTEXT } from '../tools/shared/talks.js';
import { NEWEST, TALKS } from './talks.js';
import './face-list.css';

const FIRST = TALKS[0].id;
const PART = { from: 512, done: 68 };

/**
 * The cards of one design as they stand on the talks' page: under the newest, which is large, two to a row or one.
 * The piece's states are the first card's: open, plays;  half: its film was left part way
 */
export function FaceList({ Card, isOpen = false, plays = false, half = false, go }) {
  const list = useRef(null);
  // The others are opened by hand
  const [open, setOpen] = useState(() => new Set());
  const turn = (id) => {
    if (id === FIRST) go(isOpen ? 'closed' : 'open');
    else setOpen((was) => new Set(was).symmetricDifference(new Set([id])));
  };
  useEffect(() => {
    if (plays) list.current.querySelector('.film__play').click();
  }, [plays]);
  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className="container face-page">
        <CardsDetails talks={[NEWEST]} lead />
        <div className="face-list" ref={list}>
          {TALKS.map((talk) => (
            <Card
              // Drawn anew once it has played: its film is put away
              key={talk.id === FIRST && plays ? 'plays' : talk.id}
              talk={talk}
              isOpen={talk.id === FIRST ? isOpen : open.has(talk.id)}
              onTurn={() => turn(talk.id)}
              goOn={half && talk.id === FIRST ? PART : undefined}
              soon
            />
          ))}
        </div>
      </div>
    </TalksContext.Provider>
  );
}
