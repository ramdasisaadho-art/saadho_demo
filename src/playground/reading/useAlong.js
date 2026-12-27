import { useLayoutEffect, useRef } from 'react';
import { useWordsAlong } from '#components/talks/read/sheet/useWordsAlong.js';
import { useReadingSheet } from '#components/talks/read/sheet/useReadingSheet.js';

/**
 * useReadingSheet for a design whose sentences stand under each other in a room and go along with what is being said
 * (useWordsAlong): { reading, along, room, list }, the last two refs for the room and for Sentences.
 */
export function useAlong(given, more) {
  const room = useRef(null);
  const list = useRef(null);
  const latest = useRef(null);
  const toNow = useRef(() => latest.current.along.back()).current;
  const reading = useReadingSheet(given, {
    ...more,
    toNow,
    opened() {
      toNow();
      latest.current.along.put(latest.current.now);
    },
  });
  const { now, isOpen, pieces, isFinding, looked } = reading;
  const along = useWordsAlong({ room, list, now, isOn: isOpen && Boolean(pieces), isHeld: isFinding, looked: looked?.piece, look: looked?.n, isPlaying: given.film.isPlaying });
  useLayoutEffect(() => {
    latest.current = { along, now };
  });
  return { reading, along, room, list };
}
