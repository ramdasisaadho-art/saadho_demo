import { useCallback, useEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { lightAt } from '../valley/hours.js';
import { useInk } from './useInk.js';

/** Who leaves by night goes out into the day: so soon the light has come up, ms. The page comes through it meanwhile (--lingers, reading-sheet.css). */
export const LEAVES_MS = 1000;

/** So long the film has been seen before night falls, ms: by then its player, which is busiest as it begins, has become quiet. */
const WATCHED_MS = 2000;

/**
 * The light in the room where a talk is read (Room.jsx), as in a hall before the film: one comes in by day, it goes down once the film has been seen for
 * a moment, and comes up as he is stopped or has come to the end. While the film waits for more, or is taken to another sentence, it stays as it is on its way.
 * Given useReadingSheet's; its `hour` is one at which it stands instead, from 0, the day, to 1, the night (valley/hours.js).
 * Returns { sky: the light one reads by just now (skies.css);  valley: what ValleyNight is given }
 */
export function useRoomLight({ given: { hour, page }, sheet, isOpen, phase }) {
  // The browser's own bar goes along, at once: told all the way, it would be drawn anew all the way (useEvening.js gives it back its colour)
  const tint = useCallback(() => {
    if (sheet.current.dataset.phase !== 'shut') document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(sheet.current).backgroundColor);
  }, [sheet]);
  const [sky, onLight] = useInk(sheet, { begins: lightAt(hour ?? 0), turned: tint });
  // One thing after another: night waits until the still has melted into the film, and a little longer
  const plays = phase === 'plays';
  const [isSeen, setSeen] = useState(false);
  useEffect(() => {
    if (!plays) return undefined;
    let watched;
    const leave = onceDone(afterTransitions(page.film.current, isMelting), () => {
      watched = setTimeout(() => setSeen(true), WATCHED_MS);
    });
    return () => {
      leave();
      clearTimeout(watched);
      setSeen(false);
    };
  }, [plays, page.film]);
  const valley = {
    at: hour,
    isNight: plays && isSeen,
    // Once the way over is behind it, so that nothing else is done meanwhile; and until it is home
    isSoon: !['shut', 'laid', 'opens'].includes(phase),
    lasts: isOpen ? undefined : LEAVES_MS,
    onLight,
  };
  return { sky, valley };
}

/** The player comes up out of its still (film.css). */
const isMelting = ({ transitionProperty, effect }) => transitionProperty === 'opacity' && effect.target.matches('.film__frame');
