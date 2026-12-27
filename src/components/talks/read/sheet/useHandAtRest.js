import { useEffect, useState } from 'react';

/** The hand is at rest when it has done nothing for so long. */
const REST_MS = 3200;
const HAND = ['pointermove', 'pointerdown', 'wheel', 'focusin'];

/**
 * Whether one only listens: nothing has been touched for a while, so what is pressed may go to rest. A hand, a key or the
 * keyboard's place brings it back. A pointer on the film is the player's own: nothing is heard from there.
 * A finger's press while it rests only brings it back: it has no other way to, and nobody presses what isn't seen. A mouse that presses
 * without having moved lies where it pressed before, and means it: he goes on, or is stopped, at once.
 * sheet: a ref to what is watched;  isOn: it may rest at all (the film plays)
 */
export function useHandAtRest(sheet, isOn) {
  const [isAtRest, setAtRest] = useState(false);
  useEffect(() => {
    if (!isOn) return;
    const el = sheet.current;
    let timer;
    let isResting = false;
    const rest = (is) => {
      isResting = is;
      setAtRest(is);
    };
    const wake = (e) => {
      // As something under a still pointer moves, the browser tells of a move that was none
      if (e?.type === 'pointermove' && !e.movementX && !e.movementY) return;
      clearTimeout(timer);
      rest(false);
      timer = setTimeout(() => {
        // Where the keyboard stands is always seen
        if (el.querySelector(':focus-visible')) wake();
        else rest(true);
      }, REST_MS);
    };
    let onlyWakes = false;
    const pressed = ({ pointerType }) => (onlyWakes = isResting && pointerType !== 'mouse');
    const clicked = (e) => {
      if (onlyWakes) e.stopPropagation();
      onlyWakes = false;
    };
    wake();
    el.addEventListener('pointerdown', pressed, true);
    el.addEventListener('click', clicked, true);
    HAND.forEach((name) => el.addEventListener(name, wake, { passive: true }));
    // Heard wherever the keyboard stands: in Safari a press with the mouse leaves it on the page
    document.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('pointerdown', pressed, true);
      el.removeEventListener('click', clicked, true);
      HAND.forEach((name) => el.removeEventListener(name, wake));
      document.removeEventListener('keydown', wake);
      setAtRest(false);
    };
  }, [sheet, isOn]);
  return isAtRest;
}
