import { useState } from 'react';

/** Who leaves by night goes out into the day: so soon the light has come up, ms. The page comes through it meanwhile (--lingers, reading-sheet.css). */
export const LEAVES_MS = 1000;

/**
 * The light in the room where a talk is read (Room.jsx), as in a hall before the film: one comes in by day, it goes down as the film begins, and
 * comes up as he is stopped or has come to the end. While the film waits for more, or is taken to another sentence, it stays as it is on its way.
 * Given useReadingSheet's; its `hour` is one at which it stands instead, from 0, the day, to 1, the night (valley/hours.js).
 * Returns { sky: the light one reads by just now (skies.css);  valley: what ValleyNight is given }
 */
export function useRoomLight({ given: { hour }, isOpen, phase }) {
  const [sky, setSky] = useState('day');
  const valley = {
    at: hour,
    isNight: phase === 'plays',
    isSoon: isOpen,
    lasts: isOpen ? undefined : LEAVES_MS,
    onLight: setSky,
    onGround: phase === 'shut' ? undefined : tint,
  };
  return { sky, valley };
}

/** The browser's own bar goes along (useEvening.js gives it back its colour). */
const tint = (colour) => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour);
