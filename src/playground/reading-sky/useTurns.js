import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { pieceAt } from '#components/talks/read/piecesOf.js';
import { useSteps } from '../reading/useSteps.js';
import { useOpenRoom } from '#components/talks/read/sheet/useOpenRoom.js';

/**
 * Words that stand still and give way to the next, a sentence or a paragraph at a time. While he speaks they go along with him,
 * and the wheel, a finger, up and down turn to others while he goes on (useSteps). At rest what one turns to is lit, and there
 * he begins.
 * useTurning(given): { open: useOpenRoom's, room: a ref for what hears the hand, turns }
 * useTurns(turning, firsts): firsts: the number of the sentence each of them begins with, or null
 * Returns { at: the one that is shown, isAway: he is in another, back() }.
 */
export function useTurning(given) {
  const room = useRef(null);
  const turns = useRef(null);
  const toNow = useCallback(() => turns.current?.back(), []);
  const read = useCallback((by) => turns.current?.step(by), []);
  const open = useOpenRoom(given, { toNow, opened: toNow, read });
  return { open, room, turns };
}

/** The one a sentence stands in. */
const oneOf = (firsts, n) => (firsts ? Math.max(0, firsts.findLastIndex((first) => first <= n)) : 0);

export function useTurns({ open, room, turns }, firsts) {
  const { reading, here, led } = open;
  const { pieces, now, isOpen } = reading;
  const own = oneOf(firsts, now);
  const steps = useSteps({ room, now: own, most: (firsts?.length ?? 1) - 1, isOn: isOpen && led === null });
  useLayoutEffect(() => {
    turns.current = steps;
  });

  // At rest nothing parts: where one turned to is the place
  const { runs, go } = here;
  const { isAway, at } = steps;
  useLayoutEffect(() => {
    if (isAway && !runs && isOpen && firsts) go(firsts[at]);
  }, [isAway, at, runs, isOpen, firsts, go]);

  // In the other language, or in a room of another size, one stays where one had turned to
  const [before, setBefore] = useState({ pieces, firsts });
  if (before.pieces !== pieces || before.firsts !== firsts) {
    setBefore({ pieces, firsts });
    if (isAway && before.firsts && firsts) steps.go(oneOf(firsts, pieceAt(pieces, before.pieces[before.firsts[at]]?.at ?? 0)));
  }
  // The word was found, and while he goes on one stays there
  const [was, setWas] = useState(null);
  if (was !== led) {
    setWas(led);
    if (led === null && runs && isOpen) steps.go(oneOf(firsts, was));
  }

  const shown = led === null ? at : oneOf(firsts, led);
  return { at: shown, isAway: shown !== own, back: steps.back };
}
