import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { begin, done, frames, settle } from './time.js';

/** How long it stands before it sets out, and once it is there, before it goes again (ms). */
const BEFORE = 260;
const AFTER = 900;
const pause = (time) => new Promise((then) => setTimeout(then, time));

/**
 * Plays the way between two states: the first at once, then the second as it would come on the page;
 * and again with every `again()`, or over and over. Stopped, it is held at its first moment for the
 * slider (time.js).
 * Returns { state, again }: the state it is in just now, null with no way to play.
 */
export function useWay({ way, isOver, isStopped }) {
  const [state, setState] = useState(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!way) {
      setState(null);
      return undefined;
    }
    const [from, to] = way.split('.');
    let isLeft = false;
    (async () => {
      do {
        await frames(1);
        if (isLeft) return;
        begin();
        flushSync(() => setState(from));
        // Twice, for what only sets out when the first is there
        for (let i = 0; i < 2; i++) {
          settle();
          await frames(1);
        }
        if (!isStopped) await pause(BEFORE);
        if (isLeft) return;
        settle();
        begin();
        flushSync(() => setState(to));
        if (isStopped) return;
        await done();
        if (isOver && !isLeft) await pause(AFTER);
      } while (isOver && !isLeft);
    })();
    return () => {
      isLeft = true;
    };
  }, [way, isOver, isStopped, turn]);
  return { state: way && (state ?? way.split('.')[0]), again: useCallback(() => setTurn((n) => n + 1), []) };
}
