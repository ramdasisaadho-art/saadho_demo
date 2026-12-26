import { useCallback, useEffect, useRef, useState } from 'react';

/** So far a wheel or a finger goes for one step, in px, and so long nothing more is taken from the same swing of the wheel. */
const STEP = 46;
const SWING_MS = 420;
/** A wheel that has told nothing for so long begins another swing. */
const PAUSE_MS = 160;
/** A wheel that tells lines and not px: so many px to one. */
const LINE = 16;
/** One notch of a mouse's wheel goes at least so far. */
const NOTCH = 40;

/**
 * Something that is read a step at a time, a sentence or a page: it goes along with what is being said until a hand turns
 * it (wheel, finger); then it stays where it was turned to, and goes along again once what is being said has come there.
 * A finger turns one step each time it is put down; so does one swing on a trackpad, however long it runs on by itself.
 * room: a ref to what hears the hand;  now: the step he is at;  most: the last;  isOn
 * Returns { at, isAway, step(by), go(to), back() }.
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
    const heard = new AbortController();
    const on = (name, does) => room.current.addEventListener(name, does, { passive: true, signal: heard.signal });
    const further = (x, y) => (Math.abs(y) > Math.abs(x) ? y : x);

    let gone = 0;
    let last = { by: 0, time: 0 };
    let taken = -Infinity;
    let runsOn = false;
    on('wheel', (e) => {
      const by = further(e.deltaX, e.deltaY) * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? LINE : 1);
      const time = e.timeStamp;
      const isAnew = time - last.time > PAUSE_MS || Math.sign(by) !== Math.sign(last.by);
      // What runs on by itself only gets slower
      if (isAnew || Math.abs(by) > Math.abs(last.by) + 4 || (by === last.by && Math.abs(by) >= NOTCH)) runsOn = false;
      if (isAnew) gone = 0;
      last = { by, time };
      if (runsOn || time - taken < SWING_MS) return;
      gone += by;
      if (Math.abs(gone) < STEP) return;
      taken = time;
      runsOn = true;
      step(Math.sign(gone));
      gone = 0;
    });

    let from = null;
    on('touchstart', (e) => (from = e.touches.length === 1 ? e.touches[0] : null));
    on('touchmove', (e) => {
      if (!from) return;
      const by = further(from.clientX - e.touches[0].clientX, from.clientY - e.touches[0].clientY);
      if (Math.abs(by) < STEP) return;
      from = null;
      step(Math.sign(by));
    });
    return () => heard.abort();
  }, [room, isOn, step]);

  return { at, isAway: at !== now, step, go: turn, back };
}
