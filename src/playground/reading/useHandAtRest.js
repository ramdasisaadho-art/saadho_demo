import { useEffect, useState } from 'react';

/** The hand is at rest when it has done nothing for so long. */
const REST_MS = 3200;
const HAND = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'focusin'];

/**
 * Whether one only listens: nothing has been touched for a while, so what is pressed may go to rest. A hand, a key or the
 * keyboard's place brings it back. A pointer on the film is the player's own: nothing is heard from there.
 * sheet: a ref to what is watched;  isOn: it may rest at all (the film plays)
 */
export function useHandAtRest(sheet, isOn) {
  const [isAtRest, setAtRest] = useState(false);
  useEffect(() => {
    if (!isOn) return;
    const el = sheet.current;
    let timer;
    const wake = (e) => {
      // As something under a still pointer moves, the browser tells of a move that was none
      if (e?.type === 'pointermove' && !e.movementX && !e.movementY) return;
      clearTimeout(timer);
      setAtRest(false);
      timer = setTimeout(() => {
        // Where the keyboard stands is always seen
        if (el.querySelector(':focus-visible')) wake();
        else setAtRest(true);
      }, REST_MS);
    };
    wake();
    HAND.forEach((name) => el.addEventListener(name, wake, { passive: true }));
    return () => {
      clearTimeout(timer);
      HAND.forEach((name) => el.removeEventListener(name, wake));
      setAtRest(false);
    };
  }, [sheet, isOn]);
  return isAtRest;
}
