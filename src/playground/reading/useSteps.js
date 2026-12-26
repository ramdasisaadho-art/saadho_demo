import { useCallback, useEffect, useRef, useState } from 'react';

/** So far a wheel or a finger goes for one step, in px, and so long nothing more is taken from the same swing of the hand. */
const STEP = 46;
const SWING_MS = 420;

/**
 * Something that is read a step at a time, a sentence or a page: it goes along with what is being said until a hand turns
 * it (wheel, finger); then it stays where it was turned to, and goes along again once what is being said has come there.
 * room: a ref to what hears the hand;  now: the step he is at;  most: the last;  isOn
 * Returns { at, isAway, step(by), back() }.
 */
export function useSteps({ room, now, most, isOn }) {
  const [turned, turn] = useState(null);
  // He has come to where one is
  if (turned !== null && (turned === now || turned > most)) turn(null);
  const at = Math.min(turned ?? now, most);

  const latest = useRef({ at, most });
  useEffect(() => {
    latest.current = { at, most };
  });
  const step = useCallback((by) => {
    const { at, most } = latest.current;
    turn(Math.min(most, Math.max(0, at + by)));
  }, []);
  const back = useCallback(() => turn(null), []);

  useEffect(() => {
    if (!isOn) return;
    const el = room.current;
    let gone = 0;
    let last = 0;
    let taken = -Infinity;
    let from = null;
    const move = (by, time) => {
      if (time - last > 160) gone = 0;
      last = time;
      if (time - taken < SWING_MS) return;
      gone += by;
      if (Math.abs(gone) < STEP) return;
      taken = time;
      step(Math.sign(gone));
      gone = 0;
    };
    const heard = new AbortController();
    const on = (name, does) => el.addEventListener(name, does, { passive: true, signal: heard.signal });
    on('wheel', (e) => move(Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, e.timeStamp));
    on('touchstart', (e) => (from = e.touches[0]));
    on('touchmove', (e) => {
      const to = e.touches[0];
      const [x, y] = [from.clientX - to.clientX, from.clientY - to.clientY];
      from = to;
      move(Math.abs(y) > Math.abs(x) ? y : x, e.timeStamp);
    });
    return () => heard.abort();
  }, [room, isOn, step]);

  return { at, isAway: at !== now, step, back };
}
