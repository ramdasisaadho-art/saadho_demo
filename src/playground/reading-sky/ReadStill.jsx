import { useEffect, useState } from 'react';
import { timeOf } from '#lib/talks/tell.js';
import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from '#components/talks/read/sheet/Room.jsx';
import { Said } from '#components/talks/read/sheet/Said.jsx';
import { atRest, useFlow } from '#components/talks/read/sheet/useFlow.js';
import '#components/talks/read/sheet/flow-sheet.css';
import { GivesWay } from './GivesWay.jsx';
import './read-still.css';

/**
 * The page's own way (FlowSheet), and one time that stands still, at the height where the sentence that is read lies: the words go by
 * it, and its figures give way to others. It says where he is, and to someone who reads on by hand, where they are.
 */
function StillSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  const { pieces, now, isOpen, press } = reading;
  const { isFree } = along;
  // The sentence it tells of, and how far down the room that lies
  const [at, setAt] = useState({ n: now, down: 0 });
  useEffect(() => {
    if (!isOpen || !pieces) return;
    const el = room.current;
    const look = () => {
      const n = isFree ? atRest(el, list.current) : (led ?? now);
      const piece = list.current.querySelector(`[data-piece="${n}"]`);
      const rests = Number(getComputedStyle(el).getPropertyValue('--rest')) * el.clientHeight;
      const down = Math.round(isFree ? rests : piece.offsetTop - el.scrollTop);
      setAt((at) => (at.n === n && at.down === down ? at : { n, down }));
    };
    // Once the words have been taken there (useWordsAlong)
    const soon = requestAnimationFrame(look);
    el.addEventListener('scroll', look, { passive: true });
    return () => {
      cancelAnimationFrame(soon);
      el.removeEventListener('scroll', look);
    };
  }, [isOpen, pieces, isFree, led, now, room, list]);
  const time = pieces && timeOf(pieces[at.n]?.at ?? 0);
  return (
    <Room
      name="flow"
      open={open}
      isAway={along.isAway}
      onBack={along.back}
      room={room}
      flows
      over={
        pieces && (
          <div className="reading-sky__over read-still flow-sheet t-highlight" style={{ '--read-still-down': `${at.down}px` }} aria-hidden="true">
            <GivesWay name={time} className="read-still__time">
              <span className="read-still__figures" onClick={() => press(at.n)}>{time}</span>
            </GivesWay>
          </div>
        )
      }
    >
      {pieces && <Said key={given.text.language} ref={list} reading={reading} isFull={isFree || led !== null} className="flow-sheet t-highlight" />}
    </Room>
  );
}

export const ReadStill = doored(StillSheet);
