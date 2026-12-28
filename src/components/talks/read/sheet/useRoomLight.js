import { useEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';

/** Who leaves by night goes out into the day: so soon the light has come up, ms. The page comes through it meanwhile (--lingers, reading-sheet.css). */
export const LEAVES_MS = 1000;

/**
 * The light in the room where a talk is read (Room.jsx), as in a hall before the film: one comes in by day, it goes down once the film can be seen, and
 * comes up as he is stopped or has come to the end. While the film waits for more, or is taken to another sentence, it stays as it is on its way.
 * Given useReadingSheet's; its `hour` is one at which it stands instead, from 0, the day, to 1, the night (valley/hours.js).
 * Returns { sky: the light one reads by just now (skies.css);  valley: what ValleyNight is given }
 */
export function useRoomLight({ given: { hour, page }, isOpen, phase }) {
  const [sky, setSky] = useState('day');
  // One thing after another: night waits until the still has melted into the film. One that was only paused is seen already
  const plays = phase === 'plays';
  const [isSeen, setSeen] = useState(false);
  useEffect(() => {
    if (!plays) return undefined;
    const leave = onceDone(afterTransitions(page.film.current, isMelting), () => setSeen(true));
    return () => {
      leave();
      setSeen(false);
    };
  }, [plays, page.film]);
  const valley = {
    at: hour,
    isNight: plays && isSeen,
    isSoon: isOpen,
    lasts: isOpen ? undefined : LEAVES_MS,
    onLight: setSky,
    onGround: phase === 'shut' ? undefined : tint,
  };
  return { sky, valley };
}

/** The player comes up out of its still (film.css). */
const isMelting = ({ transitionProperty, effect }) => transitionProperty === 'opacity' && effect.target.matches('.film__frame');

/** The browser's own bar goes along (useEvening.js gives it back its colour). */
const tint = (colour) => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
