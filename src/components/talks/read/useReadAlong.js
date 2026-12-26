import { useCallback, useEffect, useRef, useState } from 'react';
import { bring, isInSight, isUnderFilm, watchSight, lineIn } from './readingRoom.js';

/** After the reader's own hand has moved the text, it is left where it is for so long. */
const HAND_MS = 4000;
/** While what is being said is in this much of the room, nothing moves. */
const EASY = 0.7;
/** Once the lines have come up into this much of the room, someone reads them. */
const READS = 0.3;

/**
 * The text keeps up with the film. It never takes the page from its reader: it moves only while the line
 * that was being said is in sight, so one who has gone to read elsewhere is left there, and has a way back.
 * list: a ref to the list of lines;  now: the number of the line being said, -1 for none
 * isOn: the film is there and the lines are open;  stays: it stays in sight, and takes room over them
 * key: changes when the lines are other ones;  pace: as bring takes it
 * Returns { isAway: someone is reading where what is being said is out of sight, back(), hold(): it is moved for another reason, and
 * left there for a while }.
 */
export function useReadAlong({ list, now, isOn, stays, key, pace }) {
  // Whether what is being said is in sight, and whether any of the lines are: with none, nobody is reading
  const [isSeen, setSeen] = useState(true);
  const [isReading, setReading] = useState(false);
  const before = useRef(null);
  const byHand = useRef(-Infinity);

  useEffect(() => {
    const moved = () => (byHand.current = performance.now());
    window.addEventListener('wheel', moved, { passive: true });
    window.addEventListener('touchmove', moved, { passive: true });
    return () => {
      window.removeEventListener('wheel', moved);
      window.removeEventListener('touchmove', moved);
    };
  }, []);

  useEffect(() => {
    const line = lineIn(list.current, now);
    const was = before.current;
    before.current = line ?? null;
    if (!isOn || !line || performance.now() - byHand.current < HAND_MS) return;
    if (was?.isConnected && isInSight(was) && !isInSight(line, EASY)) bring(line, { pace });
  }, [list, now, isOn, key, pace]);

  // The film has come over the line it was asked to play
  useEffect(() => {
    const line = lineIn(list.current, now);
    if (isOn && stays && line && isUnderFilm(line)) bring(line, { pace });
  }, [stays, isOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const line = lineIn(list.current, now);
    if (!isOn || !line) return;
    const ends = [watchSight(line, setSeen), watchSight(line, setReading, list.current, READS)];
    return () => ends.forEach((end) => end());
  }, [list, now, isOn, stays, key]);

  const back = useCallback(() => {
    byHand.current = -Infinity;
    bring(lineIn(list.current, now), { pace });
  }, [list, now, pace]);
  const hold = useCallback(() => (byHand.current = performance.now()), []);
  return { isAway: isOn && now >= 0 && isReading && !isSeen, back, hold };
}
