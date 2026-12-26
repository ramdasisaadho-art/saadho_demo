import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** After the reader's own hand has moved the words, they are left where they are for so long. */
const HAND_MS = 4000;
/** Further than this many rooms away, the words don't run by: their light goes, and comes up there. */
export const FAR = 1.6;
/** How much lower in the room than a sentence a word that was looked for comes to rest. */
const LOWER = 0.12;
/** Once what is being said comes this near to where it rests, so many rooms over and under it, the words go along again. */
const NEAR = [0.12, 0.26];
const KEYS = ['PageDown', 'PageUp', 'Home', 'End'];

/**
 * The words go along with what is being said: the sentence that is lit rests where the stylesheet says (--rest, how far
 * down the room; --by, which part of it: its top 0, its middle 0.5). Someone who moves them by hand, or looks for a
 * word, is left where they are, so one can read ahead; the words go along again once what is being said has come close to
 * where it rests, and the hand has been still for a while.
 *
 * room, list: refs to what scrolls, and to the words in it: elements with data-piece
 * now:        the number of the sentence being said;  isOn: the words can be seen
 * isHeld:     someone looks for a word: nothing goes along;  looked: the number of the sentence it is found in, or
 *             undefined, and look: which of those in it
 * isPlaying:  only then does it take the words back by itself
 * Returns { isFree, isAway: what is being said is out of sight, back(), put(n): there at once, free(): they stay here,
 * reach(n): the keyboard has gone to it }.
 */
export function useWordsAlong({ room, list, now, isOn, looked, look, isHeld, isPlaying }) {
  const [isFree, setFree] = useState(false);
  const [isSeen, setSeen] = useState(true);
  const [isNear, setNear] = useState(true);
  const hand = useRef(-Infinity);
  const motion = useRef(null);
  const pieceOf = useCallback((n) => list.current?.querySelector(`[data-piece="${n}"]`), [list]);

  /** Stops what is on its way, where it is. */
  const halt = useCallback(() => {
    if (!motion.current) return;
    const by = new DOMMatrix(getComputedStyle(list.current).transform).m42;
    motion.current.cancel();
    motion.current = null;
    room.current.scrollTop -= by;
  }, [room, list]);

  const go = useCallback(
    (n, { atOnce = false, word = false } = {}) => {
      const piece = pieceOf(n);
      if (!piece) return;
      // In a long sentence the word itself is brought into sight, a little lower, with what stands before it
      const to = (word && piece.querySelector('mark.is-at')) || piece;
      const el = room.current;
      halt();
      const css = getComputedStyle(el);
      const from = el.scrollTop;
      // With the first stands what is said over it
      el.scrollTop = n === 0 && to === piece ? 0 : to.offsetTop + to.offsetHeight * css.getPropertyValue('--by') - el.clientHeight * (Number(css.getPropertyValue('--rest')) + (to === piece ? 0 : LOWER));
      const way = el.scrollTop - from;
      if (atOnce || Math.abs(way) < 1) return;
      const isFar = Math.abs(way) > el.clientHeight * FAR;
      if (isFar || prefersReducedMotion()) {
        // A light that goes over: nothing travels
        if (isFar) list.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
        return;
      }
      // The words are there already, and are drawn as if they came: that is smooth to a part of a pixel
      const run = list.current.animate({ transform: [`translateY(${way}px)`, 'none'] }, { duration: ms('--dur-bloom'), easing: token('--ease-tone') });
      motion.current = run;
      run.onfinish = () => (motion.current = null);
    },
    [room, list, pieceOf, halt],
  );

  // The next sentence
  const holds = isFree || isHeld;
  useEffect(() => {
    if (isOn && !holds) go(now);
  }, [isOn, holds, now, go]);

  // The word looked for
  useEffect(() => {
    if (isOn && isHeld && looked !== undefined) go(looked, { word: true });
  }, [isOn, isHeld, looked, look, go]);

  // The reader's own hand
  useEffect(() => {
    if (!isOn) return;
    const el = room.current;
    const moved = (e) => {
      if (e.type === 'keydown' && !KEYS.includes(e.key)) return;
      halt();
      hand.current = performance.now();
      setFree(true);
    };
    const on = { passive: true };
    ['wheel', 'touchmove', 'keydown'].forEach((type) => el.addEventListener(type, moved, on));
    return () => ['wheel', 'touchmove', 'keydown'].forEach((type) => el.removeEventListener(type, moved, on));
  }, [isOn, room, halt]);

  // Whether what is being said is in sight, and whether it is close to its place
  useEffect(() => {
    const piece = isOn && pieceOf(now);
    if (!piece) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { root: room.current, rootMargin: '-8% 0px -20%' });
    const rest = Number(getComputedStyle(room.current).getPropertyValue('--rest'));
    const over = Math.max(0, rest - NEAR[0]) * 100;
    const under = Math.max(0, 1 - rest - NEAR[1]) * 100;
    const close = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: room.current, rootMargin: `-${over}% 0px -${under}%` });
    [watch, close].forEach((one) => one.observe(piece));
    return () => [watch, close].forEach((one) => one.disconnect());
  }, [isOn, now, room, pieceOf]);

  useEffect(() => {
    if (!isOn || !isFree || !isNear || !isPlaying || isHeld) return;
    let wait;
    const join = () => {
      const left = hand.current + HAND_MS - performance.now();
      if (left > 0) wait = setTimeout(join, left);
      else setFree(false);
    };
    join();
    return () => clearTimeout(wait);
  }, [isOn, isFree, isNear, isPlaying, isHeld]);

  // Another width, or the letters have come: the sentence stays where it was
  const steady = useRef({});
  useEffect(() => {
    steady.current = { now, holds, go };
  });
  useLayoutEffect(() => {
    if (!isOn) return;
    let before = '';
    const seen = new ResizeObserver(() => {
      const size = `${room.current.clientWidth} ${room.current.clientHeight} ${list.current?.offsetHeight}`;
      const { now, holds, go } = steady.current;
      if (before && size !== before && !holds) go(now, { atOnce: true });
      before = size;
    });
    seen.observe(room.current);
    if (list.current) seen.observe(list.current);
    return () => seen.disconnect();
  }, [isOn, room, list]);

  const free = useCallback(() => {
    hand.current = performance.now();
    setFree(true);
  }, []);
  const back = useCallback(() => {
    hand.current = -Infinity;
    setFree(false);
  }, []);
  const put = useCallback((n) => go(n, { atOnce: true }), [go]);
  // The keyboard goes along the sentences
  const reach = useCallback(
    (n) => {
      free();
      go(n);
    },
    [free, go],
  );
  return { isFree, isAway: isFree && !isSeen && !isHeld, back, put, free, reach };
}
