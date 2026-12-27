import { useEffect, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/** Finer than this the ring isn't drawn anew: under a third of a pixel, so once in some seconds. */
const STEPS = 600;
/** A way this long, of the ring and in seconds of the talk, is a leap to another place, and is gone softly. */
const LEAP = { ring: 0.006, seconds: 3 };
/** A wait shorter than this is none: the light doesn't set out for it. */
const SETS_OUT_MS = 350;

/**
 * Where the light stands on the ring: { at: 0 to 1, isLed: it is on its way to another place }.
 * As the talk goes on it is only put there; led to another place it isn't disturbed until it has come.
 * at: how much of the talk is over;  of: its seconds;  ring: a ref to what moves
 */
export function useRingPlace({ at, of, ring }) {
  const place = Math.round(Math.min(Math.max(at, 0), 1) * STEPS) / STEPS;
  const [shown, show] = useState({ at: place, isLed: false });
  const way = Math.abs(place - shown.at);
  const isLeap = way > LEAP.ring && way * of > LEAP.seconds;
  if (isLeap || (way && !shown.isLed)) show({ at: place, isLed: isLeap });

  useEffect(() => {
    if (!shown.isLed) return;
    let isLeft = false;
    afterTransitions(ring.current).then(() => !isLeft && show((now) => ({ ...now, isLed: false })));
    return () => (isLeft = true);
  }, [shown, ring]);
  return shown;
}

/* TODO(code, mid): with reduced motion base.css ends a keyframe play at once, so `arrive` is called only while the film is still waited for, and does nothing: isRound
   then stays true for good, and nothing says that the film is loading. Let isRound go when the wait is over if prefersReducedMotion(), and give
   `.open-circle[data-waiting] .open-circle__wait` (open-circle.css) a held light for it. */
/**
 * The light goes round the ring while the film is waited for: { isRound, arrive }. It never turns back halfway:
 * `arrive` is to be called each time it has come round, and lets it rest if the wait is over.
 * isLed: it is on its way to another place, and sets out from there
 */
export function useRounds(isWaiting, isLed) {
  const [isRound, setRound] = useState(false);
  useEffect(() => {
    if (!isWaiting || isLed) return;
    const wait = setTimeout(() => setRound(true), SETS_OUT_MS);
    return () => clearTimeout(wait);
  }, [isWaiting, isLed]);
  return { isRound, arrive: () => !isWaiting && setRound(false) };
}

/** Whether the element in `ref` has been scrolled out of sight, so that nothing need move there. */
export function useAway(ref) {
  const [isAway, setAway] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([{ isIntersecting }]) => setAway(!isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return isAway;
}
