import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { comesUp, ms, prefersReducedMotion, token } from '#lib/motion.js';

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
 * Where the lit sentence rests in its room, --rest of its height down. The words may begin higher up than that: then the lit one comes down
 * to there with the first of them, half of each way its own and half the words', so that over the first there is no hole.
 * Returns { scrolled(at): how far the words are scrolled when what lies so far down them is at rest,
 * resting(scroll): what is at rest while they are scrolled so far, down(at): how far down the room that is }.
 */
export function restIn(room, list) {
  const css = getComputedStyle(room);
  const rest = room.clientHeight * Number(css.getPropertyValue('--rest'));
  const piece = list.querySelector('[data-piece]');
  const first = piece ? piece.offsetTop + piece.offsetHeight * Number(css.getPropertyValue('--by')) : 0;
  const comes = Math.max(0, rest - first);
  const scrolled = (at) => (at <= first + 2 * comes ? (at - first) / 2 : at - rest);
  return { scrolled, resting: (scroll) => scroll + Math.min(first + scroll, rest), down: (at) => at - scrolled(at) };
}

/**
 * The words go along with what is being said: the sentence that is lit rests where the stylesheet says (--rest, how far
 * down the room; --by, which part of it: its top 0, its middle 0.5). Someone who moves them by hand, or looks for a
 * word, is left where they are, so one can read ahead; the words go along again once what is being said has come close to
 * where it rests, and the hand has been still for a while.
 *
 * room, list: refs to what scrolls, and to the words in it: elements with data-piece
 *             --holds, if it is set: how far down what is read may reach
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
  // What is on its way: each sentence's own motion, one over the other, and a leap whose light is still going
  const motions = useRef(new Set());
  const leap = useRef(null);
  const pieceOf = useCallback((n) => list.current?.querySelector(`[data-piece="${n}"]`), [list]);

  /** Stops what is on its way, where it is. */
  const halt = useCallback(() => {
    leap.current?.light.cancel();
    leap.current = null;
    if (!motions.current.size) return;
    const by = new DOMMatrix(getComputedStyle(list.current).transform).m42;
    motions.current.forEach((one) => one.cancel());
    motions.current.clear();
    room.current.scrollTop -= by;
  }, [room, list]);

  const go = useCallback(
    (n, { atOnce = false, word = false } = {}) => {
      const piece = pieceOf(n);
      if (!piece) return;
      // In a long sentence the word itself is brought into sight, a little lower, with what stands before it
      const to = (word && piece.querySelector('mark.is-at')) || piece;
      const el = room.current;
      const css = getComputedStyle(el);
      const [by, holds] = ['--by', '--holds'].map((name) => Number(css.getPropertyValue(name)));
      const aim = () => {
        const { scrolled, down } = restIn(el, list.current);
        const at = to.offsetTop + to.offsetHeight * by;
        if (to !== piece) return scrolled(at) - LOWER * el.clientHeight;
        // One that is so long that it would end below what can be read rests higher, down to its first line
        const below = holds ? down(at) + to.offsetHeight * (1 - by) - el.clientHeight * holds : 0;
        return scrolled(at) + Math.max(0, Math.min(below, down(at)));
      };
      if (atOnce) {
        halt();
        el.scrollTop = aim();
        return;
      }
      const easing = token('--ease-tone');
      // A light that goes over: nothing travels
      const come = () => {
        const { aim } = leap.current;
        halt();
        el.scrollTop = aim();
        if (list.current) comesUp(list.current);
      };
      if (leap.current) {
        leap.current.aim = aim;
        return;
      }
      const from = el.scrollTop;
      if (Math.abs(aim() - from) > el.clientHeight * FAR) {
        const light = list.current.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick'), easing });
        leap.current = { aim, light };
        light.onfinish = come;
        return;
      }
      el.scrollTop = aim();
      const way = el.scrollTop - from;
      if (Math.abs(way) < 1 || prefersReducedMotion()) return;
      // The words are there already, and are drawn as if they came: that is smooth to a part of a pixel. One that sets out while
      // another is still on its way is laid over it, so they become one motion and never stop short. Only then: one that is added is styled in
      // every picture, one by itself is moved by the browser alone
      const composite = motions.current.size ? 'add' : 'replace';
      const run = list.current.animate({ transform: [`translateY(${way}px)`, 'none'] }, { duration: ms('--dur-bloom'), easing, composite });
      motions.current.add(run);
      run.onfinish = () => motions.current.delete(run);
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
    const by = Number(getComputedStyle(room.current).getPropertyValue('--by'));
    const rest = restIn(room.current, list.current).down(piece.offsetTop + piece.offsetHeight * by) / room.current.clientHeight;
    const over = Math.max(0, rest - NEAR[0]) * 100;
    const under = Math.max(0, 1 - rest - NEAR[1]) * 100;
    const close = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: room.current, rootMargin: `-${over}% 0px -${under}%` });
    [watch, close].forEach((one) => one.observe(piece));
    return () => [watch, close].forEach((one) => one.disconnect());
  }, [isOn, now, room, list, pieceOf]);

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
  const stay = useEffectEvent(() => holds || go(now, { atOnce: true }));
  useLayoutEffect(() => {
    if (!isOn) return;
    let before = '';
    const seen = new ResizeObserver(() => {
      const size = `${room.current.clientWidth} ${room.current.clientHeight} ${list.current?.offsetHeight}`;
      if (before && size !== before) stay();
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
