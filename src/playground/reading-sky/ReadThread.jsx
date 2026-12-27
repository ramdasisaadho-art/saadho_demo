import { useLayoutEffect, useMemo, useState } from 'react';
import { timeOf } from '#lib/talks/tell.js';
import { doored } from '#components/talks/read/Doored.jsx';
import { pieceAt } from '#components/talks/read/piecesOf.js';
import { Room } from '#components/talks/read/sheet/Room.jsx';
import { Said } from '#components/talks/read/sheet/Said.jsx';
import { useFlow } from '#components/talks/read/sheet/useFlow.js';
import '#components/talks/read/sheet/flow-sheet.css';
import './read-thread.css';

/** A time every so many seconds. */
const EVERY = 30;
/** Nobody speaks slower than so many letters a second: what is left of a sentence's time is a silence. */
const SLOWEST = 7;

/**
 * The page's own way (FlowSheet), and a thread down the words' margin that goes by with them, with a time on it every half a minute, at the
 * line he is saying then: so its length is the time that passes.
 */
function ThreadSheet(given) {
  const { open, along, room, list } = useFlow(given);
  const { reading, led } = open;
  const { pieces, press } = reading;
  const { seconds } = given.talk;
  const times = useMemo(() => pieces && timesIn(pieces, seconds), [pieces, seconds]);
  const downs = useDowns(list, times);
  return (
    <Room name="flow" open={open} isAway={along.isAway} onBack={along.back} room={room} flows>
      {pieces && (
        <div className="read-thread" ref={list} key={given.text.language}>
          <Said reading={reading} isFull={along.isFree || led !== null} className="flow-sheet t-highlight" />
          <div className="read-thread__line flow-sheet t-highlight" aria-hidden="true">
            {times.map(({ at, n }, i) => (
              <span key={at} className="read-thread__time" style={{ top: downs?.[i] ?? 0, '--read-thread-to': `${downs?.[i + 1] ? downs[i + 1] - downs[i] : 0}px` }}>
                <span className="read-thread__figures" onClick={() => press(n)}>{timeOf(at)}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </Room>
  );
}

export const ReadThread = doored(ThreadSheet);

/** Every half a minute: [{ at, n: the sentence he is in, share: how far in it, 0 to 1 }]. */
function timesIn(pieces, length) {
  return Array.from({ length: Math.floor(length / EVERY) }, (_, i) => {
    const at = (i + 1) * EVERY;
    const n = pieceAt(pieces, at);
    const lasts = Math.min((pieces[n + 1]?.at ?? length) - pieces[n].at, pieces[n].text.length / SLOWEST);
    return { at, n, share: Math.min(0.99, Math.max(0, (at - pieces[n].at) / lasts)) };
  });
}

/** How far down each of them stands: on the line that is said then. */
function useDowns(list, times) {
  const [downs, set] = useState(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el || !times) return;
    const measure = () => {
      const line = parseFloat(getComputedStyle(el.querySelector('.said')).lineHeight);
      const all = [...el.querySelectorAll('[data-piece]')];
      set(times.map(({ n, share }) => all[n].offsetTop + Math.floor((share * all[n].offsetHeight) / line) * line));
    };
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [list, times]);
  return downs;
}
