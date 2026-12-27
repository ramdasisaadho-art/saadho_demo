import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { begin, done, frames, settleAll } from './time.js';

/** How long it stands once it is there, before it goes again (ms). */
const AFTER = 900;
const pause = (time) => new Promise((then) => setTimeout(then, time));

/**
 * Plays the way between two states: the first at once, then the second as it would come on the page;
 * and again with every `again()`, as another version comes (`of`), or over and over. Stopped, it is held at its first moment for the
 * slider (time.js).
 * Returns { state, again, isGoing }: the state it is in just now, null with no way to play; isGoing.current: it is on its way.
 */
export function useWay({ way, isOver, isStopped, of }) {
  const [state, setState] = useState(null);
  const [turn, setTurn] = useState(0);
  const isGoing = useRef(false);
  useEffect(() => {
    isGoing.current = Boolean(way);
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
        await settleAll();
        if (isLeft) return;
        begin();
        flushSync(() => setState(to));
        if (isStopped) return;
        await done();
        if (isOver && !isLeft) await pause(AFTER);
      } while (isOver && !isLeft);
      if (!isLeft) isGoing.current = false;
    })();
    return () => {
      isLeft = true;
    };
  }, [way, isOver, isStopped, of, turn]);
  return { state: way && (state ?? way.split('.')[0]), again: useCallback(() => setTurn((n) => n + 1), []), isGoing };
}
